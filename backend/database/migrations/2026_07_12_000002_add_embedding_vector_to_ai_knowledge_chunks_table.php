<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ai_knowledge_chunks', function (Blueprint $table) {
            $table->json('embedding_vector')->nullable()->after('embedding_status');
            $table->string('embedding_model')->nullable()->after('embedding_vector');
            $table->timestamp('embedded_at')->nullable()->after('embedding_model');
        });
    }

    public function down(): void
    {
        Schema::table('ai_knowledge_chunks', function (Blueprint $table) {
            $table->dropColumn(['embedding_vector', 'embedding_model', 'embedded_at']);
        });
    }
};
