import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Dashboard({
    stats,
    participationByClass = [],
    recentVotes = [],
    statusPemilihan,
}) {
    const isOpen = statusPemilihan === 'dibuka';
    const partisipasi = Number(stats?.partisipasi ?? 0);
    const [hoveredClass, setHoveredClass] = useState(null);

    const maxClassTotal = Math.max(
        1,
        ...participationByClass.map((item) => item.total)
    );

    const rfidPct =
        stats.total_pemilih > 0
            ? Math.round((stats.rfid_terdaftar / stats.total_pemilih) * 100)
            : 0;

    return (
        <AdminLayout title="Dashboard">
            <Head title="Dashboard Panitia" />

            <div className="space-y-5">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Ringkasan Pemilihan
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Pantau partisipasi pemilih dan kesiapan data secara langsung.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/admin/pengaturan"
                            className="glass-panel rounded-xl px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:bg-white/80"
                        >
                            {isOpen ? 'Tutup Pemilihan' : 'Buka Pemilihan'}
                        </Link>
                        <Link
                            href="/admin/hasil"
                            className="rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
                        >
                            Lihat Quick Count
                        </Link>
                    </div>
                </div>

                {/* Primary Participation Panel */}
                <section className="glass-panel rounded-3xl p-6 sm:p-7">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="text-sm font-medium text-slate-600">
                                Tingkat Partisipasi
                            </div>
                            <div className="mt-1 text-4xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-5xl">
                                {partisipasi.toFixed(2)}%
                            </div>
                            <p className="mt-2 text-sm text-slate-600">
                                <span className="font-medium text-slate-900 tabular-nums">
                                    {stats.sudah_memilih}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-slate-900 tabular-nums">
                                    {stats.total_pemilih}
                                </span>{' '}
                                pemilih terdaftar telah menggunakan hak pilihnya.
                            </p>
                        </div>

                        <div className="w-full max-w-xs space-y-2">
                            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                                <span>Progres Suara Masuk</span>
                                <span className="tabular-nums text-slate-900">{partisipasi.toFixed(0)}%</span>
                            </div>
                            <div className="h-3 overflow-hidden rounded-full bg-slate-900/8 p-0.5">
                                <div
                                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                    style={{ width: `${Math.min(100, Math.max(0, partisipasi))}%` }}
                                />
                            </div>
                            <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                                <span>{stats.total_kandidat} kandidat</span>
                                <span>{isOpen ? 'Bilik suara aktif' : 'Bilik suara terkunci'}</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Metrics Strip */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="glass-panel rounded-2xl p-5">
                        <div className="text-sm text-slate-600">Total Pemilih</div>
                        <div className="mt-2 text-3xl font-semibold text-slate-900 tabular-nums">
                            {stats.total_pemilih}
                        </div>
                    </div>
                    <div className="glass-panel rounded-2xl p-5">
                        <div className="text-sm text-slate-600">Sudah Memilih</div>
                        <div className="mt-2 text-3xl font-semibold text-emerald-700 tabular-nums">
                            {stats.sudah_memilih}
                        </div>
                    </div>
                    <div className="glass-panel rounded-2xl p-5">
                        <div className="text-sm text-slate-600">Belum Memilih</div>
                        <div className="mt-2 text-3xl font-semibold text-slate-900 tabular-nums">
                            {stats.belum_memilih}
                        </div>
                    </div>
                    <div className="glass-panel rounded-2xl p-5">
                        <div className="text-sm text-slate-600">Total Suara Masuk</div>
                        <div className="mt-2 text-3xl font-semibold text-blue-700 tabular-nums">
                            {stats.total_suara}
                        </div>
                    </div>
                </section>

                {/* Bar Chart + Secondary Cards */}
                <section className="grid gap-5 lg:grid-cols-3">
                    {/* Bar Chart: Partisipasi per Kelas */}
                    <div className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-2">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">
                                    Grafik Pemilih per Kelas
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Perbandingan siswa yang sudah memilih dan belum memilih di tiap kelas.
                                </p>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                                    Sudah memilih
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-sm bg-slate-900/15" />
                                    Belum memilih
                                </span>
                            </div>
                        </div>

                        {participationByClass.length === 0 ? (
                            <div className="flex h-52 items-center justify-center text-sm text-slate-500">
                                Belum ada data pemilih untuk ditampilkan.
                            </div>
                        ) : (
                            <div className="mt-6">
                                <div className="grid h-56 grid-cols-2 items-end gap-4 sm:grid-cols-4">
                                    {participationByClass.map((item) => {
                                        const votedHeight = (item.sudah_memilih / maxClassTotal) * 100;
                                        const pendingHeight = (item.belum_memilih / maxClassTotal) * 100;
                                        const active = hoveredClass === item.kelas;

                                        return (
                                            <div
                                                key={item.kelas}
                                                onMouseEnter={() => setHoveredClass(item.kelas)}
                                                onMouseLeave={() => setHoveredClass(null)}
                                                className={`flex h-full flex-col justify-end rounded-2xl p-2.5 transition ${
                                                    active ? 'bg-white/55' : ''
                                                }`}
                                            >
                                                <div className="mb-2 text-center text-xs font-medium text-slate-700 tabular-nums">
                                                    {item.sudah_memilih}/{item.total}{' '}
                                                    <span className="text-slate-500">({item.persentase}%)</span>
                                                </div>
                                                <div className="flex h-36 items-end justify-center gap-2">
                                                    <div className="flex h-full w-6 items-end">
                                                        <div
                                                            className="w-full rounded-t-lg bg-blue-600 transition-all duration-500"
                                                            style={{ height: `${Math.max(item.sudah_memilih > 0 ? 8 : 0, votedHeight)}%` }}
                                                            title={`Sudah memilih: ${item.sudah_memilih}`}
                                                        />
                                                    </div>
                                                    <div className="flex h-full w-6 items-end">
                                                        <div
                                                            className="w-full rounded-t-lg bg-slate-900/15 transition-all duration-500"
                                                            style={{ height: `${Math.max(item.belum_memilih > 0 ? 8 : 0, pendingHeight)}%` }}
                                                            title={`Belum memilih: ${item.belum_memilih}`}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="mt-2.5 truncate text-center text-xs font-medium text-slate-800">
                                                    {item.kelas}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: RFID Readiness & Recent Activity */}
                    <div className="flex flex-col gap-5">
                        {/* Card: Kesiapan RFID & Token */}
                        <div className="glass-panel rounded-3xl p-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-base font-semibold text-slate-900">
                                    Kesiapan Kartu RFID
                                </h2>
                                <Link
                                    href="/admin/pemilih"
                                    className="text-xs font-medium text-blue-600 hover:underline"
                                >
                                    Kelola
                                </Link>
                            </div>
                            <div className="mt-4 flex items-baseline justify-between">
                                <div className="text-3xl font-semibold text-slate-900 tabular-nums">
                                    {stats.rfid_terdaftar ?? 0}
                                </div>
                                <div className="text-xs text-slate-500 tabular-nums">
                                    {rfidPct}% dari {stats.total_pemilih} pemilih
                                </div>
                            </div>
                            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-900/8">
                                <div
                                    className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                                    style={{ width: `${rfidPct}%` }}
                                />
                            </div>
                            <div className="mt-3 flex justify-between text-xs text-slate-600 tabular-nums">
                                <span>RFID terdaftar: {stats.rfid_terdaftar ?? 0}</span>
                                <span>Hanya token: {stats.hanya_token ?? 0}</span>
                            </div>
                        </div>

                        {/* Card: Aktivitas Suara Masuk Terbaru */}
                        <div className="glass-panel flex-1 rounded-3xl p-6">
                            <h2 className="text-base font-semibold text-slate-900">
                                Suara Masuk Terbaru
                            </h2>
                            {recentVotes.length === 0 ? (
                                <p className="mt-4 text-sm text-slate-500">
                                    Belum ada suara yang masuk.
                                </p>
                            ) : (
                                <ul className="mt-3.5 divide-y divide-slate-900/6">
                                    {recentVotes.map((vote) => (
                                        <li
                                            key={vote.id}
                                            className="flex items-center justify-between py-2.5 text-sm"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                                <span className="font-medium text-slate-800">
                                                    Pemilih {vote.kelas}
                                                </span>
                                            </div>
                                            <span className="text-xs text-slate-500 tabular-nums">
                                                {vote.waktu}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
