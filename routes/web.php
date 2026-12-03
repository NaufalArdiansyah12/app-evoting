<?php

use App\Http\Controllers\Admin\CandidateController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ResultController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\VoterController;
use App\Http\Controllers\Auth\AdminAuthController;
use App\Http\Controllers\Auth\VoterAuthController;
use App\Http\Controllers\Voter\VoteController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Voter Auth & Voting Booth Routes
|--------------------------------------------------------------------------
*/
Route::get('/', [VoterAuthController::class, 'showLogin'])->name('voter.login');
Route::get('/login-pemilih', [VoterAuthController::class, 'showLogin'])->name('voter.login.alias');
Route::post('/login-pemilih', [VoterAuthController::class, 'loginToken'])->name('voter.login.token');
Route::post('/login-rfid', [VoterAuthController::class, 'loginRfid'])->name('voter.login.rfid');
Route::post('/pemilih/logout', [VoterAuthController::class, 'logout'])->name('voter.logout');

Route::middleware('voter.auth')->prefix('pemilih')->group(function () {
    Route::get('/kandidat', [VoteController::class, 'index'])->name('voter.ballot');
    Route::post('/simpan-suara', [VoteController::class, 'store'])->name('voter.vote.store');
});

/*
|--------------------------------------------------------------------------
| Admin Auth & Management Routes
|--------------------------------------------------------------------------
*/
Route::get('/login-admin', [AdminAuthController::class, 'showLogin'])->name('admin.login');
Route::post('/login-admin', [AdminAuthController::class, 'login'])->name('admin.login.store');
Route::post('/admin/logout', [AdminAuthController::class, 'logout'])->name('admin.logout');

Route::middleware('admin.auth')->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/kandidat', [CandidateController::class, 'index'])->name('candidates.index');
    Route::post('/kandidat', [CandidateController::class, 'store'])->name('candidates.store');
    Route::put('/kandidat/{candidate}', [CandidateController::class, 'update'])->name('candidates.update');
    Route::delete('/kandidat/{candidate}', [CandidateController::class, 'destroy'])->name('candidates.destroy');

    Route::get('/pemilih', [VoterController::class, 'index'])->name('voters.index');
    Route::post('/pemilih', [VoterController::class, 'store'])->name('voters.store');
    Route::put('/pemilih/{voter}', [VoterController::class, 'update'])->name('voters.update');
    Route::delete('/pemilih/{voter}', [VoterController::class, 'destroy'])->name('voters.destroy');
    Route::post('/pemilih/buat-token', [VoterController::class, 'generateToken'])->name('voters.token.generate');
    Route::post('/pemilih/{voter}/buat-token', [VoterController::class, 'regenerateVoterToken'])->name('voters.token.regenerate');
    Route::post('/pemilih/{voter}/rfid', [VoterController::class, 'registerRfid'])->name('voters.rfid');

    Route::get('/pengaturan', [SettingController::class, 'index'])->name('settings.index');
    Route::post('/pengaturan', [SettingController::class, 'update'])->name('settings.update');
    Route::post('/pengaturan/reset-suara', [SettingController::class, 'resetVotes'])->name('settings.reset');

    Route::get('/hasil', [ResultController::class, 'index'])->name('results.index');
});
