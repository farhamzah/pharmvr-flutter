<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('batch_training_cases', function (Blueprint $table) {
            $table->string('code', 48)->primary();
            $table->string('title', 100);
            $table->boolean('active')->default(false);
        });

        Schema::create('batch_training_runs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('case_code', 48);
            $table->foreign('case_code')->references('code')->on('batch_training_cases');
            $table->string('title', 100);
            $table->string('mode', 8);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('cohort_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('created_at');
        });

        Schema::create('batch_training_roles', function (Blueprint $table) {
            $table->foreignUuid('run_id')->constrained('batch_training_runs')->cascadeOnDelete();
            $table->string('role', 24);
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->primary(['run_id', 'role']);
        });

        Schema::create('batch_training_steps', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('run_id')->constrained('batch_training_runs')->cascadeOnDelete();
            $table->string('step', 24);
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->json('record');
            $table->timestamp('submitted_at');
            $table->unique(['run_id', 'step']);
        });

        DB::table('batch_training_cases')->insert([
            ['code' => 'tablet-order-v1', 'title' => 'Pesanan tablet · Pelulusan batch'],
            ['code' => 'tablet-hold-v1', 'title' => 'Pesanan tablet · Hasil di luar spesifikasi'],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('batch_training_steps');
        Schema::dropIfExists('batch_training_roles');
        Schema::dropIfExists('batch_training_runs');
        Schema::dropIfExists('batch_training_cases');
    }
};
