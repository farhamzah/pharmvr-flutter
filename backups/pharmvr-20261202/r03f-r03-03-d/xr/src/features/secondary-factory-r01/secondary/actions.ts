import { Action, CLEARANCE, RECIPE, State, Station, countsFor, pendingRejects, acceptedCount } from './model';
export type Choice = { label: string; detail?: string; action: Action };
/** Shared choices for DOM, touch, and XR. Nothing dispatches merely because a panel is opened. */
export function stationChoices(s: State, station: Station): Choice[] {
  switch (station) {
    case 'clearance': return [
      ...Object.entries(CLEARANCE).map(([item, label]) => ({ label: (s.clearance[item as keyof typeof CLEARANCE] ? '✓ ' : '') + label, action: { type: 'inspect_clearance', item } as Action })),
      ...(!s.residueRemoved ? [{ label: 'Pisahkan label dan dokumen bets sebelumnya', action: { type: 'remove_previous' } as Action }] : []),
      { label: 'Konfirmasi hasil line clearance', action: { type: 'confirm_clearance' } },
    ];
    case 'receiving': return [
      { label: s.primaryHatchClosed ? 'Uji: buka sisi Primary' : 'Tutup sisi Primary', detail: 'Status kedua sisi transfer harus saling mengunci.', action: { type: 'primary_hatch', closed: !s.primaryHatchClosed } },
      { label: s.secondaryHatchOpen ? 'Tutup hatch Secondary' : 'Buka hatch Secondary', action: { type: 'secondary_hatch', open: !s.secondaryHatchOpen } },
      { label: 'Terima kontainer SIM-TAB-001 · 60 blister', detail: 'Label transfer sintetis: TRANSFER APPROVED.', action: { type: 'receive_blister', batch: RECIPE.batch, status: 'TRANSFER_APPROVED', quantity: RECIPE.issued.blister } },
      { label: 'Terima kontainer SIM-TAB-009', action: { type: 'receive_blister', batch: 'SIM-TAB-009', status: 'TRANSFER_APPROVED', quantity: 60 } },
    ];
    case 'materials': return [
      { label: 'Pindai label blister · ' + RECIPE.batch, action: { type: 'scan', material: 'blister', code: RECIPE.batch } },
      { label: `Pindai karton · ${s.cartonLot} / ${s.artwork}`, action: { type: 'scan', material: 'carton', code: s.cartonLot, artwork: s.artwork } },
      { label: 'Pindai leaflet · ' + s.leafletVersion, action: { type: 'scan', material: 'leaflet', code: s.leafletVersion } },
      { label: 'Segregasikan dan ganti karton berbeda', action: { type: 'replace_material', material: 'carton' } },
      { label: 'Segregasikan dan ganti leaflet berbeda', action: { type: 'replace_material', material: 'leaflet' } },
    ];
    case 'hmi': return [
      ...s.units.filter(u => !s.firstIpc ? u.destination === 'sample' : acceptedCount(s) >= RECIPE.target && u.destination === 'accepted').slice(-1).map(unit => ({
        label: `Ambil sampel IPC ${s.firstIpc ? 'akhir' : 'awal'} · ${unit.id}`,
        action: { type: 'collect_sample', kind: s.firstIpc ? 'final' : 'first', unitId: unit.id } as Action,
      })),
      { label: 'Cetak uji · SIM-TAB-001 / ED 2028-11', detail: 'Cocokkan hasil cetak dan barcode dengan dokumen.', action: { type: 'set_coding', batch: RECIPE.batch, expiry: RECIPE.expiry, barcode: RECIPE.barcode } },
      { label: 'Cetak uji · SIM-TAB-009 / ED 2028-11', action: { type: 'set_coding', batch: 'SIM-TAB-009', expiry: RECIPE.expiry, barcode: 'SIM-TAB-009' } },
      { label: 'Challenge: sampel cacat keluar ke reject', action: { type: 'challenge', observation: 'ejected' } },
      { label: 'Challenge: sampel cacat tetap di accepted', action: { type: 'challenge', observation: 'not_ejected' } },
      ...(s.scenario === 'checkweigher_fault' ? [{ label: 'Tahan lini dan panggil teknisi simulasi', action: { type: 'repair_checkweigher' } as Action }] : []),
      { label: s.guardClosed ? 'Buka guard mesin' : 'Tutup guard mesin', action: { type: 'guard', closed: !s.guardClosed } },
      { label: 'START', action: { type: 'start' } }, { label: 'STOP', action: { type: 'stop' } },
      { label: 'EMERGENCY STOP', action: { type: 'emergency' } }, { label: 'Reset latch emergency', action: { type: 'reset_emergency' } },
    ];
    case 'ipc': {
      const kind = s.firstIpc ? 'final' : 'first';
      return [
        { label: 'Letakkan sampel yang dibawa pada meja IPC', action: { type: 'place_sample' } },
        { label: `Catat IPC ${kind === 'first' ? 'awal' : 'akhir'} · 35,40 g / 2 blister`, detail: kind === 'first' ? 'Sampel awal disimpan terpisah.' : 'Pemeriksaan non-destruktif; jumlah isi merujuk jejak sensor inline.', action: { type: 'ipc', kind, weight: 35.4, blisterCount: 2, code: RECIPE.barcode, intact: true } },
        { label: 'Catat IPC · 33,00 g / 1 blister', action: { type: 'ipc', kind, weight: 33, blisterCount: 1, code: RECIPE.barcode, intact: true } },
      ];
    }
    case 'reject': return [
      ...(s.heldSample?.kind === 'final' ? [{ label: 'Kembalikan sampel IPC akhir utuh ke accepted', action: { type: 'return_sample' } as Action }] : []),
      ...pendingRejects(s).flatMap(unit => [
      { label: `${unit.id} → reject · leaflet tidak masuk`, action: { type: 'segregate', unitId: unit.id, destination: 'reject', reason: 'MISSING_LEAFLET' } as Action },
      { label: `${unit.id} → reject · barcode tidak terbaca`, action: { type: 'segregate', unitId: unit.id, destination: 'reject', reason: 'BARCODE_UNREADABLE' } as Action },
      { label: `${unit.id} → accepted`, action: { type: 'segregate', unitId: unit.id, destination: 'accepted', reason: 'MACHINE_CONTINUE' } as Action },
    ]),
    ];
    case 'case': return [
      { label: 'Isi dan label satu case · 12 karton accepted', action: { type: 'case_pack', quantity: 12 } },
      { label: 'Isi satu case · 13 karton', action: { type: 'case_pack', quantity: 13 } },
    ];
    case 'pallet': return [
      { label: `Susun pallet · ${s.cases} case / ${acceptedCount(s)} karton / ${RECIPE.batch}`, action: { type: 'palletize', batch: RECIPE.batch, cases: s.cases } },
      { label: 'Gabungkan case bets SIM-TAB-009', action: { type: 'palletize', batch: 'SIM-TAB-009', cases: s.cases } },
    ];
    case 'handover': {
      const actual = countsFor(s);
      const wrong = JSON.parse(JSON.stringify(actual)); wrong.leaflet.unused += 1;
      const summary = (counts: typeof actual) => Object.entries(counts).map(([key, row]) => `${key}: ${row.accepted} baik / ${row.rejected} reject / ${row.sample} sampel / ${row.unused} sisa`).join(' · ');
      return [
        { label: 'Rekonsiliasi: gunakan catatan hitung A', detail: summary(actual), action: { type: 'reconcile', counts: actual } },
        { label: 'Rekonsiliasi: gunakan catatan hitung B', detail: summary(wrong), action: { type: 'reconcile', counts: wrong } },
        ...(s.scenario === 'reconciliation_difference' ? [{ label: 'Investigasi wadah sisa dan catat temuan leaflet', action: { type: 'investigate_difference' } as Action }] : []),
        { label: 'Lengkapi dokumen dan tanda tangan operator latihan', detail: 'Dokumen hanya untuk latihan batch sintetis; bukan tanda tangan regulatori.', action: { type: 'document', batch: RECIPE.batch, operator: 'OPERATOR-SIM', note: 'Dokumen IPC, reject, rekonsiliasi, dan pallet diperiksa untuk transfer FG Karantina.' } },
        { label: 'Serahkan produk + dokumen ke FG Karantina', detail: 'QA memutuskan RELEASE / HOLD / REJECT melalui alur terpisah.', action: { type: 'handover', destination: 'FG_QUARANTINE', documents: true } },
      ];
    }
  }
}
