<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('candidates', function (Blueprint $table) {
            $table->id();
            $table->integer('nomor_urut')->unique();
            $table->string('nama', 100);
            $table->string('kelas', 30);
            $table->string('foto', 255)->nullable();
            $table->text('visi');
            $table->text('misi');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('candidates');
    }
};
