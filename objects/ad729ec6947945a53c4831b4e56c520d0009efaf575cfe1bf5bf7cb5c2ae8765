@extends($layout)

@section('content')
    <h1>Proyek produksi tablet</h1>
    @if($errors->any())
        <ul role="alert">
            @foreach($errors->all() as $error)
                <li>{{ $error }}</li>
            @endforeach
        </ul>
    @endif
    <section class="tw-card">
        <h2>Tugaskan proyek beregu</h2>
        @if($cohorts->isEmpty())
            <p>Belum ada kelas aktif yang ditugaskan kepada Anda.</p>
        @elseif($cases->isEmpty())
            <p>Belum ada skenario aktif.</p>
        @else
            <form method="get" action="{{ route('teaching.batch-training.index') }}">
                <label for="project-cohort">Kelas</label>
                <select id="project-cohort" name="cohort" required>
                    <option value="">Pilih kelas</option>
                    @foreach($cohorts as $item)
                        <option value="{{ $item->id }}" @selected($cohort === $item->id)>{{ $item->name }}</option>
                    @endforeach
                </select>
                <button class="tw-btn secondary" type="submit">Muat mahasiswa</button>
            </form>
            @if($cohort !== null && $students->count() < 2)
                <p>Proyek beregu memerlukan sedikitnya dua mahasiswa aktif.</p>
            @elseif($cohort !== null)
                <form method="post" action="{{ route('teaching.batch-training.assign') }}">
                    @csrf
                    <input type="hidden" name="cohort_id" value="{{ $cohort }}">
                    <p>
                        <label for="project-title">Nama tim atau proyek (opsional)</label>
                        <input id="project-title" name="title" maxlength="100" value="{{ old('title') }}">
                    </p>
                    <p>
                        <label for="project-case">Skenario</label>
                        <select id="project-case" name="case_code" required>
                            @foreach($cases as $case)
                                <option value="{{ $case->code }}" @selected(old('case_code') === $case->code)>{{ $case->title }}</option>
                            @endforeach
                        </select>
                    </p>
                    @foreach($roles as $role => $label)
                        <p>
                            <label for="role-{{ $role }}">{{ $label }}</label>
                            <select id="role-{{ $role }}" name="roles[{{ $role }}]" required>
                                <option value="">Pilih mahasiswa</option>
                                @foreach($students as $student)
                                    <option value="{{ $student->id }}" @selected((int) old('roles.'.$role) === $student->id)>{{ $student->name }}</option>
                                @endforeach
                            </select>
                        </p>
                    @endforeach
                    <button class="tw-btn primary" type="submit">Tugaskan proyek</button>
                </form>
            @endif
        @endif
    </section>
    <section class="tw-card">
        <h2>Proyek kelas saya</h2>
        <ul>
            @forelse($runs as $run)
                <li><a href="{{ route('teaching.batch-training.show', $run->id) }}">{{ $run->title }}</a></li>
            @empty
                <li>Belum ada proyek beregu.</li>
            @endforelse
        </ul>
        {{ $runs->links() }}
    </section>
@endsection
