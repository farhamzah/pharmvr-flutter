<?php

namespace Tests\Feature\Api\V1\Content;

use App\Models\EducationContent;
use App\Models\TrainingModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class EducationContentApiTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function document_resources_are_normalized_for_the_mobile_app(): void
    {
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
            'type' => 'Document',
            'source_type' => 'upload',
            'category' => 'SOP',
            'related_topic' => 'Line Clearance',
            'level' => 'Beginner',
            'description' => 'Dokumen SOP line clearance.',
            'short_summary' => 'Ringkasan SOP line clearance.',
            'prerequisites' => 'Selesaikan modul hygiene.',
            'related_materials' => 'Checklist sanitasi',
            'ai_context' => 'line clearance, kontaminasi silang',
            'file_url' => 'documents/sop-line-clearance.pdf',
            'file_type' => 'pdf',
            'is_active' => true,
        ]);

        $user = User::factory()->create();

        $response = $this->actingAs($user)->getJson('/api/v1/education/modules?content_type=Document');

        $response->assertOk()
            ->assertJsonPath('data.0.type', 'document')
            ->assertJsonPath('data.0.file_url', config('app.url') . '/api/v1/media/documents/sop-line-clearance.pdf')
            ->assertJsonPath('data.0.short_summary', 'Ringkasan SOP line clearance.')
            ->assertJsonPath('data.0.prerequisites', 'Selesaikan modul hygiene.')
            ->assertJsonPath('data.0.related_materials', 'Checklist sanitasi')
            ->assertJsonPath('data.0.ai_context', 'line clearance, kontaminasi silang')
            ->assertJsonPath('data.0.related_topic', 'Line Clearance');
    }
}
