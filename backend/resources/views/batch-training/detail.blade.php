@extends($layout)

@section('content')
    <a href="{{ route('teaching.batch-training.index') }}">Kembali ke proyek</a>
    @if(session('status'))
        <p role="status">{{ session('status') }}</p>
    @endif
    <h1>{{ $run['title'] }}</h1>
    <p>{{ $run['case_title'] }} · {{ $run['batch_reference'] }}</p>
    <p>{{ $run['completed'] ? 'Proyek selesai' : 'Sedang dikerjakan' }}</p>
    @php($records = collect($run['history'])->keyBy('step'))
    <ol>
        @foreach($run['steps'] as $step)
            <li>
                <strong>{{ $step['role'] }} · {{ $step['title'] }}</strong>
                <p>{{ match($step['status']) { 'complete' => 'Selesai', 'ready' => 'Siap dikerjakan', 'skipped' => 'Tidak diperlukan', default => 'Menunggu tahap sebelumnya' } }}
                    @if($records->has($step['id']))
                        · {{ $records[$step['id']]['actor'] ?? 'Anggota sebelumnya' }} · {{ $records[$step['id']]['submitted_at'] }}
                    @endif
                </p>
            </li>
        @endforeach
    </ol>
@endsection
