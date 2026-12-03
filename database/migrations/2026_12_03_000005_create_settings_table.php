<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->enum('status_pemilihan', ['dibuka', 'ditutup'])->default('ditutup');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
