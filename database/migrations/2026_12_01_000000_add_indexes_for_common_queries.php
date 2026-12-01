<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** PostgreSQL tidak otomatis mengindeks foreign key. Kolom ini dipakai di hak lihat, daftar, dan antrean. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->index(['division_id', 'status']);
            $table->index(['submitted_by', 'updated_at']);
            $table->index('category_id');
        });
        Schema::table('document_logs', function (Blueprint $table) {
            $table->index(['document_id', 'user_id']);
            $table->index(['user_id', 'aksi', 'created_at']);
        });
    }

    public function down(): void
    {
        // MySQL memakai indeks ini untuk foreign key, jadi indeks tunggal dibuat dulu sebelum yang gabungan dihapus.
        Schema::table('documents', function (Blueprint $table) {
            $table->index('division_id');
            $table->index('submitted_by');
            $table->dropIndex(['division_id', 'status']);
            $table->dropIndex(['submitted_by', 'updated_at']);
        });
        Schema::table('document_logs', function (Blueprint $table) {
            $table->index('document_id');
            $table->index('user_id');
            $table->dropIndex(['document_id', 'user_id']);
            $table->dropIndex(['user_id', 'aksi', 'created_at']);
        });
    }
};
