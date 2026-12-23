# STYLE.md — Ceki v2 (Android)

Dokumen ini adalah batas visual aplikasi mobile v2. Di dalam batas ini, agent bebas memilih detail.
Spesifikasi visual lengkap ada di `docs/mobile/DESIGN.md`; referensi desain ada di
`design/ceki-mobile.figcraft` (variable FigCraft koleksi `Ceki Mobile`).
Jika bertentangan, urutan wewenang di `AGENTS.md` menang:
RULES_V2 > docs/mobile/DESIGN.md/FLOWS.md/ARCHITECTURE.md > PRD > STYLE > AGENTS.

`STYLE.md` web v1 diarsipkan di branch `web-v1` (tag `v1.0-web`) dan tidak berlaku di branch `mobile`.
`DESIGN_MOBILE.md` adalah indeks/pointer; arsip penuh v0.5 ada di `design/arsip/DESIGN_MOBILE_v0.5.md`; bukan sumber utama implementasi.

## 1. Arah — "Ceki Toy Table"

- **Suasana:** meja main kartu mainan yang cerah dan penuh warna, bukan dashboard.
  Langit gradien biru, matahari lembut, awan puffy **statis**; permadani meja biru royal;
  panel, pod kursi, dan wajah kartu krem hangat.
- **Bentuk:** sudut membulat tebal, garis tinta tebal, bevel keras di bawah (drop shadow 0 blur,
  offset pendek) agar tombol dan panel terasa bisa ditekan. Tombol besar dan chunky;
  gloss hanya garis kilau tipis yang tidak menutupi teks, rank, atau suit.
- **Warna:** palet jenuh (kuning matahari, merah permen, biru royal, hijau limau, oranye vivid)
  di atas langit biru muda. Nilai warna hanya dari token; tidak ada warna lepas di komponen.
- **Tipografi 3D** hanya untuk wordmark `CEKI!` dan judul hasil/juara: Lilita One dengan
  ekstrusi tinta dan gradien. Teks UI lain datar dan tajam agar terbaca.
- **Kartu:** wajah krem bersih, rank + suit di kiri atas, emblem suit besar di bawah;
  dekorasi tidak menyentuh area index.
- **Ikon:** garis vektor tebal yang digambar sendiri, bukan emoji, bukan logo/karakter merek lain.
- **Latar statis:** tidak ada sparkle, confetti, partikel, atau animasi berulang di layar mana pun.

## 2. Kepadatan

Kepadatan mengikuti fungsi, bukan satu kepadatan untuk semua layar:

- **Padat** untuk hal yang dibandingkan sekilas: Table semua pemain, Discard, pod kursi,
  rincian skor di Hasil, daftar riwayat.
- **Renggang** untuk hal yang disentuh atau dipilih dengan cermat: Hand, tombol aksi giliran,
  Sheet Susun, form/ruang tunggu, kontrol menu, tombol Hasil, takeover.
- Jangan memadatkan komponen yang disentuh berulang hanya agar muat layar;
  jangan merenggangkan komponen pembanding sampai butuh scroll.

## 3. Token dan referensi

- Satu-satunya sumber token: `apps/mobile/src/theme/tokens.ts` (warna, spasi, radius, stroke,
  bevel, tipografi, gerak, target sentuh). Komponen tidak memakai nilai mentah.
- `docs/mobile/DESIGN.md` adalah spesifikasi visual; `design/ceki-mobile.figcraft` adalah
  referensi desain. Frame berprefix `Arsip —` dan isi `design/arsip/` adalah arsip, bukan acuan aktif.
- UI baru yang belum ada di FigCraft wajib mengikuti batas dokumen ini, token, dan
  `docs/mobile/UI_GAPS.md`.
- Fitur yang ditunda di `CHANGES.md` C5 tidak boleh diberi UI, tombol "segera", atau placeholder.

## 4. Batas yang tidak boleh dilanggar

1. **Status tidak bergantung pada warna saja.** Giliran, Ceki, terputus, siap, terpilih, pending,
   error, disabled, dan status room selalu punya penanda kedua (ikon, teks, atau bentuk).
   Suit selalu ditampilkan dengan simbol ♠ ♥ ♦ ♣ walaupun berwarna.
2. **Kartu harus terbaca pada 42×56 dp.** Ukuran terkecil (Table/pending) tetap menampilkan rank
   dan suit dengan simbol; kartu `10` memakai ukuran dua digit yang lebih kecil; dekorasi tidak
   menutupi atau mengurangi kontras index. Hand dan Discard memakai ukuran token yang lebih besar.
3. **Tidak ada petunjuk permainan lewat visual.** Tidak ada sorotan, warna, animasi, urutan,
   atau badge yang mengungkap kartu Discard yang bisa diambil, Jago, combo, `K(pemain)`, atau
   Explosion. Tidak ada auto-scan atau hint sistem. Hand tidak diurutkan atau dikelompokkan
   otomatis; urutan hanya hasil sort manual pemain. Tanda JAGO/TARGET/IKUT atau pilihan hanya
   muncul dari aksi pemain sendiri.
4. **Error dan status bukan blokir.** Error tampil sebagai toast/banner satu baris dekat aksi;
   Ceki dan koneksi putus tampil sebagai informasi. Modal konfirmasi hanya untuk aksi keluar
   (match/game). Sheet Susun wajib selesai dan overlay ambil alih bot adalah state alur dari
   `RULES_V2.md`, bukan modal error.
5. **Font dibundel lokal.** Lilita One, Nunito, dan JetBrains Mono dibundel bersama lisensinya;
   tidak ada permintaan font atau aset ke jaringan. Monospace hanya untuk teks teknis
   (kode room, kode error, URL).
6. **Target sentuh minimal 44×44 dp, tanpa hover.** Semua elemen interaktif memakai area tekan
   ≥44 dp (hit slop bila kartu berdekatan); state pressed/focus terlihat; tidak ada interaksi hover.
7. **Portrait 390×844 dp dengan safe area.** Layout dikunci portrait; konten penting berada di
   dalam inset status bar dan gesture bar; tidak ada scroll horizontal di layar utama;
   inset diterapkan ulang saat berubah.
8. **Gerak minimal one-shot 100–240 ms.** Animasi hanya memperjelas perubahan state
   (kartu pindah, giliran, pilihan, sheet); tidak ada loop. Saat reduced motion aktif,
   durasi 0 ms dan perubahan instan. Haptic ringan opsional dan mengikuti pengaturan.
9. **Bahasa UI Indonesia.** Semua teks UI berasal dari `apps/mobile/src/i18n/id.ts`;
   tidak ada string teks di komponen. Istilah teknis permainan mengikuti glosarium.
10. **Kontras WCAG AA.** Teks biasa ≥4.5:1; teks besar dan batas komponen ≥3:1;
    tidak ada teks putih di atas kuning/oranye/limau. Warna jenuh tidak boleh membuat label sulit dibaca.
11. **Tidak meniru merek.** Tidak ada logo, nama, karakter, font, atau tata kartu Mattel, Uno,
    atau merek lain. Nuansa "chunky toy card game" boleh, bentuk harus orisinal.
12. **Back Android mengikuti stack.** Back menutup sheet/overlay teratas lebih dulu dan
    mempertahankan state di belakangnya; di Sheet Susun wajib selesai, Back tidak membuang
    susunan; keluar match/game melalui konfirmasi. Back tidak boleh keluar dari alur aktif tanpa konfirmasi.
13. **Aksesibilitas layar pembaca.** Setiap elemen interaktif punya label; nama panjang dipotong
    ellipsis satu baris dengan nama penuh di label aksesibilitas; urutan fokus logis;
    sheet/overlay/dialog mengembalikan fokus ke pemicu.

## 5. Yang diserahkan ke agent

- Nilai palet dan pemetaan warna ke suit/status di token, mengikuti `docs/mobile/DESIGN.md`.
- Bentuk komponen, ikon, ilustrasi statis, dan layout portrait di dalam batas di atas.
- Mikro-interaksi one-shot di dalam batas butir 8.
- Kewajiban: semua warna, spasi, radius, ukuran teks, dan durasi lewat
  `apps/mobile/src/theme/tokens.ts`; keputusan visual besar dicatat di `DECISIONS.md`.
  Keputusan kepadatan untuk komponen utama dijelaskan di catatan milestone.
