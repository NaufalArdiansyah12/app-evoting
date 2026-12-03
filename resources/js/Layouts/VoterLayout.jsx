import { router, usePage } from '@inertiajs/react';
import { IconLogout } from '../Components/Icons';

export default function VoterLayout({ voter = null, children }) {
    const { props } = usePage();
    const { statusPemilihan, flash } = props;
    const isOpen = statusPemilihan === 'dibuka';

    const handleLogout = () => {
        router.post('/pemilih/logout');
    };

    return (
        <div className="liquid-canvas min-h-screen">
            <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6 lg:px-10 lg:py-7">
                {/* Floating Top Navigation */}
                <header className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-semibold text-white shadow-sm">
                            EV
                        </div>
                        <div>
                            <div className="text-sm font-semibold tracking-tight text-slate-900">
                                E-Voting Sekolah
                            </div>
                            <div className="text-xs text-slate-500">Bilik Suara Digital</div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
                                isOpen
                                    ? 'bg-emerald-500/12 text-emerald-800 ring-1 ring-emerald-500/20'
                                    : 'bg-slate-900/6 text-slate-700 ring-1 ring-slate-900/10'
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    isOpen ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                            />
                            {isOpen ? 'Pemilihan dibuka' : 'Pemilihan ditutup'}
                        </div>

                        {voter && (
                            <div className="flex items-center gap-2 border-l border-slate-900/10 pl-3">
                                <span className="hidden text-xs text-slate-600 sm:inline">
                                    <span className="font-medium text-slate-900">{voter.nama}</span> ({voter.kelas})
                                </span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-900/8 transition hover:bg-rose-500/10 hover:text-rose-700"
                                >
                                    <IconLogout className="h-3.5 w-3.5" />
                                    <span>Keluar</span>
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {flash?.success && (
                    <div className="glass-elevated rounded-2xl border-emerald-500/25 bg-emerald-50/80 px-5 py-3.5 text-sm font-medium text-emerald-900">
                        {flash.success}
                    </div>
                )}

                {flash?.error && (
                    <div className="glass-elevated rounded-2xl border-rose-500/25 bg-rose-50/85 px-5 py-3.5 text-sm font-medium text-rose-900">
                        {flash.error}
                    </div>
                )}

                <main className="flex-1">{children}</main>
            </div>
        </div>
    );
}
