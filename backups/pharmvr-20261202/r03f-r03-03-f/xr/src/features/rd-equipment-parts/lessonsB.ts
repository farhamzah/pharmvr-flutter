import type {PartLesson} from './types';

const highShear = "https://www.glatt.com/technologies/agglomeration-granulation/high-shear-granulation/";
const fluidBed = "https://www.gea.com/en/products/dryers-particle-processing/fluid-beds/fluid-bed-rd-processing/";
const hammer = "https://frewitt.com/en/products/flexmill-lab-hw-1/";
const cone = "https://frewitt.com/en/products/flexmill-lab-cw-50/";
const sieve = "https://www.retsch.com/products/sieving/sieve-shakers/as-200-control/";
const rolls = "https://www.alexanderwerk.com/files/downloads/download-katalog/download-produkte/alexanderwerk-bt-120-pharma-en.pdf";
const handling = "https://www.lbbohle.com/pharma-machines-processes/handling";
const facility = "https://www.tecnalia.com/en/infrastructure/pharmaceutical-development-laboratory";

export const lessonsB: Record<string, PartLesson[]> = {
  "hsg": [
    {
      id: "bowl", name: "Mixing Bowl", alias: "Bejana pencampur",
      where: "Bejana silinder berada di bawah tutup, mengelilingi pengaduk.",
      use: "Menampung serbuk dan cairan pengikat selama pembentukan granul.",
      link: "Bentuk bejana mengarahkan bahan kembali ke impeller sehingga bagian campuran yang berbeda ikut terbasahi.",
      source: highShear,
    },
    {
      id: "impeller", name: "Impeller", alias: "Pengaduk utama",
      where: "Tiga bilah berada dekat dasar bejana.",
      use: "Memutar dan melipat campuran agar cairan pengikat tersebar di antara partikel.",
      link: "Geraknya membantu partikel basah saling menempel menjadi granul. Chopper memecah gumpalan yang terlalu besar.",
      source: highShear,
    },
    {
      id: "chopper", name: "Chopper", alias: "Pisau pemecah gumpalan",
      where: "Pisau kecil menjorok dari dinding samping bejana.",
      use: "Memberi gaya geser pada gumpalan yang melewati ujung pisau.",
      link: "Impeller membawa bahan ke daerah kerja chopper. Kerja keduanya memengaruhi sebaran ukuran granul.",
      source: highShear,
    },
    {
      id: "lid", name: "Bowl Lid", alias: "Tutup bejana",
      where: "Tutup melintang di atas bibir bejana.",
      use: "Menutup ruang pencampuran dan menyediakan jalur masuk cairan pengikat.",
      link: "Selang menyalurkan pengikat melalui tutup sehingga bahan dapat dibasahi selama pencampuran.",
      source: highShear,
    },
    {
      id: "binder-line", name: "Binder Line", alias: "Selang cairan pengikat",
      where: "Selang melengkung dari sisi mesin menuju port pada tutup.",
      use: "Menyalurkan cairan pengikat ke campuran serbuk.",
      link: "Impeller menyebarkan cairan yang masuk. Pembasahan setempat yang berlebihan dapat membentuk gumpalan besar.",
      source: highShear,
    },
    {
      id: "discharge", name: "Discharge Port", alias: "Saluran keluar granul",
      where: "Lubang keluaran berada di sisi bawah bejana, di atas wadah penerima.",
      use: "Menyalurkan granul basah ke wadah tahap berikutnya.",
      link: "Sisa yang tertahan di saluran memengaruhi jumlah granul yang dapat dipindahkan.",
      source: highShear,
    },
  ],
  "fbd": [
    {
      id: "bowl", name: "Product Bowl", alias: "Wadah granul",
      where: "Bejana yang menyempit ke bawah berada di atas pelat pembagi udara.",
      use: "Menampung granul basah sambil memberi ruang bagi partikel yang terangkat oleh udara.",
      link: "Tinggi lapisan bahan memengaruhi kemudahan udara melewati granul dan pemerataan pengeringan.",
      source: fluidBed,
    },
    {
      id: "distributor", name: "Air Distributor Plate", alias: "Pelat pembagi udara",
      where: "Pelat berada pada dasar wadah granul, tepat di atas saluran udara masuk.",
      use: "Menyebarkan udara pengering ke berbagai bagian lapisan granul.",
      link: "Bila aliran terkonsentrasi di satu tempat, sebagian granul dapat tetap lebih lembap.",
      source: fluidBed,
    },
    {
      id: "filters", name: "Product Filters", alias: "Filter penahan partikel",
      where: "Elemen filter berada di ruang atas, sebelum jalur udara keluar.",
      use: "Menahan partikel halus yang terbawa aliran udara.",
      link: "Udara melewati filter menuju saluran keluar. Filter yang tersumbat dapat membatasi aliran dan mengubah fluidisasi.",
      source: fluidBed,
    },
    {
      id: "exhaust", name: "Exhaust Duct", alias: "Saluran udara buang",
      where: "Pipa di bagian atas mesin menghubungkan ruang filter dengan saluran buang.",
      use: "Membawa udara yang telah menyerap uap air keluar dari mesin.",
      link: "Aliran melalui saluran ini melengkapi jalur dari pelat pembagi ke filter. Kadar lembap akhir tetap diperiksa pada sampel.",
      source: fluidBed,
    },
  ],
  "hw": [
    {
      id: "hopper", name: "Feed Hopper", alias: "Corong umpan",
      where: "Corong berada di atas kepala penggiling.",
      use: "Mengarahkan bahan ke ruang rotor.",
      link: "Pasokan yang tersendat membuat beban pada rotor berubah selama penggilingan.",
      source: hammer,
    },
    {
      id: "rotor", name: "Hammer Rotor", alias: "Rotor palu",
      where: "Rotor terletak di tengah ruang penggilingan, di balik penutup depan.",
      use: "Palu yang berputar memukul dan memecah bahan.",
      link: "Ukuran hasil dipengaruhi oleh tumbukan dan bukaan saringan yang dilewati partikel.",
      source: hammer,
    },
    {
      id: "cover", name: "Mill Head Cover", alias: "Penutup kepala penggiling",
      where: "Penutup berada di depan rotor dan terikat pada rumah penggiling.",
      use: "Menutup ruang rotor dan membatasi keluarnya serbuk selama penggilingan.",
      link: "Penutup dapat dikenali dari engsel dan penguncinya. Dalam operasi, bahan keluar melalui jalur yang menuju wadah penerima.",
      source: hammer,
    },
    {
      id: "receiver", name: "Product Receiver", alias: "Wadah hasil giling",
      where: "Wadah berada di bawah saluran keluar kepala penggiling.",
      use: "Menampung hasil sesudah partikel melewati saringan.",
      link: "Hasil yang terkumpul dapat ditimbang dan diambil sampelnya untuk membandingkan distribusi ukuran partikel.",
      source: hammer,
    },
  ],
  "cw": [
    {
      id: "hopper", name: "Feed Hopper", alias: "Corong umpan",
      where: "Corong berada di atas bagian kepala yang berbentuk kerucut.",
      use: "Menyalurkan bahan ke impeller.",
      link: "Pengumpanan yang teratur membantu menjaga beban pada impeller dan saringan.",
      source: cone,
    },
    {
      id: "rotor", name: "Impeller", alias: "Rotor penggiling",
      where: "Rotor terpasang di dalam ruang saringan kerucut.",
      use: "Mendorong gumpalan melintasi permukaan saringan sambil memecahnya.",
      link: "Bukaan saringan dan kerja rotor bersama-sama menentukan ukuran bahan yang keluar.",
      source: cone,
    },
    {
      id: "screen", name: "Conical Screen", alias: "Saringan kerucut",
      where: "Saringan mengelilingi rotor dan menyempit ke arah keluaran.",
      use: "Meloloskan bahan melalui bukaan setelah gumpalan diperkecil.",
      link: "Bukaan memengaruhi ukuran hasil. Detail lubang ditampilkan secara sederhana pada model.",
      source: cone,
    },
    {
      id: "receiver", name: "Product Receiver", alias: "Wadah hasil giling",
      where: "Wadah berada tepat di bawah kepala penggiling.",
      use: "Menampung bahan yang telah melewati saringan kerucut.",
      link: "Hasil dalam wadah dapat diambil untuk membandingkan ukuran sebelum dan sesudah penggilingan.",
      source: cone,
    },
  ],
  "bt": [
    {
      id: "hopper", name: "Feed Hopper", alias: "Corong umpan",
      where: "Corong berada di atas pangkal tabung umpan.",
      use: "Menampung campuran serbuk sebelum masuk ke pengumpan.",
      link: "Aliran dari corong memengaruhi kesinambungan pasokan serbuk ke celah rol.",
      source: rolls,
    },
    {
      id: "feed-tube", name: "Feed Tube", alias: "Tabung umpan",
      where: "Tabung mendatar menghubungkan dasar corong dengan bagian rol.",
      use: "Membatasi jalur serbuk yang didorong pengumpan menuju celah rol.",
      link: "Pasokan yang berubah-ubah dapat menghasilkan pita dengan kepadatan yang berbeda.",
      source: rolls,
    },
    {
      id: "rollers", name: "Compaction Rolls", alias: "Pasangan rol pemadat",
      where: "Dua rol sejajar berada di ujung pengumpan, di balik pelindung.",
      use: "Rol berputar berlawanan arah dan memadatkan serbuk di celahnya menjadi pita.",
      link: "Tekanan dan pengisian celah memengaruhi kepadatan pita serta sifat granul setelah digiling.",
      source: rolls,
    },
    {
      id: "chute", name: "Discharge Chute", alias: "Talang keluaran",
      where: "Talang terletak di bawah pasangan rol, di atas wadah penerima.",
      use: "Memandu bahan hasil pemadatan ke wadah.",
      link: "Bahan yang tertahan di talang mengurangi hasil yang terkumpul untuk penggilingan berikutnya.",
      source: rolls,
    },
    {
      id: "receiver", name: "Product Receiver", alias: "Wadah hasil pemadatan",
      where: "Wadah terbuka berada di bawah talang keluaran.",
      use: "Menampung bahan yang meninggalkan celah rol.",
      link: "Penimbangan hasil membantu menelusuri perpindahan bahan dari pemadatan ke penggilingan.",
      source: handling,
    },
  ],
  "as": [
    {
      id: "sieves", name: "Sieve Stack", alias: "Tumpukan ayakan",
      where: "Ayakan berbentuk cincin tersusun di atas basis penggetar.",
      use: "Tiap lapisan memisahkan partikel menurut ukuran bukaan.",
      link: "Massa yang tertahan di tiap ayakan digunakan untuk menyusun distribusi ukuran sampel.",
      source: sieve,
    },
    {
      id: "clamp", name: "Clamping Assembly", alias: "Penjepit tumpukan ayakan",
      where: "Batang samping dan palang atas menahan tutup di atas tumpukan.",
      use: "Menjaga setiap ayakan tetap rapat saat bergetar.",
      link: "Sambungan yang longgar memungkinkan bahan keluar di celah dan mengganggu perolehan massa.",
      source: sieve,
    },
    {
      id: "drive", name: "Vibratory Drive", alias: "Unit penggetar",
      where: "Unit berada pada alas di bawah tumpukan ayakan.",
      use: "Menggerakkan tumpukan agar partikel berulang kali bertemu dengan bukaan ayakan.",
      link: "Besar dan lama getaran memengaruhi pemisahan. Kondisi pengayakan perlu konsisten saat membandingkan sampel.",
      source: sieve,
    },
  ],
  "press": [
    {
      id: "receiver", name: "Premix Receiver", alias: "Wadah penerima premiks",
      where: "Wadah silinder berada di atas meja penerima.",
      use: "Menampung campuran sebelum dialihkan ke tahap kempa langsung.",
      link: "Identitas wadah menghubungkan bahan masuk dengan sampel atau tahap pencetakan berikutnya.",
      source: handling,
    },
    {
      id: "controls", name: "Local Panel", alias: "Panel lokal",
      where: "Panel kecil berada di sisi wadah pada meja penerima.",
      use: "Menjadi titik pengenalan stasiun penerimaan pada model.",
      link: "Operator mencocokkan identitas campuran dengan catatan pemindahan sebelum mengirim bahan ke mesin cetak.",
      source: facility,
    },
  ],
};
