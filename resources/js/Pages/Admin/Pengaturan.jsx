import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { IconClose, IconLock } from '../../Components/Icons';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Pengaturan({
    statusPemilihan,
    candidateCount,
    voterCount = 0,
    votedCount = 0,
    rfidCount = 0,
    voteCount = 0,
}) {
    const [processing, setProcessing] = useState(false);
    const [confirmModal, setConfirmModal] = useState(null); // 'open' | 'close' | 'reset' | null

    const isOpen = statusPemilihan === 'dibuka';
    const readyToOpen = candidateCount >= 3;

    const handleConfirmAction = () => {
        if (!confirmModal) return;

        setProcessing(true);

        if (confirmModal === 'reset') {
            router.post(
                '/admin/pengaturan/reset-suara',
                {},
                {
                    onFinish: () => {
                        setProcessing(false);
                        setConfirmModal(null);
                    },
                }
            );
            return;
        }

        const nextStatus = confirmModal === 'open' ? 'dibuka' : 'ditutup';
        router.post(
            '/admin/pengaturan',
            { status_pemilihan: nextStatus },
            {
                onFinish: () => {
                    setProcessing(false);
                    setConfirmModal(null);
                },
            }
        );
    };

    const checks = [
        {
            label: 'Minimal 3 kandidat terdaftar',
            value: `${candidateCount} kandidat`,
            ok: candidateCount >= 3,
            href: '/admin/kandidat',
            action: 'Kelola Kandidat',
        },
        {
            label: 'Daftar pemilih tersedia',
            value: `${voterCount} pemilih`,
            ok: voterCount > 0,
            href: '/admin/pemilih',
            action: 'Kelola Pemilih',
        },
        {
            label: 'Registrasi kartu RFID (opsional)',
            value: `${rfidCount} dari ${voterCount} pemilih`,
            ok: rfidCount > 0,
            href: '/admin/pemilih',
            action: 'Atur RFID',
        },
        {
            label: 'Akses Quick Count',
            value: isOpen ? 'Terkunci selama pemilihan dibuka' : 'Terbuka untuk panitia',
            ok: !isOpen,
            href: '/admin/hasil',
            action: 'Buka Quick Count',
        },
    ];

    const modalConfig = {
        open: {
            title: 'Buka Pemilihan?',
            description:
                'Pemilih akan dapat masuk ke bilik suara menggunakan Token atau Kartu RFID, dan halaman Quick Count akan dikunci sementara.',
            confirmLabel: 'Ya, Buka Pemilihan',
            tone: 'primary',
        },
        close: {
            title: 'Tutup Pemilihan?',
            description:
                'Akses login pemilih akan dihentikan dan halaman Quick Count akan langsung terbuka untuk menampilkan perolehan suara.',
            confirmLabel: 'Ya, Tutup Pemilihan',
            tone: 'danger',
        },
        reset: {
            title: 'Reset Semua Suara?',
            description: `Seluruh ${voteCount} suara masuk akan dihapus permanen dan status ${votedCount} pemilih akan dikembalikan ke Belum memilih.`,
            confirmLabel: 'Ya, Reset Suara',
            tone: 'danger',
        },
    };

    const activeModal = confirmModal ? modalConfig[confirmModal] : null;

    return (
        <AdminLayout title="Pengaturan">
            <Head title="Pengaturan Pemilihan" />

            <div className="space-y-5">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                        Pengaturan Pemilihan
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Kontrol status pemungutan suara, kesiapan perangkat & data, serta reset simulasi.
                    </p>
                </div>

                {/* Status Pemilihan */}
                <section className="glass-panel rounded-3xl p-6 sm:p-7">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="text-sm font-medium text-slate-600">Status Saat Ini</div>
                            <div className="mt-2 flex items-center gap-2.5">
                                <span
                                    className={`h-2.5 w-2.5 rounded-full ${
                                        isOpen ? 'bg-emerald-500' : 'bg-slate-400'
                                    }`}
                                />
                                <span className="text-xl font-semibold text-slate-900">
                                    {isOpen ? 'Pemilihan Dibuka' : 'Pemilihan Ditutup'}
                                </span>
                            </div>
                            <p className="mt-2 max-w-2xl text-sm text-slate-600">
                                {isOpen
                                    ? 'Bilik suara sedang aktif. Pemilih dapat login dengan Token atau Kartu RFID, dan halaman Quick Count dikunci sementara.'
                                    : 'Bilik suara sedang ditutup. Pemilih tidak dapat masuk, dan hasil Quick Count sudah dapat dilihat oleh panitia.'}
                            </p>
                        </div>

                        <div className="shrink-0">
                            {isOpen ? (
                                <button
                                    type="button"
                                    onClick={() => setConfirmModal('close')}
                                    className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700"
                                >
                                    Tutup Pemilihan
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={!readyToOpen}
                                    onClick={() => setConfirmModal('open')}
                                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    Buka Pemilihan
                                </button>
                            )}
                        </div>
                    </div>
                </section>

                <div className="grid gap-5 lg:grid-cols-3">
                    {/* Checklist Kesiapan */}
                    <section className="glass-panel rounded-3xl p-6 lg:col-span-2">
                        <h2 className="text-base font-semibold text-slate-900">
                            Kesiapan Sistem & Akses
                        </h2>
                        <div className="mt-4 divide-y divide-slate-900/6">
                            {checks.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`h-2 w-2 shrink-0 rounded-full ${
                                                item.ok ? 'bg-emerald-500' : 'bg-amber-500'
                                            }`}
                                        />
                                        <div>
                                            <div className="text-sm font-medium text-slate-900">{item.label}</div>
                                            <div className="text-xs text-slate-500 tabular-nums">{item.value}</div>
                                        </div>
                                    </div>
                                    <Link
                                        href={item.href}
                                        className="self-start rounded-xl bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-800 ring-1 ring-slate-900/8 transition hover:bg-white sm:self-auto"
                                    >
                                        {item.action}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Utilitas & Reset Simulasi */}
                    <section className="glass-panel flex flex-col justify-between rounded-3xl p-6">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Reset Data Suara
                            </h2>
                            <p className="mt-1.5 text-sm text-slate-600">
                                Gunakan setelah selesai uji coba untuk mengosongkan{' '}
                                <span className="font-medium text-slate-900 tabular-nums">{voteCount} suara</span>{' '}
                                masuk dan mereset status{' '}
                                <span className="font-medium text-slate-900 tabular-nums">{votedCount} pemilih</span>.
                            </p>
                        </div>

                        <div className="mt-6 space-y-2.5">
                            <button
                                type="button"
                                disabled={isOpen || voteCount === 0}
                                onClick={() => setConfirmModal('reset')}
                                className="w-full rounded-xl bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-500/18 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                                Reset Semua Suara
                            </button>
                            {isOpen && (
                                <p className="text-xs text-slate-500">
                                    Tutup pemilihan terlebih dahulu sebelum mereset suara.
                                </p>
                            )}
                        </div>
                    </section>
                </div>
            </div>

            {/* Liquid Glass Confirmation Modal */}
            {activeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="fixed inset-0 bg-slate-900/20 backdrop-blur-md"
                        onClick={() => !processing && setConfirmModal(null)}
                    />
                    <div className="glass-elevated relative z-10 w-full max-w-md rounded-3xl p-6 sm:p-7">
                        <div className="mb-4 flex items-start justify-between border-b border-slate-900/8 pb-4">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                                        activeModal.tone === 'danger'
                                            ? 'bg-rose-500/12 text-rose-700'
                                            : 'bg-blue-600/12 text-blue-700'
                                    }`}
                                >
                                    <IconLock className="h-5 w-5" />
                                </div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                    {activeModal.title}
                                </h2>
                            </div>
                            <button
                                type="button"
                                disabled={processing}
                                onClick={() => setConfirmModal(null)}
                                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white/80"
                                aria-label="Tutup modal"
                            >
                                <IconClose />
                            </button>
                        </div>

                        <p className="text-sm leading-relaxed text-slate-600">
                            {activeModal.description}
                        </p>

                        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-900/8 pt-4">
                            <button
                                type="button"
                                disabled={processing}
                                onClick={() => setConfirmModal(null)}
                                className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-900/6"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={processing}
                                onClick={handleConfirmAction}
                                className={`rounded-xl px-5 py-2.5 text-sm font-medium text-white shadow-sm transition disabled:opacity-60 ${
                                    activeModal.tone === 'danger'
                                        ? 'bg-rose-600 hover:bg-rose-700'
                                        : 'bg-slate-900 hover:bg-slate-800'
                                }`}
                            >
                                {processing ? 'Memproses...' : activeModal.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
