<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sandbox_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->unique()->constrained('students')->cascadeOnDelete();
            $table->string('case_id', 64);
            $table->string('case_title');
            $table->string('active_role', 16)->default('BADAN');
            $table->bigInteger('deposit_balance')->default(0);
            $table->unsignedTinyInteger('mission_completed')->default(0);
            $table->json('state_json');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sandbox_sessions');
    }
};
