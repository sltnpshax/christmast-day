/**
 * Konfigurasi statis, palet suasana, daftar kado, refleksi, dan kuis.
 */

export const STORAGE_KEY = 'pohon_harapan_kasih_next_v1';

export const DEFAULT_STATE = {
  recipient: "Sahabatku & Keluarga",
  sender: "Sahabat Terbaikmu",
  letter: "Di hari Natal yang penuh damai ini, aku menyiapkan ruang kecil yang hangat ini khusus untukmu dan seluruh keluarga di rumah.\n\nTerima kasih sudah menjadi sahabat yang selalu membawa kebaikan dan tawa sepanjang tahun ini. Semoga terang Natal memenuhi setiap sudut rumah kalian dengan kesehatan, sukacita, dan berkat yang melimpah.\n\nSilakan putar pohonnya, klik bintang di puncak, buka kotak kado di bawah pohon, dan ajak seluruh keluarga menggantungkan ornamen doa bersama.",
  mood: 'cozy',
  treeStyle: 'classic',
  wishes: [
  {
    "id": "w1",
    "author": "Sahabatmu",
    "category": "Doa",
    "message": "Selamat Natal! Semoga damai dan sukacita selalu menyertai langkahmu dan keluarga sepanjang tahun mendatang.",
    "color": "#d4a34b",
    "shape": "star",
    "date": "25 Des 2026"
  },
  {
    "id": "w2",
    "author": "Ayah & Ibu",
    "category": "Syukur",
    "message": "Bersyukur rumah selalu penuh tawa. Tuhan berkati kesehatan dan masa depan anak-anak kami.",
    "color": "#c93640",
    "shape": "sphere",
    "date": "25 Des 2026"
  },
  {
    "id": "w3",
    "author": "Kakak",
    "category": "Harapan",
    "message": "Kiranya tahun baru membuka pintu kesempatan baik dan hati yang selalu bersyukur.",
    "color": "#4e89b8",
    "shape": "diamond",
    "date": "25 Des 2026"
  },
  {
    "id": "w4",
    "author": "Adik",
    "category": "Keluarga",
    "message": "Semoga kita selalu bisa makan malam hangat dan liburan bareng seperti hari ini. Merry Christmas!",
    "color": "#e8edf2",
    "shape": "sphere",
    "date": "25 Des 2026"
  },
  {
    "id": "w5",
    "author": "Oma & Opa",
    "category": "Doa",
    "message": "Tetap rukun, saling mengasihi, dan jadilah terang bagi sesama di mana pun berada.",
    "color": "#d4a34b",
    "shape": "sphere",
    "date": "25 Des 2026"
  },
  {
    "id": "w6",
    "author": "Om & Tante",
    "category": "Syukur",
    "message": "Sukacita Natal yang berlimpah dan kebahagiaan tanpa henti untuk seluruh keluarga di rumah!",
    "color": "#c93640",
    "shape": "diamond",
    "date": "25 Des 2026"
  }
],
};

export const GIFTS = [
  {
    id: 'g1',
    icon: '☕',
    title: 'Malam Cokelat Hangat',
    desc: 'Voucher satu malam santai minum teh atau cokelat hangat bersama keluarga sambil bercerita kenangan terbaik 2026.',
    code: 'NOEL-HANGAT-01',
    color: 0xb83a42,
    ribbon: 0xf5d08a,
    pos: { x: 1.52, z: 1.25 },
    size: { w: 0.64, h: 0.54, d: 0.64 },
    rotY: 0.42,
  },
  {
    id: 'g2',
    icon: '🎲',
    title: 'Malam Permainan Tanpa HP',
    desc: 'Satu sesi penuh bermain board game, tebak kata, atau kuis Natal bersama tanpa layar selama dua jam penuh!',
    code: 'NOEL-SERU-02',
    color: 0x1d4e89,
    ribbon: 0xe8edf2,
    pos: { x: -1.48, z: 1.32 },
    size: { w: 0.6, h: 0.68, d: 0.58 },
    rotY: -0.34,
  },
  {
    id: 'g3',
    icon: '🎬',
    title: 'Bioskop Ruang Tamu',
    desc: 'Pilih satu film keluarga favorit, siapkan camilan buatan rumah, dan nikmati malam nonton bareng.',
    code: 'NOEL-FILM-03',
    color: 0x185c47,
    ribbon: 0xf5d08a,
    pos: { x: 0.08, z: 2.0 },
    size: { w: 0.78, h: 0.44, d: 0.56 },
    rotY: 0.14,
  },
  {
    id: 'g4',
    icon: '📸',
    title: 'Foto Keluarga Tahunan',
    desc: 'Abadikan satu foto bersama terbaik di hari Natal ini dan tuliskan satu harapan di balik kenangan tersebut.',
    code: 'NOEL-KENANG-04',
    color: 0xe6dac5,
    ribbon: 0xb83a42,
    pos: { x: -1.85, z: -0.58 },
    size: { w: 0.62, h: 0.5, d: 0.62 },
    rotY: 0.75,
  },
  {
    id: 'g5',
    icon: '💌',
    title: 'Kartu Terima Kasih Jujur',
    desc: 'Pilih satu orang terdekat di rumah dan sampaikan tiga hal baik yang paling kamu syukuri darinya.',
    code: 'NOEL-KASIH-05',
    color: 0x6b2f7a,
    ribbon: 0xf5d08a,
    pos: { x: 1.82, z: -0.6 },
    size: { w: 0.58, h: 0.6, d: 0.58 },
    rotY: -0.58,
  },
];

export const REFLECTIONS = [
  {
    text: '"Kiranya terang pengharapan selalu menyinari hati dan rumahmu, bahkan di hari-hari yang terasa paling berat."',
    ref: 'Refleksi: Terang Natal',
    note: 'Sebesar apa pun tantangan tahun ini, kasih dan pengharapan selalu membuka jalan baru bagi keluarga kita.',
  },
  {
    text: '"Anugerah terbesar di hari Natal bukanlah kemewahan di meja, melainkan kehangatan orang-orang terkasih yang hadir."',
    ref: 'Refleksi: Anugerah Kasih',
    note: 'Luangkan waktu memeluk dan berterima kasih kepada setiap anggota keluarga hari ini.',
  },
  {
    text: '"Damai sejahtera bertumbuh di rumah yang penuh pengampunan, telinga yang mendengar, dan hati yang saling menguatkan."',
    ref: 'Refleksi: Damai Keluarga',
    note: 'Tutup tahun ini dengan hati lega dan buka lembaran baru dengan sikap saling mengasihi.',
  },
  {
    text: '"Rasa syukur membuat hal sederhana terasa cukup dan mengubah malam biasa menjadi kenangan hangat sepanjang masa."',
    ref: 'Refleksi: Syukur Natal',
    note: 'Bagikan satu hal kecil paling membahagiakan tahun ini secara bergiliran bersama keluarga.',
  },
  {
    text: '"Setiap langkah baru di tahun mendatang selalu disertai harapan bagi siapa saja yang terus menabur kebaikan."',
    ref: 'Refleksi: Harapan 2027',
    note: 'Semoga rumah kita terus menjadi tempat yang membawa senyum bagi sesama.',
  },
];

export const QUIZ = [
  {
    q: 'Kota manakah yang dikenal sebagai tempat kelahiran Yesus dalam tradisi Natal?',
    options: ['Yerusalem', 'Betlehem', 'Nazaret', 'Galilea'],
    answer: 1,
    note: 'Betlehem berada di sebelah selatan Yerusalem dan dikenal sebagai Kota Daud.',
  },
  {
    q: 'Simbol apakah yang biasanya menghiasi puncak pohon Natal?',
    options: ['Lonceng', 'Bintang Pengharapan', 'Kaus Kaki', 'Pita Merah'],
    answer: 1,
    note: 'Bintang puncak melambangkan terang yang menuntun orang bijak dari Timur.',
  },
  {
    q: 'Berapa macam hadiah yang dipersembahkan para Majus?',
    options: ['Dua', 'Tiga', 'Empat', 'Lima'],
    answer: 1,
    note: 'Tiga macam persembahan itu adalah emas, kemenyan, dan mur.',
  },
  {
    q: 'Tanggal berapakah Hari Natal dirayakan setiap tahunnya?',
    options: ['24 Desember', '25 Desember', '26 Desember', '1 Januari'],
    answer: 1,
    note: 'Malam Natal diperingati 24 Desember dan puncaknya pada 25 Desember.',
  },
  {
    q: 'Warna hijau pohon cemara Natal melambangkan apa?',
    options: ['Harapan & kehidupan', 'Musim panas', 'Kemewahan', 'Kesunyian'],
    answer: 0,
    note: 'Cemara tetap hijau saat musim dingin sebagai simbol pengharapan.',
  },
  {
    q: 'Apa makna utama tradisi bertukar kado Natal?',
    options: ['Pamer hadiah', 'Berbagi kasih & sukacita', 'Mencari untung', 'Berlomba'],
    answer: 1,
    note: 'Kado mencerminkan ketulusan berbagi perhatian bagi orang terkasih.',
  },
];

export const MOODS = {
  cozy: {
    name: 'Malam Hangat',
    subtitle: 'Lampu emas lembut',
    dot: 'bg-amber-300',
    bg: 'radial-gradient(circle at 50% 34%, #133528 0%, #071711 58%, #030a07 100%)',
    lights: [0xffebba, 0xf5d08a, 0xffaa55, 0xfff5dc],
    star: 0xffdf8d,
    key: 0xffe4b8,
    rim: 0x73a8ff,
  },
  bethlehem: {
    name: 'Malam Kudus',
    subtitle: 'Biru safir damai',
    dot: 'bg-sky-300',
    bg: 'radial-gradient(circle at 50% 34%, #102a52 0%, #07142b 58%, #020712 100%)',
    lights: [0xe0f2fe, 0x7dd3fc, 0xfde68a, 0xffffff],
    star: 0xfff3b0,
    key: 0xc2dfff,
    rim: 0x38bdf8,
  },
  aurora: {
    name: 'Salju Aurora',
    subtitle: 'Nuansa kutub sejuk',
    dot: 'bg-emerald-300',
    bg: 'radial-gradient(circle at 50% 34%, #0e3d3a 0%, #061c22 58%, #020b0f 100%)',
    lights: [0x6ee7b7, 0x5eead4, 0xbae6fd, 0xf0fdf4],
    star: 0xa7f3d0,
    key: 0xc7fff1,
    rim: 0x34d399,
  },
  festive: {
    name: 'Ceria Natal',
    subtitle: 'Lampu warna-warni',
    dot: 'bg-rose-400',
    bg: 'radial-gradient(circle at 50% 34%, #2b1829 0%, #120c1a 58%, #06040a 100%)',
    lights: [0xfb7185, 0x4ade80, 0x60a5fa, 0xfde047],
    star: 0xffe57a,
    key: 0xffd9e0,
    rim: 0xf472b6,
  },
};

export const TREE_STYLES = {
  classic: {
    label: 'Pinus Hijau',
    colors: [0x0f4d36, 0x135d41, 0x176d4c, 0x1c7d57, 0x228e64],
  },
  frosted: {
    label: 'Bersalju',
    colors: [0x3d6661, 0x4f7a74, 0x64918a, 0x80aca5, 0xa8cbc5],
  },
  golden: {
    label: 'Emas Putih',
    colors: [0x8c7b56, 0xa69267, 0xc2ab7c, 0xd9c69c, 0xede0c2],
  },
};

export const WISH_CATEGORIES = ['Doa', 'Syukur', 'Harapan', 'Keluarga'];

export const WISH_COLORS = [
  { hex: '#d4a34b', label: 'Emas' },
  { hex: '#c93640', label: 'Merah' },
  { hex: '#4e89b8', label: 'Biru' },
  { hex: '#e8edf2', label: 'Mutiara' },
];

export function sanitizeHex(hex) {
  return /^#[0-9a-fA-F]{6}$/.test(String(hex || '')) ? String(hex).toLowerCase() : '#d4a34b';
}
