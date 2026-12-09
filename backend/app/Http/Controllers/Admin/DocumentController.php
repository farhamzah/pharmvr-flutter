<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AiKnowledgeSource;
use App\Models\EducationContent;
use App\Models\TrainingModule;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use App\Services\AssetUrlService;
use App\Services\Ai\EducationDocumentKnowledgeSyncService;

class DocumentController extends Controller
{
    public function __construct(private EducationDocumentKnowledgeSyncService $knowledgeSyncService)
    {
    }

    /**
     * Display a listing of document resources.
     */
    public function index(Request $request)
    {
        $query = $this->documentQuery()
            ->with('trainingModule');

        if ($request->filled('search')) {
            $search = $request->string('search')->toString();
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")
                    ->orWhere('related_topic', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('module_id')) {
            $query->where('training_module_id', $request->integer('module_id'));
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->query('status') === 'published');
        }

        if ($request->filled('source_type')) {
            $query->where('source_type', $request->query('source_type'));
        }

        $statsBase = $this->documentQuery();
        $stats = [
            'total' => (clone $statsBase)->count(),
            'active' => (clone $statsBase)->where('is_active', true)->count(),
            'draft' => (clone $statsBase)->where('is_active', false)->count(),
            'rag_ready' => AiKnowledgeSource::where('slug', 'like', 'education-document-%')
                ->where('is_active', true)
                ->where('status', 'active')
                ->count(),
        ];

        $contents = $query
            ->latest()
            ->paginate(12)
            ->withQueryString();

        $modules = TrainingModule::orderBy('title')->get();
        $knowledgeSources = AiKnowledgeSource::whereIn(
            'slug',
            $contents->getCollection()->map(fn (EducationContent $document) => "education-document-{$document->id}")
        )
            ->withCount('chunks')
            ->get()
            ->keyBy('slug');

        return view('admin.documents.index', compact('contents', 'modules', 'stats', 'knowledgeSources'));
    }

    /**
     * Show form to create new document.
     */
    public function create()
    {
        $modules = TrainingModule::orderBy('title')->get();
        return view('admin.documents.create', compact('modules'));
    }

    /**
     * Store a newly created document.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'training_module_id' => 'required|exists:training_modules,id',
            'category' => 'required|string',
            'level' => 'required|in:Beginner,Intermediate,Advanced',
            'description' => 'required|string',
            'short_summary' => 'nullable|string|max:255',
            'prerequisites' => 'nullable|string',
            'related_materials' => 'nullable|string',
            'ai_context' => 'nullable|string',
            'related_topic' => 'nullable|string|max:255',
            'source_type' => 'required|in:upload,external',
            'external_url' => 'required_if:source_type,external|nullable|url',
            'document_file' => 'required_if:source_type,upload|nullable|file|mimes:pdf|max:10240',
            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'pages_count' => 'nullable|integer',
            'is_active' => 'required|boolean',
        ]);

        $data = $request->except(['document_file', 'thumbnail', 'external_url']);
        $data['type'] = 'Document';
        $data['code'] = 'EDU-DOC-' . strtoupper(Str::random(5));
        $data['slug'] = Str::slug($request->title) . '-' . Str::random(4);

        // Handle File URL source
        if ($request->source_type === 'external') {
            $data['file_url'] = $request->external_url;
            $data['file_type'] = pathinfo($request->external_url, PATHINFO_EXTENSION) ?: 'URL';
        } elseif ($request->hasFile('document_file')) {
            $file = $request->file('document_file');
            $fileName = time() . '_' . Str::slug($request->title) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('documents', $fileName, 'public');
            $data['file_url'] = $path;
            $data['file_type'] = $file->getClientOriginalExtension();
        }

        // Handle Thumbnail Upload
        if ($request->hasFile('thumbnail')) {
            $thumb = $request->file('thumbnail');
            $thumbName = time() . '_thumb_' . Str::slug($request->title) . '.' . $thumb->getClientOriginalExtension();
            $thumbPath = $thumb->storeAs('thumbnails/documents', $thumbName, 'public');
            $data['thumbnail_url'] = $thumbPath;
        }

        $document = EducationContent::create($data);
        $this->knowledgeSyncService->sync($document, $request->user()?->id);

        return redirect()->route('admin.documents.index')->with('success', 'Educational document has been added successfully.');
    }

    /**
     * Show form to edit document.
     */
    public function edit(EducationContent $document)
    {
        $modules = TrainingModule::orderBy('title')->get();
        return view('admin.documents.edit', compact('document', 'modules'));
    }

    /**
     * Update existing document.
     */
    public function update(Request $request, EducationContent $document)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'training_module_id' => 'required|exists:training_modules,id',
            'category' => 'required|string',
            'level' => 'required|in:Beginner,Intermediate,Advanced',
            'description' => 'required|string',
            'short_summary' => 'nullable|string|max:255',
            'prerequisites' => 'nullable|string',
            'related_materials' => 'nullable|string',
            'ai_context' => 'nullable|string',
            'related_topic' => 'nullable|string|max:255',
            'source_type' => 'required|in:upload,external',
            'external_url' => 'required_if:source_type,external|nullable|url',
            'document_file' => 'nullable|file|mimes:pdf|max:10240',
            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'pages_count' => 'nullable|integer',
            'is_active' => 'required|boolean',
        ]);

        $data = $request->except(['document_file', 'thumbnail', 'external_url']);

        // Handle File URL source change
        if ($request->source_type === 'external') {
            // If switching from upload to external, we might want to delete the old file
            if ($document->source_type === 'upload' && $document->file_url) {
                $oldPath = AssetUrlService::normalize($document->file_url, 'dynamic');
                Storage::disk('public')->delete($oldPath);
            }
            $data['file_url'] = $request->external_url;
            $data['file_type'] = pathinfo($request->external_url, PATHINFO_EXTENSION) ?: 'URL';
        } elseif ($request->hasFile('document_file')) {
            // Delete old file if exists (whether it was an upload or an external link record)
            if ($document->source_type === 'upload' && $document->file_url) {
                $oldPath = AssetUrlService::normalize($document->file_url, 'dynamic');
                Storage::disk('public')->delete($oldPath);
            }

            $file = $request->file('document_file');
            $fileName = time() . '_' . Str::slug($request->title) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('documents', $fileName, 'public');
            $data['file_url'] = $path;
            $data['file_type'] = $file->getClientOriginalExtension();
        }

        // Handle Thumbnail Update
        if ($request->hasFile('thumbnail')) {
            // Delete old thumbnail if exists
            if ($document->thumbnail_url) {
                $oldThumbPath = AssetUrlService::normalize($document->thumbnail_url, 'dynamic');
                Storage::disk('public')->delete($oldThumbPath);
            }

            $thumb = $request->file('thumbnail');
            $thumbName = time() . '_thumb_' . Str::slug($request->title) . '.' . $thumb->getClientOriginalExtension();
            $thumbPath = $thumb->storeAs('thumbnails/documents', $thumbName, 'public');
            $data['thumbnail_url'] = $thumbPath;
        }

        $document->update($data);
        $this->knowledgeSyncService->sync($document->fresh(), $request->user()?->id);

        return redirect()->route('admin.documents.index')->with('success', 'Document content updated successfully.');
    }

    /**
     * Remove document.
     */
    public function destroy(EducationContent $document)
    {
        // Delete files
        if ($document->file_url) {
            $filePath = AssetUrlService::normalize($document->file_url, 'dynamic');
            Storage::disk('public')->delete($filePath);
        }
        if ($document->thumbnail_url) {
            $thumbPath = AssetUrlService::normalize($document->thumbnail_url, 'dynamic');
            Storage::disk('public')->delete($thumbPath);
        }

        $this->knowledgeSyncService->remove($document);
        $document->delete();
        return redirect()->route('admin.documents.index')->with('success', 'Document content has been removed.');
    }

    /**
     * Toggle document status.
     */
    public function toggleStatus(EducationContent $document)
    {
        $document->update(['is_active' => !$document->is_active]);
        $this->knowledgeSyncService->sync($document->fresh(), request()->user()?->id);
        $status = $document->is_active ? 'published' : 'unpublished';
        return back()->with('success', "Document is now {$status}.");
    }

    public function syncKnowledge(Request $request, EducationContent $document)
    {
        $source = $this->knowledgeSyncService->sync($document->fresh(), $request->user()?->id);
        $chunks = $source?->chunks()->count() ?? 0;

        return back()->with('success', "AI knowledge source synced with {$chunks} chunk(s).");
    }

    private function documentQuery()
    {
        return EducationContent::whereRaw('LOWER(type) = ?', ['document']);
    }
}
