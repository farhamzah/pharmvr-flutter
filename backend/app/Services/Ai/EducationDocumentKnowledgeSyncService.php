<?php

namespace App\Services\Ai;

use App\Enums\AiProcessingStatus;
use App\Enums\AiSourceStatus;
use App\Enums\SourceType;
use App\Enums\TrustLevel;
use App\Models\AiKnowledgeSource;
use App\Models\EducationContent;
use App\Services\AssetUrlService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EducationDocumentKnowledgeSyncService
{
    public function __construct(private AiSourceIngestionService $ingestionService)
    {
    }

    public function sync(EducationContent $document, ?int $uploadedBy = null): ?AiKnowledgeSource
    {
        if (!$this->isDocument($document)) {
            return null;
        }

        $source = AiKnowledgeSource::updateOrCreate(
            ['slug' => $this->sourceSlug($document)],
            $this->sourcePayload($document, $uploadedBy)
        );

        if (!$document->is_active) {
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
            Log::error("Failed to sync education document {$document->id} into AI knowledge base: {$e->getMessage()}");
        }

        return $source->fresh(['chunks']);
    }

    public function deactivate(EducationContent $document): void
    {
        AiKnowledgeSource::where('slug', $this->sourceSlug($document))->update([
            'is_active' => false,
            'status' => AiSourceStatus::READY,
        ]);
    }

    public function remove(EducationContent $document): void
    {
        AiKnowledgeSource::where('slug', $this->sourceSlug($document))->delete();
    }

    private function sourcePayload(EducationContent $document, ?int $uploadedBy): array
    {
        $isUpload = $document->source_type === 'upload';
        $filePath = $isUpload ? AssetUrlService::normalize($document->file_url, 'dynamic') : null;
        $hasLocalFile = $filePath && Storage::disk('public')->exists($filePath);

        return [
            'module_id' => $document->training_module_id,
            'title' => $document->title,
            'description' => $this->knowledgeDescription($document),
            'category' => $document->category,
            'topic' => $document->related_topic ?: $document->category,
            'source_type' => $isUpload && $hasLocalFile ? SourceType::PDF : SourceType::MANUAL,
            'file_path' => $isUpload && $hasLocalFile ? $filePath : null,
            'url' => $isUpload ? $document->file_full_url : $document->file_url,
            'content' => $isUpload && $hasLocalFile ? null : $this->manualKnowledgeContent($document),
            'language' => 'id',
            'trust_level' => $isUpload ? TrustLevel::INTERNAL : TrustLevel::VERIFIED,
            'is_active' => $document->is_active,
            'parsing_status' => AiProcessingStatus::PENDING,
            'indexing_status' => AiProcessingStatus::PENDING,
            'status' => $document->is_active ? AiSourceStatus::UPLOADED : AiSourceStatus::READY,
            'uploaded_by' => $uploadedBy,
        ];
    }

    private function knowledgeDescription(EducationContent $document): string
    {
        return trim(implode("\n", array_filter([
            $document->short_summary,
            $document->description,
            $document->ai_context ? "Konteks PharmAI: {$document->ai_context}" : null,
            $document->prerequisites ? "Prasyarat: {$document->prerequisites}" : null,
            $document->related_materials ? "Materi terkait: {$document->related_materials}" : null,
        ])));
    }

    private function manualKnowledgeContent(EducationContent $document): string
    {
        $lines = [
            "Judul dokumen: {$document->title}",
            $document->trainingModule?->title ? "Modul: {$document->trainingModule->title}" : null,
            $document->category ? "Kategori: {$document->category}" : null,
            $document->level ? "Level: {$document->level}" : null,
            $document->related_topic ? "Topik terkait: {$document->related_topic}" : null,
            $document->short_summary ? "Ringkasan: {$document->short_summary}" : null,
            $document->description ? "Deskripsi: {$document->description}" : null,
            $document->prerequisites ? "Prasyarat belajar: {$document->prerequisites}" : null,
            $document->related_materials ? "Materi terkait: {$document->related_materials}" : null,
            $document->ai_context ? "Konteks PharmAI: {$document->ai_context}" : null,
            $document->file_url ? "Sumber dokumen: {$document->file_url}" : null,
        ];

        return trim(implode("\n", array_filter($lines)));
    }

    private function isDocument(EducationContent $document): bool
    {
        return Str::lower((string) $document->type) === 'document';
    }

    private function sourceSlug(EducationContent $document): string
    {
        return "education-document-{$document->id}";
    }
}
