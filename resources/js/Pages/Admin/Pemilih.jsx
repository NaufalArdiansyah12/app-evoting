import { Head, router, useForm } from '@inertiajs/react';
import { useMemo, useRef, useState } from 'react';
import { IconClose, IconPlus, IconRfid } from '../../Components/Icons';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Pemilih({ voters }) {
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [generatingToken, setGeneratingToken] = useState(false);

    const [rfidModalVoter, setRfidModalVoter] = useState(null);
    const rfidInputRef = useRef(null);

    const voterForm = useForm({
        nama: '',
        kelas: '',
        token: '',
        rfid_uid: '',
    });

    const rfidForm = useForm({
        rfid_uid: '',
    });

    const filteredVoters = useMemo(() => {
        const q = search.trim().toLowerCase();
        return voters.filter((voter) => {
            if (filterStatus === 'voted' && voter.status_memilih !== 1) return false;
            if (filterStatus === 'pending' && voter.status_memilih !== 0) return false;
            if (!q) return true;
            return (
                voter.nama.toLowerCase().includes(q) ||
                voter.kelas.toLowerCase().includes(q) ||
                voter.token.toLowerCase().includes(q) ||
                (voter.rfid_uid && voter.rfid_uid.toLowerCase().includes(q))
            );
        });
    }, [voters, search, filterStatus]);

    const openCreate = () => {
        setEditing(null);
        voterForm.reset();
        voterForm.clearErrors();
        setFormOpen(true);
    };

    const openEdit = (voter) => {
        setEditing(voter);
        voterForm.clearErrors();
        voterForm.setData({
            nama: voter.nama,
            kelas: voter.kelas,
            token: voter.token,
            rfid_uid: voter.rfid_uid ?? '',
        });
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditing(null);
    };

    const handleGenerateToken = async () => {
        setGeneratingToken(true);
        try {
            const xsrfMatch = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const xsrfToken = xsrfMatch ? decodeURIComponent(xsrfMatch[1]) : '';
            const response = await fetch('/admin/pemilih/buat-token', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': xsrfToken,
                },
            });
            if (response.ok) {
                const json = await response.json();
                voterForm.setData('token', json.token);
            }
        } finally {
            setGeneratingToken(false);
        }
    };

    const handleSubmitVoter = (e) => {
        e.preventDefault();
        if (editing) {
            voterForm.put(`/admin/pemilih/${editing.id}`, {
                onSuccess: () => closeForm(),
            });
            return;
        }
        voterForm.post('/admin/pemilih', {
            onSuccess: () => closeForm(),
        });
    };

    const openRfidModal = (voter) => {
        setRfidModalVoter(voter);
        rfidForm.clearErrors();
        rfidForm.setData('rfid_uid', voter.rfid_uid ?? '');
        setTimeout(() => rfidInputRef.current?.focus(), 50);
    };

    const handleSubmitRfid = (e) => {
        e.preventDefault();
        if (!rfidModalVoter) return;
        rfidForm.post(`/admin/pemilih/${rfidModalVoter.id}/rfid`, {
            onSuccess: () => setRfidModalVoter(null),
        });
    };

    const handleDelete = (voter) => {
        if (!window.confirm(`Hapus data pemilih "${voter.nama}"?`)) return;
        router.delete(`/admin/pemilih/${voter.id}`);
    };

    return (
        <AdminLayout title="Pemilih">
            <Head title="Manajemen Pemilih" />

            <div className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Daftar Pemilih
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Kelola token unik, pendaftaran kartu RFID, dan status hak pilih siswa.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
                    >
                        <IconPlus className="h-4 w-4" />
                        <span>Tambah Pemilih</span>
                    </button>
                </div>

                {/* Filter & Search Bar */}
                <div className="glass-panel flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama, kelas, token, atau UID RFID..."
                        className="glass-input w-full rounded-xl px-3.5 py-2 text-sm sm:max-w-xs"
                    />
                    <div className="flex items-center gap-1.5">
                        {[
                            { id: 'all', label: 'Semua' },
                            { id: 'pending', label: 'Belum Memilih' },
                            { id: 'voted', label: 'Sudah Memilih' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setFilterStatus(tab.id)}
                                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                                    filterStatus === tab.id
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Voters Table */}
                <div className="glass-panel overflow-hidden rounded-3xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-900/8 text-xs font-medium text-slate-500">
                                    <th className="px-5 py-3.5">Nama</th>
                                    <th className="px-4 py-3.5">Kelas</th>
                                    <th className="px-4 py-3.5">Token</th>
                                    <th className="px-4 py-3.5">Kartu RFID</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900/6">
                                {filteredVoters.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-5 py-10 text-center text-sm text-slate-500">
                                            Tidak ada data pemilih yang cocok.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredVoters.map((voter) => (
                                        <tr key={voter.id} className="transition hover:bg-white/40">
                                            <td className="px-5 py-3.5 font-medium text-slate-900">
                                                {voter.nama}
                                            </td>
                                            <td className="px-4 py-3.5 text-slate-600">{voter.kelas}</td>
                                            <td className="px-4 py-3.5">
                                                <span className="inline-flex rounded-lg bg-slate-900/6 px-2.5 py-1 font-mono text-xs font-medium text-slate-800">
                                                    {voter.token}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <button
                                                    type="button"
                                                    onClick={() => openRfidModal(voter)}
                                                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                                                        voter.rfid_uid
                                                            ? 'bg-blue-600/10 text-blue-700 hover:bg-blue-600/15'
                                                            : 'bg-white/70 text-slate-600 ring-1 ring-slate-900/8 hover:bg-white'
                                                    }`}
                                                >
                                                    <IconRfid className="h-3.5 w-3.5" />
                                                    <span>{voter.rfid_uid ?? 'Scan RFID'}</span>
                                                </button>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        voter.status_memilih === 1
                                                            ? 'bg-emerald-500/12 text-emerald-800'
                                                            : 'bg-slate-900/6 text-slate-600'
                                                    }`}
                                                >
                                                    {voter.status_memilih === 1 ? 'Sudah memilih' : 'Belum memilih'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(voter)}
                                                        className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white/80"
                                                    >
                                                        Ubah
                                                    </button>
                                                    {voter.status_memilih === 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(voter)}
                                                            className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-500/10"
                                                        >
                                                            Hapus
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Tambah / Edit Pemilih */}
            {formOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-md" onClick={closeForm} />
                    <div className="glass-elevated relative z-10 w-full max-w-lg rounded-3xl p-6 sm:p-7">
                        <div className="mb-5 flex items-start justify-between border-b border-slate-900/8 pb-4">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                    {editing ? 'Ubah Data Pemilih' : 'Tambah Pemilih'}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Atur identitas siswa, token akses, atau UID kartu RFID.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeForm}
                                className="rounded-xl p-2 text-slate-500 transition hover:bg-white/80 hover:text-slate-800"
                                aria-label="Tutup modal"
                            >
                                <IconClose />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitVoter} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="space-y-1.5 sm:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700">Nama Siswa</label>
                                    <input
                                        type="text"
                                        value={voterForm.data.nama}
                                        onChange={(e) => voterForm.setData('nama', e.target.value)}
                                        className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                        placeholder="Masukkan nama lengkap siswa"
                                        required
                                    />
                                    {voterForm.errors.nama && (
                                        <p className="text-xs text-rose-600">{voterForm.errors.nama}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700">Kelas</label>
                                    <input
                                        type="text"
                                        value={voterForm.data.kelas}
                                        onChange={(e) => voterForm.setData('kelas', e.target.value)}
                                        className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                                        placeholder="XII RPL 1"
                                        required
                                    />
                                    {voterForm.errors.kelas && (
                                        <p className="text-xs text-rose-600">{voterForm.errors.kelas}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-slate-700">
                                    Token Unik {!editing && '(kosongkan untuk otomatis)'}
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={voterForm.data.token}
                                        onChange={(e) => voterForm.setData('token', e.target.value)}
                                        className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm"
                                        placeholder="EV001A"
                                        required={Boolean(editing)}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleGenerateToken}
                                        disabled={generatingToken}
                                        className="shrink-0 rounded-xl bg-white/85 px-3.5 py-2.5 text-xs font-medium text-slate-800 ring-1 ring-slate-900/10 transition hover:bg-white"
                                    >
                                        {generatingToken ? '...' : 'Generate Token'}
                                    </button>
                                </div>
                                {voterForm.errors.token && (
                                    <p className="text-xs text-rose-600">{voterForm.errors.token}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-slate-700">
                                    UID RFID (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={voterForm.data.rfid_uid}
                                    onChange={(e) => voterForm.setData('rfid_uid', e.target.value)}
                                    className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm"
                                    placeholder="Tempelkan kartu atau ketik UID"
                                />
                                {voterForm.errors.rfid_uid && (
                                    <p className="text-xs text-rose-600">{voterForm.errors.rfid_uid}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2.5 border-t border-slate-900/8 pt-4">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-900/6"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={voterForm.processing}
                                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
                                >
                                    {voterForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Scan Kartu RFID */}
            {rfidModalVoter && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="fixed inset-0 bg-slate-900/20 backdrop-blur-md"
                        onClick={() => setRfidModalVoter(null)}
                    />
                    <div className="glass-elevated relative z-10 w-full max-w-sm rounded-3xl p-6">
                        <div className="mb-4 flex items-start justify-between border-b border-slate-900/8 pb-3.5">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700">
                                    <IconRfid className="h-4 w-4" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">Scan Kartu RFID</h2>
                                    <p className="text-xs text-slate-500">{rfidModalVoter.nama}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setRfidModalVoter(null)}
                                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white/80"
                                aria-label="Tutup modal"
                            >
                                <IconClose />
                            </button>
                        </div>

                        <p className="mb-4 text-sm text-slate-600">
                            Tempelkan kartu RFID pada reader atau ketik UID secara manual untuk simulasi.
                        </p>

                        <form onSubmit={handleSubmitRfid} className="space-y-4">
                            <div>
                                <input
                                    ref={rfidInputRef}
                                    type="text"
                                    autoFocus
                                    value={rfidForm.data.rfid_uid}
                                    onChange={(e) => rfidForm.setData('rfid_uid', e.target.value)}
                                    placeholder="Menunggu scan kartu RFID..."
                                    className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm"
                                />
                                {rfidForm.errors.rfid_uid && (
                                    <p className="mt-1.5 text-xs text-rose-600">{rfidForm.errors.rfid_uid}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-slate-900/8 pt-3.5">
                                <button
                                    type="button"
                                    onClick={() => setRfidModalVoter(null)}
                                    className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-900/6"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={rfidForm.processing}
                                    className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
                                >
                                    {rfidForm.processing ? 'Menyimpan...' : 'Simpan UID'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
