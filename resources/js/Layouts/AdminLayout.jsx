import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    IconCandidates,
    IconChart,
    IconClose,
    IconDashboard,
    IconLogout,
    IconMenu,
    IconSettings,
    IconUsers,
} from '../Components/Icons';

const NAV_ITEMS = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: IconDashboard },
    { label: 'Kandidat', href: '/admin/kandidat', icon: IconCandidates },
    { label: 'Pemilih', href: '/admin/pemilih', icon: IconUsers },
    { label: 'Pengaturan', href: '/admin/pengaturan', icon: IconSettings },
    { label: 'Quick Count', href: '/admin/hasil', icon: IconChart },
];

export default function AdminLayout({ title, children }) {
    const { url, props } = usePage();
    const { auth, statusPemilihan, flash } = props;
    const [mobileOpen, setMobileOpen] = useState(false);

    const isOpen = statusPemilihan === 'dibuka';

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between p-4">
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2 pt-1">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-xs font-semibold text-white shadow-sm">
                            EV
                        </div>
                        <div>
                            <div className="text-sm font-semibold tracking-tight text-slate-900">
                                E-Voting
                            </div>
                            <div className="text-xs text-slate-500">Panel Panitia</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white/60 lg:hidden"
                        aria-label="Tutup menu"
                    >
                        <IconClose />
                    </button>
                </div>

                <div className="px-2">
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
                </div>

                <nav className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const active = url.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'glass-elevated text-slate-900'
                                        : 'text-slate-600 hover:bg-white/45 hover:text-slate-900'
                                }`}
                            >
                                <Icon className={`h-4 w-4 ${active ? 'text-blue-600' : 'text-slate-500'}`} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="space-y-2 border-t border-slate-900/8 pt-4">
                <div className="px-3 text-xs text-slate-500">
                    Masuk sebagai <span className="font-medium text-slate-800">{auth?.admin?.username ?? 'Admin'}</span>
                </div>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-500/10 hover:text-rose-700"
                >
                    <IconLogout className="h-4 w-4" />
                    <span>Keluar</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="liquid-canvas min-h-screen">
            <div className="mx-auto flex min-h-screen w-full max-w-[1680px] gap-6 p-4 sm:p-6 lg:px-10 lg:py-7">
                {/* Desktop Floating Sidebar */}
                <aside className="hidden w-64 shrink-0 lg:block">
                    <div className="glass-panel sticky top-7 h-[calc(100vh-3.5rem)] rounded-3xl">
                        {sidebarContent}
                    </div>
                </aside>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div
                            className="fixed inset-0 bg-slate-900/20 backdrop-blur-xs"
                            onClick={() => setMobileOpen(false)}
                        />
                        <aside className="glass-elevated relative z-10 h-full w-68 rounded-r-3xl">
                            {sidebarContent}
                        </aside>
                    </div>
                )}

                {/* Main Content */}
                <div className="flex min-w-0 flex-1 flex-col gap-5">
                    <header className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3 lg:hidden">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-xl p-2 text-slate-700 hover:bg-white/60"
                            aria-label="Buka menu"
                        >
                            <IconMenu />
                        </button>
                        <span className="text-sm font-semibold text-slate-900">{title ?? 'Panel Panitia'}</span>
                        <span
                            className={`h-2 w-2 rounded-full ${
                                isOpen ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                            title={isOpen ? 'Pemilihan dibuka' : 'Pemilihan ditutup'}
                        />
                    </header>

                    {flash?.success && (
                        <div className="glass-elevated rounded-2xl border-emerald-500/25 bg-emerald-50/75 px-4 py-3 text-sm font-medium text-emerald-900">
                            {flash.success}
                        </div>
                    )}

                    {flash?.error && (
                        <div className="glass-elevated rounded-2xl border-rose-500/25 bg-rose-50/80 px-4 py-3 text-sm font-medium text-rose-900">
                            {flash.error}
                        </div>
                    )}

                    <main className="flex-1">{children}</main>
                </div>
            </div>
        </div>
    );
}
