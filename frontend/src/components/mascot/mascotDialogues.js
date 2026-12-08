/**
 * Variasi teks balon dialog Maskot Puzzle Lock In!
 * Dikelompokkan per state agar tidak monoton dan selalu ramah anak SD kelas 4-6.
 */
export const MASCOT_DIALOGUES = {
  openQuestion: [
    'Ayo baca misinya pelan-pelan! Pilih 3 kartu cerita ya.',
    'Siap buka kunci soal ini? Susun 3 kalimat cerita yang pas!',
    'Cek angka dan tandanya dulu, lalu pilih 3 kartu yang cocok ya.',
    'Setiap cerita punya awal, kejadian, dan hasil. Yuk kita susun!',
  ],
  slot1: [
    'Keren! Tinggal 2 kartu lagi nih.',
    'Bagus banget! Sekarang cari kalimat kedua yang nyambung ya.',
    'Satu kartu terpasang! Ayo pilih 2 kartu berikutnya.',
  ],
  slot2: [
    'Mantap! Tinggal 1 kartu penutup lagi.',
    'Hampir penuh! Kartu ke-3 biasanya hasil atau pertanyaannya.',
    'Keren! Satu kartu lagi lalu kita cek kuncinya!',
  ],
  slot3Ready: [
    'Sudah 3 kartu! Yuk klik tombol Cek Jawaban!',
    'Wah, ceritanya sudah lengkap! Coba baca sekali lagi lalu Cek Jawaban.',
    'Semua slot terisi! Ayo tekan Cek Jawaban untuk membuka kunci!',
  ],
  correct: [
    'Yey, kunci terbuka! Ceritamu pas banget! +100 Poin!',
    'Hebat sekali! Urutan ceritamu cocok dengan ekspresi matematikanya!',
    'Klik! Gemboknya terbuka! Kamu jago menyusun cerita matematika!',
    'Luar biasa! Susunan 3 kartumu benar sekali!',
  ],
  correctRepeat: [
    'Tetap benar! Hebat kamu masih ingat susunan ceritanya!',
    'Kunci terbuka lagi! Kamu sudah menguasai soal ini.',
  ],
  wrong: [
    'Hampir tepat! Coba baca lagi 3 kalimatnya dari atas ke bawah ya.',
    'Belum pas nih, yuk cek lagi apakah tandanya tambah, kurang, kali, atau bagi.',
    'Tenang, coba tukar satu kartu yang kurang cocok dengan cerita misinya ya!',
    'Sedikit lagi! Perhatikan angka dan benda pada setiap kartunya.',
  ],
  idleHint: [
    'Bingung? Cari dulu kartu yang berisi pertanyaan atau hasil akhir di Slot 3!',
    'Tips: Cocokkan dua angka awal di misi dengan kartu yang membicarakan benda sama ya.',
    'Pelan-pelan saja! Coba klik satu kartu yang terasa paling cocok jadi kalimat pertama.',
  ],
  levelComplete: [
    'Wohoo! Satu level tuntas semua! Siap lanjut tantangan berikutnya?',
    'Keren banget! Semua gembok di level ini berhasil kamu buka!',
  ],
};

export function pickRandomDialogue(category, exclude = '') {
  const list = MASCOT_DIALOGUES[category] || MASCOT_DIALOGUES.openQuestion;
  if (list.length === 1) return list[0];
  const filtered = list.filter((item) => item !== exclude);
  const source = filtered.length > 0 ? filtered : list;
  return source[Math.floor(Math.random() * source.length)];
}
