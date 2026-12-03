import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function BilikSuara({ voter, candidates = [] }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [voteModalOpen, setVoteModalOpen] = useState(false);
    const [misiModalOpen, setMisiModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const candidateSectionRef = useRef(null);

    const activeCandidate = candidates[currentIndex] ?? null;

    const misiList = useMemo(() => {
        if (!activeCandidate?.misi) return [];
        return activeCandidate.misi
            .split('\n')
            .map((line) => line.replace(/^\d+[\.\)]\s*/, '').trim())
            .filter(Boolean);
    }, [activeCandidate]);

    const formatNumber = (num) => String(num).padStart(2, '0');

    const prevCandidate = () => {
        if (candidates.length === 0) return;
        setCurrentIndex((prev) => (prev - 1 + candidates.length) % candidates.length);
    };

    const nextCandidate = () => {
        if (candidates.length === 0) return;
        setCurrentIndex((prev) => (prev + 1) % candidates.length);
    };

    const scrollToCandidates = () => {
        candidateSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // Auto-switch candidate every 6 seconds (paused during modals or hover)
    useEffect(() => {
        if (candidates.length <= 1 || voteModalOpen || misiModalOpen || isPaused) {
            return undefined;
        }

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % candidates.length);
        }, 6000);

        return () => clearInterval(timer);
    }, [candidates.length, currentIndex, voteModalOpen, misiModalOpen, isPaused]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (voteModalOpen || misiModalOpen) return;
            if (e.key === 'ArrowLeft') prevCandidate();
            if (e.key === 'ArrowRight') nextCandidate();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [candidates.length, voteModalOpen, misiModalOpen]);

    const handleLogout = () => {
        router.post('/pemilih/logout');
    };

    const handleConfirmVote = () => {
        if (!activeCandidate || submitting) return;
        setSubmitting(true);
        router.post(
            '/pemilih/simpan-suara',
            { candidate_id: activeCandidate.id },
            {
                onFinish: () => setSubmitting(false),
            }
        );
    };

    if (!activeCandidate) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white p-6 text-zinc-700">
                <Head title="Bilik Suara Digital" />
                <div className="text-center">
                    <p className="text-base font-semibold text-zinc-900">Belum ada kandidat tersedia.</p>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-4 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
                    >
                        Keluar
                    </button>
                </div>
            </div>
        );
    }

    const paddedNumber = formatNumber(activeCandidate.nomor_urut);
    const totalPadded = formatNumber(candidates.length);

    return (
        <div className="min-h-screen bg-white text-zinc-900 antialiased selection:bg-[#E11D2E] selection:text-white">
            <Head title="Bilik Suara Digital — E-Voting" />

            {/* BAGIAN 1: HEADER & INFORMASI SEKOLAH */}
            <section className="border-b border-zinc-200 bg-zinc-50/70">
                <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-10 sm:py-8">
                    {/* Top Bar */}
                    <header className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E11D2E] text-center text-[11px] font-extrabold leading-tight tracking-tight text-white shadow-sm">
                                E-VOTE
                                <br />
                                OSIS
                            </div>
                            <div>
                                <div className="text-sm font-extrabold text-zinc-900 sm:text-base">
                                    SMK Negeri — Pemilihan Ketua OSIS 2026
                                </div>
                                <div className="text-xs text-zinc-500">
                                    Sistem Pemungutan Suara Digital Berbasis Web & RFID
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-zinc-600">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span>
                                    Pemilih: <strong className="text-zinc-900">{voter.nama}</strong> ({voter.kelas})
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-900"
                            >
                                Keluar
                            </button>
                        </div>
                    </header>

                    {/* Informasi Sekolah & Panduan Memilih */}
                    <div className="animate-fade-up mt-8 grid items-center gap-6 lg:grid-cols-12">
                        <div className="space-y-3 lg:col-span-7">
                            <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E11D2E]">
                                Periode Kepengurusan 2026 / 2027
                            </span>
                            <h1 className="font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-zinc-900 sm:text-5xl">
                                Gunakan Hak Pilih Anda Secara Jujur & Rahasia
                            </h1>
                            <p className="max-w-2xl text-sm leading-relaxed text-zinc-600">
                                Pemilihan ini diselenggarakan oleh Panitia Pemilihan OSIS sekolah untuk memilih ketua organisasi periode mendatang. Pelajari visi dan misi kandidat pada bagian di bawah sebelum menentukan pilihan.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                            <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
                                <div>
                                    <div className="text-xs font-semibold text-zinc-500">Prinsip Pemilihan</div>
                                    <div className="mt-0.5 text-sm font-bold text-zinc-900">
                                        1 Siswa = 1 Hak Pilih Permanen
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={scrollToCandidates}
                                    className="shrink-0 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E11D2E]"
                                >
                                    Lihat Kandidat
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-2xl border border-zinc-200 bg-white p-3.5">
                                    <div className="text-[11px] font-semibold text-zinc-500">Total Kandidat</div>
                                    <div className="font-display mt-0.5 text-2xl font-black text-zinc-900 tabular-nums">
                                        {totalPadded} Calon
                                    </div>
                                </div>
                                <div className="rounded-2xl border border-zinc-200 bg-white p-3.5">
                                    <div className="text-[11px] font-semibold text-zinc-500">Status Hak Pilih</div>
                                    <div className="mt-1 text-sm font-bold text-emerald-700">
                                        Aktif & Terverifikasi
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* BAGIAN 2: MENAMPILKAN KANDIDAT */}
            <section
                ref={candidateSectionRef}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1440px] flex-col justify-between overflow-hidden px-5 py-8 sm:px-10 sm:py-10"
            >
                {/* Sub-header Kandidat + Switcher */}
                <div className="relative z-30 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
                        <span className="font-bold uppercase tracking-wider text-[#E11D2E]">
                            Daftar Kandidat
                        </span>
                        <span className="text-zinc-400">•</span>
                        <span className="font-medium text-zinc-600">
                            Calon Ketua — {activeCandidate.kelas}
                        </span>
                    </div>

                    {/* Switcher Kandidat */}
                    <div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1">
                        {candidates.map((candidate, idx) => {
                            const active = idx === currentIndex;
                            return (
                                <button
                                    key={candidate.id}
                                    type="button"
                                    onClick={() => setCurrentIndex(idx)}
                                    className={`rounded-full px-3.5 py-1 text-xs font-bold tabular-nums transition ${
                                        active
                                            ? 'bg-[#E11D2E] text-white shadow-xs'
                                            : 'text-zinc-600 hover:text-zinc-900'
                                    }`}
                                >
                                    {formatNumber(candidate.nomor_urut)}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* MAIN HERO SHOWCASE */}
                <main className="relative isolate my-4 flex min-h-[560px] flex-1 flex-col justify-between sm:min-h-[620px] lg:min-h-[660px]">
                    {/* LAYER Z-0: NAMA RAKSASA DI BELAKANG */}
                    <div
                        key={`bg-${activeCandidate.id}`}
                        className="animate-hero-name pointer-events-none absolute inset-x-0 top-1/2 z-0 select-none overflow-hidden text-center"
                    >
                        <h2 className="font-display whitespace-nowrap text-[16vw] font-black uppercase leading-[0.85] text-[#E11D2E] sm:text-[14vw] lg:text-[195px]">
                            {activeCandidate.nama.toUpperCase()}
                        </h2>
                    </div>

                    {/* LAYER Z-10: FOTO KANDIDAT DI TENGAH */}
                    <div
                        key={`photo-${activeCandidate.id}`}
                        className="animate-portrait pointer-events-none relative z-10 order-2 my-2 flex items-center justify-center lg:pointer-events-auto lg:absolute lg:inset-0 lg:my-0 lg:pb-16"
                    >
                        {activeCandidate.foto ? (
                            <img
                                src={`/${activeCandidate.foto}`}
                                alt={activeCandidate.nama}
                                className="h-[360px] w-auto max-w-[440px] object-contain drop-shadow-[0_22px_35px_rgba(0,0,0,0.28)] sm:h-[450px] lg:h-[520px]"
                            />
                        ) : (
                            <div className="flex h-[300px] w-[240px] flex-col items-center justify-center rounded-3xl border border-zinc-200/80 bg-white/85 shadow-2xl backdrop-blur-md sm:h-[360px] sm:w-[280px]">
                                <span className="font-display text-7xl font-black tracking-tight text-zinc-900">
                                    {activeCandidate.nama.slice(0, 2).toUpperCase()}
                                </span>
                                <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                                    Kandidat {paddedNumber}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* ROW ATAS (Z-20): JARGON QUOTE (KIRI) & NOMOR URUT HATCHED (KANAN) */}
                    <div className="relative z-20 order-1 flex items-start justify-between gap-6">
                        <div key={`jargon-${activeCandidate.id}`} className="animate-fade-up max-w-xs pt-2 sm:max-w-sm">
                            <div className="text-2xl font-black leading-none text-zinc-900">“</div>
                            <p className="mt-1 text-sm font-extrabold uppercase leading-snug tracking-tight text-zinc-900 sm:text-base">
                                {activeCandidate.jargon || activeCandidate.visi}
                            </p>
                            <p className="mt-3 text-xs font-medium text-zinc-400">
                                {activeCandidate.nama} — {activeCandidate.kelas}
                            </p>
                        </div>

                        <div key={`num-${activeCandidate.id}`} className="animate-hatched select-none text-right">
                            <span className="font-display hatched-number block text-[96px] font-black leading-[0.82] tracking-tighter tabular-nums sm:text-[136px] lg:text-[160px]">
                                {paddedNumber}
                            </span>
                        </div>
                    </div>

                    {/* ROW BAWAH (Z-20): 2 CARD (VISI & MISI), TOMBOL GESER MODERN, & CARD BILIK SUARA */}
                    <div className="relative z-20 order-3 flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
                        {/* 2 Card Terpisah: Card 1 Visi & Card 2 Misi */}
                        <div
                            key={`vm-${activeCandidate.id}`}
                            className="animate-fade-up grid gap-3 sm:grid-cols-2 xl:max-w-[600px]"
                        >
                            {/* Card 1: VISI */}
                            <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#E11D2E]">
                                            Visi
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setMisiModalOpen(true)}
                                            className="text-xs font-semibold text-zinc-500 underline underline-offset-2 transition hover:text-zinc-900"
                                        >
                                            Detail Lengkap
                                        </button>
                                    </div>
                                    <p className="mt-2.5 line-clamp-3 text-xs font-semibold leading-relaxed text-zinc-800">
                                        {activeCandidate.visi}
                                    </p>
                                </div>
                            </div>

                            {/* Card 2: MISI */}
                            <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#E11D2E]">
                                            Misi
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setMisiModalOpen(true)}
                                            className="text-xs font-semibold text-zinc-500 underline underline-offset-2 transition hover:text-zinc-900"
                                        >
                                            Detail Lengkap
                                        </button>
                                    </div>
                                    <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-600">
                                        {misiList.slice(0, 2).map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E11D2E]" />
                                                <span className="line-clamp-1">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Tombol Geser Modern */}
                        <div className="flex items-center justify-center self-center xl:pb-1">
                            <div className="flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
                                <button
                                    type="button"
                                    onClick={prevCandidate}
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 transition hover:bg-[#111111] hover:text-white active:scale-95"
                                    title="Kandidat Sebelumnya"
                                    aria-label="Kandidat Sebelumnya"
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="15 18 9 12 15 6" />
                                    </svg>
                                </button>

                                <div className="flex items-center gap-1.5 px-2">
                                    {candidates.map((candidate, idx) => {
                                        const active = idx === currentIndex;
                                        return (
                                            <button
                                                key={candidate.id}
                                                type="button"
                                                onClick={() => setCurrentIndex(idx)}
                                                className={`h-2 rounded-full transition-all duration-300 ${
                                                    active ? 'w-6 bg-[#E11D2E]' : 'w-2 bg-zinc-300 hover:bg-zinc-400'
                                                }`}
                                                aria-label={`Kandidat ${formatNumber(candidate.nomor_urut)}`}
                                            />
                                        );
                                    })}
                                    <span className="ml-1.5 text-xs font-bold tracking-wider text-zinc-600 tabular-nums">
                                        {paddedNumber}/{totalPadded}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={nextCandidate}
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 transition hover:bg-[#111111] hover:text-white active:scale-95"
                                    title="Kandidat Berikutnya"
                                    aria-label="Kandidat Berikutnya"
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Kartu Kanan: Aksi Pilih Kandidat */}
                        <div className="w-full rounded-2xl bg-[#111111] p-4 text-white shadow-xl xl:w-[320px]">
                            <div className="flex items-center justify-between">
                                <span className="rounded-full bg-[#E11D2E] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                                    BILIK SUARA
                                </span>
                                <span className="text-[11px] font-medium text-zinc-400">1 Siswa = 1 Suara</span>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-white">{activeCandidate.nama}</p>
                                    <p className="text-xs text-zinc-400">
                                        Kandidat No. {paddedNumber} • {activeCandidate.kelas}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setVoteModalOpen(true)}
                                    className="shrink-0 rounded-lg bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-zinc-900 transition hover:bg-[#E11D2E] hover:text-white active:scale-95"
                                >
                                    Vote
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </section>

            {/* MODAL KONFIRMASI PILIH */}
            {voteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
                    <div className="animate-modal-pop w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 font-extrabold text-[#E11D2E]">
                                !
                            </div>
                            <div>
                                <h3 className="text-lg font-extrabold text-zinc-900">Konfirmasi Pilihan</h3>
                                <p className="text-xs text-zinc-500">Pastikan pilihan Anda sudah tepat.</p>
                            </div>
                        </div>

                        <p className="mt-4 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700">
                            Apakah Anda yakin memilih{' '}
                            <strong>
                                Kandidat No. {paddedNumber} ({activeCandidate.nama})
                            </strong>
                            ? Pilihan tidak dapat diubah setelah dikirim.
                        </p>

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setVoteModalOpen(false)}
                                className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={handleConfirmVote}
                                className="rounded-xl bg-[#E11D2E] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {submitting ? 'Menyimpan...' : 'Ya, Saya Yakin'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DETAIL VISI & MISI */}
            {misiModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
                    <div className="animate-modal-pop w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                            <h3 className="text-lg font-extrabold text-zinc-900">
                                Visi & Misi Kandidat No. {paddedNumber} — {activeCandidate.nama}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setMisiModalOpen(false)}
                                className="text-xl leading-none text-zinc-400 hover:text-zinc-900"
                                aria-label="Tutup modal"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="mt-4 space-y-4">
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-[#E11D2E]">
                                    Visi
                                </div>
                                <p className="mt-1 text-sm font-semibold text-zinc-900">
                                    {activeCandidate.visi}
                                </p>
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                                    Misi
                                </div>
                                <ul className="mt-2 space-y-2.5 text-sm text-zinc-700">
                                    {misiList.map((m, i) => (
                                        <li key={i} className="flex items-start gap-2.5">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-[#E11D2E]">
                                                {i + 1}
                                            </span>
                                            <span>{m}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="mt-6 text-right">
                            <button
                                type="button"
                                onClick={() => setMisiModalOpen(false)}
                                className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
