<?php

namespace Tests\Feature\Admin;

use App\Models\EducationContent;
use App\Models\AiKnowledgeChunk;
use App\Models\AiKnowledgeSource;
use App\Models\Permission;
use App\Models\Role;
use App\Models\TrainingModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class DocumentWebAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_document_library(): void
    {
        $admin = $this->makeContentAdmin();

        $module = TrainingModule::create([
            'title' => 'CPOB Dasar',
            'slug' => 'cpob-dasar',
            'description' => 'Modul CPOB dasar',
            'difficulty' => 'Beginner',
            'is_active' => true,
        ]);

        EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'SOP Line Clearance',
            'slug' => 'sop-line-clearance',
            'type' => 'document',
            'source_type' => 'upload',
            'category' => 'SOP',
            'level' => 'Beginner',
            'description' => 'Dokumen line clearance.',
            'file_url' => 'documents/sop-line-clearance.pdf',
            'is_active' => true,
        ]);

        EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'Panduan Sanitasi',
            'slug' => 'panduan-sanitasi',
            'type' => 'Document',
            'source_type' => 'external',
            'category' => 'Guide',
            'level' => 'Beginner',
            'description' => 'Dokumen sanitasi.',
            'file_url' => 'https://example.com/sanitasi.pdf',
            'is_active' => false,
        ]);

        $this->actingAs($admin)
            ->get('/admin/documents?search=Line&status=published&source_type=upload')
            ->assertOk()
            ->assertSee('SOP Line Clearance')
            ->assertDontSee('Panduan Sanitasi')
            ->assertSee('Preview Document');
    }

    public function test_admin_document_upload_requires_pdf_for_local_source(): void
    {
        $admin = $this->makeContentAdmin();

        $module = TrainingModule::create([
            'title' => 'CPOB Dasar',
            'slug' => 'cpob-dasar',
            'description' => 'Modul CPOB dasar',
            'difficulty' => 'Beginner',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->from('/admin/documents/create')
            ->post('/admin/documents', [
                'title' => 'Dokumen Word',
                'training_module_id' => $module->id,
                'category' => 'SOP',
                'level' => 'Beginner',
                'description' => 'Dokumen tidak valid.',
                'source_type' => 'upload',
                'document_file' => UploadedFile::fake()->create('invalid.docx', 100, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
                'is_active' => '1',
            ])
            ->assertRedirect('/admin/documents/create')
            ->assertSessionHasErrors('document_file');
    }

    public function test_admin_document_create_syncs_external_document_to_ai_knowledge_base(): void
    {
        $admin = $this->makeContentAdmin();

        $module = TrainingModule::create([
            'title' => 'CPOB Dasar',
            'slug' => 'cpob-dasar',
            'description' => 'Modul CPOB dasar',
            'difficulty' => 'Beginner',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post('/admin/documents', [
                'title' => 'Checklist Line Clearance',
                'training_module_id' => $module->id,
                'category' => 'SOP',
                'level' => 'Beginner',
                'description' => 'Checklist untuk memastikan area produksi bersih sebelum batch baru.',
                'short_summary' => 'Ringkasan line clearance untuk operator produksi.',
                'related_topic' => 'Line clearance',
                'prerequisites' => 'Pahami alur batch record.',
                'related_materials' => 'SOP sanitasi area produksi.',
                'ai_context' => 'Gunakan dokumen ini untuk menjawab pertanyaan tentang pemeriksaan area, label, dan sisa material.',
                'source_type' => 'external',
                'external_url' => 'https://example.com/line-clearance.pdf',
                'is_active' => '1',
            ])
            ->assertRedirect('/admin/documents');

        $document = EducationContent::where('title', 'Checklist Line Clearance')->firstOrFail();
        $source = AiKnowledgeSource::where('slug', "education-document-{$document->id}")->firstOrFail();

        $this->assertTrue($source->is_active);
        $this->assertSame('manual', $source->source_type->value);
        $this->assertSame('verified', $source->trust_level->value);
        $this->assertSame($module->id, $source->module_id);
        $this->assertSame('active', $source->status->value);
        $this->assertGreaterThan(0, AiKnowledgeChunk::where('source_id', $source->id)->count());
        $this->assertStringContainsString('Konteks PharmAI', $source->content);
    }

    public function test_admin_can_manually_resync_document_to_ai_knowledge_base(): void
    {
        $admin = $this->makeContentAdmin();

        $module = TrainingModule::create([
            'title' => 'CPOB Dasar',
            'slug' => 'cpob-dasar',
            'description' => 'Modul CPOB dasar',
            'difficulty' => 'Beginner',
            'is_active' => true,
        ]);

        $document = EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'Checklist Sanitasi Area',
            'slug' => 'checklist-sanitasi-area',
            'type' => 'Document',
            'source_type' => 'external',
            'category' => 'Checklist',
            'level' => 'Beginner',
            'description' => 'Checklist sanitasi area produksi sebelum proses dimulai.',
            'short_summary' => 'Sanitasi area produksi.',
            'ai_context' => 'Gunakan untuk menjelaskan sanitasi area produksi.',
            'file_url' => 'https://example.com/sanitasi-area.pdf',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post("/admin/documents/{$document->id}/sync-ai")
            ->assertRedirect()
            ->assertSessionHas('success');

        $source = AiKnowledgeSource::where('slug', "education-document-{$document->id}")->firstOrFail();

        $this->assertSame('active', $source->status->value);
        $this->assertGreaterThan(0, AiKnowledgeChunk::where('source_id', $source->id)->count());

        $this->actingAs($admin)
            ->get('/admin/documents')
            ->assertOk()
            ->assertSee('RAG Ready')
            ->assertSee('View Source');
    }

    private function makeContentAdmin(): User
    {
        $permission = Permission::updateOrCreate(
            ['name' => 'manage-content'],
            ['label' => 'Manage training modules and documents']
        );

        $role = Role::updateOrCreate(
            ['name' => User::ROLE_SUPER_ADMIN],
            ['label' => 'Super Administrator']
        );
        $role->permissions()->syncWithoutDetaching($permission);

        Gate::define('manage-content', function (User $user): bool {
            return $user->roles()
                ->whereHas('permissions', fn ($query) => $query->where('name', 'manage-content'))
                ->exists();
        });

        $admin = User::factory()->create([
            'role' => User::ROLE_SUPER_ADMIN,
            'status' => User::STATUS_ACTIVE,
        ]);
        $admin->assignRole(User::ROLE_SUPER_ADMIN);

        return $admin;
    }
}
