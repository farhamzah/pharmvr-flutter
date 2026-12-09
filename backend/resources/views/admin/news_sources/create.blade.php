@extends('layouts.admin')

@section('header')
<div class="flex flex-col gap-1">
    <div class="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-text-tertiary opacity-60 italic">
        <a href="{{ route('admin.news-sources.index') }}" class="hover:text-primary transition-colors font-sans">External Sources</a>
        <span class="text-primary/30">/</span>
        <span class="text-white font-sans uppercase">Connect Source</span>
    </div>
    <h1 class="text-3xl font-black text-white tracking-tight font-display uppercase italic">Connect External Source</h1>
</div>
@endsection

@section('content')
<form action="{{ route('admin.news-sources.store') }}" method="POST" class="max-w-[1100px] mx-auto">
    @csrf
    @include('admin.news_sources.partials._form')
</form>
@endsection
