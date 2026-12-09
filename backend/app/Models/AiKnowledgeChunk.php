<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class AiKnowledgeChunk extends Model
{
    use HasFactory;

    protected $fillable = [
        'source_id',
        'chunk_index',
        'section_title',
        'page_number',
        'chunk_text',
        'token_count',
        'embedding_status',
        'embedding_vector',
        'embedding_model',
        'embedded_at',
        'chunk_hash',
    ];

    protected $casts = [
        'chunk_index' => 'integer',
        'page_number' => 'integer',
        'token_count' => 'integer',
        'embedding_status' => \App\Enums\AiProcessingStatus::class,
        'embedding_vector' => 'array',
        'embedded_at' => 'datetime',
    ];

    public function source()
    {
        return $this->belongsTo(AiKnowledgeSource::class, 'source_id');
    }
}
