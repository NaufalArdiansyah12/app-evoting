import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { IconLock, IconRfid } from '../../Components/Icons';

export default function Login({ statusPemilihan }) {
    const { props } = usePage();
    const { flash } = props;

    const [mode, setMode] = useState('token'); // 'token' | 'rfid'
    const tokenInputRef = useRef(null);
    const rfidInputRef = useRef(null);

    const isOpen = statusPemilihan === 'dibuka';

    const tokenForm = useForm({
        token: '',
    });

    const rfidForm = useForm({
        rfid_uid: '',
    });

    useEffect(() => {
        if (mode === 'rfid') {
            rfidInputRef.current?.focus();
        } else {
            tokenInputRef.current?.focus();
        }
    }, [mode]);

    const handleTokenSubmit = (e) => {
        e.preventDefault();
        tokenForm.post('/login-pemilih');
    };

    const handleRfidSubmit = (e) => {
        e.preventDefault();
        rfidForm.post('/login-rfid', {
            onError: () => {
                rfidForm.reset('rfid_uid');
                rfidInputRef.current?.focus();
            },
            onFinish: () => {
                if (rfidForm.hasErrors) {
                    rfidInputRef.current?.focus();
                }
            },
        });
    };

    return (
        <div className="min-h-screen bg-white text-zinc-900 antialiased selection:bg-[#E11D2E] selection:text-white">
            <Head title="Masuk Pemilih — E-Voting" />

            <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col justify-between px-5 py-6 sm:px-10 sm:py-8">
                {/* Top Bar Matching Landing Page */}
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
                                Portal Autentikasi Pemilih (Token & RFID)
                            </div>
                        </div>
                    </div>

                    <div
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                            isOpen
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                        }`}
                    >
                        <span
                            className={`h-2 w-2 rounded-full ${
                                isOpen ? 'bg-emerald-500' : 'bg-zinc-400'
                            }`}
                        />
                        {isOpen ? 'Pemilihan dibuka' : 'Pemilihan ditutup'}
                    </div>
                </header>

                {/* Main Split Content */}
                <main className="animate-fade-up my-8 grid items-center gap-10 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E11D2E]">
                            Bilik Suara Digital
                        </span>
                        <h1 className="font-display text-5xl font-black uppercase leading-[0.92] tracking-tight text-zinc-900 sm:text-6xl lg:text-7xl">
                            Satu Siswa,
                            <br />
                            <span className="text-[#E11D2E]">Satu Suara.</span>
                        </h1>
                        <p className="max-w-lg text-sm leading-relaxed text-zinc-600 sm:text-base">
                            Silakan masuk menggunakan <strong className="text-zinc-900">Token Unik</strong> atau tempelkan{' '}
                            <strong className="text-zinc-900">Kartu RFID</strong> Anda untuk melihat daftar kandidat dan memberikan suara.
                        </p>

                        {!isOpen && (
                            <div className="inline-flex items-center gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-semibold text-zinc-700">
                                <IconLock className="h-4 w-4 shrink-0 text-zinc-500" />
                                <span>Pemilihan saat ini sedang ditutup oleh panitia.</span>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl sm:p-8">
                            {flash?.success && (
                                <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                                    {flash.success}
                                </div>
                            )}

                            {flash?.error && (
                                <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#E11D2E]">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E11D2E] text-xs font-extrabold text-white">
                                        !
                                    </span>
                                    <span>{flash.error}</span>
                                </div>
                            )}

                            <div className="mb-6 flex rounded-full border border-zinc-200 bg-zinc-50 p-1">
                                <button
                                    type="button"
                                    onClick={() => setMode('token')}
                                    className={`flex-1 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                                        mode === 'token'
                                            ? 'bg-[#E11D2E] text-white shadow-xs'
                                            : 'text-zinc-600 hover:text-zinc-900'
                                    }`}
                                >
                                    Login Token
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMode('rfid')}
                                    className={`flex-1 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                                        mode === 'rfid'
                                            ? 'bg-[#E11D2E] text-white shadow-xs'
                                            : 'text-zinc-600 hover:text-zinc-900'
                                    }`}
                                >
                                    Login RFID
                                </button>
                            </div>

                            {mode === 'token' ? (
                                <form onSubmit={handleTokenSubmit} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="voter-token"
                                            className="block text-sm font-semibold text-zinc-800"
                                        >
                                            Token Pemilih
                                        </label>
                                        <input
                                            id="voter-token"
                                            ref={tokenInputRef}
                                            type="text"
                                            value={tokenForm.data.token}
                                            onChange={(e) => tokenForm.setData('token', e.target.value)}
                                            placeholder="Masukkan token unik (mis. EV1004)"
                                            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 transition placeholder:font-sans placeholder:text-zinc-400 focus:border-[#E11D2E] focus:bg-white focus:outline-none focus:ring-3 focus:ring-red-500/15"
                                            required
                                        />
                                        {tokenForm.errors.token && (
                                            <p className="text-xs font-medium text-[#E11D2E]">
                                                {tokenForm.errors.token}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={tokenForm.processing || !isOpen}
                                        className="w-full rounded-xl bg-[#111111] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E11D2E] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                        {tokenForm.processing ? 'Memverifikasi...' : 'Masuk ke Bilik Suara'}
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleRfidSubmit} className="space-y-4">
                                    <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-700">
                                        <IconRfid className="h-5 w-5 shrink-0 text-[#E11D2E]" />
                                        <span>
                                            Tempelkan kartu RFID Anda pada reader, atau ketik UID secara manual lalu tekan Enter.
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="voter-rfid"
                                            className="block text-sm font-semibold text-zinc-800"
                                        >
                                            UID Kartu RFID
                                        </label>
                                        <input
                                            id="voter-rfid"
                                            ref={rfidInputRef}
                                            type="text"
                                            autoFocus
                                            value={rfidForm.data.rfid_uid}
                                            onChange={(e) => rfidForm.setData('rfid_uid', e.target.value)}
                                            placeholder="Menunggu scan kartu RFID..."
                                            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 transition placeholder:font-sans placeholder:text-zinc-400 focus:border-[#E11D2E] focus:bg-white focus:outline-none focus:ring-3 focus:ring-red-500/15"
                                            required
                                        />
                                        {rfidForm.errors.rfid_uid && (
                                            <p className="text-xs font-medium text-[#E11D2E]">
                                                {rfidForm.errors.rfid_uid}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={rfidForm.processing || !isOpen}
                                        className="w-full rounded-xl bg-[#111111] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E11D2E] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                        {rfidForm.processing ? 'Memverifikasi...' : 'Masuk dengan RFID'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </main>

                <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-4 text-xs text-zinc-500">
                    <span>Panitia Pemilihan Ketua Organisasi</span>
                    <span>1 Siswa = 1 Akun = 1 Suara</span>
                </footer>
            </div>
        </div>
    );
}
