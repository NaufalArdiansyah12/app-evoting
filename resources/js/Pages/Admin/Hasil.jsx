import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { IconLock } from '../../Components/Icons';
import AdminLayout from '../../Layouts/AdminLayout';

const CHART_COLORS = ['#2563EB', '#059669', '#0F172A', '#6366F1', '#0891B2', '#D97706'];

export default function Hasil({ locked, totalVotes, winner, results }) {
    const [hoveredId, setHoveredId] = useState(null);

    if (locked) {
        return (
            <AdminLayout title="Quick Count">
                <Head title="Quick Count Terkunci" />

                <div className="flex min-h-[60vh] items-center justify-center">
                    <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900/8 text-slate-700">
                            <IconLock />
                        </div>
                        <h1 className="mt-4 text-lg font-semibold text-slate-900">
                            Quick Count masih terkunci
                        </h1>
                        <p className="mt-2 text-sm text-slate-600">
                            Perolehan suara dan grafik hasil baru dapat dilihat setelah pemilihan ditutup pada menu Pengaturan.
                        </p>
                        <Link
                            href="/admin/pengaturan"
                            className="mt-5 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
                        >
                            Buka Pengaturan
                        </Link>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    // Build SVG Donut arcs
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return (
        <AdminLayout title="Quick Count">
            <Head title="Quick Count Hasil Pemilihan" />

            <div className="space-y-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Hasil Pemilihan (Quick Count)
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Total <span className="font-medium text-slate-900 tabular-nums">{totalVotes}</span> suara sah tercatat.
                        </p>
                    </div>
                </div>

                {/* Winner Spotlight */}
                {winner && (
                    <section className="glass-elevated rounded-3xl p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                                {winner.foto ? (
                                    <img
                                        src={`/${winner.foto}`}
                                        alt={winner.nama}
                                        className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/12 text-lg font-semibold text-blue-700">
                                        {winner.nama.slice(0, 2).toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <span className="inline-flex rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                                        Perolehan Tertinggi
                                    </span>
                                    <h2 className="mt-1.5 text-xl font-semibold text-slate-900">
                                        No. {winner.nomor_urut} — {winner.nama}
                                    </h2>
                                    <p className="text-sm text-slate-600">{winner.kelas}</p>
                                </div>
                            </div>
                            <div className="text-left sm:text-right">
                                <div className="text-3xl font-semibold text-slate-900 tabular-nums">
                                    {Number(winner.percentage).toFixed(2)}%
                                </div>
                                <div className="text-sm text-slate-600 tabular-nums">
                                    {winner.votes_count} suara
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {results.length === 0 ? (
                    <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-500">
                        Belum ada data kandidat.
                    </div>
                ) : (
                    <div className="grid gap-5 lg:grid-cols-3">
                        {/* Bar Breakdown */}
                        <section className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-2">
                            <h3 className="text-base font-semibold text-slate-900">
                                Perolehan Suara per Kandidat
                            </h3>
                            <div className="space-y-4">
                                {results.map((item, idx) => {
                                    const color = CHART_COLORS[idx % CHART_COLORS.length];
                                    const isHovered = hoveredId === item.id;
                                    return (
                                        <div
                                            key={item.id}
                                            onMouseEnter={() => setHoveredId(item.id)}
                                            onMouseLeave={() => setHoveredId(null)}
                                            className={`rounded-2xl p-3 transition ${
                                                isHovered ? 'bg-white/65' : 'bg-transparent'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-3 text-sm">
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <span
                                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                                        style={{ backgroundColor: color }}
                                                    />
                                                    <span className="truncate font-medium text-slate-900">
                                                        No. {item.nomor_urut} {item.nama}
                                                    </span>
                                                    <span className="hidden text-xs text-slate-500 sm:inline">
                                                        {item.kelas}
                                                    </span>
                                                </div>
                                                <div className="shrink-0 text-right tabular-nums">
                                                    <span className="font-semibold text-slate-900">
                                                        {item.votes_count}
                                                    </span>{' '}
                                                    <span className="text-xs text-slate-500">
                                                        ({Number(item.percentage).toFixed(2)}%)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-900/6">
                                                <div
                                                    className="h-full rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                                                        backgroundColor: color,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* SVG Donut Chart */}
                        <section className="glass-panel flex flex-col items-center justify-between rounded-3xl p-6">
                            <h3 className="w-full text-left text-base font-semibold text-slate-900">
                                Proporsi Suara
                            </h3>

                            <div className="relative my-6 flex items-center justify-center">
                                <svg className="h-44 w-44 -rotate-90" viewBox="0 0 160 160">
                                    <circle
                                        cx="80"
                                        cy="80"
                                        r={radius}
                                        fill="none"
                                        stroke="rgba(15, 23, 42, 0.06)"
                                        strokeWidth="18"
                                    />
                                    {totalVotes > 0 &&
                                        results.map((item, idx) => {
                                            const pct = item.votes_count / totalVotes;
                                            const dash = pct * circumference;
                                            const offset = -cumulative * circumference;
                                            cumulative += pct;
                                            const color = CHART_COLORS[idx % CHART_COLORS.length];
                                            const active = hoveredId === item.id;

                                            return (
                                                <circle
                                                    key={item.id}
                                                    cx="80"
                                                    cy="80"
                                                    r={radius}
                                                    fill="none"
                                                    stroke={color}
                                                    strokeWidth={active ? '22' : '18'}
                                                    strokeDasharray={`${dash} ${circumference}`}
                                                    strokeDashoffset={offset}
                                                    className="cursor-pointer transition-all duration-200"
                                                    onMouseEnter={() => setHoveredId(item.id)}
                                                    onMouseLeave={() => setHoveredId(null)}
                                                />
                                            );
                                        })}
                                </svg>
                                <div className="absolute text-center">
                                    <div className="text-2xl font-semibold text-slate-900 tabular-nums">
                                        {totalVotes}
                                    </div>
                                    <div className="text-xs text-slate-500">Total suara</div>
                                </div>
                            </div>

                            <div className="w-full space-y-1.5 border-t border-slate-900/8 pt-4">
                                {results.map((item, idx) => {
                                    const color = CHART_COLORS[idx % CHART_COLORS.length];
                                    return (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between text-xs"
                                        >
                                            <div className="flex items-center gap-2 truncate text-slate-700">
                                                <span
                                                    className="h-2 w-2 shrink-0 rounded-full"
                                                    style={{ backgroundColor: color }}
                                                />
                                                <span className="truncate">No. {item.nomor_urut} {item.nama}</span>
                                            </div>
                                            <span className="font-medium text-slate-900 tabular-nums">
                                                {Number(item.percentage).toFixed(1)}%
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
