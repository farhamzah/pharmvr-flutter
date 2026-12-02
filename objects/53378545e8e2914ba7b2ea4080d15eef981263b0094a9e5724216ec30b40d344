<?php

namespace App\Services;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class BatchTrainingWorkflow
{
    public const ROLES = [
        'marketing' => 'Marketing',
        'ppic' => 'PPIC',
        'purchasing' => 'Purchasing',
        'warehouse' => 'Gudang',
        'production' => 'Produksi',
        'qc' => 'QC',
        'qa' => 'QA',
    ];

    private const STEPS = [
        'order' => ['marketing', 'Ajukan pesanan', [], 'Catat jumlah tablet dan tenggat dari Marketing.'],
        'plan' => ['ppic', 'Rencanakan kebutuhan', ['order'], 'Catat stok bahan siap pakai. Dalam latihan ini, satu unit bahan setara dengan kebutuhan satu tablet.'],
        'purchase' => ['purchasing', 'Buat pesanan pembelian', ['plan'], 'Pesan kekurangan bahan yang dihitung PPIC.'],
        'receive_material' => ['warehouse', 'Terima bahan dalam karantina', ['purchase'], 'Cocokkan penerimaan dengan pesanan dan catat lot bahan.'],
        'clear_material' => ['qa', 'Setujui bahan untuk latihan', ['receive_material'], 'Tinjau catatan penerimaan dan bukti mutu pemasok simulasi.'],
        'produce' => ['production', 'Catat produksi tablet', ['plan'], 'Buat batch dari bahan siap pakai. Catat ringkasan proses dan pengemasan.'],
        'receive_finished' => ['warehouse', 'Terima barang jadi dalam karantina', ['produce'], 'Catat lokasi karantina di Gudang Barang Jadi.'],
        'test' => ['qc', 'Catat hasil uji sampel', ['produce'], 'Bandingkan hasil uji simulasi dengan spesifikasi latihan.'],
        'review' => ['qa', 'Telaah catatan produksi', ['produce'], 'Catat hasil telaah proses dan pengemasan.'],
        'disposition' => ['qa', 'Putuskan status batch', ['test', 'review'], 'Tentukan pelulusan atau HOLD berdasarkan hasil uji dan catatan batch.'],
        'ship' => ['warehouse', 'Catat pengiriman barang jadi', ['receive_finished', 'disposition'], 'Catat referensi pengiriman untuk pesanan yang sudah diluluskan.'],
        'investigate' => ['qa', 'Catat tindak lanjut HOLD', ['receive_finished', 'disposition'], 'Catat rencana investigasi dan pertahankan karantina batch.'],
        'close' => ['marketing', 'Terima status akhir pesanan', [], 'Konfirmasikan hasil pemenuhan pesanan kepada Marketing.'],
    ];

    public function status(string $step, array $records): string
    {
        if (isset($records[$step])) {
            return 'complete';
        }

        $shortage = $records['plan']['shortage'] ?? null;
        $disposition = $records['disposition']['decision'] ?? null;
        if (($shortage === 0 && in_array($step, ['purchase', 'receive_material', 'clear_material'], true))
            || ($disposition === 'hold' && $step === 'ship')
            || ($disposition === 'release' && $step === 'investigate')) {
            return 'skipped';
        }

        $dependencies = match ($step) {
            'produce' => $shortage > 0 ? ['plan', 'clear_material'] : ['plan'],
            'close' => $disposition === 'hold' ? ['investigate'] : ['ship'],
            default => self::STEPS[$step][2],
        };

        return count(array_diff($dependencies, array_keys($records))) === 0 ? 'ready' : 'waiting';
    }

    public function role(string $step): string
    {
        abort_unless(array_key_exists($step, self::STEPS), 404);

        return self::STEPS[$step][0];
    }

    public function steps(string $caseCode, array $records, array $roles): array
    {
        $steps = [];
        foreach (self::STEPS as $step => [$role, $label, , $instruction]) {
            $status = $this->status($step, $records);
            $canSubmit = $status === 'ready' && in_array($role, $roles, true);
            $steps[] = [
                'id' => $step,
                'role' => self::ROLES[$role],
                'title' => $label,
                'instruction' => $instruction,
                'status' => $status,
                'can_submit' => $canSubmit,
                'fields' => $canSubmit ? $this->fields($step) : [],
                'context' => $canSubmit ? $this->context($step, $caseCode, $records) : [],
            ];
        }

        return $steps;
    }

    public function record(string $step, string $caseCode, array $input, array $records): array
    {
        $order = $records['order']['quantity'] ?? null;
        return match ($step) {
            'order' => Validator::make($input, [
                'quantity' => ['required', 'integer', 'between:1,1000000'],
                'due_date' => ['required', 'date_format:Y-m-d'],
            ])->validate(),
            'plan' => $this->plan($input, (int) $order),
            'purchase' => ['quantity' => $records['plan']['shortage']] + $this->text($input, 'reference', 80),
            'receive_material' => ['quantity' => $records['purchase']['quantity']] + $this->text($input, 'lot', 80),
            'clear_material', 'review', 'investigate' => $this->text($input, 'note', 500),
            'produce' => ['quantity' => $order] + $this->text($input, 'note', 500),
            'receive_finished' => ['quantity' => $records['produce']['quantity'], 'status' => 'quarantine']
                + $this->text($input, 'location', 80),
            'test' => $this->testRecord($caseCode, $input),
            'disposition' => Validator::make($input, [
                'decision' => ['required', Rule::in([$records['test']['result'] === 'pass' ? 'release' : 'hold'])],
                'note' => ['required', 'string', 'max:500'],
            ], ['decision.in' => 'Keputusan harus sesuai dengan hasil QC pada latihan ini.'])->validate(),
            'ship' => ['quantity' => $records['receive_finished']['quantity']] + $this->text($input, 'reference', 80),
            'close' => ['decision' => $records['disposition']['decision']] + $this->text($input, 'note', 500),
        };
    }

    private function fields(string $step): array
    {
        return match ($step) {
            'order' => [
                ['name' => 'quantity', 'label' => 'Jumlah tablet', 'type' => 'integer'],
                ['name' => 'due_date', 'label' => 'Tanggal dibutuhkan', 'type' => 'date'],
            ],
            'plan' => [['name' => 'stock', 'label' => 'Stok bahan siap pakai', 'type' => 'integer']],
            'purchase' => [['name' => 'reference', 'label' => 'Nomor pesanan pembelian', 'type' => 'text']],
            'receive_material' => [['name' => 'lot', 'label' => 'Nomor lot bahan', 'type' => 'text']],
            'receive_finished' => [['name' => 'location', 'label' => 'Lokasi karantina', 'type' => 'text']],
            'test' => [['name' => 'result', 'label' => 'Kesimpulan hasil QC', 'type' => 'choice', 'choices' => [
                'pass' => 'Dalam spesifikasi', 'oos' => 'Di luar spesifikasi',
            ]]],
            'disposition' => [
                ['name' => 'decision', 'label' => 'Keputusan QA', 'type' => 'choice', 'choices' => [
                    'release' => 'Luluskan batch', 'hold' => 'Tahan batch (HOLD)',
                ]],
                ['name' => 'note', 'label' => 'Dasar keputusan', 'type' => 'text'],
            ],
            'ship' => [['name' => 'reference', 'label' => 'Referensi pengiriman', 'type' => 'text']],
            default => [['name' => 'note', 'label' => 'Catatan', 'type' => 'text']],
        };
    }

    private function context(string $step, string $caseCode, array $records): array
    {
        return match ($step) {
            'plan' => ['Jumlah pesanan' => $records['order']['quantity'], 'Tenggat' => $records['order']['due_date']],
            'purchase' => ['Kekurangan bahan' => $records['plan']['shortage']],
            'receive_material' => ['Jumlah dipesan' => $records['purchase']['quantity'], 'Referensi' => $records['purchase']['reference']],
            'test' => ['Kekerasan simulasi' => $this->sample($caseCode).' N', 'Rentang latihan' => '60–90 N'],
            'disposition' => ['Hasil QC' => $records['test']['result'] === 'pass' ? 'Dalam spesifikasi' : 'Di luar spesifikasi',
                'Telaah produksi' => $records['review']['note']],
            'close' => ['Hasil akhir' => $records['disposition']['decision'] === 'release' ? 'Dikirim' : 'Batch ditahan'],
            default => [],
        };
    }

    private function plan(array $input, int $order): array
    {
        $data = Validator::make($input, ['stock' => ['required', 'integer', 'between:0,1000000']])->validate();
        $data['shortage'] = max(0, $order - (int) $data['stock']);

        return $data;
    }

    private function sample(string $caseCode): int
    {
        return $caseCode === 'tablet-hold-v1' ? 43 : 75;
    }

    private function testRecord(string $caseCode, array $input): array
    {
        $force = $this->sample($caseCode);
        $data = Validator::make($input, [
            'result' => ['required', Rule::in([$force < 60 ? 'oos' : 'pass'])],
        ], ['result.in' => 'Bandingkan pembacaan dengan rentang spesifikasi yang ditampilkan.'])->validate();

        return ['force_n' => $force, ...$data];
    }

    private function text(array $input, string $key, int $length): array
    {
        return Validator::make($input, [$key => ['required', 'string', "max:$length"]])->validate();
    }
}
