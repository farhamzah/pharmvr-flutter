<?php

namespace App\Services\Ai;

use App\Enums\AiProcessingStatus;
use App\Enums\AiSourceStatus;
use App\Enums\SourceType;
use App\Enums\TrustLevel;
use App\Models\AiKnowledgeSource;
use App\Models\EducationContent;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class EducationVideoKnowledgeSyncService
{
    public function __construct(private AiSourceIngestionService $ingestionService)
    {
    }

    public function sync(EducationContent $video, ?int $uploadedBy = null): ?AiKnowledgeSource
    {
        if (!$this->isVideo($video)) {
            return null;
        }

        $source = AiKnowledgeSource::updateOrCreate(
            ['slug' => $this->sourceSlug($video)],
            $this->sourcePayload($video, $uploadedBy)
        );

        if (!$video->is_active) {
            $source->chunks()->delete();
            $source->update([
                'is_active' => false,
                'status' => AiSourceStatus::READY,
                'total_chunks' => 0,
            ]);

            return $source;
        }

        try {
            $this->ingestionService->processSource($source->fresh());
        } catch (\Throwable $e) {
            Log::error("Failed to sync education video {$video->id} into AI knowledge base: {$e->getMessage()}");
        }

        return $source->fresh(['chunks']);
    }

    public function remove(EducationContent $video): void
    {
        AiKnowledgeSource::where('slug', $this->sourceSlug($video))->delete();
    }

    private function sourcePayload(EducationContent $video, ?int $uploadedBy): array
    {
        return [
            'module_id' => $video->training_module_id,
            'title' => $video->title,
            'description' => $this->knowledgeDescription($video),
            'category' => $video->category,
            'topic' => $video->related_topic ?: $video->category,
            'source_type' => SourceType::MANUAL,
            'file_path' => null,
            'url' => $this->youtubeUrl($video),
            'content' => $this->manualKnowledgeContent($video),
            'language' => 'id',
            'trust_level' => TrustLevel::VERIFIED,
            'is_active' => $video->is_active,
            'parsing_status' => AiProcessingStatus::PENDING,
            'indexing_status' => AiProcessingStatus::PENDING,
            'status' => $video->is_active ? AiSourceStatus::UPLOADED : AiSourceStatus::READY,
            'uploaded_by' => $uploadedBy,
        ];
    }

    private function knowledgeDescription(EducationContent $video): string
    {
        return trim(implode("\n", array_filter([
            $video->short_summary,
            $video->description,
            $video->ai_context ? "Konteks PharmAI: {$video->ai_context}" : null,
            $video->related_materials ? "Materi terkait: {$video->related_materials}" : null,
        ])));
    }

    private function manualKnowledgeContent(EducationContent $video): string
    {
        $lines = [
            "Judul video: {$video->title}",
            $video->trainingModule?->title ? "Modul: {$video->trainingModule->title}" : null,
            $video->category ? "Kategori: {$video->category}" : null,
            $video->level ? "Level: {$video->level}" : null,
            $video->related_topic ? "Topik terkait: {$video->related_topic}" : null,
            $video->duration_minutes ? "Durasi video: {$video->duration_minutes} menit" : null,
            $video->short_summary ? "Ringkasan: {$video->short_summary}" : null,
            $video->description ? "Deskripsi: {$video->description}" : null,
            $video->related_materials ? "Materi terkait: {$video->related_materials}" : null,
            $video->ai_context ? "Konteks PharmAI: {$video->ai_context}" : null,
            $this->youtubeUrl($video) ? "Sumber YouTube: {$this->youtubeUrl($video)}" : null,
        ];

        return trim(implode("\n", array_filter($lines)));
    }

    private function youtubeUrl(EducationContent $video): ?string
    {
        if (!$this->hasValidYouTubeId($video->video_id)) {
            return null;
        }

        return "https://www.youtube.com/watch?v={$video->video_id}";
    }

    private function hasValidYouTubeId(?string $videoId): bool
    {
        return is_string($videoId) && preg_match('/^[A-Za-z0-9_-]{11}$/', $videoId) === 1;
    }

    private function isVideo(EducationContent $video): bool
    {
        return Str::lower((string) $video->type) === 'video';
    }

    private function sourceSlug(EducationContent $video): string
    {
        return "education-video-{$video->id}";
    }
}
