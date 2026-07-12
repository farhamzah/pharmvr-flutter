<?php

namespace Tests\Feature\Admin;

use App\Models\AiKnowledgeChunk;
use App\Models\AiKnowledgeSource;
use App\Models\EducationContent;
use App\Models\Permission;
use App\Models\Role;
use App\Models\TrainingModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class VideoWebAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_youtube_video_with_normalized_type(): void
    {
        $admin = $this->makeContentAdmin();
        $module = $this->makeModule();

        $this->actingAs($admin)
            ->post('/admin/videos', [
                'title' => 'CPOB Dasar Video',
                'training_module_id' => $module->id,
                'category' => 'CPOB',
                'level' => 'Beginner',
                'description' => 'Video pengenalan CPOB.',
                'related_topic' => 'Quality System',
                'video_url' => 'https://youtu.be/PWEPBGADqtU',
                'duration_minutes' => '15',
                'is_active' => '1',
            ])
            ->assertRedirect('/admin/videos');

        $this->assertDatabaseHas('education_contents', [
            'title' => 'CPOB Dasar Video',
            'type' => 'video',
            'platform' => 'youtube',
            'video_id' => 'PWEPBGADqtU',
            'thumbnail_url' => 'https://img.youtube.com/vi/PWEPBGADqtU/hqdefault.jpg',
        ]);

        $video = EducationContent::where('title', 'CPOB Dasar Video')->firstOrFail();
        $source = AiKnowledgeSource::where('slug', "education-video-{$video->id}")->firstOrFail();

        $this->assertTrue($source->is_active);
        $this->assertSame('manual', $source->source_type->value);
        $this->assertSame('verified', $source->trust_level->value);
        $this->assertSame('active', $source->status->value);
        $this->assertSame('https://www.youtube.com/watch?v=PWEPBGADqtU', $source->url);
        $this->assertStringContainsString('Judul video: CPOB Dasar Video', $source->content);
        $this->assertStringContainsString('Sumber YouTube:', $source->content);
        $this->assertGreaterThan(0, AiKnowledgeChunk::where('source_id', $source->id)->count());
    }

    public function test_admin_video_rejects_non_youtube_url(): void
    {
        $admin = $this->makeContentAdmin();
        $module = $this->makeModule();

        $this->actingAs($admin)
            ->from('/admin/videos/create')
            ->post('/admin/videos', [
                'title' => 'Invalid Video',
                'training_module_id' => $module->id,
                'category' => 'CPOB',
                'level' => 'Beginner',
                'description' => 'URL valid tapi bukan YouTube.',
                'related_topic' => 'Quality System',
                'video_url' => 'https://example.com/watch?v=PWEPBGADqtU',
                'duration_minutes' => '15',
                'is_active' => '1',
            ])
            ->assertRedirect('/admin/videos/create')
            ->assertSessionHasErrors('video_url');

        $this->assertDatabaseMissing('education_contents', [
            'title' => 'Invalid Video',
        ]);
    }

    public function test_admin_can_update_youtube_video_id(): void
    {
        $admin = $this->makeContentAdmin();
        $module = $this->makeModule();

        $video = EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'CPOB Lama',
            'slug' => 'cpob-lama',
            'type' => 'Video',
            'source_type' => 'external',
            'category' => 'CPOB',
            'level' => 'Beginner',
            'description' => 'Video lama.',
            'related_topic' => 'Quality System',
            'video_id' => 'PWEPBGADqtU',
            'platform' => 'YouTube',
            'duration_minutes' => 15,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->put("/admin/videos/{$video->id}", [
                'title' => 'CPOB Baru',
                'training_module_id' => $module->id,
                'category' => 'CPOB',
                'level' => 'Intermediate',
                'description' => 'Video baru.',
                'related_topic' => 'Facilities',
                'video_url' => 'https://www.youtube.com/watch?v=PSNc2GGRbqo',
                'duration_minutes' => '18',
                'is_active' => '1',
            ])
            ->assertRedirect('/admin/videos');

        $this->assertDatabaseHas('education_contents', [
            'id' => $video->id,
            'title' => 'CPOB Baru',
            'type' => 'video',
            'platform' => 'youtube',
            'video_id' => 'PSNc2GGRbqo',
        ]);
    }

    public function test_admin_can_filter_video_library_and_preview_youtube_link(): void
    {
        $admin = $this->makeContentAdmin();
        $module = $this->makeModule();

        EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'CPOB Part 1',
            'slug' => 'cpob-part-1',
            'type' => 'Video',
            'source_type' => 'external',
            'category' => 'CPOB',
            'level' => 'Beginner',
            'description' => 'Video pengenalan CPOB.',
            'related_topic' => 'Quality System',
            'video_id' => 'PWEPBGADqtU',
            'platform' => 'YouTube',
            'duration_minutes' => 15,
            'is_active' => true,
        ]);

        EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'Video Draft Sanitasi',
            'slug' => 'video-draft-sanitasi',
            'type' => 'video',
            'source_type' => 'external',
            'category' => 'Sanitasi',
            'level' => 'Beginner',
            'description' => 'Draft sanitasi.',
            'related_topic' => 'Sanitation',
            'video_id' => 'PSNc2GGRbqo',
            'platform' => 'youtube',
            'duration_minutes' => 18,
            'is_active' => false,
        ]);

        $this->actingAs($admin)
            ->get('/admin/videos?search=CPOB&status=published')
            ->assertOk()
            ->assertSee('CPOB Part 1')
            ->assertDontSee('Video Draft Sanitasi')
            ->assertSee('https://www.youtube.com/watch?v=PWEPBGADqtU', false)
            ->assertSee('Total Videos')
            ->assertSee('Total Minutes')
            ->assertSee('RAG Ready');
    }

    public function test_admin_can_manually_resync_video_to_ai_knowledge_base(): void
    {
        $admin = $this->makeContentAdmin();
        $module = $this->makeModule();

        $video = EducationContent::create([
            'training_module_id' => $module->id,
            'title' => 'Video Sanitasi Area',
            'slug' => 'video-sanitasi-area',
            'type' => 'Video',
            'source_type' => 'external',
            'category' => 'Sanitasi',
            'level' => 'Beginner',
            'description' => 'Video inspeksi sanitasi area produksi.',
            'related_topic' => 'Sanitation',
            'video_id' => 'PWEPBGADqtU',
            'platform' => 'YouTube',
            'duration_minutes' => 15,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post("/admin/videos/{$video->id}/sync-ai")
            ->assertRedirect()
            ->assertSessionHas('success');

        $source = AiKnowledgeSource::where('slug', "education-video-{$video->id}")->firstOrFail();

        $this->assertSame('active', $source->status->value);
        $this->assertSame($module->id, $source->module_id);
        $this->assertSame('Sanitation', $source->topic);
        $this->assertGreaterThan(0, AiKnowledgeChunk::where('source_id', $source->id)->count());

        $this->actingAs($admin)
            ->get('/admin/videos')
            ->assertOk()
            ->assertSee('RAG Ready')
            ->assertSee('View Source')
            ->assertSee('Sync to PharmAI RAG');
    }

    private function makeModule(): TrainingModule
    {
        return TrainingModule::create([
            'title' => 'CPOB Dasar',
            'slug' => 'cpob-dasar',
            'description' => 'Modul CPOB dasar',
            'difficulty' => 'Beginner',
            'is_active' => true,
        ]);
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
