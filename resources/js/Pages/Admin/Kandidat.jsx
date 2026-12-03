import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { IconClose, IconPhoto, IconPlus } from '../../Components/Icons';
import AdminLayout from '../../Layouts/AdminLayout';
import { removeImageBackground } from '../../utils/removeBackground';

export default function Kandidat({ candidates }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [rawFile, setRawFile] = useState(null);
    const [autoRemoveBg, setAutoRemoveBg] = useState(true);
    const [tolerance, setTolerance] = useState(34);
    const [processingBg, setProcessingBg] = useState(false);

    const { data, setData, processing, errors, reset, clearErrors } = useForm({
        nomor_urut: '',
        nama: '',
        kelas: '',
        jargon: '',
        visi: '',
        misi: '',
        foto: null,
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        clearErrors();
        setPreviewUrl(null);
        setRawFile(null);
        setAutoRemoveBg(true);
        setData('nomor_urut', candidates.length ? Math.max(...candidates.map((c) => c.nomor_urut)) + 1 : 1);
        setModalOpen(true);
    };

    const openEdit = (candidate) => {
        setEditing(candidate);
        clearErrors();
        setRawFile(null);
        setAutoRemoveBg(true);
        setData({
            nomor_urut: candidate.nomor_urut,
            nama: candidate.nama,
            kelas: candidate.kelas,
            jargon: candidate.jargon ?? '',
            visi: candidate.visi,
            misi: candidate.misi,
            foto: null,
        });
        setPreviewUrl(candidate.foto ? `/${candidate.foto}` : null);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditing(null);
        setPreviewUrl(null);
        setRawFile(null);
    };

    const processSelectedPhoto = async (file, shouldRemoveBg, tol) => {
        if (!file) return;
        if (!shouldRemoveBg) {
            setData('foto', file);
            setPreviewUrl(URL.createObjectURL(file));
            return;
        }

        setProcessingBg(true);
        try {
            const cutout = await removeImageBackground(file, tol);
            setData('foto', cutout);
            setPreviewUrl(URL.createObjectURL(cutout));
        } finally {
            setProcessingBg(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        if (!file) return;
        setRawFile(file);
        processSelectedPhoto(file, autoRemoveBg, tolerance);
    };

    const handleToggleRemoveBg = (checked) => {
        setAutoRemoveBg(checked);
        if (rawFile) {
            processSelectedPhoto(rawFile, checked, tolerance);
        }
    };

    const handleToleranceChange = (value) => {
        const num = Number(value);
        setTolerance(num);
        if (rawFile && autoRemoveBg) {
            processSelectedPhoto(rawFile, true, num);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editing) {
            router.post(
                `/admin/kandidat/${editing.id}`,
                {
                    _method: 'PUT',
                    ...data,
                },
                {
                    forceFormData: true,
                    onSuccess: () => closeModal(),
                }
            );
            return;
        }

        router.post('/admin/kandidat', data, {
            forceFormData: true,
            onSuccess: () => closeModal(),
        });
    };

    const handleDelete = (candidate) => {
        if (!window.confirm(`Hapus kandidat No. ${candidate.nomor_urut} (${candidate.nama})?`)) {
            return;
        }
        router.delete(`/admin/kandidat/${candidate.id}`);
    };

    return (
        <AdminLayout title="Kandidat">
            <Head title="Manajemen Kandidat" />

            <div className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Daftar Kandidat
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            {candidates.length < 3
                                ? `Tersedia ${candidates.length} kandidat. Tambahkan minimal ${3 - candidates.length} kandidat lagi sebelum membuka pemilihan.`
                                : `${candidates.length} kandidat siap mengikuti pemilihan.`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
                    >
                        <IconPlus className="h-4 w-4" />
                        <span>Tambah Kandidat</span>
                    </button>
                </div>

                {candidates.length === 0 ? (
                    <div className="glass-panel rounded-3xl p-10 text-center">
                        <p className="text-sm font-medium text-slate-800">Belum ada kandidat terdaftar</p>
                        <p className="mt-1 text-sm text-slate-500">
                            Tambahkan minimal 3 kandidat beserta visi, misi, dan foto profilnya.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {candidates.map((candidate) => (
                            <article
                                key={candidate.id}
                                className="glass-panel flex flex-col justify-between overflow-hidden rounded-3xl"
                            >
                                <div>
                                    {/* Top Photo Space */}
                                    <div className="relative h-52 w-full overflow-hidden bg-slate-900/5">
                                        {candidate.foto ? (
                                            <img
                                                src={`/${candidate.foto}`}
                                                alt={candidate.nama}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-white/50 to-slate-200/50 text-slate-500">
                                                <span className="text-2xl font-semibold tracking-tight text-slate-700">
                                                    {candidate.nama.slice(0, 2).toUpperCase()}
                                                </span>
                                                <span className="text-xs text-slate-500">Belum ada foto</span>
                                            </div>
                                        )}
                                        <span className="glass-elevated absolute top-3.5 left-3.5 inline-flex rounded-full px-3 py-1 text-xs font-semibold text-blue-700 tabular-nums">
                                            No. {candidate.nomor_urut}
                                        </span>
                                    </div>

                                    <div className="space-y-4 p-5">
                                        <div>
                                            <h2 className="truncate text-lg font-semibold text-slate-900">
                                                {candidate.nama}
                                            </h2>
                                            <p className="text-xs text-slate-500">{candidate.kelas}</p>
                                        </div>

                                        <div className="space-y-2.5 text-sm">
                                            {candidate.jargon && (
                                                <p className="rounded-xl bg-white/60 px-3 py-1.5 text-xs font-medium italic text-slate-700">
                                                    “{candidate.jargon}”
                                                </p>
                                            )}
                                            <div>
                                                <div className="text-xs font-medium text-slate-500">Visi</div>
                                                <p className="mt-0.5 line-clamp-2 text-slate-700">{candidate.visi}</p>
                                            </div>
                                            <div>
                                                <div className="text-xs font-medium text-slate-500">Misi</div>
                                                <p className="mt-0.5 line-clamp-3 whitespace-pre-line text-slate-700">
                                                    {candidate.misi}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mx-5 mb-5 flex items-center gap-2 border-t border-slate-900/8 pt-3.5">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(candidate)}
                                        className="flex-1 rounded-xl bg-white/70 px-3 py-2 text-xs font-medium text-slate-800 ring-1 ring-slate-900/8 transition hover:bg-white"
                                    >
                                        Ubah
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(candidate)}
                                        className="flex-1 rounded-xl bg-rose-500/8 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-500/15"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal Tambah / Edit Kandidat */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-md" onClick={closeModal} />
                    <div className="glass-elevated relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-7">
                        <div className="mb-6 flex items-start justify-between border-b border-slate-900/8 pb-4">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                    {editing ? 'Ubah Data Kandidat' : 'Tambah Kandidat'}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Lengkapi foto profil, identitas, visi, dan misi kandidat.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-xl p-2 text-slate-500 transition hover:bg-white/80 hover:text-slate-800"
                                aria-label="Tutup modal"
                            >
                                <IconClose />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-5">
                                {/* Photo Upload Frame */}
                                <div className="space-y-2.5 sm:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Foto Kandidat
                                    </label>
                                    <label
                                        className="group relative flex h-48 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-900/15 bg-white/55 transition hover:border-blue-500/45 hover:bg-white/80"
                                        style={
                                            previewUrl
                                                ? {
                                                      backgroundImage:
                                                          'linear-gradient(45deg, rgba(15,23,42,0.06) 25%, transparent 25%), linear-gradient(-45deg, rgba(15,23,42,0.06) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(15,23,42,0.06) 75%), linear-gradient(-45deg, transparent 75%, rgba(15,23,42,0.06) 75%)',
                                                      backgroundSize: '16px 16px',
                                                      backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                                                  }
                                                : undefined
                                        }
                                    >
                                        {processingBg ? (
                                            <span className="text-xs font-medium text-slate-600">
                                                Menghapus background...
                                            </span>
                                        ) : previewUrl ? (
                                            <>
                                                <img
                                                    src={previewUrl}
                                                    alt="Pratinjau foto kandidat"
                                                    className="h-full w-full object-contain p-2 drop-shadow-md"
                                                />
                                                <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-slate-900/60 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                                                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-900 shadow-sm">
                                                        Ganti foto
                                                    </span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center px-4 text-center">
                                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900/6 text-slate-600 transition group-hover:bg-blue-600/10 group-hover:text-blue-600">
                                                    <IconPhoto className="h-5 w-5" />
                                                </div>
                                                <span className="mt-2.5 text-xs font-medium text-slate-800">
                                                    Pilih foto kandidat
                                                </span>
                                                <span className="mt-0.5 text-[11px] text-slate-500">
                                                    Otomatis hapus background (PNG)
                                                </span>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.webp"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </label>

                                    <div className="space-y-2 rounded-xl bg-white/55 p-2.5 ring-1 ring-slate-900/6">
                                        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-slate-700">
                                            <span>Hapus background otomatis</span>
                                            <input
                                                type="checkbox"
                                                checked={autoRemoveBg}
                                                onChange={(e) => handleToggleRemoveBg(e.target.checked)}
                                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            />
                                        </label>
                                        {autoRemoveBg && rawFile && (
                                            <div className="space-y-1">
                                                <div className="flex justify-between text-[11px] text-slate-500">
                                                    <span>Sensitivitas</span>
                                                    <span className="tabular-nums">{tolerance}</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="12"
                                                    max="70"
                                                    value={tolerance}
                                                    onChange={(e) => handleToleranceChange(e.target.value)}
                                                    className="w-full accent-slate-900"
                                                />
                                            </div>
                                        )}
                                    </div>
                                    {errors.foto && <p className="text-xs text-rose-600">{errors.foto}</p>}
                                </div>

                                {/* Identity Fields */}
                                <div className="space-y-4 sm:col-span-3">
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="space-y-1.5">
                                            <label className="block text-sm font-medium text-slate-700">No. Urut</label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={data.nomor_urut}
                                                onChange={(e) => setData('nomor_urut', e.target.value)}
                                                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                                                required
                                            />
                                            {errors.nomor_urut && <p className="text-xs text-rose-600">{errors.nomor_urut}</p>}
                                        </div>
                                        <div className="col-span-2 space-y-1.5">
                                            <label className="block text-sm font-medium text-slate-700">Kelas</label>
                                            <input
                                                type="text"
                                                value={data.kelas}
                                                onChange={(e) => setData('kelas', e.target.value)}
                                                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                                placeholder="Contoh: XII RPL 1"
                                                required
                                            />
                                            {errors.kelas && <p className="text-xs text-rose-600">{errors.kelas}</p>}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-medium text-slate-700">Nama Lengkap</label>
                                        <input
                                            type="text"
                                            value={data.nama}
                                            onChange={(e) => setData('nama', e.target.value)}
                                            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                            placeholder="Masukkan nama lengkap kandidat"
                                            required
                                        />
                                        {errors.nama && <p className="text-xs text-rose-600">{errors.nama}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-medium text-slate-700">
                                            Kata-kata Jargon / Tagline
                                        </label>
                                        <input
                                            type="text"
                                            value={data.jargon}
                                            onChange={(e) => setData('jargon', e.target.value)}
                                            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                            placeholder="Contoh: Bergerak Bersama, Berkarya Nyata"
                                        />
                                        {errors.jargon && <p className="text-xs text-rose-600">{errors.jargon}</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-slate-700">Visi</label>
                                <textarea
                                    rows="2"
                                    value={data.visi}
                                    onChange={(e) => setData('visi', e.target.value)}
                                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                    placeholder="Tuliskan visi singkat dan jelas"
                                    required
                                />
                                {errors.visi && <p className="text-xs text-rose-600">{errors.visi}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-slate-700">Misi</label>
                                <textarea
                                    rows="3"
                                    value={data.misi}
                                    onChange={(e) => setData('misi', e.target.value)}
                                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                    placeholder="Tuliskan poin-poin misi kandidat"
                                    required
                                />
                                {errors.misi && <p className="text-xs text-rose-600">{errors.misi}</p>}
                            </div>

                            <div className="flex items-center justify-end gap-2.5 border-t border-slate-900/8 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-900/6"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing || processingBg}
                                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : processingBg ? 'Memproses foto...' : editing ? 'Simpan Perubahan' : 'Simpan Kandidat'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
