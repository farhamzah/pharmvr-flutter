import type { ActivityId } from '../rd-wave6-activities/catalog';
import type { Readings } from '../rd-wave6-activities/activityTypes';
import type { Point } from './ToolModels';

export type InspectPart = {
  id: string;
  title: string;
  at: Point;
  mechanism: string;
  reading?: readonly string[];
};

export type MachineInspection = {
  title: string;
  tab: string;
  parts: readonly InspectPart[];
  replay?: string;
};

const mold = (ovula: boolean): MachineInspection => ({
  title: ovula ? 'Cetakan ovula · 10 rongga' : 'Cetakan suppositoria · 10 rongga', tab: 'Cetakan',
  parts: [
    { id: 'cavity', title: 'Rongga cetak', at: [.13, .268, .11], mechanism: ovula
      ? 'Rongga ovoid menahan isi dengan orientasi yang sama dalam penelusuran unit. Massa tiap posisi melekat pada cetakan ini.'
      : 'Rongga torpedo mengarahkan bentuk dan posisi unit. Kapasitas basis kosong diperiksa sebelum menghitung kebutuhan batch.',
    reading: ['Kalibrasi cetakan (g basis kosong/rongga)', 'Rongga 1 (g)'] },
    { id: 'hinge', title: 'Pin dan engsel cetakan', at: [-.239, .312, .107], mechanism: 'Engsel menjaga dua sisi sejajar saat cetakan ditutup. Periksa bidang sambungan sebelum pengisian dan pelepasan.' },
    { id: 'tray', title: 'Baki unit keluar', at: [.14, .111, .208], mechanism: 'Baki menampung unit yang keluar dan menjaga urutan posisi untuk evaluasi bentuk, permukaan dan massa.',
      reading: ['Rentang massa unit simulasi (g)', 'Bentuk contoh'] },
  ],
});

const kettle: MachineInspection = { title: 'Bejana berjaket', tab: 'Bejana', parts: [
  { id: 'impeller', title: 'Poros dan bilah pengaduk', at: [-.024, .362, .058], mechanism: 'Motor memutar poros dan membasahi bagian dasar bejana saat basis cair. Periksa penyebaran penanda sebelum menuang.', reading: ['Putaran pengaduk model (rpm)'] },
  { id: 'jacket', title: 'Jaket dan saluran termal', at: [-.145, .235, .112], mechanism: 'Fluida termal berada di ruang jaket. Panas melewati dinding bejana sehingga basis berubah fase di sisi kontak produk.', reading: ['Suhu basis cair model (°C)'] },
  { id: 'outlet', title: 'Katup keluar dan nosel tuang', at: [.242, .153, .135], mechanism: 'Katup mengalirkan basis cair ke cetakan. Hasil dan sisa ditelusuri bersama limpasan ke baki.', reading: ['Basis di cetakan (g)', 'Limpasan ke baki (g)'] },
] };

const chiller: MachineInspection = { title: 'Mini chiller', tab: 'Chiller', parts: [
  { id: 'coil', title: 'Sensor dan evaporator', at: [-.099, .337, .087], mechanism: 'Sensor membaca udara di ruang dingin. Evaporator mengambil panas ruang, kemudian panas keluar melalui sistem pendingin.',
    reading: ['Suhu ruang chiller model (°C)'] },
  { id: 'drawer', title: 'Laci dan rel cetakan', at: [.032, .227, .24], mechanism: 'Rel menjaga baki dalam posisi rata selama solidifikasi. Catat identitas cetakan dan selesaikan pendinginan sebelum membuka mold.',
    reading: ['Waktu pendinginan model (menit)', 'Status pendinginan'] },
] };

export const mechanismInspections: Partial<Record<ActivityId, Readonly<Record<string, MachineInspection>>>> = {
  'S07-PRESS': {
    press: { title: 'Tablet press putar', tab: 'Komponen press', replay: 'Putar satu siklus', parts: [
      { id: 'feed', title: 'Hopper dan feed frame', at: [-.153, .441, .046], mechanism: 'Hopper memasok final mix ke feed frame. Frame menghantarkan serbuk ke die saat turret melewati zona isi.' },
      { id: 'punch', title: 'Punch atas dan punch bawah', at: [.045, .338, .124], mechanism: 'Kedua punch masuk die pada kompresi. Punch bawah menentukan ruang isi dan naik saat tablet diejeksi.', reading: ['Setelan kempa model (kN)', 'Tekanan model (indeks)'] },
      { id: 'turret', title: 'Turret dan lubang die', at: [-.075, .238, .182], mechanism: 'Turret membawa die melewati isi, prekompresi, kompresi dan ejeksi. Waktu tinggal mengikuti setelan putaran model.' },
      { id: 'rollers', title: 'Rol dan jalur tekanan', at: [.194, .415, .064], mechanism: 'Rol membantu memindahkan gaya ke punch melalui profil mekanis. Periksa gerak punch dan guard sebelum mencoba pola kompresi.' },
      { id: 'chute', title: 'Pengarah ejeksi dan baki', at: [.232, .154, .223], mechanism: 'Pengarah memindahkan tablet keluar setelah die terbuka. Pisahkan contoh IPC dengan identitas lot untuk penimbangan dan pemeriksaan.' },
    ] },
  },
  'S08-CAPSULE': {
    filler: { title: 'Pengisi kapsul semiotomatis', tab: 'Cincin semiotomatis', parts: [
      { id: 'rings', title: 'Cincin cap/body dan pemisah', at: [-.199, .264, .140], mechanism: 'Cincin dapat dipindahkan. Vakum menarik body ke dudukan bawah sementara cap ditahan cincin atas.', reading: ['Ukuran shell latihan', 'Massa shell tara (mg)'] },
      { id: 'auger', title: 'Hopper dan auger', at: [-.029, .397, .050], mechanism: 'Auger menyalurkan isi ke body yang terbuka. Setelan dosis dan aliran bahan memengaruhi massa isi yang diamati.', reading: ['Massa isi model (mg)'] },
      { id: 'closing', title: 'Kepala penutup dan pengarah', at: [.231, .323, .131], mechanism: 'Kepala penutup menekan kedua sisi ketika cincin sejajar. Tahan operasi saat cap miring dan periksa kembali dudukannya.', reading: ['Isi bersih (mg)'] },
    ] },
    'filler-auto': { title: 'Pengisi kapsul otomatis', tab: 'Turret otomatis', replay: 'Putar demo turret', parts: [
      { id: 'turret', title: 'Turret dan segmen', at: [-.063, .260, .156], mechanism: 'Turret mengindeks pasangan segmen atas dan bawah melalui stasiun. Pindah stasiun berlangsung melalui putaran mesin.' },
      { id: 'tamping', title: 'Stasiun dosis dan tamping', at: [.058, .369, .092], mechanism: 'Pin menurunkan dosis ke posisi body pada stasiun yang sesuai. Segmen disatukan kembali sesudah tahap dosis.' },
      { id: 'ejector', title: 'Pin ejeksi dan keluaran', at: [.205, .221, .163], mechanism: 'Ejektor melepaskan unit yang sudah ditutup. Pemeriksaan otomatis pada alat pembanding memakai konfigurasi vendor dan prosedur tersendiri.' },
    ] },
  },
  'S10-FILM': {
    pan: { title: 'Pan salut film', tab: 'Komponen pan', parts: [
      { id: 'drum', title: 'Drum berpori dan baffle', at: [-.099, .304, .191], mechanism: 'Baffle mengangkat dan menjatuhkan inti di sepanjang drum. Pori menjadi jalur udara ketika bed tablet melintas.', reading: ['Putaran pan model (rpm)'] },
      { id: 'gun', title: 'Gun dan nosel pengabut', at: [.052, .393, .167], mechanism: 'Gun mengarahkan droplet pada bed yang sedang bergerak. Laju cairan serta pengeringan memengaruhi ketebalan dan permukaan.', reading: ['Laju semprot model (g/menit)'] },
      { id: 'duct', title: 'Saluran udara dan exhaust', at: [-.260, .465, .06], mechanism: 'Udara proses melewati bed dan membawa uap keluar. Pemantauan aliran mencegah penyemprotan pada kondisi yang tidak tercatat.', reading: ['Aliran udara model (m³/jam)', 'Suhu udara keluar model (°C)'] },
    ] },
  },
  'S10-SUGAR': {
    pan: { title: 'Pan salut gula', tab: 'Komponen pan', parts: [
      { id: 'drum', title: 'Pan miring dan bed inti', at: [-.117, .286, .158], mechanism: 'Pan padat miring menggulingkan inti berulang kali. Lapisan dibangun bertahap dan masing-masing tahap memerlukan perataan.', reading: ['Siklus pembangunan'] },
      { id: 'syrup', title: 'Wadah dan corong sirup', at: [.146, .426, .063], mechanism: 'Sirup mengalir sebagai umpan ke bed inti. Waktu pengeringan serta pembasahan memengaruhi keseragaman lapisan.', reading: ['Waktu pengeringan model (menit)'] },
    ] },
  },
  'S11-FBC': {
    bed: { title: 'Fluid-bed coater · semprot bawah', tab: 'Komponen coater', parts: [
      { id: 'distributor', title: 'Plenum dan distributor udara', at: [-.095, .152, .14], mechanism: 'Plenum membagi udara ke distributor. Beda tekanan membantu menunjukkan keadaan unggun sebelum mengoperasikan nosel.', reading: ['Laju udara model (m³/jam)', 'Beda tekanan bed model (Pa)'] },
      { id: 'nozzle', title: 'Nosel bawah dan jalur pengikat', at: [.027, .219, .126], mechanism: 'Nosel menyemprot cairan pelapis dari bawah. Inti yang terangkat melewati pengabutan dan mengering pada jalur kembali.', reading: ['Laju pengikat model (g/menit)'] },
      { id: 'insert', title: 'Insert Wurster dan anulus', at: [-.069, .356, .119], mechanism: 'Inti naik di insert tengah lalu turun melalui anulus di tepi. Beberapa lintasan menambah lapisan pada inti yang sudah ada.' },
      { id: 'filter', title: 'Filter keluar', at: [.076, .474, .128], mechanism: 'Filter menahan partikel pada saluran gas keluar. Periksa kondisi filter jika sirkulasi atau pembacaan tekanan menyimpang.' },
    ] },
  },
  'S11-SD': {
    dryer: { title: 'Spray dryer · atomisasi dan siklon', tab: 'Komponen dryer', parts: [
      { id: 'feed', title: 'Reservoir dan pompa umpan', at: [-.238, .327, .115], mechanism: 'Pompa mengirim larutan atau dispersi ke atomizer. Umpan dan gas pengering masuk jalur terpisah.', reading: ['Laju umpan model (mL/menit)'] },
      { id: 'atomizer', title: 'Nosel atomisasi atas', at: [-.076, .529, .079], mechanism: 'Atomizer membagi umpan menjadi droplet. Di ruang pengering, droplet kehilangan pelarut sebelum masuk jalur pemisahan.', reading: ['Suhu udara masuk model (°C)'] },
      { id: 'cyclone', title: 'Siklon dan gas keluar', at: [.215, .332, .151], mechanism: 'Gas membawa partikel ke jalur tangensial. Serbuk terkumpul melalui bagian bawah dan gas keluar melalui jalur pusat.', reading: ['Suhu gas keluar model (°C)'] },
      { id: 'collector', title: 'Penampung serbuk', at: [.215, .149, .149], mechanism: 'Wadah tertutup menampung serbuk. Catat identitas, massa yang tertampung dan sisa ruang sebelum membuka kolektor.', reading: ['Kolektor (g)', 'Sisa ruang (g)'] },
    ] },
  },
  'S12-PROFILE': {
    vessels: { title: 'Instrumen disolusi · tiga bejana', tab: 'Komponen disolusi', parts: [
      { id: 'drive', title: 'Kepala penggerak dan poros', at: [-.126, .387, .131], mechanism: 'Penggerak menjaga putaran tiap dayung. Periksa tinggi kepala dan setelan yang dipilih pada dokumen metode.',
        reading: ['Putaran dayung model (rpm)'] },
      { id: 'bath', title: 'Bak termal dan bejana', at: [-.173, .166, .146], mechanism: 'Bak mengondisikan media. Label bejana mengaitkan media, suhu, volume dan bentuk sediaan pada catatan uji.',
        reading: ['Suhu media model (°C)', 'Volume tiap bejana (mL)'] },
      { id: 'paddle', title: 'Dayung dan posisi pengadukan', at: [-.004, .225, .131], mechanism: 'Dayung berputar di bejana. Posisi relatif dayung dan sampel memengaruhi pembandingan profil.', reading: ['Revisi metode'] },
      { id: 'sample', title: 'Kanula dan jalur alikuot', at: [.231, .308, .147], mechanism: 'Kanula mengambil volume yang ditetapkan pada waktu yang tercatat. Jejak volume dan penggantian media diperlukan pada perhitungan.',
        reading: ['Volume alikuot (mL)', 'Waktu lanjut (menit)'] },
    ] },
  },
  'S13-SUP': { bowl: kettle, mold: mold(false), chiller },
  'S13-OVU': { bowl: kettle, mold: mold(true), chiller },
};

export function observedPartReadings(part: InspectPart | undefined, facts: Readings): string {
  return (part?.reading ?? []).flatMap(key => {
    const value = facts[key];
    return value === undefined ? [] : [`${key} ${typeof value === 'number' ? value.toLocaleString('id-ID') : value}`];
  }).join(' · ');
}
