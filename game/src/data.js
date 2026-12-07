// data.js — DATA ONLY: scenes, hotspots, dialogue lines, hints, puzzle steps.
// No logic lives here. Every line of dialogue the game can say is listed in
// DIALOGUE; the entry title's dialogue count is the length of that table.
// All words below are original, written for this game.

// Each dialogue line is one distinct spoken or written line. Count them with:
//   grep -c '^  { id:' game/src/data.js   (inside the DIALOGUE table only)
export const DIALOGUE = [
  { id: 'mara-greet', speaker: 'Mara', text: 'Malam, Nak. Aku Mara — penjaga mercusuar terakhir di Tanjung Harap.' },
  { id: 'mara-mission', speaker: 'Mara', text: 'Lampu besar padam, minyak habis, dan engkolnya macet. Kapal Merpati sebentar lagi sampai di karang.' },
  { id: 'mara-oil', speaker: 'Mara', text: 'Kalengnya sudah terisi! Bagus — sekarang tuang ke lampu minyak di atas.' },
  { id: 'mara-striker', speaker: 'Mara', text: 'Pemantik flint! Dengan ini lampu bisa menyala lagi. Cepat, Nak.' },
  { id: 'mara-lit', speaker: 'Mara', text: 'Lampu menyala! Lensa berpendar seperti dulu. Sekarang putar engkolnya!' },
  { id: 'mara-win', speaker: 'Mara', text: 'Sorotnya menyapu laut! Merpati selamat. Kau penjaga lampu yang hebat, Nak.' },
  { id: 'log-1', speaker: 'Buku Log', text: 'Buku Log — 12 Nov: Badai ketiga minggu ini. Minyak menipis, tapi kapal tetap harus dipandu.' },
  { id: 'log-2', speaker: 'Buku Log', text: 'Buku Log — 28 Nov: Engkol berkarat. Kuolesi minyak, tapi ia tetap berat diputar.' },
  { id: 'log-3', speaker: 'Buku Log', text: 'Buku Log — 3 Des: Kunci laci kusembunyikan di balik potret ayah. Biar aman dari tikus gudang.' },
  { id: 'radio-1', speaker: 'Radio', text: 'Radio: ...Merpati memanggil Tanjung Harap... kabut tebal... kami butuh sorot lampu...' },
  { id: 'radio-2', speaker: 'Mara', text: 'Tanjung Harap menjawab: tahan lajumu, Merpati. Lampunya segera menyala.' },
  { id: 'note', speaker: 'Catatan Mara', text: "Catatan Mara: 'Pemantik ini warisan ayah. Jangan sampai hilang — seperti lampu ini.'" },
  { id: 'quip-key-lens', speaker: 'Mara', text: 'Kunci untuk lensa? Lensa tidak pakai kunci, Nak — ia pakai cahaya.' },
  { id: 'quip-flint-drum', speaker: 'Mara', text: 'Pemantik dekat drum minyak? Jangan! Satu percik dan kita jadi kembang api.' },
  { id: 'quip-can-lamp-empty', speaker: 'Mara', text: 'Kaleng kosong dituang ke lampu kosong — dua kosong tidak jadi satu nyala.' },
  { id: 'quip-can-flint', speaker: 'Mara', text: 'Kaleng dan pemantik digabung? Itu bukan resep lampu, Nak — itu resep masalah.' },
  { id: 'narr-lamp-room', speaker: 'Narasi', text: 'Ruang Lampu: lensa Fresnel raksasa diam dalam gelap, kuningan kusam, hujan mengetuk kaca.' },
  { id: 'narr-study', speaker: 'Narasi', text: 'Ruang Belajar: meja kayu hangat, peta dinding, dan bau batu bara dari kompor.' },
  { id: 'gull', speaker: 'Camar', text: "'Kraa!' Camar itu menatapmu seolah tahu jalan keluar dari badai ini." },
  { id: 'drawer-locked', speaker: 'Mara', text: 'Laci terkunci rapat. Kuncinya entah di mana... mungkin ada petunjuk di buku log.' },
  { id: 'crank-stuck', speaker: 'Mara', text: "Engkolnya macet! Lampunya harus menyala dulu — lensa dingin tidak mau bergerak." },
  { id: 'window', speaker: 'Mara', text: 'Badai di luar makin ganas. Kapal Merpati pasti sudah dekat dengan karang.' },
  { id: 'take-can', speaker: 'Mara', text: 'Kaleng kosong — isilah di drum bawah, Nak.' },
  { id: 'lamp-fueled', speaker: 'Mara', text: 'Lampu sudah terisi minyak — sekarang gunakan pemantik padanya.' },
  { id: 'lamp-empty', speaker: 'Mara', text: 'Lampu masih kosong — isi dengan minyak dulu, baru pemantik bisa bekerja.' },
];

export function dialogueById(id) {
  return DIALOGUE.find((d) => d.id === id) || null;
}

// The seven puzzle steps, in order. The journal checklist mirrors this list.
export const PUZZLE_STEPS = [
  { id: 'take-can', label: 'Ambil Kaleng Minyak dari cantelannya' },
  { id: 'fill-can', label: 'Isi Kaleng Minyak di Drum Minyak' },
  { id: 'read-log', label: 'Baca Buku Log di mimbar' },
  { id: 'find-key', label: 'Geser Potret, ambil Kunci Kuningan' },
  { id: 'open-drawer', label: 'Buka Laci Meja dengan Kunci Kuningan' },
  { id: 'light-lamp', label: 'Tuang minyak, nyalakan Lampu dengan Pemantik' },
  { id: 'turn-crank', label: 'Putar Engkol Kuningan, nyalakan sorot' },
];

// Contextual hints: the first hint whose `when` flags are all set wins.
export const HINTS = [
  { when: [], text: 'Bicara dengan Mara dulu, lalu ambil Kaleng Minyak kosong dari cantelannya di dinding.' },
  { when: ['take-can'], text: 'Bawa kaleng kosong itu ke Ruang Belajar dan isi di Drum Minyak.' },
  { when: ['fill-can'], text: 'Baca Buku Log di mimbar Ruang Lampu — ada petunjuk di dalamnya.' },
  { when: ['read-log'], text: 'Geser Potret di Ruang Belajar. Ada yang tersembunyi di baliknya.' },
  { when: ['find-key'], text: 'Gunakan Kunci Kuningan pada Laci Meja di Ruang Belajar.' },
  { when: ['open-drawer'], text: 'Tuang Kaleng Minyak Terisi ke Lampu Minyak, lalu gunakan Pemantik Flint padanya.' },
  { when: ['light-lamp'], text: 'Lampu sudah menyala! Putar Engkol Kuningan di samping lensa.' },
  { when: ['turn-crank'], text: 'Sorot sudah menyala — kapal selamat!' },
];

// Hotspots: x, y, w, h are the clickable rect in the 1280x720 field.
// `look` is the plain-click response; `walkTo` is where Mara stops to use it.
export const SCENES = {
  lamp: {
    id: 'lamp',
    name: 'Ruang Lampu',
    seed: 11,
    hotspots: [
      { id: 'mara', name: 'Mara', x: 560, y: 380, w: 130, h: 240, walkTo: 640 },
      { id: 'lens', name: 'Lensa Fresnel', x: 470, y: 90, w: 340, h: 330, walkTo: 640 },
      { id: 'crank', name: 'Engkol Kuningan', x: 830, y: 330, w: 110, h: 130, walkTo: 860 },
      { id: 'lamp', name: 'Lampu Minyak', x: 330, y: 330, w: 120, h: 140, walkTo: 390 },
      { id: 'window', name: 'Jendela Badai', x: 60, y: 80, w: 240, h: 260, walkTo: 200 },
      { id: 'stairs-down', name: 'Tangga Turun', x: 1080, y: 470, w: 150, h: 180, walkTo: 1140 },
      { id: 'can-hook', name: 'Cantelan Kaleng Minyak', x: 180, y: 380, w: 110, h: 110, walkTo: 235 },
      { id: 'logbook', name: 'Mimbar Buku Log', x: 950, y: 380, w: 120, h: 130, walkTo: 1010 },
      { id: 'gull', name: 'Camar', x: 70, y: 342, w: 100, h: 80, walkTo: 150 },
    ],
  },
  study: {
    id: 'study',
    name: 'Ruang Belajar',
    seed: 23,
    hotspots: [
      { id: 'drum', name: 'Drum Minyak', x: 90, y: 400, w: 150, h: 190, walkTo: 170 },
      { id: 'drawer', name: 'Laci Meja', x: 560, y: 420, w: 170, h: 110, walkTo: 640 },
      { id: 'portrait', name: 'Potret', x: 880, y: 120, w: 150, h: 190, walkTo: 950 },
      { id: 'stove', name: 'Kompor Batu Bara', x: 1080, y: 380, w: 140, h: 200, walkTo: 1130 },
      { id: 'radio', name: 'Radio', x: 300, y: 330, w: 130, h: 100, walkTo: 365 },
      { id: 'map', name: 'Peta Dinding', x: 620, y: 110, w: 220, h: 170, walkTo: 730 },
      { id: 'stairs-up', name: 'Tangga Naik', x: 6, y: 560, w: 80, h: 90, walkTo: 60 },
    ],
  },
};

// Inventory item definitions: three physical objects; the oil can has two
// states (empty / filled) under two ids, so at most two items are held at once.
export const ITEMS = {
  canEmpty: { id: 'canEmpty', name: 'Kaleng Minyak' },
  canFull: { id: 'canFull', name: 'Kaleng Minyak Terisi' },
  key: { id: 'key', name: 'Kunci Kuningan' },
  flint: { id: 'flint', name: 'Pemantik Flint' },
};

export const TITLE_BASE = 'The Last Light of Tanjung Harap';
