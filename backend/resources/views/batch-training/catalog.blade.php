@extends('layouts.admin')

@section('header', 'Skenario proyek')

@section('content')
    <h1 class="text-2xl font-bold">Skenario proyek</h1>
    <p class="my-4">Penonaktifan menghentikan proyek baru. Proyek yang sudah berjalan tetap dapat dilanjutkan.</p>
    @if(session('status'))
        <p role="status" class="my-4">{{ session('status') }}</p>
    @endif
    <ul class="space-y-4">
        @foreach($cases as $case)
            <li class="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4">
                <div>
                    <p class="font-bold">{{ $case->title }}</p>
                    <p>{{ $case->active ? 'Aktif' : 'Nonaktif' }}</p>
                </div>
                <form method="post" action="{{ route('admin.batch-training.publish', $case->code) }}">
                    @csrf
                    <input type="hidden" name="active" value="{{ $case->active ? 0 : 1 }}">
                    <button class="rounded-lg border px-4 py-2" type="submit">{{ $case->active ? 'Nonaktifkan' : 'Aktifkan' }}</button>
                </form>
            </li>
        @endforeach
    </ul>
@endsection
