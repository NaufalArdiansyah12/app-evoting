<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('voters', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100);
            $table->string('kelas', 30);
            $table->string('token', 50)->unique();
            $table->string('rfid_uid', 100)->nullable()->unique();
            $table->tinyInteger('status_memilih')->default(0)->comment('0 = Belum memilih, 1 = Sudah memilih');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('voters');
    }
};
