<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\Candidate;
use App\Models\Setting;
use App\Models\Vote;
use App\Models\Voter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EvotingBackendTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.ensure_pages_exist' => false]);
        $this->withoutVite();

        Admin::create([
            'username' => 'admin',
            'password' => Hash::make('secret123'),
        ]);

        Setting::create([
            'id' => 1,
            'status_pemilihan' => 'ditutup',
        ]);
    }

    public function test_admin_routes_require_authentication_and_login_works(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/login-admin');
        $this->get('/admin/kandidat')->assertRedirect('/login-admin');
        $this->get('/admin/pemilih')->assertRedirect('/login-admin');
        $this->get('/admin/pengaturan')->assertRedirect('/login-admin');
        $this->get('/admin/hasil')->assertRedirect('/login-admin');

        $this->post('/login-admin', [
            'username' => 'admin',
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('username');

        $this->post('/login-admin', [
            'username' => 'admin',
            'password' => 'secret123',
        ])->assertRedirect('/admin/dashboard');

        $this->get('/admin/dashboard')->assertOk();

        $this->post('/admin/logout')->assertRedirect('/login-admin');
        $this->get('/admin/dashboard')->assertRedirect('/login-admin');
    }

    public function test_admin_can_manage_candidates_and_upload_photo(): void
    {
        $admin = Admin::first();
        $this->actingAs($admin, 'admins');

        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $photo = UploadedFile::fake()->createWithContent('kandidat1.png', $tinyPng);

        $this->post('/admin/kandidat', [
            'nomor_urut' => 1,
            'nama' => 'Budi Santoso',
            'kelas' => 'XII RPL 1',
            'visi' => 'Maju bersama',
            'misi' => 'Program kerja nyata',
            'foto' => $photo,
        ])->assertRedirect('/admin/kandidat');

        $candidate = Candidate::first();
        $this->assertNotNull($candidate);
        $this->assertNotNull($candidate->foto);
        $this->assertFileExists(public_path($candidate->foto));

        $this->delete("/admin/kandidat/{$candidate->id}")
            ->assertRedirect('/admin/kandidat');

        $this->assertDatabaseCount('candidates', 0);
        $this->assertFileDoesNotExist(public_path($candidate->foto));
    }

    public function test_admin_can_manage_voters_generate_token_and_register_rfid(): void
    {
        $admin = Admin::first();
        $this->actingAs($admin, 'admins');

        $tokenResponse = $this->postJson('/admin/pemilih/buat-token')
            ->assertOk()
            ->assertJsonStructure(['token']);

        $generatedToken = $tokenResponse->json('token');

        $this->post('/admin/pemilih', [
            'nama' => 'Siti Aminah',
            'kelas' => 'XI TKJ 2',
            'token' => $generatedToken,
        ])->assertRedirect('/admin/pemilih');

        $voter = Voter::first();
        $this->assertSame($generatedToken, $voter->token);
        $this->assertNull($voter->rfid_uid);

        $this->post("/admin/pemilih/{$voter->id}/rfid", [
            'rfid_uid' => 'RFID-998877',
        ])->assertRedirect();

        $this->assertDatabaseHas('voters', [
            'id' => $voter->id,
            'rfid_uid' => 'RFID-998877',
        ]);

        // Duplicate token or RFID must fail validation
        $this->post('/admin/pemilih', [
            'nama' => 'Siswa Lain',
            'kelas' => 'X RPL 1',
            'token' => $generatedToken,
            'rfid_uid' => 'RFID-998877',
        ])->assertSessionHasErrors(['token', 'rfid_uid']);
    }

    public function test_election_cannot_open_with_fewer_than_three_candidates(): void
    {
        $admin = Admin::first();
        $this->actingAs($admin, 'admins');

        $this->seedCandidates(2);

        $this->post('/admin/pengaturan', [
            'status_pemilihan' => 'dibuka',
        ])->assertSessionHas('error');

        $this->assertSame('ditutup', Setting::first()->status_pemilihan);

        $this->seedCandidates(1, 3);

        $this->post('/admin/pengaturan', [
            'status_pemilihan' => 'dibuka',
        ])->assertSessionHas('success');

        $this->assertSame('dibuka', Setting::first()->status_pemilihan);
    }

    public function test_voter_login_and_anti_double_voting_flow(): void
    {
        $this->seedCandidates(3);
        $candidate = Candidate::first();

        $voterToken = Voter::create([
            'nama' => 'Pemilih Token',
            'kelas' => 'XII RPL 1',
            'token' => 'EV1234',
            'rfid_uid' => null,
            'status_memilih' => 0,
        ]);

        $voterRfid = Voter::create([
            'nama' => 'Pemilih RFID',
            'kelas' => 'XII RPL 2',
            'token' => 'EV5678',
            'rfid_uid' => 'UID-001122',
            'status_memilih' => 0,
        ]);

        // Rejected while election is closed
        $this->post('/login-pemilih', ['token' => 'EV1234'])
            ->assertSessionHas('error', 'Pemilihan belum dibuka atau sudah ditutup.');

        $this->get('/pemilih/kandidat')->assertRedirect('/');

        // Open election
        Setting::first()->update(['status_pemilihan' => 'dibuka']);

        // Invalid token/RFID rejected
        $this->post('/login-pemilih', ['token' => 'INVALID'])
            ->assertSessionHas('error', 'Token atau Kartu RFID tidak terdaftar.');

        // Valid token login
        $this->post('/login-pemilih', ['token' => 'EV1234'])
            ->assertRedirect('/pemilih/kandidat')
            ->assertSessionHas('voter_id', $voterToken->id);

        // Vote once
        $this->post('/pemilih/simpan-suara', [
            'candidate_id' => $candidate->id,
        ])
            ->assertRedirect('/')
            ->assertSessionMissing('voter_id')
            ->assertSessionHas('success');

        $this->assertDatabaseHas('votes', [
            'voter_id' => $voterToken->id,
            'candidate_id' => $candidate->id,
        ]);
        $this->assertDatabaseHas('voters', [
            'id' => $voterToken->id,
            'status_memilih' => 1,
        ]);

        // Re-login with same token rejected
        $this->post('/login-pemilih', ['token' => 'EV1234'])
            ->assertSessionHas('error', 'Anda sudah menggunakan hak pilih.');

        // Valid RFID login & vote
        $this->post('/login-rfid', ['rfid_uid' => 'UID-001122'])
            ->assertRedirect('/pemilih/kandidat')
            ->assertSessionHas('voter_id', $voterRfid->id);

        $this->post('/pemilih/simpan-suara', [
            'candidate_id' => $candidate->id,
        ])->assertRedirect('/');

        $this->post('/login-rfid', ['rfid_uid' => 'UID-001122'])
            ->assertSessionHas('error', 'Anda sudah menggunakan hak pilih.');

        $this->assertSame(2, Vote::count());
    }

    public function test_dashboard_stats_and_quick_count_lock_behavior(): void
    {
        $admin = Admin::first();
        $this->actingAs($admin, 'admins');

        $this->seedCandidates(3);
        $candidates = Candidate::orderBy('nomor_urut')->get();

        Setting::first()->update(['status_pemilihan' => 'dibuka']);

        $v1 = Voter::create(['nama' => 'A', 'kelas' => 'XII', 'token' => 'T1', 'status_memilih' => 1]);
        $v2 = Voter::create(['nama' => 'B', 'kelas' => 'XII', 'token' => 'T2', 'status_memilih' => 1]);
        Voter::create(['nama' => 'C', 'kelas' => 'XII', 'token' => 'T3', 'status_memilih' => 0]);

        Vote::create(['voter_id' => $v1->id, 'candidate_id' => $candidates[0]->id, 'created_at' => now()]);
        Vote::create(['voter_id' => $v2->id, 'candidate_id' => $candidates[0]->id, 'created_at' => now()]);

        // Dashboard stats
        $this->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('stats.total_pemilih', 3)
                ->where('stats.sudah_memilih', 2)
                ->where('stats.belum_memilih', 1)
                ->where('stats.total_suara', 2)
                ->where('stats.partisipasi', 66.67)
            );

        // Quick count locked while election is open
        $this->get('/admin/hasil')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Hasil')
                ->where('locked', true)
                ->where('results', [])
                ->where('winner', null)
            );

        // Close election -> Quick count unlocked
        Setting::first()->update(['status_pemilihan' => 'ditutup']);

        $this->get('/admin/hasil')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Hasil')
                ->where('locked', false)
                ->where('totalVotes', 2)
                ->where('winner.id', $candidates[0]->id)
                ->where('results.0.votes_count', 2)
                ->where('results.0.percentage', 100)
            );
    }

    protected function tearDown(): void
    {
        File::deleteDirectory(public_path('uploads/kandidat'));
        parent::tearDown();
    }

    private function seedCandidates(int $count, int $startNomor = 1): void
    {
        for ($i = 0; $i < $count; $i++) {
            $num = $startNomor + $i;
            Candidate::create([
                'nomor_urut' => $num,
                'nama' => "Kandidat {$num}",
                'kelas' => 'XII RPL 1',
                'visi' => "Visi {$num}",
                'misi' => "Misi {$num}",
            ]);
        }
    }
}
