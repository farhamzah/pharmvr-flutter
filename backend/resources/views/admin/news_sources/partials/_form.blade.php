@php
    $source = $source ?? null;
    $mode = old('feed_type', $source->feed_type ?? 'rss');
    $googleQuery = old('google_query');

    if ($googleQuery === null && ($source?->feed_type ?? null) === 'google_news' && $source?->feed_url) {
        $queryString = parse_url($source->feed_url, PHP_URL_QUERY);
        parse_str($queryString ?? '', $queryParts);
        $googleQuery = $queryParts['q'] ?? '';
    }
@endphp

<div x-data="{
    mode: @js($mode),
    query: @js($googleQuery ?? ''),
    get googleRssUrl() {
        const value = this.query.trim();
        return value ? 'https://news.google.com/rss/search?q=' + encodeURIComponent(value) + '&hl=id&gl=ID&ceid=ID:id' : '';
    }
}" class="grid grid-cols-1 lg:grid-cols-12 gap-8">
    @if ($errors->any())
        <div class="lg:col-span-12 p-5 rounded-3xl bg-red-500/10 border border-red-500/20">
            <div class="text-[11px] font-black uppercase tracking-[0.2em] text-red-400 mb-3">Source validation failed</div>
            <ul class="space-y-1">
                @foreach ($errors->all() as $error)
                    <li class="text-xs font-bold text-red-300">{{ $error }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    <div class="lg:col-span-8 space-y-6">
        <x-admin.card title="Source Identity" helper="Nama dan tipe feed yang akan diambil otomatis." padding="p-6">
            <div class="space-y-5">
                <x-admin.input-group label="Source Name" name="name" required>
                    <input type="text" name="name" required value="{{ old('name', $source->name ?? '') }}"
                        class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all"
                        placeholder="Google News: GMP Indonesia">
                </x-admin.input-group>

                <x-admin.input-group label="Source Mode" name="feed_type">
                    <div class="grid grid-cols-2 gap-3">
                        <label class="rounded-2xl border px-5 py-4 cursor-pointer transition-all"
                            :class="mode === 'rss' ? 'border-primary bg-primary/10' : 'border-divider bg-surface-light'">
                            <input type="radio" name="feed_type" value="rss" x-model="mode" class="sr-only">
                            <span class="block text-[11px] font-black uppercase tracking-widest text-white">RSS Feed</span>
                            <span class="block text-[10px] font-bold uppercase tracking-widest text-text-tertiary/50 mt-1">Direct source URL.</span>
                        </label>
                        <label class="rounded-2xl border px-5 py-4 cursor-pointer transition-all"
                            :class="mode === 'google_news' ? 'border-primary bg-primary/10' : 'border-divider bg-surface-light'">
                            <input type="radio" name="feed_type" value="google_news" x-model="mode" class="sr-only">
                            <span class="block text-[11px] font-black uppercase tracking-widest text-white">Google News</span>
                            <span class="block text-[10px] font-bold uppercase tracking-widest text-text-tertiary/50 mt-1">Keyword-based RSS.</span>
                        </label>
                    </div>
                </x-admin.input-group>

                <div x-show="mode === 'rss'" x-cloak>
                    <x-admin.input-group label="RSS Feed URL" name="feed_url" helper="Contoh: https://example.com/feed">
                        <input type="url" name="feed_url" value="{{ old('feed_url', $source->feed_url ?? '') }}"
                            class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all"
                            placeholder="https://example.com/rss">
                    </x-admin.input-group>
                </div>

                <div x-show="mode === 'google_news'" x-cloak class="space-y-3">
                    <x-admin.input-group label="Google News Query" name="google_query" helper="Contoh: GMP pharmaceutical manufacturing Indonesia">
                        <input type="text" name="google_query" x-model="query"
                            class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all"
                            placeholder="FDA GMP pharmaceutical manufacturing">
                    </x-admin.input-group>
                    <div class="rounded-2xl border border-divider bg-background/40 px-5 py-4">
                        <div class="text-[10px] font-black uppercase tracking-widest text-text-tertiary/50 mb-2">Generated RSS URL</div>
                        <div class="text-xs font-mono text-primary break-all" x-text="googleRssUrl || 'Isi keyword untuk melihat URL.'"></div>
                    </div>
                </div>
            </div>
        </x-admin.card>

        <x-admin.card title="Source Metadata" helper="Opsional, untuk branding dan atribusi." padding="p-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <x-admin.input-group label="Website URL" name="website_url">
                    <input type="url" name="website_url" value="{{ old('website_url', $source->website_url ?? '') }}"
                        class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all"
                        placeholder="https://news.google.com">
                </x-admin.input-group>
                <x-admin.input-group label="Logo URL" name="logo_url">
                    <input type="url" name="logo_url" value="{{ old('logo_url', $source->logo_url ?? '') }}"
                        class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all"
                        placeholder="https://example.com/logo.png">
                </x-admin.input-group>
            </div>
        </x-admin.card>
    </div>

    <div class="lg:col-span-4 space-y-6">
        <x-admin.card title="Curation Rules" helper="Atur seberapa ketat AI memilih berita." padding="p-6">
            <div class="space-y-5">
                <x-admin.input-group label="Minimum Relevance Score" name="min_relevance_score">
                    <input type="number" min="0" max="100" name="min_relevance_score" value="{{ old('min_relevance_score', $source->min_relevance_score ?? 60) }}"
                        class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all">
                </x-admin.input-group>
                <x-admin.input-group label="Sync Interval (hours)" name="sync_interval_hours">
                    <input type="number" min="1" max="168" name="sync_interval_hours" value="{{ old('sync_interval_hours', $source->sync_interval_hours ?? 12) }}"
                        class="w-full px-6 py-4 bg-surface-light border border-divider rounded-2xl text-sm font-bold text-white focus:border-primary outline-none transition-all">
                </x-admin.input-group>
            </div>
        </x-admin.card>

        <x-admin.card title="Publication Flow" helper="Pending review adalah default yang lebih aman." padding="p-6">
            <div class="space-y-3">
                <label class="flex items-center gap-4 rounded-2xl border border-divider bg-surface-light px-5 py-4 cursor-pointer">
                    <input type="checkbox" name="is_active" value="1" class="w-4 h-4 rounded border-divider bg-background text-primary focus:ring-primary"
                        @checked(old('is_active', $source->is_active ?? true))>
                    <span>
                        <span class="block text-[11px] font-black uppercase tracking-widest text-white">Active Source</span>
                        <span class="block text-[10px] font-bold uppercase tracking-widest text-text-tertiary/50 mt-1">Include in sync jobs.</span>
                    </span>
                </label>
                <label class="flex items-center gap-4 rounded-2xl border border-divider bg-surface-light px-5 py-4 cursor-pointer">
                    <input type="checkbox" name="auto_publish" value="1" class="w-4 h-4 rounded border-divider bg-background text-primary focus:ring-primary"
                        @checked(old('auto_publish', $source->auto_publish ?? false))>
                    <span>
                        <span class="block text-[11px] font-black uppercase tracking-widest text-white">Auto Publish</span>
                        <span class="block text-[10px] font-bold uppercase tracking-widest text-text-tertiary/50 mt-1">If off, synced articles become draft/pending review.</span>
                    </span>
                </label>
            </div>
        </x-admin.card>

        <div class="bg-surface-light/30 border border-divider rounded-3xl p-5 space-y-3">
            <x-admin.button type="submit" variant="primary" class="w-full py-4 !rounded-2xl">
                {{ isset($source) ? 'Update Source' : 'Connect Source' }}
            </x-admin.button>
            <a href="{{ route('admin.news-sources.index') }}" class="block text-center text-[10px] font-black uppercase tracking-widest text-text-tertiary hover:text-white transition-all py-3">
                Cancel
            </a>
        </div>
    </div>
</div>
