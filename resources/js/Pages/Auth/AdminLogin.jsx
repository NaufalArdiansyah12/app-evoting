import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function AdminLogin() {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login-admin');
    };

    return (
        <>
            <Head title="Masuk Panitia" />
            <div className="liquid-canvas flex min-h-screen items-center justify-center p-4 sm:p-6">
                <div className="glass-elevated w-full max-w-md rounded-3xl p-7 sm:p-9">
                    <div className="mb-7 flex items-center justify-between border-b border-slate-900/8 pb-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-xs font-semibold text-white shadow-sm">
                                EV
                            </div>
                            <div>
                                <div className="text-base font-semibold tracking-tight text-slate-900">
                                    E-Voting
                                </div>
                                <div className="text-xs text-slate-500">Panel Panitia Pemilihan</div>
                            </div>
                        </div>
                        <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-900/8">
                            Admin
                        </span>
                    </div>

                    <div className="mb-6">
                        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                            Masuk ke Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Kelola kandidat, daftar pemilih, dan jalannya pemilihan.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="username" className="block text-sm font-medium text-slate-700">
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                autoFocus
                                autoComplete="username"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
                                placeholder="Masukkan username panitia"
                            />
                            {errors.username && (
                                <p className="text-xs font-medium text-rose-600">{errors.username}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                    Password
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="text-xs font-medium text-slate-500 transition hover:text-slate-800"
                                >
                                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                                </button>
                            </div>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
                                placeholder="Masukkan password"
                            />
                            {errors.password && (
                                <p className="text-xs font-medium text-rose-600">{errors.password}</p>
                            )}
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Memproses...' : 'Masuk'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
