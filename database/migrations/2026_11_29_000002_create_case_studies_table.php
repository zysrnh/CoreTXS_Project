<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('case_studies', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 64)->unique();
            $table->string('judul');
            $table->string('badge', 64)->default('Studi kasus');
            $table->text('deskripsi');
            $table->string('fokus_materi')->default('');
            $table->string('initial_mode', 16)->default('BADAN');
            $table->bigInteger('initial_deposit')->default(0);
            $table->json('profile_json');
            $table->json('seed_invoices_json');
            $table->json('seed_bupots_json');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('case_studies');
    }
};
