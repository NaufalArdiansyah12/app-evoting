/**
 * Automatically remove solid/gradient studio background from a portrait image using
 * adaptive border-connected flood fill with corner-shadow awareness and halo cleanup.
 * Returns a transparent PNG File. If the image already has transparency, returns it as-is.
 */
export async function removeImageBackground(file, tolerance = 34) {
    const img = await loadImage(file);
    const maxDim = 800;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);
    const { data } = imageData;

    if (hasTransparentBorder(data, width, height)) {
        return file;
    }

    const bgTop = sampleRegionColor(data, width, 0, width, Math.min(10, height));
    const bgLeft = sampleRegionColor(data, width, 0, Math.min(10, width), height);
    const bgRight = sampleRegionColor(data, width, Math.max(0, width - 10), width, height);

    const total = width * height;
    const isBg = new Uint8Array(total);
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const globalBound = tolerance * 2.0;
    const stepBound = Math.max(18, tolerance * 0.7);

    const matchesBorderBg = (r, g, b) => {
        return (
            colorDistance(r, g, b, bgTop.r, bgTop.g, bgTop.b) <= globalBound ||
            colorDistance(r, g, b, bgLeft.r, bgLeft.g, bgLeft.b) <= globalBound ||
            colorDistance(r, g, b, bgRight.r, bgRight.g, bgRight.b) <= globalBound
        );
    };

    const pushIfBg = (x, y) => {
        const idx = y * width + x;
        if (visited[idx]) return;
        visited[idx] = 1;

        const p = idx * 4;
        if (matchesBorderBg(data[p], data[p + 1], data[p + 2])) {
            isBg[idx] = 1;
            queue[tail++] = idx;
        }
    };

    // Seed from top, full left/right borders, and outer 10% bottom corners (avoiding middle torso)
    for (let x = 0; x < width; x++) {
        pushIfBg(x, 0);
        if (x < width * 0.1 || x > width * 0.9) {
            pushIfBg(x, height - 1);
        }
    }
    for (let y = 0; y < height; y++) {
        pushIfBg(0, y);
        pushIfBg(width - 1, y);
    }

    const dx = [1, -1, 0, 0];
    const dy = [0, 0, 1, -1];

    while (head < tail) {
        const curr = queue[head++];
        const cx = curr % width;
        const cy = (curr - cx) / width;
        const cp = curr * 4;

        for (let k = 0; k < 4; k++) {
            const nx = cx + dx[k];
            const ny = cy + dy[k];
            if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

            const nIdx = ny * width + nx;
            if (visited[nIdx]) continue;
            visited[nIdx] = 1;

            const np = nIdx * 4;
            const distStep = colorDistance(
                data[np],
                data[np + 1],
                data[np + 2],
                data[cp],
                data[cp + 1],
                data[cp + 2]
            );

            if (matchesBorderBg(data[np], data[np + 1], data[np + 2]) && distStep <= stepBound) {
                isBg[nIdx] = 1;
                queue[tail++] = nIdx;
            }
        }
    }

    // Apply transparency to background pixels
    for (let i = 0; i < total; i++) {
        if (isBg[i]) {
            data[i * 4 + 3] = 0;
        }
    }

    // Clean 1px halo & soften boundary between foreground and background
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (isBg[idx]) continue;

            let bgNeighbors = 0;
            if (isBg[idx - 1]) bgNeighbors++;
            if (isBg[idx + 1]) bgNeighbors++;
            if (isBg[idx - width]) bgNeighbors++;
            if (isBg[idx + width]) bgNeighbors++;

            if (bgNeighbors > 0) {
                const p = idx * 4;
                if (matchesBorderBg(data[p], data[p + 1], data[p + 2])) {
                    if (bgNeighbors >= 3) {
                        data[p + 3] = 0;
                    } else {
                        data[p + 3] = Math.round(data[p + 3] * (1 - bgNeighbors * 0.25));
                    }
                }
            }
        }
    }

    ctx.putImageData(imageData, 0, 0);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    return new File([blob], `${baseName}-cutout.png`, { type: 'image/png' });
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = (err) => {
            URL.revokeObjectURL(url);
            reject(err);
        };
        img.src = url;
    });
}

function hasTransparentBorder(data, width, height) {
    let transparentCount = 0;
    const samples = 20;
    for (let i = 0; i < samples; i++) {
        const x = Math.floor((i / samples) * width);
        if (data[x * 4 + 3] < 240) transparentCount++;
        if (data[((height - 1) * width + x) * 4 + 3] < 240) transparentCount++;
    }
    return transparentCount >= 4;
}

function sampleRegionColor(data, width, xStart, xEnd, yEnd) {
    const rList = [];
    const gList = [];
    const bList = [];

    const stepX = Math.max(1, Math.floor((xEnd - xStart) / 10));
    const stepY = Math.max(1, Math.floor(yEnd / 12));

    for (let y = 0; y < yEnd; y += stepY) {
        for (let x = xStart; x < xEnd; x += stepX) {
            const p = (y * width + x) * 4;
            rList.push(data[p]);
            gList.push(data[p + 1]);
            bList.push(data[p + 2]);
        }
    }

    const median = (arr) => {
        const sorted = [...arr].sort((a, b) => a - b);
        return sorted[Math.floor(sorted.length / 2)] ?? 255;
    };

    return {
        r: median(rList),
        g: median(gList),
        b: median(bList),
    };
}

function colorDistance(r1, g1, b1, r2, g2, b2) {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt(dr * dr + dg * dg + db * db);
}
