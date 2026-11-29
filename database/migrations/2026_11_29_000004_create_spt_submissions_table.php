<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('spt_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('spt_client_id', 64);
            $table->string('case_id', 64);
            $table->string('case_title');
            $table->string('wp_nama');
            $table->string('wp_npwp', 32);
            $table->string('jenis', 32);
            $table->string('masa_pajak', 32);
            $table->unsignedSmallInteger('tahun_pajak')->default(2026);
            $table->string('status', 32);
            $table->bigInteger('pajak_terutang')->default(0);
            $table->bigInteger('kurang_bayar')->default(0);
            $table->string('metode_pelunasan', 32)->nullable();
            $table->string('bpe_nomor', 64)->nullable();
            $table->string('ntpn', 64)->nullable();
            $table->string('tanggal_lapor', 32)->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'spt_client_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('spt_submissions');
    }
};
