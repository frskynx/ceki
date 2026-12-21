# DESIGN_MOBILE.md — Ceki untuk Android (React Native)

Status: **v0.3 — Lobby, Room, Ruang Tunggu, Hasil Match, Akhir Game sudah dieksekusi** (halaman `Lobby & Hasil — v0.3`; halaman `Meja v0.2 — Style Guide & Layar` tetap; v0.1 diarsipkan di halaman `Arsip — v0.1` dan `design/arsip/ceki-mobile-v0.1.figcraft`).
Acuan: Android portrait 390 × 844 dp (react-native-safe-area-context untuk inset status bar & gesture bar).
Berkas FigCraft: `design/ceki-mobile.figcraft`.

Dokumen ini: **bagian 1–8 = spesifikasi v0.1 (arsip referensi; beberapa komponen sudah tidak dipakai)**, **bagian 9 = rencana revisi v0.2**, **bagian 10 = spesifikasi Meja v0.2**, **bagian 11 = spesifikasi aktif v0.3 (Lobby, Room, Ruang Tunggu, Hasil Match, Akhir Game)**. Untuk implementasi baca bagian 10 untuk Meja dan bagian 11 untuk layar lainnya.

---

## 1. Daftar layar

| # | Layar | Isi wajib (PRD) | Status |
|---|---|---|---|
| 0 | **Intro, Menghubungkan, Menu Utama** | Intro animasi, loading menghubungkan server (gagal tetap bisa ke menu), menu 4 tombol (Lawan AI soon, Online soon, Custom Room, Pengaturan), profil tamu/login Google | **Didesain v0.3 — Lobby 01–05** |
| 1 | **Buat / Gabung Room** | Input nama, buat room baru (dapat kode room) atau gabung dengan kode room 4 karakter; error toast overlay satu baris; satu room aktif | **Didesain v0.3 — Room 01** |
| 2 | **Ruang Tunggu** | Daftar pemain + Siap, koneksi (hanya terputus yang ditampilkan), kode room + salin, tombol Siap / Batal Siap, status terputus; kontrol host diarsipkan (host system terpisah) | **Didesain v0.3 — Ruang Tunggu 01–02** |
| 3 | **Meja Permainan** | Hand sendiri, Table final + pending semua pemain, Discard berurutan, Deck, giliran/fase, aksi (gestur), Ceki, koneksi, total game; kontrol host diarsipkan | **Didesain v0.2 — 7 frame state** |
| 4 | **Hasil Match** | Penyebab selesai (Ceki win / Explosion / Deck habis), Hand semua pemain terbuka, rincian skor (Combo, Finisher, Unmatched, Trap, Explosion, total match, total game), peringkat + label Overtaken, baris Trap; tombol Match berikutnya diarsipkan | **Didesain v0.3 — Hasil 01–02** |
| 5 | **Akhir Game** | Pemenang, peringkat akhir, total akhir, target 100; tombol Kembali ke ruang tunggu diarsipkan | **Didesain v0.3 — Akhir Game** |
| 6 | **Pengaturan (overlay)** | In-game: slider musik + mute, slider sound + mute, getaran, akun, kode room + match ke-n, riwayat skor dummy. Dari Menu: audio + getaran + akun (edit nama, login/logout) + bahasa (soon), tanpa kartu room & riwayat | **Didesain v0.2 — Meja 07; v0.3 — Lobby 06–07** |

> Catatan v0.2/v0.3: kontrol host di layar pemain diarsipkan (bagian 9.7, 10.7, 11.6); komponen v0.1 yang dihapus dari layar tidak dibuang, tersimpan di halaman `Arsip — v0.1` dan salinan `design/arsip/ceki-mobile-v0.1.figcraft`.

Tidak didesain dan tidak dibuat placeholder UI-nya: rank/Elo, chat/emoji, penonton, timer giliran, multi-room publik, input skor manual, hint Jago/combo/Explosion. Tombol `Lawan AI` dan `Online` tampil nonaktif dengan label `SEGERA` sesuai permintaan pemilik (bukan fitur aktif); login memakai Google OAuth dengan default tamu.

### Frame Meja Permainan v0.2 di FigCraft

Halaman aktif: `Meja v0.2 — Style Guide & Layar`.

| Frame | State | Fokus |
|---|---|---|
| `SG v0.2 — Arah, Warna, Tipografi` | Style guide 1 | Arah visual, 20 swatch warna, tipografi, radius/bevel, token gerak |
| `SG v0.2 — Komponen & Interaksi` | Style guide 2 | Discard Rail 28 slot, TableBar, toast, SeatTile, kartu, topbar, auto-sort, StatChip |
| `Meja 01 — Giliran Sendiri · Fase Ambil` | Giliran pemain, fase `draw` | Rail Discard 28 slot, target 6♦ terpilih, toast error overlay, TableBar ringkasan, Deck tap di top bar |
| `Meja 02 — Giliran Sendiri · Fase Susun` | Giliran pemain, fase `arrange` | Mode pilih (2 kartu), Combo Sementara di TableBar, auto-sort "Urut simbol", stat KARTU/SKOR |
| `Meja 03 — Seret Combo ke Combo Sementara` | Drag state | Ghost grup 2 kartu, TableBar menjadi drop zone |
| `Meja 04 — Giliran Orang Lain · Ceki · Terputus` | Giliran Rina, Ceki, Budi terputus | SeatTile terpadu (halo/pointer, ring+bintang, dashed+plug+teks), topbar giliran lain |
| `Meja 05 — Koneksi Putus` | SSE viewer putus | Banner "Terputus, menyambung ulang" menggantikan slot giliran+Deck di top bar |
| `Meja 06 — Table Semua Kursi (Overlay)` | Bottom sheet Table | Semua combo final + pending milik sendiri, rail Discard tetap terlihat di atas |
| `Meja 07 — Pengaturan (Overlay)` | Overlay Pengaturan | Audio slider+mute, getaran, akun, room+match, riwayat skor dummy |

Setiap frame layar didampingi frame `Anotasi — ...` (state, perilaku, aksesibilitas) di kanvas. Halaman `Arsip — v0.1` menyimpan 9 frame v0.1 (tidak dihapus).

### Frame Lobby, Room, Ruang Tunggu, Hasil Match, Akhir Game v0.3 di FigCraft

Halaman: `Lobby & Hasil — v0.3` (20 frame top-level: 13 layar + 7 anotasi).

| ID | Frame | State / fokus |
|---|---|---|
| 3738 | `Lobby 01 — Intro` | Animasi intro: wordmark CEKI 3D, 3 kartu kipas A♠ 7♥ K♦, tombol Lewati 96×44 |
| 3800 | `Lobby 02 — Menghubungkan Server` | Loading menghubungkan server: kartu progres 62%, tiga titik langkah, info tetap bisa ke menu |
| 3872 | `Lobby 03 — Gagal Terhubung` | Loading gagal: peringatan, `Coba lagi` 330×56, `Masuk ke Menu` 330×56, kode `ERR_NETWORK` |
| 3931 | `Lobby 04 — Menu Utama (Tamu)` | Menu 4 tombol (Lawan AI soon, Online soon, Custom Room, Pengaturan), profil Tamu + Masuk dengan Google |
| 4023 | `Lobby 05 — Menu Utama (Login Google)` | Menu sama dengan profil Ayu + chip Google |
| 4115 | `Lobby 06 — Pengaturan (Tamu)` | Panel Pengaturan dari menu: audio, getaran, akun tamu (edit nama, Masuk dengan Google), bahasa soon, Selesai |
| 4214 | `Lobby 07 — Pengaturan (Login Google)` | Varian login: avatar Ayu, Akun Google, tombol Keluar |
| 4312 | `Room 01 — Buat / Gabung Room` | Input nama, Buat Room 310×52, Gabung dengan kode 4 karakter 310×52 |
| 4385 | `Ruang Tunggu 01 — Menunggu Pemain` | 2/4 pemain, Ayu belum siap, Rina siap, 2 slot kosong, tombol Siap |
| 4481 | `Ruang Tunggu 02 — Semua Siap` | 4/4 pemain semua siap, Dedi terputus, tombol Batal Siap, info menunggu host |
| 4589 | `Hasil 01 — Hasil Match (Ceki win)` | Ceki win Rina +11, tabel rincian 7 kolom, Trap 7♠, Tersalip Dedi, Hand akhir semua pemain |
| 4765 | `Hasil 02 — Hasil Match (Explosion)` | Explosion Budi −25, pemain lain 0, Hand akhir datar |
| 4997 | `Akhir Game — Rina Menang` | Juara Rina total 108 (target 100), peringkat akhir 4 pemain, Menu Utama |
| 5097–5194 | 7 frame `Anotasi — ...` | STATE 01–07: intro/loading, menu, pengaturan, room, ruang tunggu, hasil match, akhir game |

---

## 2. Arah visual — "Ceki Toy Table"

Vibrant casual mobile game, chunky 3D toy-like, orisinal.

- **Suasana:** meja main plastik ceria di bawah langit cerah; puffy cloud, kilau spesular, sparkle bintang, confetti tipis di latar. Cerah, mengajak main, bukan dashboard.
- **Bentuk:** semua sudut membulat tebal; garis tinta `#17153F` 2–4 px; bevel bawah keras (drop shadow 0 px blur, offset 2–6 px) agar tombol/panel terasa bisa ditekan. Glossy highlight hanya sebagai garis kilau tipis di atas panel/tombol, tidak pernah menutupi rank/suit atau teks.
- **Warna:** palet primer hiper-jenuh — kuning matahari, merah permen, biru royal, hijau limau, oranye vivid — di atas langit biru muda. Biru royal dipakai untuk permadani meja agar kartu krem/putih menonjol. Krem hangat dipakai untuk panel, pod kursi, dan wajah kartu.
- **Tipografi 3D:** hanya untuk wordmark `CEKI!` dan judul hasil (layar berikutnya): Lilita One dengan lapisan ekstrusi tinta + wajah gradien kuning→oranye + outline tinta. Teks UI lain tetap datar dan tajam agar terbaca.
- **Kartu:** wajah krem bersih, index rank + suit di kiri atas, emblem suit besar di bawah. Dekorasi tidak menyentuh area index. Tidak ada penanda Jago/combo/Explosion, tidak ada sorotan kartu Discard yang bisa diambil (target hanya terjadi karena tap pemain sendiri).
- **Ikon:** vektor garis tebal (stroke 2.4–2.7, ujung bulat) digambar sendiri — bukan emoji, bukan logo/karakter Mattel atau Uno. Kartu belakang memakai bintang emas 4 sudut, bukan oval/logo merek lain.
- **Tidak meniru merek:** tidak ada logo, nama, karakter, font, atau tata kartu milik Mattel/Uno. Nuansa hanya "chunky toy card game".

Kepadatan mengikuti STYLE.md: **padat** untuk yang dibandingkan (Table, Discard, kursi, rincian skor), **renggang** untuk yang disentuh (Hand, tombol aksi, kontrol host, form/ruang tunggu, hasil).

---

## 3. Token desain

Semua token di bawah juga dibuat sebagai variable FigCraft di koleksi `Ceki Mobile` pada berkas desain. Saat implementasi React Native, jadikan satu modul token (mis. `src/mobile/theme/tokens.ts`) — tidak ada nilai mentah di komponen.

### 3.1 Warna

| Token | Hex | Pakai | Kontras (WCAG) |
|---|---|---|---|
| `ink` | `#17153F` | garis luar, teks utama di terang, suit ♠♣ | 16.96:1 di `cream` |
| `ink-soft` | `#5A5785` | caption sekunder di krem | 6.57:1 di `cream` |
| `cream` | `#FFFDF4` | wajah kartu, pod, tray, tombol sekunder | — |
| `cream-deep` | `#FFF0CF` | ujung gradien krem | — |
| `error-bg` | `#FFF7EC` | latar pill error | `danger-ink` 7.58:1 |
| `sky-top` | `#37BBFF` | latar atas layar | — |
| `sky-bottom` | `#A9ECFF` | latar bawah layar | — |
| `cloud` | `#FFFFFF` | awan dekoratif | — |
| `cloud-shade` | `#D5F2FF` | bayangan awan | — |
| `royal` | `#1F5BFF` | permadani meja (dasar) | dengan `white` 5.25:1 |
| `royal-top` | `#2A66FF` | gradien meja atas | dengan `white` 4.73:1 |
| `royal-deep` | `#1540D6` | gradien meja bawah / tombol Buang bawah | dengan `white` 7.67:1 |
| `royal-rim` | `#0E2B9E` | bayangan dalam meja | — |
| `yellow` | `#FFD21F` | aksi utama, bingkai giliran, ring pilihan | `ink` 11.92:1 |
| `yellow-light` | `#FFE66D` | chip total, bingkai pilihan | `ink` 13.81:1 |
| `yellow-pale` | `#FFF6A8` | gradien tombol atas | `ink` > 12:1 |
| `orange` | `#FF8A1F` | gradien tombol bawah, rim meja | `ink` 7.33:1 |
| `orange-deep` | `#E06100` | ujung gradien oranye | `ink` > 5:1 |
| `red` | `#FF3B4E` | aksen dekoratif permen | — |
| `red-deep` | `#C4162E` | tombol bahaya / avatar kursi merah | dengan `white` 6.00:1 |
| `danger-bg` | `#FFE3E6` | latar badge/pill terputus | `danger-ink` 6.67:1 |
| `danger-ink` | `#A10E26` | teks/ikon error & terputus | 6.67:1 di `danger-bg` |
| `lime` | `#7BE32B` | tombol konfirmasi (Turunkan), centang pilihan, avatar | `ink` 10.58:1 |
| `lime-light` | `#B7F45A` | gradien konfirmasi atas | `ink` > 11:1 |
| `lime-deep` | `#3DA414` | gradien konfirmasi bawah | `ink` > 6:1 |
| `gold` | `#FFB300` | badge Ceki, aksen host | `ink` 7.9:1 |
| `suit-red` | `#D91E36` | rank/suit ♥ ♦ | 4.92:1 di `cream` (AA teks biasa) |
| `white` | `#FFFFFF` | teks di biru/red-deep | lihat baris terkait |
| `muted-disabled` | `#5F5B80` | teks tombol nonaktif | 5.02:1 di `disabled-bg` |
| `disabled-bg` | `#E9E4D6` | latar tombol nonaktif | — |
| `seat-yellow` | `#FFD21F` | avatar kursi 0 | `ink` 11.92:1 |
| `seat-red` | `#C4162E` | avatar kursi 1 | `white` 6.00:1 |
| `seat-lime` | `#7BE32B` | avatar kursi 2 | `ink` 10.58:1 |
| `seat-blue` | `#2A66FF` | avatar kursi 3 | `white` 4.73:1 |

Gradien utama:
- Tombol utama: `#FFF08A → #FFD21F → #FFA61F` (vertikal), teks `ink`.
- Tombol sekunder: `#FFFDF4 → #FFEFC9`, teks `ink`.
- Tombol konfirmasi: `#C4F66A → #6FE02A → #48BE1E`, teks `ink`.
- Tombol commit (Buang): `#2560F0 → #1A46D8`, teks `white` (5.24:1 → 7.21:1).
- Tombol bahaya: `#D52138 → #B1102A`, teks `white` (5.12:1 → 7.05:1).
- Meja: `#2A66FF → #1540D6`; rim meja: `#FFE66D → #FF8A1F`; langit: `#37BBFF → #A9ECFF`.

Aturan kontras: tidak ada teks putih di atas kuning/oranye/limau; selalu `ink` di sana. Teks putih hanya di `royal` (≥4.73:1), tombol biru gelap (≥5.24:1), `red-deep` (6.0:1).

### 3.2 Spasi (grid 4 px)

| Token | Nilai | Pakai |
|---|---|---|
| `space-1` | 4 | jarak ikon–teks rapat |
| `space-2` | 8 | gap dalam komponen, padding pod kecil |
| `space-3` | 12 | gap antar elemen, padding dalam panel |
| `space-4` | 16 | margin layar, padding panel, gap kartu Table |
| `space-5` | 20 | padding hand tray |
| `space-6` | 24 | gap antar section |
| `space-8` | 32 | jarak antar blok besar |
| `space-10` | 40 | margin kanvas / hasil |
| `screen-x` | 16 | margin kiri-kanan layar |
| `safe-top` | 30 | status bar (konten mulai y=30) |
| `safe-bottom` | 30 | gesture bar (konten berhenti y=814) |

### 3.3 Radius, garis, bevel

| Token | Nilai | Pakai |
|---|---|---|
| `radius-xs` | 8.5 | kartu Table (42×56) |
| `radius-sm` | 10 | kartu Discard, kartu belakang |
| `radius-md` | 12 | kartu Hand, seat tag, baris Table |
| `radius-lg` | 16–18 | baris kontrol host |
| `radius-xl` | 20–22 | seat pod, tombol aksi |
| `radius-2xl` | 28 | hand tray, sheet host, panel anotasi |
| `radius-3xl` | 32–36 | permadani meja, rim |
| `radius-pill` | 999 | badge, chip, ribbon, pill |
| `stroke-thin` | 1.4–2 | border kartu, chip, divider |
| `stroke-mid` | 2.5 | pod, tombol sekunder, pill penting |
| `stroke-bold` | 3–3.5 | tombol aksi utama, hand tray, sheet |
| `stroke-rim` | 4 | rim meja / outline utama |
| `bevel-sm` | 2 | badge/pill |
| `bevel-md` | 3–4 | tombol, pod |
| `bevel-lg` | 6–8 | meja, hand tray |

Bevel = `dropShadow` keras (blur 0, offset `[0, bevel]`, warna `#17153F` 35–66% alpha). Tidak ada bayangan blur lembut di komponen utama.

### 3.4 Tipografi (dibundel lokal, OFL)

Berkas font ada di `design/fonts/`: `LilitaOne-Regular.ttf`, `Nunito.ttf` (+ `OFL-*.txt`). Semua font dibundel di aplikasi; tidak ada request jaringan. `JetBrains Mono` untuk teks teknis (kode room, URL, kunci host, kode error) — dibundel juga saat implementasi (di mesin ini sudah terpasang).

| Token | Family / weight | Ukuran / line-height | Pakai |
|---|---|---|---|
| `font-display-xl` | Lilita One | 40 / 44 | wordmark besar, pemenang (layar berikutnya) |
| `font-display-l` | Lilita One | 28 / 30 | judul layar |
| `font-display-m` | Lilita One | 20–22 / 22–24 | judul sheet, angka besar |
| `font-title` | Lilita One | 16–18 / 17–19 | label tombol utama, ribbon giliran |
| `font-button-sm` | Lilita One | 14–15 / 15–16 | tombol sekunder, tombol kecil |
| `font-body` | Nunito 600–700 | 14 / 20 | paragraf, penjelasan |
| `font-label` | Nunito 800 | 12 / 16 | label, pesan error, teks tombol kecil |
| `font-caption` | Nunito 700–800 | 10.5–11 / 14 | caption baris, nama pod |
| `font-micro` | Nunito 800–900 | 8.5–9.5 / 10–12 | badge, chip, label pending |
| `font-mono` | JetBrains Mono 700 | 12–13 / 14 | kode room, kode error |
| `card-rank-hand` | Lilita One | 22 (10: 18.5) / 22 | rank kartu Hand 64×94 |
| `card-suit-hand` | Lilita One | 15 (kecil), 30 (emblem) | suit kartu Hand |
| `card-rank-discard` | Lilita One | 18 (10: 15.5) / 18 | rank kartu Discard 54×72 |
| `card-rank-table` | Lilita One | 14.5 (10: 12.5) / 14.5 | rank kartu Table 42×56 |
| `card-suit-table` | Lilita One | 11 (kecil), 17 (emblem) | suit kartu Table |

Aturan: rank dan suit selalu ditampilkan bersama simbol. Kartu `10` memakai ukuran rank 2 digit yang diturunkan agar tidak menyempit keluar index. Nama pemain panjang dipotong ellipsis 1 baris; nama lengkap tetap tersedia untuk aksesibilitas.

### 3.5 Gerak & sentuh

| Token | Nilai | Pakai |
|---|---|---|
| `dur-press` | 100 ms | tombol: bevel turun 4→1 px, skala 0.97 |
| `dur-fast` | 140 ms | pilih/batal pilih kartu (angkat 10 px), badge pop, error line masuk (fade + geser 4 px) |
| `dur-base` | 180 ms | kartu pindah Deck/Discard/Table/Hand, giliran berganti (crossfade) |
| `dur-reveal` | 240 ms | hasil match / akhir game (layar berikutnya) |
| `ease-out` | cubic-bezier(0.2, 0.8, 0.2, 1) | semua transisi |
| `motion-reduced` | 0 ms | saat Reduce Motion aktif: semua perubahan instan, tanpa animasi |

Tidak ada animasi berulang/looping di meja. Gloss, sparkle, dan awan adalah gambar statis. Animasi hanya memperjelas perubahan state (kartu pindah, giliran berganti, pilihan kartu, sheet host naik/turun 180 ms). Haptic ringan opsional saat memilih kartu/tekan tombol.

**Target sentuh:** minimal 44×44 dp untuk semua elemen interaktif (tombol Host 96×44, tombol tutup sheet 44×44, kartu Hand ditargetkan per kartu dengan area ≥ 44 px karena step minimal ~35 px di 9 kartu — area antar kartu tidak boleh saling menutupi lebih dari step; gunakan hit slop). Tombol aksi tinggi 58 px; baris kontrol host tinggi 52 px. Tidak ada interaksi hover; pressed/focus state terlihat.

**Safe area:** konten dimulai di y=30 (status bar) dan berakhir di y=814 (gesture bar 30 px). Latar langit boleh penuh sampai tepi. Semua panel penting berada di dalam inset aman; terapkan ulang saat rotasi/inset berubah (kunci portrait).

---

## 4. Catatan komponen

### 4.1 Kartu (`CardFace`, `CardBack`)

| Varian | Ukuran | Radius | Rank / suit | Pemakaian |
|---|---|---|---|---|
| `hand` | 64 × 94 | 12 | 22 / 15 px; emblem 30 px | Hand sendiri; target sentuh utama, mudah dijangkau ibu jari |
| `discard` | 54 × 72 (kartu teratas) | 10 | 18 / 13 px; emblem 25 px | Tumpukan Discard; kartu di bawahnya hanya peeping tepi |
| `table` | 42 × 56 | 8.5 | 14.5 / 11 px; emblem 17 px | Table final & pending semua pemain |
| `back` | 52 × 72 | 10 | — | Deck; bintang emas 4 sudut, bingkai krem-emas, gradien merah permen |

- Wajah: gradien krem `#FFFFFF → #FFFDF4 → #FFF7E6`, border `ink` (2–2.5 px), bevel keras 2–3 px. Warna suit: `suit-red` untuk ♥♦, `ink` untuk ♠♣; simbol selalu tampil. Index rank + suit di kiri atas; emblem besar di bagian bawah tengah. Latar krem + tinta memberi kontras 16.9:1 (♠♣) dan 4.9:1 (♥♦).
- **Terpilih (Hand):** kartu terangkat 10 px, ring kuning 3 px di belakang kartu, lencana centang limau 19 px di kanan atas. Tiga penanda (posisi, bentuk ring, ikon) — tidak bergantung warna. Hanya muncul karena aksi pemain, bukan saran sistem.
- **Pending (Table):** grup dibungkus bingkai putus-putus kuning + latar kuning 10% + label teks `Belum final` di bawah kartu. Pending tetap publik dan tidak bisa diubah setelah Discard (aturan server).
- **Discard:** kartu teratas paling besar & paling atas; kartu sebelumnya hanya terlihat sebagai tepi krem bertumpuk (bukan teks) + pil `Discard · N`. Untuk memilih target `Ambil dari Discard`, pemain tap tumpukan → lembar Discard lengkap berurutan (scroll vertikal) — layar/panel ini menyusul setelah approval. Tidak ada penanda kartu yang "bisa diambil".
- **Deck:** 3 kartu belakang bertumpuk + pil `Deck · N`; jika Deck kosong tampilkan `Deck · 0` dan kartu redup (tetap teks + ikon, bukan hanya warna).
- **Aturan anti-hint:** Hand tidak diurutkan/dikelompokkan aplikasi; urutan awal dari server dan hanya berubah lewat drag/keyboard pemain. Tidak ada highlight combo/Jago/Explosion di komponen mana pun.

### 4.2 Tombol (`ActionButton`)

Tinggi 58 px (min 44), radius 22, border `ink` 3 px, bevel keras 4 px, gradien vertikal, label Lilita One 16–18 px dengan ikon garis 18 px di kiri.

| Varian | Latar | Teks | Contoh |
|---|---|---|---|
| `primary` | kuning→oranye | `ink` | Ambil dari Deck |
| `secondary` | krem | `ink` | Ambil dari Discard |
| `confirm` | limau | `ink` | Turunkan |
| `commit` | biru royal gelap | `white` | Buang |
| `danger` | merah tua | `white` | Batalkan game |
| `disabled` | `disabled-bg` + border putus-putus | `muted-disabled` + ikon gembok | Buang saat 2 kartu dipilih |

- **State tekan:** bevel turun 4→1 px, y +2 px, scale 0.97, 100 ms; tidak ada hover. **Fokus keyboard/switch:** ring luar 3 px `yellow-light` + celah 2 px `ink` (dipakai di RN untuk aksesibilitas eksternal).
- **Aturan aktif:** `Turunkan` aktif jika ≥2 kartu dipilih; `Buang` aktif jika tepat 1 kartu dipilih; `Tarik kembali` hanya tampil saat ada pending. Kondisi nonaktif selalu punya alasan (ikon gembok + caption/annotation), bukan sekadar warna.
- **Pesan error/hint:** satu baris pill di atas baris aksi (tinggi 24–26 px, max width 358, ellipsis 1 baris). Error: latar `error-bg`, border & teks `danger-ink`, ikon peringatan; hilang saat aksi berikutnya. Bukan modal, tidak menutupi meja. Hint netral memakai krem + ikon centang.

### 4.3 Badge & pill (`Badge`)

| Nama | Bentuk | Penanda kedua | Isi |
|---|---|---|---|
| Giliran (pemain lain) | ribbon kuning gradien, stroke `ink` 2, tinggi 22 | ikon segitiga ▶ + teks `GILIRAN` | di bawah pod kursi |
| Giliran sendiri (ribbon utama) | pill kuning gradien, tinggi 30, di atas meja | ikon ▶ + `GILIRANMU` + fase (`Ambil 1 kartu` / `Susun & buang`) | Lilita 15–17 + Nunito 11 |
| Ceki | stiker bintang emas, tinggi 22, rotasi −3° | ikon bintang + teks `CEKI` | di pojok pod; juga di header Hand jika giliran sendiri Ceki |
| Terputus | pill `danger-bg`, border `danger-ink`, tinggi 20 | ikon colokan + teks `Terputus` | di pod kursi; banner atas untuk SSE viewer |
| Tersambung | pill krem, tinggi 26–30 | ikon centang + teks `Tersambung` | header non-host |
| Host | tombol pill kuning, 96×44 | ikon mahkota + teks `Host` | header khusus sesi host |
| Belum final | pill kuning kecil, tinggi 16 | border putus + label `Belum final` | pembungkus grup pending |
| Total game | chip kuning `yellow-light`, tinggi 19 | ikon bintang + angka total | pod kursi, header Hand |
| Room | pill krem, tinggi 32–34 | `ROOM` + kode mono + chip `M2` | header |
| Banner terputus | pill lebar di atas header, tinggi 32 | ikon peringatan/colokan + `Terputus, menyambung ulang` | informasi, bukan error modal |

Badge selalu punya ikon DAN teks; warna adalah penguat, bukan satu-satunya pembawa arti.

### 4.4 Kursi (`SeatPod`)

- Ukuran 112 × 86 dp, radius 20, gradien krem, border `ink` 2.5, bevel 4. Tiga pod untuk 4 pemain; dua pod (lebih lebar 164 bila hanya 3 pemain) untuk 3 pemain.
- Isi: avatar bulat 24 (warna kursi + huruf awal 13 px), nama 1 baris 11.5 px (ellipsis; full name untuk aksesibilitas), jumlah kartu dengan ikon kartu 10.5 px, chip total game (bintang + angka).
- Overlay status: ribbon `GILIRAN` di bawah pod (menonjol 8 px), stiker `CEKI` di kanan atas (menonjol di atas), pill `Terputus` di baris status dalam pod. Ketiganya tidak memindahkan layout pod sehingga daftar kursi stabil.
- Kursi sendiri tidak dibuat pod terpisah; identitas sendiri ada di header Hand tray (`Kamu · Ayu`, total, jumlah kartu, badge Ceki bila berlaku) sehingga tangan pemain tetap jadi fokus bawah.
- Koneksi: tidak ada badge "tersambung" di tiap pod (absence = tersambung); hanya kursi terputus yang diberi pill ikon+teks.

### 4.5 Meja & area Table (`PlayMat`, `TableRow`, `ComboGroup`)

- Rim meja: bingkai 370 × 370 (y=182–552) gradien kuning→oranye, radius 38, border `ink` 4, bevel keras 8. Permukaan: 358 × 358 di dalam rim, radius 32, gradien biru royal, border `ink` 3, gloss tipis di atas. Pada state 03 (banner koneksi putus), header turun ke y=68 sehingga meja diringkas menjadi 370 × 340 (y=218–558) dengan permukaan 358 × 328; area Table 192 px tetap memuat 4 kursi. State 04 (sheet host) memakai ukuran meja normal 370 × 370.
- Baris atas meja: turn ribbon di tengah; kolom Deck di kiri (3 kartu belakang + pil `Deck · N`), kolom Discard di kanan (tumpukan + pil `Discard · N`).
- Area Table: 4 baris (satu per kursi), masing-masing `row` transparan putih 7% radius 12. Baris berisi combo: tinggi 56 px; baris pending: 72 px (kartu + label `Belum final`); baris kosong: 20 px (`Nama · belum ada combo`).
- Seat tag kiri 52 × 46: avatar 18 + nama 9.5 px; kartu mulai x=62; lebar kartu 42 + gap 2 di dalam grup, gap 8 antar grup. Grup yang tidak muat turun baris (wrap) dan area Table bisa di-scroll vertikal bila total tinggi melebihi 214 px. Tidak ada scroll horizontal.
- Tabel menampilkan Table final dan pending semua pemain; urutan kartu dalam grup sesuai server (Seri naik, Reel urut suit).

### 4.6 Tray Hand (`HandTray`)

- Panel 370 × 162 (y=652–814), radius 28, gradien krem, border `ink` 3, bevel 6, gloss tipis. Header: avatar + `Kamu · Ayu` + chip total; kanan: jumlah kartu (`7 kartu`) dan jumlah terpilih (`2 dipilih`, dengan ikon centang).
- Kartu Hand 64 × 94. Step antar kartu `min(68, (346 − 64) / (n − 1))` px, baris dipusatkan: 5 kartu → 68 px (celah 4 px, tidak bertumpuk), 6 kartu → 56.4 px, 7 kartu → 47 px, 8 kartu → 40.3 px, 9 kartu → 35.3 px. Index kiri atas tiap kartu tetap terlihat; saat n ≤ 5 dan ada kartu terpilih, celah 4 px mencegah ring/centang menutupi index tetangga.
- Kartu terpilih terangkat 10 px (masih di dalam tray), dengan ring + centang. Tidak ada pengelompokan/urutan otomatis; reorder drag & keyboard dijelaskan sebagai perilaku (handle tidak ditampilkan agar tidak menambah kebisingan visual — long-press/drag atau fokus keyboard + Tombol geser).
- Baseline kartu y=694–788; area ini berada dalam jangkauan ibu jari; tombol aksi berada tepat di atasnya (y=588–646).

### 4.7 Header (`GameHeader`)

- Logo `CEKI!` (Lilita One 26 px, ekstrusi tinta + gradien kuning→oranye, sparkle kecil), pill `ROOM 7K2P` (label kecil + kode JetBrains Mono 12 + chip `M2`), lalu sisi kanan: pill `Tersambung` (non-host) atau tombol `Host` 96×44 (khusus host). Tidak ada kontrol host untuk non-host.
- Banner `Terputus, menyambung ulang` (state 03) menempati baris di atas header (y=30–62), header turun ke y=68.

### 4.8 Kontrol Host (`HostSheet`)

- Bottom sheet 370 × 262 (y=560–822), radius 28, krem, border `ink` 3, bevel atas. Non-modal: meja & status di atas tetap terlihat; tutup lewat tombol X 44×44 atau tap area meja. Sheet muncul 180 ms ease-out; reduced motion instan.
- Header: ikon mahkota di lingkaran emas 34 + judul `Kontrol Host` (Lilita 20) + caption `Hanya terlihat oleh host` (Nunito 10) + tombol tutup 44×44.
- Tiga baris tinggi 52 px, radius 18, gap 8:
  1. `Lewati giliran` — aktif hanya saat giliran pemain lain di fase `draw`; caption menyebut nama & fase (`Untuk Rina · fase ambil`). Nonaktif: ikon gembok + caption alasan.
  2. `Lepas kursi Budi` — aktif hanya untuk kursi terputus; caption `Budi terputus · kartu & giliran tetap`.
  3. `Batalkan game` — gaya bahaya; tap mengubah baris menjadi konfirmasi inline `Batalkan game? Semua pemain keluar.` dengan tombol `Ya, batalkan` (bahaya) dan `Batal` (krem), masing-masing tinggi ≥44 px. Tidak memakai modal penuh.
- Semua baris berisi judul + caption + ikon di lingkaran; status aktif/nonaktif selalu punya ikon + teks.

---

## 5. Aksesibilitas & kepatuhan PRD/STYLE (Meja)

- **Tidak bergantung warna:** giliran (ikon ▶ + teks GILIRAN + ribbon bentuk), Ceki (bintang + teks CEKI + stiker miring), terputus (ikon colokan + teks), terpilih (angkat + ring + centang), error (ikon peringatan + teks), pending (border putus + label teks), tombol nonaktif (gembok + border putus + teks redup).
- **Kartu terbaca:** Table 42×56 tetap menampilkan rank + suit dengan simbol; Discard 54×72; Hand 64×94. Kontras ♥♦ 4.92:1, ♠♣ 16.96:1 di wajah krem.
- **Tanpa hint:** tidak ada highlight kartu Discard yang bisa diambil, tidak ada penanda Jago/combo, tidak ada peringatan Explosion; Hand tidak disortir/dikelompokkan aplikasi. Pilihan kartu hanya respons tap pemain.
- **Error tidak memblokir:** pesan satu baris di atas tombol aksi; tanpa modal; hilang saat aksi berikutnya. Ceki/terputus berupa badge/banner informasi.
- **Kontras WCAG AA:** semua pasangan teks/latar utama ≥4.5:1 (lihat tabel warna); batas komponen ≥3:1 terhadap latar.
- **Gerak minimal:** hanya transisi state 100–180 ms; tidak ada loop; reduced motion = 0 ms. Tidak ada animasi di latar (awan/sparkle statis).
- **Sentuh:** semua target interaktif ≥44 px; tidak ada hover; pressed state terlihat; layout portrait terkunci; tidak ada scroll horizontal.
- **Bahasa & i18n:** semua teks UI Indonesia; di implementasi dikumpulkan di `src/client/i18n/id.ts` (atau modul i18n RN) — di FigCraft teks hanya contoh konten.
- **Informasi tersembunyi:** desain tidak menampilkan Hand pemain lain, urutan Deck, K(pemain), pasangan Jago, `sessionId`, atau kunci host. Yang tampil hanya jumlah kartu, Table publik, Discard publik, jumlah Deck, status Ceki boolean, koneksi, total.

---

## 6. Asumsi & hal yang perlu keputusan pemilik

1. **Kode room** ditambahkan di header meja (`ROOM 7K2P`) untuk alur buat/gabung room yang diminta; PRD v1 belum menyebut kode room. Perlu dikonfirmasi apakah kode room menggantikan URL tunnel atau melengkapinya.
2. **Discard lengkap** di mobile butuh panel/lembar ber-scroll vertikal (karena kartu 54 px tidak mungkin semua muat sejajar). Desain saat ini menampilkan tumpukan + pil jumlah dan mencatat lembar Discard lengkap sebagai panel lanjutan yang belum digambar.
3. **Kontrol host** ditempatkan di bottom sheet non-blokir yang dibuka dari tombol `Host` 44 px; state 04 menunjukkan sheet terbuka. Alternatif: panel inline yang mendorong meja — sheet dipilih agar meja tetap terlihat.
4. **Total game** ditampilkan sebagai chip bintang + angka di pod kursi; label "total" dijelaskan lewat ikon bintang dan caption aksesibilitas (`Total game 48`).
5. **Font**: Lilita One + Nunito (OFL) dibundel lokal di `design/fonts/`; JetBrains Mono untuk teks teknis. Perlu dikonfirmasi apakah setuju dua family ini untuk implementasi RN.

---

## 7. Langkah berikut setelah approval arah Meja

1. Buat frame layar **Buat / Gabung Room** (input nama + kode room, buat room).
2. Buat frame **Ruang Tunggu** (daftar pemain, Siap, host Mulai/Kick, status terputus).
3. Buat frame **Hasil Match** (Hand akhir terbuka, rincian skor, peringkat, Overtaken, Trap, pemenang).
4. Buat frame **Akhir Game** (pemenang, peringkat akhir, kembali ke ruang tunggu).
5. Tambahkan panel **Discard lengkap** untuk pemilihan target `Ambil dari Discard`.
6. Ekspor aset PNG/SVG per frame dan sinkronkan token ke modul token React Native.

---

## 8. Verifikasi sesi desain

Dijalankan pada sesi ini:

- `figcraft-cli run` (headless, 1.474 perintah) → `design/ceki-mobile.figcraft` terbentuk tanpa error. Berisi 1 halaman, 9 frame top-level (1 style guide, 4 layar Meja, 4 anotasi), 1.438 layer, 33 color variable di koleksi `Ceki Mobile`.
- `figcraft-cli info design/ceki-mobile.figcraft --json` → `missingFonts: []`; frame terdaftar: `SG — Style Guide Ceki Mobile`, `Meja 01 — Giliran Sendiri · Fase Ambil`, `Meja 02 — Giliran Sendiri · Fase Susun & Buang`, `Meja 03 — Giliran Orang Lain · Ceki · Terputus`, `Meja 04 — Kontrol Host (Sheet)`, dan 4 frame `Anotasi — ...`.
- `figcraft-cli export design/ceki-mobile.figcraft -o <tmp> --scale 2` → 9 PNG (style guide + 4 layar + 4 anotasi) berhasil tanpa peringatan drop.
- Inspeksi visual lewat FigCraft `screenshot` pada tiap frame (skala 2×): keterbacaan kartu Hand 64×94, Discard 54×72, Table 42×56; layout 390×844 tanpa overflow; state terpilih/pending/menunggu/Ceki/terputus/host sheet; panel anotasi terbaca.
- Kontras dihitung manual dengan rumus WCAG 2.1 untuk pasangan teks/latar utama (lihat tabel warna): semua ≥ 4.5:1 untuk teks biasa; batas komponen ≥ 3:1.
- Catatan tool: `figcraft-cli` terpasang 0.18.1 (skill menulis 0.21.0), sehingga `design.audit` tidak tersedia; pemeriksaan dilakukan manual lewat render + hitung kontras, bukan lewat rule engine.
- Nama halaman di berkas final: `Ceki Mobile — Style Guide & Meja`. Font yang dipakai objek teks: `Lilita One`, `Nunito` (variable, `fontVariations` wght 600–900), `JetBrains Mono`; berkas font yang dibundel ada di `design/fonts/`.

> Catatan v0.2: daftar di atas adalah verifikasi v0.1 (arsip). Eksekusi v0.2 dijalankan ulang pada 2026-12-22 dengan `figcraft-cli 0.21.0` (skill juga 0.21.0, sehingga `design.audit` tersedia); hasilnya ada di bagian 10.9. Catatan "0.18.1" di atas tidak berlaku lagi.

Belum diverifikasi / belum dikerjakan:

- Belum ada implementasi React Native dan belum diuji di perangkat Android nyata (termasuk inset safe area nyata, font rendering Android, TalkBack, dan ukuran target sentuh fisik).
- Belum ada frame untuk layar Buat/Gabung Room, Ruang Tunggu, Hasil Match, Akhir Game, atau panel Discard lengkap (menunggu approval arah Meja Permainan).
- Animasi hanya dispesifikasikan sebagai token; belum dibuat prototipe Motion/prototyping di FigCraft.

---

## 9. Revisi v0.2 — “Big Boss” & penyesuaian (RENCANA HISTORIS; hasil final di bagian 10)

Dicatat 2026-12-21 dari arahan pemilik. **Status: rencana ini sudah dieksekusi dan diputuskan pemilik pada 2026-12-22.** Bagian 1–8 tetap berlaku sebagai arsip v0.1. Teks rencana di bawah dipertahankan apa adanya untuk jejak keputusan; jika ada beda dengan bagian 10, **bagian 10 yang menang** (mis. rail 4×7 bukan 2×14, Table pindah ke overlay bukan penuh di mat, status terputus memakai permukaan redup bukan opacity 0.62). Beberapa poin di bawah sengaja ditulis sebagai **usulan** karena menyentuh batasan STYLE/PRD; ditandai jelas.

### 9.1 Aksi tanpa tombol — spesifikasi interaksi “Big Boss”

Semua aksi giliran memakai gestur. **Tidak ada action bar dan tidak ada tombol aksi** (Ambil dari Deck, Ambil dari Discard, Turunkan, Tarik kembali, Buang).

#### 9.1.1 Ambil dari Deck — tap Deck
- **Gestur:** tap tumpukan Deck (target sentuh ≥ 44 × 44 dp; di usulan layout menjadi tombol chunky di top bar berisi ikon kartu belakang + angka jumlah Deck).
- **Prasyarat:** giliran sendiri, fase `draw`.
- **Efek:** klien mengirim aksi draw; server menulis `drew_from_deck`; 1 kartu pindah ke Hand di ujung kanan; fase menjadi `arrange`. Animasi kartu Deck → Hand 180 ms; reduced motion instan.
- **Gagal:** server menolak → popup overlay satu baris (bagian 9.4):
  - fase `arrange` sudah ambil → `wrong_phase` (teks Indonesia, mis. “Kamu sudah mengambil kartu”).
  - Deck kosong → `deck_empty` (“Deck habis”).
  - bukan giliran sendiri → `not_your_turn`.
- **Umpan balik:** Deck stack tekan turun (bevel 4→1 px, 100 ms), haptic ringan; kartu masuk Hand dengan animasi singkat.
- **Catatan:** Deck tetap menampilkan jumlah kartu (info publik). Di luar fase `draw`, tap Deck tidak mengubah state lokal sebelum server membalas; tidak ada aksi optimistis.

#### 9.1.2 Ambil dari Discard — tap target (1 tap pilih, tap lagi ambil)
- **Aturan pemilik:** tap pertama pada kartu target = pilih; tap kedua pada kartu yang sama = kirim `drew_from_discard`.
- **Prasyarat:** giliran sendiri, fase `draw`; target harus ada di Discard dan lolos aturan server (Jago, Reel/Seri aktif, `turn.number > jumlah pemain`). Klien tidak pernah menandai kartu yang “bisa diambil”.
- **Efek:** server memotong Discard sampai di bawah target; target + semua kartu di atasnya masuk Hand; fase `arrange`.
- **Pilihan:** lihat 9.10 soal target sentuh 44 px pada rail 22 px. Usulan: tap area Discard (≥44 px) membuka state **Pilih Target Discard** dengan rail 4 baris × 7 kartu, pitch 44 px. Di mode itu tap pertama = pilih (ring emas + centang + caption “Target: 6♦ · N kartu di atasnya ikut diambil”), tap kedua pada kartu sama = ambil; tap kartu lain = pindah pilihan; tombol/gestur Batal mengembalikan ke layar meja.
- **Gagal (popup overlay):** `too_early`, `unknown_target`, `no_jago`, `reel_needs_seri`, `not_your_turn`, `wrong_phase` — semua dipetakan ke teks Indonesia dari modul i18n.
- **Tidak ada hint:** hanya kartu yang dipilih pemain yang bergaya terpilih; tidak ada penanda kartu valid di Discard.

#### 9.1.3 Turunkan — pilih combo, hold, drag ke Combo Sementara
- **Gestur:** (1) tap kartu-kartu di Hand untuk memilih (bisa multi-pilih; tiap kartu terpilih terangkat 10 px + ring kuning + centang limau; tidak ada pengelompokan otomatis). (2) **hold** salah satu kartu terpilih ± 180–250 ms → seluruh kartu terpilih terangkat sebagai satu grup (ghost/tumpukan + badge jumlah “3 kartu”). (3) seret ke **Combo Sementara** (baris Table milik sendiri di area Table) sampai zona menyala dengan garis putus-putus emas + label “Lepas untuk menurunkan”. (4) lepas.
- **Prasyarat:** giliran sendiri, fase `arrange`, minimal 2 kartu terpilih (aturan combo sebenarnya divalidasi server).
- **Efek klien:** kirim `table_set` dengan `groups` = semua grup pending yang sudah ada + grup baru dari kartu terpilih. Tampilan grup mengikuti urutan kanonik (Seri naik, Reel urut suit). Server memvalidasi; bila valid, kartu keluar dari Hand dan muncul di Table sebagai pending berlabel “Belum final”.
- **Bila ditolak server:** popup overlay error; kartu tetap di Hand, pilihan tidak hilang; pending sebelumnya tidak berubah (server atomik).
- **Lepas di luar zona:** batal, kartu kembali ke posisi Hand semula (animasi 140 ms).
- **Menurunkan grup berikutnya:** pilih kartu lagi → hold → drag ke Combo Sementara; klien menggabungkan dengan pending yang ada.
- **Catatan PRD 6.5/F6:** `table_set` mengganti seluruh pending; setelah Discard, pending final dan tidak bisa diubah.

#### 9.1.4 Tarik kembali — drag Combo Sementara ke Hand
- **Gestur:** hold/drag salah satu grup di Combo Sementara (bisa langsung drag dari area pending) ke arah Hand tray sampai tray Hand menyala + label “Lepas untuk menarik kembali”; lepas.
- **Prasyarat:** ada pending milik sendiri, giliran sendiri, fase `arrange` (sesuai aturan server untuk `table_set`).
- **Efek:** klien mengirim `table_set` dengan sisa grup pending (tanpa grup yang ditarik); bila grup terakhir ditarik, kirim `table_set` `groups: []`. Kartu grup kembali ke Hand di ujung kanan; label “Belum final” hilang.
- **Batal:** lepas di luar Hand tray → pending tetap.

#### 9.1.5 Buang — drag kartu dari Hand ke meja
- **Gestur:** seret 1 kartu dari Hand ke area meja/Discard rail (zona Discard menyala + label “Lepas untuk buang”); lepas.
- **Aturan pilihan:** bila ada beberapa kartu terpilih, drag ke Discard hanya membuang kartu yang diseret (atau UI meminta pilih tepat 1 kartu — usulan: drag 1 kartu langsung membuang kartu itu, pilihan lain diabaikan untuk aksi ini; perlu keputusan final saat implementasi). Kartu tidak boleh berasal dari pending.
- **Prasyarat:** giliran sendiri, fase `arrange`, kartu ada di Hand.
- **Efek:** kirim `discarded`; server memvalidasi penguncian, memfinalkan pending, cek Explosion, cek Ceki win, menghitung ulang status Ceki, memindah giliran, cek Deck habis. Kartu masuk Discard sebagai slot baru paling kanan/bawah (kartu teratas baru).
- **Gagal (popup overlay):** `wrong_phase` (mis. belum ambil kartu), `card_not_in_hand`, `no_card_to_discard`, `lock_violated`, `not_your_turn`.
- **Tidak ada peringatan Explosion** sebelum Discard.

#### 9.1.6 Reorder Hand (tetap sesuai PRD F15.2)
- Drag horizontal kartu di dalam Hand tray = ubah urutan lokal; tidak mengirim event apa pun; urutan disimpan lokal per game (Sebaiknya).
- **Konflik gestur:** drag horizontal pendek di dalam tray = reorder; hold (>180–250 ms) atau tarik keluar tray = aksi. Perlu ambang gerak & getaran saat hold.
- Keyboard/switch tetap wajib: fokus kartu, pindah kartu, pilih, dan aksi alternatif (lihat 9.1.7).

#### 9.1.7 Aksesibilitas gestur (wajib)
Karena drag tidak selalu dapat dilakukan pengguna TalkBack/Switch Access, sediakan aksi alternatif non-visual:
- Setiap kartu Hand: aksi kustom “Pilih/Batal pilih”, “Buang kartu ini”, “Turunkan kartu terpilih”, “Pindah ke kiri/kanan”.
- Setiap grup pending: aksi “Tarik kembali ke Hand”.
- Deck: aksi “Ambil dari Deck”.
- Discard: aksi “Buka pemilih target Discard”; tiap kartu target: “Pilih target” lalu “Ambil target ini”.
- Popup error/info diumumkan lewat `AccessibilityInfo.announceForAccessibility` (live region).
- Semua target sentuh ≥ 44 × 44 dp; umpan balik haptic dan visual (lift/ring/centang) selalu disertai perubahan teks/status untuk screen reader.

#### 9.1.8 Matriks umpan balik drag
| Aksi draggable | Zona drop valid | Highlight saat drag | Batal |
|---|---|---|---|
| 1 kartu Hand | Discard rail / area meja | Rail emas + label “Lepas untuk buang” | Lepas di luar zona |
| ≥2 kartu terpilih (hold) | Combo Sementara (baris Table sendiri) | Baris sendiri dashed emas + label “Lepas untuk menurunkan” | Lepas di luar zona |
| Grup pending | Hand tray | Tray Hand glow emas + label “Lepas untuk menarik kembali” | Lepas di luar zona |

### 9.2 Redesign kursi pemain lain (tanpa komponen status terpisah)

**Dihapus dari kursi (diarsipkan):** pill `Terputus`, badge `CEKI`, ribbon `GILIRAN` / turn ribbon di dalam meja. Tidak ada komponen status mengambang di kursi.

**Pengganti (usulan yang memenuhi STYLE #2.1 & #2.8 — lihat 9.10):** identitas kursi diatur lewat satu komponen `SeatTile` (112 × ±68 dp) dengan gaya terpadu:
- **Basis:** tile krem chunky radius 20, border tinta, bevel 4, gloss tipis; avatar bulat 24 (warna kursi + inisial); nama 1 baris 11.5 px (ellipsis; nama lengkap untuk aksesibilitas).
- **Dua stat tile identik** menggantikan keterangan lama: `Kartu` dan `Skor` memakai komponen `StatChip` yang sama (label micro 7.5–8 px + angka Lilita 13 px + ikon, ukuran & berat sama). Contoh: `[▭ KARTU 7] [★ SKOR 48]`. Ini menyelesaikan permintaan “keterangan jumlah kartu player lain dimatch dengan skor game”. Di header Hand sendiri juga memakai dua chip yang sama (`Kartu 7`, `Skor 35`).
- **Giliran sendiri/orang lain (state aktif):** tile terangkat 2 px + border ganda emas 3 px + notch/triangle pointer di sudut (bentuk, bukan warna) + **animasi one-shot** pop/naik 180 ms saat giliran berganti; tidak ada animasi berulang. Label aksesibilitas: “Sedang giliran”.
- **Ceki:** foil emas pada ring avatar + ikon bintang terintegrasi di sudut avatar (bentuk + ikon) + **pop-in one-shot** 140 ms saat status muncul; tidak berkedip/loop. Label aksesibilitas: “Ceki”.
- **Terputus:** tile diredupkan (opacity 0.62) + border putus-putus + ikon colokan putus menggantikan/menimpa avatar (bentuk + ikon) + microtext `Terputus` di dalam tile (teks) agar tidak bergantung warna/opacity. Label aksesibilitas: “Terputus”.
- **Animasi:** hanya transisi one-shot saat state berubah; `prefers-reduced-motion` → 0 ms/instan. Tidak ada glow berkedip, pulse, atau loop di meja (STYLE #2.8).
- Bentuk/ikon/teks selalu ada sebagai penanda kedua; warna & opacity hanya penguat (STYLE #2.1).

### 9.3 Ruang atas, header, dan posisi turn/Deck

**Dihapus dari layar meja (diarsipkan):** wordmark `CEKI`, pill kode room `ROOM 7K2P`, pill status `Tersambung`, tombol `Host`, dan turn ribbon di dalam mat.

**Usulan top bar baru (44 dp, y=30–74):**
- Kiri: **status giliran + fase** sebagai satu pill (menggantikan turn ribbon di meja), mis. `▶ GILIRANMU · Ambil 1 kartu` / `Giliran Rina · fase ambil`. Lebar fleksibel maksimal ±230 dp; teks tetap ikon + teks.
- Tengah/kanan: **tombol Deck** chunky ≥ 44 × 44 (ikon kartu belakang + jumlah `19`), karena tap Deck sekarang aksi draw (9.1.1).
- Paling kanan: **tombol Settings** 44 × 44 (gigi/gear) menggantikan posisi `Tersambung`.
- Tidak sehingga “serong”: tiga elemen dalam satu baris dengan padding 16 kiri/kanan; status giliran memakai sisa lebar (flex).
- Wordmark CEKI tidak tampil di meja; brand tetap ada di Style Guide, overlay Pengaturan (footer kecil), dan layar non-meja (ruang tunggu/akhir).
- Banner `Terputus, menyambung ulang` (PRD F14.7) tetap ada sebagai informasi non-blokir saat koneksi SSE putus walau indikator `Tersambung` dihapus.

### 9.4 Pesan error & info — overlay popup

- **Dihapus:** baris pesan dedicated 24–26 dp di atas aksi dan pill error yang memakan ruang layout.
- **Pengganti:** `Toast` overlay satu baris (tinggi ±36 dp, max-width 358, radius pill/18, border tinta, bevel), **melayang di atas konten** (posisi usulan: tengah bawah, tepat di atas Hand tray / di tepi bawah mat) tanpa menggeser layout. Tidak modal, tidak menutup layar, pointer-events none.
- **Error:** latar `error-bg`, border/ikon/teks `danger-ink`, ikon peringatan; **Info:** krem, ikon centang, teks `ink`.
- **Durasi:** tampil ±2.5–3 detik atau hilang saat aksi berikutnya; fade/slide 120 ms; reduced motion = instan.
- Semua error server dipetakan dari kode error ke teks Indonesia; `AccessibilityInfo.announceForAccessibility`.
- Contoh: `Terlalu awal ambil dari Discard`, `Ambil dulu sebelum membuang`, `Deck habis`, `Kartu tidak ada di tangan`.

### 9.5 Latar & dekorasi

- **Hapus seluruh sparkle dan confetti** dari background layar (termasuk watermark bintang di permadani bila dianggap sparkle). Latar tetap: langit gradien, matahari lembut, awan puffy. Tidak ada partikel berkedip/bergerak.
- Sparkle merek di Style Guide/arsip tidak dipakai di layar meja.

### 9.6 Overlay Pengaturan (layar baru)

Dibuka dari tombol Settings 44 × 44 di kanan atas. Berupa overlay menu (usulan: full-height sheet dari bawah atau panel penuh di bawah status bar; keluar dengan X 44 × 44 / tombol Back Android → kembali ke state meja yang sama tanpa reset).

Isi wajib:
1. **Header:** `Pengaturan` + tombol tutup 44 × 44.
2. **Audio:**
   - `Musik` — slider 0–100 (track ≥ 44 dp tinggi sentuh; thumb besar) + toggle mute (44 × 44).
   - `Efek suara` — slider 0–100 + toggle mute (44 × 44).
   - Fungsi: nilai tersimpan lokal di perangkat (mis. AsyncStorage), berlaku langsung; tidak ada jaringan. Aset audio belum ada di sesi desain — perilaku fungsional dicatat, file audio menyusul.
3. **Getaran:** switch on/off 44 × 44 (default on); tidak terlihat di FigCraft sebagai perilaku, hanya state visual on/off.
4. **Info akun:** avatar (warna kursi + inisial), nama pemain, ID publik 8 hex (`playerId`). **Tidak pernah** menampilkan `sessionId` atau kunci host.
5. **Room & match:** kode room `7K2P` (font mono) + tombol salin 44 × 44; `Match ke-2` (`matchIndex`). Kode room pindah dari header meja ke sini.
6. **Riwayat skor (dummy dulu):** daftar contoh 3–5 baris (`Match 1 · +11 · total 35`, dst) — data dummy yang jelas di kode; nanti diganti dari totals/match history. Scroll vertikal bila panjang. Tidak memakai komponen host.
7. **Footer kecil:** versi app / `CEKI` wordmark (opsional; brand tidak lagi di meja).

Fungsional: buka/tutup overlay 180 ms ease-out (reduced motion instan); overlay menangkap fokus (fokus awal ke tombol tutup atau kontrol pertama); Back Android menutup overlay dulu; state meja di belakang tidak berubah. Semua kontrol ≥ 44 × 44; label teks + nilai angka (slider %).

### 9.7 Arsip konsep host

- Tombol `Host` di header, `HostSheet`, baris `Lewati giliran`, `Lepas kursi`, `Batalkan game`, dan konfirmasi inline Batalkan **dikeluarkan dari layar pemain dan diarsipkan** (9.9).
- Kedepannya kontrol host sepenuhnya di **host system** terpisah; desain host system tidak dibuat di sesi ini.
- **Catatan PRD:** ini menyimpang dari PRD F11/F14.4 yang mewajibkan kontrol host saat game; PRD perlu diperbarui pemilik. Dicatat sebagai usulan perubahan dokumen, bukan diubah sekarang.
- Konsekuensi di meja: tombol Host hilang; top bar hanya giliran + Deck + Settings. Tidak ada aksi host di klien pemain.

### 9.8 Token & komponen baru (usulan v0.2)

- `DiscardRail`: 28 placeholder, 2 baris × 14, kartu mini 48 × 64 (rank 14 / 10 → 12, suit 10.5), pitch 22, overlap 26, row gap 16, tinggi 144, ring emas + mahkota untuk kartu teratas, kartu lebih baru di atas (z-order naik ke kanan), placeholder dashed `#FFFFFF40`/`#FFFFFF0F`. Header rail 20–22 dp berisi `DISCARD · N`, legenda `kiri → kanan · baris atas dulu` + `kartu teratas = slot terakhir (mahkota)`, dan chip `Deck · N` (bila Deck tidak di top bar). > 28 kartu: scroll vertikal internal dalam viewport 2 baris; Meja Penuh/rail penuh menampilkan semua baris.
- `DiscardPick` (bila dipilih): 4 baris × 7, kartu 64 × 86, pitch 44 (target sentuh ≥ 44 × 86), 28 placeholder, kartu teratas ring + mahkota, kartu terpilih ring emas + centang, caption target + tombol konfirmasi/batal 44+.
- `SeatTile` 112 × ±68 (tanpa badge/ribbon terpisah) + `StatChip` identik untuk `KARTU` dan `SKOR`; state giliran/Ceki/terputus lewat border, ikon, opacity, teks, animasi one-shot.
- `TopBar`: pill giliran+fase, tombol Deck 44+, tombol Settings 44.
- `Toast`: overlay error/info satu baris.
- `SettingsOverlay`: slider, toggle, info akun, room/match, riwayat skor dummy.
- Token warna/gerak tambahan: opacity terputus 0.62; durasi one-shot giliran 180 ms, Ceki 140 ms, drag lift 140 ms, toast 120 ms; reduced motion 0 ms. Semua token tetap satu sumber.

### 9.9 Arsip — komponen & frame yang tidak boleh dihapus permanen

**Aturan:** semua komponen/frame v0.1 yang dihapus dari tampilan aktif **disimpan**, bukan dihapus.

- Sebelum eksekusi v0.2: salin utuh berkas v0.1 ke `design/arsip/ceki-mobile-v0.1.figcraft`.
- Di dalam `design/ceki-mobile.figcraft`, buat halaman terpisah `Arsip — v0.1` (tidak dipakai di alur aktif) berisi minimal:
  - frame `Meja 01–04` v0.1 + 4 frame anotasi v0.1 + `SG — Style Guide Ceki Mobile` v0.1;
  - komponen yang dihapus: `SeatPod` dengan pill `Terputus`, badge `CEKI`, ribbon `GILIRAN`; turn ribbon utama; header dengan wordmark `CEKI!`, pill `ROOM 7K2P`, `Tersambung`, tombol `Host`; `HostSheet` + baris host; seluruh tombol aksi (`ActionButton` semua varian); pill/baris error & info dedicated; `DiscardStack` lama (kartu teratas + 3 tepi); `DeckStack` besar; sparkle/confetti latar; `HandTray` header lama bila diganti.
- Dokumentasi: bagian 1–8 `DESIGN_MOBILE.md` menjadi referensi v0.1; perubahan v0.2 ditambahkan di bagian 9 dan token aktif ditandai v0.2.

### 9.10 Ketegangan aturan / keputusan yang masih perlu jawaban pemilik

1. **Kursi tanpa badge/ribbon/status terpisah vs STYLE #2.1 & PRD F15.1.** STYLE melarang status bergantung warna saja; PRD F15.1 menyebut “tanda giliran, badge Ceki, status koneksi”. Usulan: tetap tanpa komponen mengambang, tetapi status dibawa oleh styling terintegrasi yang punya **bentuk/ikon/teks** kedua (border ganda + pointer untuk giliran, ring emas + bintang untuk Ceki, border putus-putus + ikon colokan + microtext `Terputus`) dan animasi hanya one-shot (bukan loop, STYLE #2.8). Perlu persetujuan; PRD/STYLE sebaiknya ikut diperbarui.
2. **Double-tap Discard vs target sentuh 44 px.** Strip kartu di rail default hanya 22 px lebar sehingga tidak memenuhi 44 px. Opsi:
   - **A (rekomendasi):** tap area Discard (target besar ≥44) → mode `Pilih Target Discard` 4×7 pitch 44; di dalamnya tap pertama pilih, tap kedua ambil. Ada 1 tap pembuka tambahan, tetapi aturan 44 px terjaga dan double-tap pemilik tetap berlaku.
   - **B:** tap langsung kartu 22 px di rail default untuk memilih (melanggar 44 px; tidak disarankan).
   - **C:** rail default 44 px pitch (4×7, 380 px) → tidak muat bersama Table penuh; Table harus semi-hidden/scroll.
3. **Ruang atas:** usulan top bar 44 dp berisi [pill giliran+fase] [tombol Deck] [Settings]; wordmark `CEKI` hilang dari meja. Perlu konfirmasi apakah tombol Deck di top bar disetujui (alternatif: Deck tetap di dalam mat sebagai stack besar → mengurangi ruang rail/Table).
4. **Table default penuh vs semi-hidden.** Dengan hilangnya action bar, baris pesan, turn ribbon di mat, dan badge kursi, anggaran vertikal v0.2 memperoleh ruang ±110–130 dp. Usulan layout: mat 390 × ~490 dp (y≈154–644) berisi rail Discard 28 slot (144 dp) + **Table penuh semua kursi** (area ±250 dp, kartu 42 × 56) sekaligus; hand tray tetap di bawah. Jadi tidak perlu state `Meja Penuh` untuk kasus normal; scroll vertikal hanya di area Table jika combo sangat banyak. Perlu apakah ini disetujui atau Table tetap mau semi-hidden.
5. **Buang saat ada beberapa kartu terpilih:** apakah drag 1 kartu ke Discard membuang kartu yang diseret saja, atau harus tepat 1 kartu terpilih? Usulan: kartu yang diseret yang dibuang; pilihan lain dipertahankan.
6. **Pengaturan:** nilai slider/mute/getaran disimpan lokal perangkat? Usulan: ya (AsyncStorage), audio aset menyusul. Riwayat skor dummy fields: match ke-n, penyebab, delta, total, peringkat.
7. **Latar:** awan + matahari tetap dipertahankan, sparkle/confetti dihapus — konfirmasi.
8. **Host:** konsep host diarsipkan; PRD F11/F14.4 belum diperbarui — usulan perubahan dokumen untuk pemilik.

### 9.11 Rencana eksekusi setelah keputusan

1. Salin `design/ceki-mobile.figcraft` v0.1 ke `design/arsip/ceki-mobile-v0.1.figcraft`; buat halaman `Arsip — v0.1` di berkas aktif dan pindahkan semua frame/komponen lama ke sana.
2. Rebuild 4 state Meja (giliran sendiri fase ambil, fase susun/buang, giliran orang lain + Ceki + putus, kontrol host diarsipkan) dengan rail Discard 28 slot + Table penuh + top bar baru + seat tile baru + popup toast.
3. Tambah frame `Pengaturan` (overlay) dengan dummy history; tambah frame `Pilih Target Discard` bila opsi A disetujui.
4. Update Style Guide v0.2 dan anotasi state; pastikan semua komponen v0.1 ada di arsip.
5. Update `DESIGN_MOBILE.md` (token aktif v0.2, catatan fungsional, arsip) dan verifikasi render 1×/2× + kontras + target sentuh.

---

## 10. Spesifikasi aktif v0.2 — hasil eksekusi (2026-12-22)

Status: **dieksekusi**. Halaman aktif `Meja v0.2 — Style Guide & Layar` (16 frame) di `design/ceki-mobile.figcraft`; v0.1 disimpan di halaman `Arsip — v0.1` (9 frame) dan salinan `design/arsip/ceki-mobile-v0.1.figcraft`. **Bagian ini yang mengikat implementasi React Native.** Bagian 2–8 adalah arsip v0.1; bagian 9 adalah rencana historis yang sudah diputuskan.

### 10.1 Ringkasan keputusan v0.2

1. **Gestur-first — tanpa action bar dan tanpa tombol aksi.** Ambil dari Deck = tap Deck; ambil dari Discard = tap kartu target lalu tap lagi; turunkan combo = pilih kartu, hold, seret ke Combo Sementara; tarik kembali = seret Combo Sementara ke Hand; buang = seret kartu Hand ke meja. Detail di 10.7.
2. **Discard jadi pusat meja.** Rail 28 placeholder (4 baris × 7), kartu 64 × 86 dp, pitch 44 dp (overlap 20 dp), urutan baca kiri → kanan lalu baris atas dulu, kartu teratas penuh + ring emas + mahkota. Kartu lebih baru menimpa sisi kanan kartu sebelumnya; index kiri-atas tiap kartu tetap terlihat.
3. **Table dipindah ke `TableBar` + overlay `Meja Terbuka`.** Rail Discard mendapat prioritas ruang penuh di mat. `TableBar` (342 × 60) berisi ringkasan 4 kursi atau chip Combo Sementara; tap `Lihat >` membuka bottom sheet yang mulai tepat di bawah rail (y = 560) sehingga seluruh Discard tetap terlihat di atas sheet. Daftar combo di-scroll vertikal internal bila penuh; tidak ada scroll horizontal.
4. **Kursi tanpa badge/ribbon terpisah.** `SeatTile` 116 × 76 membawa status terpadu: giliran (terangkat + halo emas + pointer segitiga), Ceki (ring emas avatar + ikon bintang), terputus (border putus-putus + avatar redup + ikon colokan + microtext `Terputus`). `KARTU` dan `SKOR` memakai `StatChip` 50 × 26 yang sama.
5. **Top bar 44 dp baru.** Kiri: pil status giliran + fase (`▶ GILIRANMU · Ambil 1 kartu` / `● Giliran Rina · fase ambil`). Kanan: tombol Deck 62 × 44 (tap = ambil dari Deck; diredupkan bila bukan giliran sendiri) dan tombol Settings 44 × 44. Wordmark `CEKI`, kode room, pill `Tersambung`, dan tombol `Host` tidak tampil di meja.
6. **Pesan error/info = toast overlay.** Satu baris, tinggi 36 dp, max-width 358, melayang di tepi bawah meja (y = 606) tanpa menggeser layout, tanpa dedicated line, bukan modal, tidak menahan sentuhan.
7. **Latar statis.** Hanya langit gradien, matahari lembut, dan awan puffy. Sparkle dan confetti dihapus dari layar.
8. **Pengaturan (overlay) layar baru.** Audio slider + mute, getaran on/off, info akun, kode room + match ke-n, riwayat skor dummy. Kode room pindah dari top bar ke sini.
9. **Konsep host diarsipkan.** Tidak ada kontrol host di layar pemain. Ini menyimpang dari PRD F11/F14.4 dan dicatat sebagai usulan perubahan dokumen untuk pemilik (10.9).
10. **Auto-sort one-shot di tray Hand.** Tombol `Urut nilai` / `Urut simbol` 82 × 44; satu tap mengurutkan ulang, tap berikutnya mengganti kriteria, bukan switch on/off. Kartu baru selalu masuk ujung kanan dan tidak otomatis diurutkan ulang.
11. **Combo Sementara privat.** Hanya pemilik yang melihat pending miliknya; pemain lain baru melihatnya setelah final. Ditulis juga di 10.8.
12. **Arsip, bukan hapus.** Semua komponen/frame v0.1 yang dilepas tersimpan di halaman `Arsip — v0.1` dan `design/arsip/ceki-mobile-v0.1.figcraft`.

### 10.2 Frame v0.2 di FigCraft

Halaman `Meja v0.2 — Style Guide & Layar`:

| ID | Frame | Isi |
|---|---|---|
| 1441 | `SG v0.2 — Arah, Warna, Tipografi` | 3 prinsip, 20 swatch warna, skala tipografi, radius/bevel, chip durasi gerak |
| 1623 | `SG v0.2 — Komponen & Interaksi` | Rail 28 slot, TableBar (default/pending/drop), toast, SeatTile 6 varian, kartu semua ukuran, topbar, auto-sort, StatChip |
| 1969 | `Meja 01 — Giliran Sendiri · Fase Ambil` | Rail 9 kartu + target `6♦` terpilih, toast error, TableBar ringkasan, Deck 15 |
| 2221 | `Meja 02 — Giliran Sendiri · Fase Susun` | Dua kartu terpilih, Combo Sementara `4♣ 5♣ 6♣` + `Belum final`, tombol `Urut simbol`, pill `2 dipilih` |
| 2455 | `Meja 03 — Seret Combo ke Combo Sementara` | Ghost grup 2 kartu; TableBar menjadi drop zone `Lepas untuk menurunkan` |
| 2692 | `Meja 04 — Giliran Orang Lain · Ceki · Terputus` | Rina giliran + Ceki, Budi terputus, Dedi normal; Deck diredupkan; giliran Rina di top bar |
| 2945 | `Meja 05 — Koneksi Putus` | Banner `Terputus, menyambung ulang` menggantikan slot pil giliran + Deck; Settings tetap |
| 3189 | `Meja 06 — Table Semua Kursi (Overlay)` | Bottom sheet `Meja Terbuka`; rail Discard tetap utuh di atas |
| 3499 | `Meja 07 — Pengaturan (Overlay)` | Panel Pengaturan penuh: audio, getaran, akun, room + match, riwayat dummy |
| 3606 | `Anotasi — Giliran sendiri · fase ambil` | State 01 |
| 3628 | `Anotasi — Giliran sendiri · fase susun` | State 02 |
| 3650 | `Anotasi — Seret combo ke Combo Sementara` | State 03 |
| 3668 | `Anotasi — Giliran orang lain · Ceki · terputus` | State 04 |
| 3686 | `Anotasi — Koneksi putus` | State 05 |
| 3701 | `Anotasi — Table semua kursi (overlay)` | State 06 |
| 3718 | `Anotasi — Pengaturan (overlay)` | State 07 |

Halaman `Arsip — v0.1` menyimpan 9 frame v0.1 (1 style guide, 4 layar, 4 anotasi) tanpa diubah.

### 10.3 Tata letak portrait (390 × 844 dp)

```
y  0– 28  status bar (chrome statis di mock; di RN pakai safe-area inset atas)
y 30– 74  Top bar 358 × 44        [ pil giliran + fase ] .......... [ DECK 15 ] [ ⚙ ]
y 78–154  Baris kursi (16,78)     [ Seat Rina ] [ Seat Budi ] [ Seat Dedi ]  (116×76, gap 5)
y158–646  Mat 370 × 488 (10,158)  radius 38, rim kuning→oranye, border ink 4, bevel 8
          └ surface 358 × 476 di inset 6, radius 32, biru royal, border ink 3
             ├ Header Discard (8,8) 342 × 22   [DISCARD · N] legenda [Target: 6♦]
             ├ Discard Rail (0,33) 358 × 362   28 slot 4×7
             └ TableBar (8,401) 342 × 60       ringkasan / Combo Sementara / drop zone
y650–812  Hand tray 370 × 162 (10,650) radius 28, border ink 3, bevel 6
          ├ header y 2–46: "Kamu · Ayu" + KARTU + SKOR + tombol urut 82×44 + pill pilihan
          └ kartu Hand 64 × 94, base y = 60
y812–844  inset bawah (gesture bar 831)
```

Posisi overlay:

- `Meja Terbuka`: sheet 374 × 264 di (8, 560), radius 28, border ink 3, shadow atas `0 -5`. Sheet dimulai tepat setelah rail berakhir (158 + 6 + 33 + 362 = 559) sehingga rail Discard 28 slot tetap terlihat penuh; sheet menutup TableBar dan Hand tray.
- `Pengaturan`: panel 374 × 794 di (8, 28), radius 32, border ink 3, bevel 6; latar langit tetap di belakang.
- `Toast`: wrapper 390 × 36 di y = 606, centered, pointer-events none; menimpa tepi bawah TableBar tanpa menggeser apa pun.

Kunci portrait. Di React Native, terapkan `react-native-safe-area-context`; angka `y=30` dan `y=831` di mock hanya ilustrasi chrome status bar/gesture bar.

### 10.4 Keputusan visual

- **Arah:** toy table casual mobile — chunky 3D plastik/vinil, sudut membulat tebal, outline tinta `#17153F`, bevel bawah keras (blur 0), gloss tipis di atas panel/tombol. Orisinal; tidak meniru logo, karakter, font, atau tata kartu Mattel/Uno.
- **Warna:** biru royal sebagai permadani supaya kartu krem menonjol; kuning/oranye untuk aksi & giliran; hijau limau untuk pilihan/centang/target; merah hanya untuk suit ♥♦, error, terputus; krem hangat untuk semua permukaan panel/kartu. Latar langit biru dengan matahari kuning lembut dan awan putih.
- **Tipografi:** `Lilita One` untuk display, angka, judul, dan rank/suit (`10` memakai ukuran lebih kecil); `Nunito` untuk semua teks UI; `JetBrains Mono` hanya untuk teks teknis (kode room `7K2P`, ID pemain `a1b2c3d4`, kode error). Wordmark 3D `CEKI!` hanya di Style Guide dan footer Pengaturan, tidak di meja.
- **Kartu:** wajah krem bersih, rank + suit di kiri-atas, emblem suit besar di tengah (kecuali kartu rail non-teratas agar tidak terpotong), tanpa dekorasi yang menyentuh index. Suit selalu tampil sebagai simbol, bukan warna saja: ♥♦ memakai `suit-red`, ♠♣ memakai `ink`.
- **Ikon:** vektor garis tebal (stroke 2–3, ujung bulat) digambar sendiri: play, crown, check, warning, plug, settings sliders, sort, speaker/mute, copy, close, chevron, grip, star 4 sudut untuk kartu belakang. Tidak memakai emoji.
- **Kepadatan:** padat untuk yang dibandingkan (rail Discard, kartu Table, header TableBar, SeatTile, daftar riwayat skor); renggang untuk yang disentuh (kartu Hand, tombol urut, topbar, Pengaturan). Satu layar satu fokus; tidak ada scroll horizontal di layar mana pun.
- **Tanpa hint permainan:** tidak ada sorotan kartu Discard yang “bisa diambil”, tidak ada penanda Jago, combo, `K(pemain)`, atau Explosion. Ring/centang hanya muncul setelah pemain sendiri memilih. Mahkota hanya menandai posisi kartu teratas (informasi publik).
- **Gerak minimal:** semua animasi one-shot, tanpa loop/kedip di meja; latar statis; reduced motion = instan.
- **Status tidak bergantung warna:** setiap state punya penanda kedua berupa bentuk, ikon, posisi, atau teks (lihat 10.8).

### 10.5 Token v0.2

Semua warna di bawah ada sebagai 33 variable FigCraft di koleksi `Ceki Mobile` (`variable.export` format CSS/JSON bisa dipakai untuk sinkron ke modul token React Native). Di implementasi, jadikan satu modul token; tidak ada nilai mentah di komponen.

#### 10.5.1 Warna

| Token | Hex | Pemakaian v0.2 |
|---|---|---|
| `ink` | `#17153F` | outline, teks utama di terang, suit ♠♣, bevel |
| `ink-soft` | `#5A5785` | caption, label micro, ikon sekunder |
| `cream` | `#FFFDF4` | wajah kartu, panel, tray |
| `cream-deep` | `#FFF0CF` | ujung gradien krem |
| `sky-top` | `#37BBFF` | langit atas |
| `sky-bottom` | `#A9ECFF` | langit bawah |
| `cloud` | `#FFFFFF` | awan |
| `cloud-shade` | `#D5F2FF` | bayangan awan |
| `royal` | `#1F5BFF` | permadani meja (tengah) |
| `royal-top` | `#2A66FF` | permadani meja atas |
| `royal-deep` | `#1540D6` | permadani meja bawah |
| `royal-rim` | `#0E2B9E` | bayangan dalam meja |
| `yellow` | `#FFD21F` | aksi, halo giliran, ring pilihan, mahkota/crown badge |
| `yellow-light` | `#FFE66D` | chip total, aksen terang |
| `yellow-pale` | `#FFF6A8` | gradien tombol atas |
| `orange` | `#FF8A1F` | rim meja, gradien tombol |
| `orange-deep` | `#E06100` | border dashed pending |
| `red` | `#FF3B4E` | kartu belakang (atas) |
| `red-deep` | `#C4162E` | bahaya, avatar kursi merah |
| `danger-bg` | `#FFE3E6` | latar banner terputus, badge ikon terputus |
| `danger-ink` | `#A10E26` | teks/ikon error & terputus |
| `lime` | `#7BE32B` | centang, target, pilihan, track switch |
| `lime-light` | `#B7F45A` | gradien konfirmasi atas |
| `lime-deep` | `#3DA414` | gradien konfirmasi bawah |
| `gold` | `#FFB300` | ring Ceki |
| `suit-red` | `#D91E36` | rank/suit ♥ ♦ |
| `white` | `#FFFFFF` | teks di biru/merah, kilau, awan |
| `muted-disabled` | `#5F5B80` | teks nonaktif |
| `disabled-bg` | `#E9E4D6` | track slider, latar nonaktif |
| `seat-yellow` | `#FFD21F` | avatar kursi kuning (pemilik) |
| `seat-red` | `#C4162E` | avatar kursi merah |
| `seat-lime` | `#7BE32B` | avatar kursi limau |
| `seat-blue` | `#2A66FF` | avatar kursi biru |

Nilai turunan yang tidak menjadi variable: latar toast error `#FFF7EC`; isi pending `#FFE06633`; gloss panel `#FFFFFFB3`; divider `#17153F22`; border halus baris `#17153F1F`; placeholder rail fill `#FFFFFF08` + stroke `#FFFFFF36`; shadow `#17153F` alpha 33–66%; Deck nonaktif opacity 0.72; teks legenda rail putih solid `#FFFFFF`.

Gradien:

- Langit: `#37BBFF → #7ED7FF → #A9ECFF` (vertikal).
- Rim meja: `#FFF08A → #FFD21F → #FF8A1F`; permukaan meja: `#2A66FF → #1F5BFF → #1540D6`.
- Panel/sheet/tray/tile krem: `#FFFDF4 → #FFF4DC/#FFF6E2 → #FFEBC4/#FFEFD1`.
- Wajah kartu: `#FFFFFF → #FFFDF4 → #FFF7E6`.
- Tombol utama / pil giliran sendiri: `#FFF08A → #FFD21F → #FFA61F` atau `#FFE66D → #FFD21F → #FFA61F`, teks `ink`.
- Tombol sekunder/putih: `#FFFFFF → #FFFDF4 → #FFF0D2`, teks `ink`.
- Tombol konfirmasi (lama, dari v0.1): `#C4F66A → #6FE02A → #48BE1E`, teks `ink`; tombol biru gelap `#2560F0 → #1A46D8`, teks `white`; tombol bahaya `#D52138 → #B1102A`, teks `white`.
- Kartu belakang: `#FF5F68 → #EE2F45 → #D91E36`, bingkai dalam `#FFE066`, bintang `#FFE66D`.

Kontras yang sudah dicek (rumus WCAG 2.1, dihitung pada sesi ini):

| Pasangan | Rasio | Status |
|---|---|---|
| `ink` di `cream` / putih | 16.96:1 / 17.7:1 | AA/AAA |
| `ink-soft` di `cream` / putih | 6.57:1 / 6.69:1 | AA |
| `suit-red` di `cream` / putih | 4.92:1 / 5.01:1 | AA teks biasa |
| `white` di `royal-top` / `royal-deep` | 4.73:1 / 7.67:1 | AA (≥4.5) |
| `white` di `red-deep` | 6.00:1 | AA |
| `danger-ink` di `#FFF7EC` (toast error) | 7.58:1 | AA |
| `danger-ink` di `danger-bg` (banner terputus) | 6.67:1 | AA |
| `ink` di `yellow` / `yellow-light` / `orange` / `lime` / `gold` | 11.92 / 13.81 / 7.33 / 10.58 / 7.9 | AA/AAA |
| `muted-disabled` di `disabled-bg` | 5.02:1 | AA |
| `white` (solid) di legend rail pada `royal-top` | 4.73:1 | AA; sebelumnya `#FFFFFFD9` 3.85:1 → diperbaiki ke putih solid |

Aturan: tidak ada teks putih di atas kuning/oranye/limau; selalu `ink`. Teks putih hanya di royal/red-deep/biru gelap. Label kecil memakai `ink` atau `ink-soft` (bukan putih transparan).

#### 10.5.2 Spasi & ukuran

Skala 4 dp: `2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 48, 60`. Pengecualian kecil yang disengaja: gap 5 antar SeatTile, overlap/pitch rail 44, gap kartu Table 2, gap grup Table 8.

| Konstanta | Nilai | Pakai |
|---|---|---|
| `screen-x` | 16 | topbar kiri/kanan; baris kursi mulai x=16 |
| `panel-x` | 10 | mat & hand tray (lebar 370) |
| `inner-8` | 8 | TableBar/table sheet dari tepi surface; padding kartu internal |
| `seat-w` / `seat-h` / `seat-gap` | 116 / 76 / 5 | 3 kursi: 3×116 + 2×5 = 358 |
| `mat` | 370 × 488 (rim 4, inset 6) | x=10, y=158 |
| `surface` | 358 × 476 | inset 6 di dalam mat, radius 32 |
| `rail-header` | 342 × 22 | di (8,8) dalam surface |
| `rail` | 358 × 362 | di (0,33); 4 baris × 7 slot, slot 42×86, pitch x 44, pitch y 92 |
| `rail-inset-x` | 15 | slot kolom 0 mulai x=15; kolom 6 berakhir x=343 |
| `tablebar` | 342 × 60 | di (8,401) dalam surface |
| `hand-tray` | 370 × 162 | (10,650), radius 28 |
| `hand-card` | 64 × 94 | base y=60; step = min(68, (346−64)/(n−1)); selected lift 10 |
| `sort-btn` | 82 × 44 | di (212,2) dalam tray |
| `stat-chip` | 50 × 26 | SeatTile (6,38) & (60,38); header tray (104,11) & (158,11) |
| `sheet` | 374 × 264 | (8,560) |
| `settings-panel` | 374 × 794 | (8,28) |
| `toast` | tinggi 36, max-w 358 | y=606, centered |
| `touch-min` | 44 × 44 | semua target sentuh (kartu rail 44×86, Deck 62×44, Settings/close/mute/copy 44, sort 82×44, Selesai 350×56, baris slider 50, switch 52×44) |

#### 10.5.3 Radius, garis, bevel

| Token | Nilai | Pakai |
|---|---|---|
| `radius-xs` | 8.5 | kartu Table 42×56 |
| `radius-sm` | 8 / 9 / 10 | StatChip, slot placeholder, kartu rail, kartu belakang |
| `radius-md` | 12 / 14 | kartu Hand, tag Table, tombol urut, chip pending, tombol salin |
| `radius-lg` | 16 / 18 | tombol Deck, SeatTile, TableBar |
| `radius-xl` | 20 / 22 | kartu Pengaturan, tombol utama |
| `radius-2xl` | 28 | hand tray, sheet, panel |
| `radius-3xl` | 32 / 38 | surface meja / rim meja, panel Pengaturan |
| `radius-pill` | 999 | pil, badge, chip, pil giliran |

Garis: 1.2–1.8 untuk divider/border halus/placeholder; 2–2.5 untuk kartu, chip, tile, tombol kecil; 2.4–3 untuk panel, tray, sheet; 4 untuk rim meja. Bevel selalu `dropShadow` keras (blur 0, offset `[0, bevel]`): 2 untuk kontrol kecil, 3 untuk tile/TableBar/kartu, 4 untuk tombol utama, 6 untuk tray/panel, 8 untuk mat; sheet memakai offset `[0,-5]`.

#### 10.5.4 Tipografi

Font dibundel lokal di `design/fonts/` (`LilitaOne-Regular.ttf`, `Nunito.ttf`, lisensi OFL); `JetBrains Mono` untuk teks teknis. Semua teks UI Indonesia; teks teknis (kode room, ID, kode error) monospace.

| Peran | Family / weight | Ukuran / line-height | Pakai |
|---|---|---|---|
| Display XL | Lilita One | 34–64 / 1.0–1.1 | wordmark `CEKI!` (SG/footer saja) |
| Display L | Lilita One | 24–25 / 26 | judul Pengaturan, judul sheet 18 |
| Title / Button | Lilita One | 15–17 / 16–19 | label tombol Selesai, pil `GILIRANMU`, judul kartu |
| Body | Nunito 600–800 | 11–13 / 14–18 | teks UI, toast 12, catatan |
| Label | Nunito 800–900 | 9.5–11 / 11–14 | nama pemain 11.2, label kontrol 11.2 |
| Micro | Nunito 800–900 | 6.8–9.5 / 8–12 | label chip `KARTU`/`SKOR` 7.4, `DECK` 6.8, `TABLE` 7.6, `DISCARD` 9.3, `Belum final` 7.4, legenda rail 8.4 |
| Mono | JetBrains Mono 700 | 10–18 / 12–21 | `7K2P`, `a1b2c3d4` |
| Rank/suit Hand | Lilita One | rank 22 (`10`: 18.5), suit 15, emblem 30 | kartu 64×94 |
| Rank/suit Discard rail | Lilita One | rank 18 (`10`: 15.5), suit 13, emblem 26 | kartu 64×86 |
| Rank/suit Table | Lilita One | rank 14.5 (`10`: 12.5), suit 11, emblem 17 | kartu 42×56 |

Catatan ukuran: seluruh angka di atas adalah dp 1:1 seperti di frame FigCraft 390 × 844. Label micro 6.8–9.5 dp dipakai hanya untuk label non-kalimat (chip/ikon); untuk implementasi RN perlu dicek di perangkat dan boleh dinaikkan ke batas nyaman tanpa mengubah layout (mis. floor 9–10 dp untuk micro, 12 sp untuk body); verifikasi ukuran teks sistem Android/TalkBack tetap wajib.

#### 10.5.5 Gerak

| Token | Nilai | Pakai |
|---|---|---|
| `dur-press` | 100 ms | umpan balik tekan (bevel turun) |
| `dur-select` | 160 ms | pilih/batal pilih, lift kartu 10 dp, masuk mode pilih |
| `dur-card` | 180 ms | kartu pindah Deck/Discard/Table/Hand; drop combo |
| `dur-turn` | 180 ms | SeatTile pop/naik saat giliran berganti (one-shot) |
| `dur-ceki` | 140 ms | badge Ceki pop-in (one-shot) |
| `dur-toast` | 120 ms | toast fade/slide masuk-keluar |
| `dur-overlay` | 180 ms | sheet Meja Terbuka / panel Pengaturan naik-turun |
| `ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | semua transisi |
| `hold-delay` | 180–250 ms | ambang hold untuk mulai pilih / mengangkat grup |
| `motion-reduced` | 0 ms | reduced motion: semua perubahan instan |

Tidak ada animasi loop/kedip di meja; latar statis. Animasi hanya untuk memperjelas perubahan state.

### 10.6 Catatan komponen

#### Kartu

| Ukuran | w × h | radius | stroke | rank | rank `10` | suit | emblem | Posisi index |
|---|---|---|---|---|---|---|---|---|
| Hand | 64 × 94 | 12 | 2.5 | 22 | 18.5 | 15 | 30 | pad 6, top 1.5, suit y 22, emblem y 43 |
| Discard rail | 64 × 86 | 10 | 2.4 | 18 | 15.5 | 13 | 26 | pad 6, top 2.5, suit y 21.5, emblem y 44 |
| Table | 42 × 56 | 8.5 | 2.0 | 14.5 | 12.5 | 11 | 17 | pad 3.5, top 1.5, suit y 15, emblem y 29.5 |
| Kartu belakang | 52 × 72 | 10 | 2.5 | — | — | — | bintang 4 sudut `w×0.44` | bingkai dalam 4, kilau & titik dekoratif |

- Wajah: gradien `#FFFFFF → #FFFDF4 → #FFF7E6`, border ink, shadow keras `[0,3]` (Hand/rail) atau `[0,2]` (Table).
- Rank + suit selalu di kiri-atas; `10` diperkecil; suit tampil sebagai simbol selalu (♥♦ `#D91E36`, ♠♣ `ink`), tidak bergantung warna.
- Emblem besar di tengah hanya untuk kartu Hand, kartu teratas rail, dan kartu Table. Kartu rail non-teratas tidak memakai emblem agar tidak ada dekorasi terpotong di area index.
- Kartu terpilih di Hand: terangkat 10 dp, ring kuning 70 × 100 (radius 15, border ink 2.2), lencana centang limau 19 × 19 di kiri-bawah (x+4, y+71), plus pill `2 dipilih` di header tray.
- Kartu rail target: ring kuning 70 × 92, centang 19 × 19 di kiri-bawah; kartu teratas terangkat 3 dp, halo 70 × 92 kuning + border ink, mahkota 18 × 18 di kanan-atas, emblem tampil.
- Tidak ada highlight/animasi yang menandai kartu “valid” atau Jago/combo/Explosion.

#### DiscardRail

- Frame 358 × 362 di dalam surface, header 342 × 22 di (8,8) relatif surface, rail mulai y=33.
- 28 placeholder selalu digambar: 4 baris × 7, slot 42 × 86 radius 9, dashed `[4,3]`, fill `#FFFFFF08`, stroke `#FFFFFF36`; posisi x = 15 + c × 44, y = r × 92.
- Kartu 64 × 86 digambar berurutan; kartu i+1 mulai 44 dp di kanan kartu i, sehingga menimpa 20 dp sisi kanan kartu i dan menyisakan strip kiri 44 dp (index tetap terbaca). Kartu terbaru paling atas.
- Header: pill `DISCARD · N` (Lilita 9.3, kuning gradien, border 1.8) di kiri; legenda 2 baris `kiri → kanan · baris atas dulu` / `★ = kartu teratas (slot terakhir)` (Nunito 8.4 ExtraBold putih solid, center) di tengah; chip target lime `✓ Target: 6♦` di kanan bila ada pilihan.
- Bila kartu > 28: rail menjadi area scroll vertikal internal (4 baris terlihat), kartu tetap dapat di-tap; tidak ada scroll horizontal. Slot placeholder tetap ada untuk sisa ruang.
- Server tetap otoritas validitas target; UI tidak menandai kartu yang bisa diambil sebelum dipilih.

#### TableBar & Meja Terbuka

- `TableBar` 342 × 60 di (8,401) dalam surface, radius 18, border 2.4, bevel 3, gradien krem; label `TABLE` (7.6 ExtraBold) + subjudul (`4 kursi · semua combo` atau `Combo Sementara aktif`) + `Lihat ›` di kanan.
- Mode default: 4 pil kursi 76 × 32 (avatar 16 + nama 9 + jumlah kartu Lilita 11.5), x = 12 + i × 81.
- Mode pending: chip `Combo Sementara` 44 dp tinggi di (8,14), dashed border `orange-deep` 2.2, ikon grip 12, daftar kartu (`4♣ 5♣ 6♣`), pill kecil `Belum final` (15 dp, kuning, border ink 1.1). Chip ini adalah drag handle untuk Tarik kembali.
- Mode drop (saat hold-drag combo): seluruh bar 342 × 60 menjadi zona kuning gradien `#FFF6B0 → #FFD21F`, dashed `[5,3]` border ink 2.6, ikon panah bawah 17, teks `Lepas untuk menurunkan · Combo Sementara`.
- Tap TableBar → overlay `Meja Terbuka`: sheet 374 × 264 di (8,560), radius 28, border ink 3, shadow atas; handle 48 × 4; judul `Meja Terbuka` Lilita 18; caption 9; tombol tutup 44 × 44 di (318,4); area daftar 354 × 208 di (10,50).
- Baris Table: final 56 dp, empty 16 dp (teks `Budi · belum ada combo` 9), pending 72 dp; gap 2. Tag kursi 50 × 44 (avatar 18 + nama 8.8, truncate); kartu Table 42 × 56, jarak 2 dalam grup, jarak 8 antar grup. Sampel 4 baris = 56+2+16+2+56+2+72+2 = 208 dp (pas); lebih dari itu scroll vertikal di area daftar.
- Pending hanya digambar untuk pemilik (`row = Kamu`, border dashed orange, latar `#FFE06633`, label `Belum final`). Pending pemain lain tidak ditampilkan; yang tampil hanya combo final.

#### SeatTile & StatChip

- `SeatTile` 116 × 76; tile 116 × 70 di y=4 (y=2 saat giliran), radius 18, border ink 2.5, bevel 3, gradien krem, gloss 100 × 10 putih 70% di (8,4).
- Avatar 24 × 24 di (8,8): warna kursi + inisial Lilita 13; teks putih untuk kursi merah/biru, `ink` untuk kuning/limau. Nama di x=37 y=10, lebar 71, Nunito ExtraBold 11.2, 1 baris truncate.
- `StatChip` 50 × 26, radius 8, border ink 1.5, gradien `#FFFFFF → #FFF9E8`: ikon 11 di x=4, label micro 7.4 (`KARTU`/`SKOR`) di (17,2), nilai Lilita 12.5 di (17,10.5). KARTU di (6,38), SKOR di (60,38). Komponen yang sama dipakai di header tray Hand.
- **Giliran:** tile naik 2 dp, halo 122 × 74 radius 21 kuning border 3.2 + glow `#FFD21F80` radius 6, pointer segitiga 16 × 10 di (50,-2) kuning border ink 1.8. Satu-satunya animasi: pop/naik 180 ms one-shot saat giliran berganti.
- **Ceki:** ring emas 30 × 30 di (5,5) border 2.6 + badge bintang 14 × 14 kuning di (20,21) (menempel di avatar). Pop-in 140 ms one-shot. Tidak ada teks di tile; label TalkBack menyebut `Ceki`.
- **Terputus:** tile gradien redup `#F7F3E8 → #EAE4D4`, border `ink-soft` dashed `[4,3]`, avatar abu `ink-soft` dengan ikon colokan 14 × 14 di (20,21), nama di y=7, microtext `Terputus` 7.5 ExtraBold `danger-ink` di (37,20). Tidak memakai opacity pada seluruh tile agar teks tetap kontras.
- Tidak ada badge/ribbon mengambang; status selalu punya penanda bentuk/ikon/teks kedua.

#### TopBar

- 358 × 44 di (16,30), `spaceBetween`.
- Pil giliran (tinggi 34, radius pill, border ink 2.4, bevel 3): giliran sendiri memakai gradien `#FFE66D → #FFD21F → #FFA61F` dengan ikon play 9 + `GILIRANMU` Lilita 15 + pemisah + fase `Ambil 1 kartu`/`Susun & buang` Nunito 800 10.5; giliran orang lain memakai permukaan krem-putih dengan titik warna kursi 10 + `Giliran <Nama>` Lilita 14.5 + pemisah + `fase ambil`.
- Tombol Deck 62 × 44: radius 16, border ink 2.4, bevel 3, ikon kartu belakang mini 20 × 28 (bintang 4 sudut), label `DECK` 6.8, angka deck Lilita 13. Opacity 0.72 saat bukan giliran sendiri. Tap = ambil dari Deck.
- Tombol Settings 44 × 44: lingkaran radius pill, border ink 2.4, bevel 3, ikon 3 slider horizontal + 3 knob.
- Saat SSE putus: slot pil giliran + Deck diganti banner 306 × 40 radius pill `danger-bg`, border ink 2.3, ikon colokan 15 + teks `Terputus, menyambung ulang` 12 ExtraBold `danger-ink`; tombol Settings 44 tetap di kanan.

#### Toast overlay

- Wrapper 390 × 36 di y=606; komponen pill tinggi 36, max-width 358, padding 0 12, radius pill, border 2.2, shadow `[0,3]`.
- Error: latar `#FFF7EC`, border + teks `danger-ink`, ikon peringatan segitiga kuning 16 (isi `ink`), teks 12 ExtraBold. Info: latar `cream`, border `ink`, ikon centang 12, teks `ink`.
- Bukan modal; pointer-events none; tidak menggeser layout; auto-dismiss ±2.5–3 detik atau hilang saat aksi berikutnya; fade/slide 120 ms (reduced motion instan); diumumkan lewat live region TalkBack.

#### HandTray & auto-sort

- Tray 370 × 162 di (10,650), radius 28, border ink 3, bevel 6, gradien krem, gloss 338 × 12.
- Header: avatar 20 × 20 (kuning) + `Kamu · Ayu` 11.2 ExtraBold di (38,15); `StatChip` KARTU di (104,11), SKOR di (158,11); tombol urut 82 × 44 di (212,2) dengan ikon sort 13 + label Nunito 900 9.5 (`Urut nilai` / `Urut simbol`); pill pilihan 22 dp lime di kanan (296–356, y 2–46) berisi centang + `2 dipilih`.
- Kartu 64 × 94, base y=60, `step = min(68, (346−64)/(n−1))` untuk n>1, `start = (370 − total_w)/2`; kartu terpilih diangkat 10 (y=50), digambar terakhir (paling atas), membawa ring + centang + pill jumlah. Kartu normal tidak terangkat.
- Kartu baru dari Deck/Discard selalu ditambahkan di ujung kanan; tidak ada auto-sort saat kartu datang. Urutan lokal (manual/sort) tidak dikirim ke server sebagai event; state tampilan boleh disimpan lokal per game.
- Auto-sort: tap = urut nilai `2 → … → 10 → J → Q → K → A`; tap berikutnya = urut simbol `♠ → ♦ → ♣ → ♥`; tap berikutnya kembali urut nilai. Bukan switch on/off; label tombol menunjukkan kriteria aksi berikutnya. Sortir hanya mengubah urutan tampilan hand.

#### Pengaturan (Meja 07)

- Panel 374 × 794 di (8,28), radius 32, border ink 3, bevel 6, latar krem; header `Pengaturan` Lilita 24 + caption 9.5 + close 44 × 44 di (316,12).
- Kartu Audio 350 × 152 di (12,68): baris slider 326 × 50 di x=12; label 11.2 di kiri, track 150 × 10 (radius 5, border ink 1.5, isi gradien kuning→oranye), thumb bulat 22, nilai `%` teks 9.5 di kanan, tombol mute 44 × 44 (ikon speaker / speaker-mute; varian mute memakai `danger-bg`/`danger-ink`). Nilai contoh: Musik 70%, Efek suara 80%.
- Kartu Getaran 350 × 64 di (12,232): label `Getaran` 13 + caption 9.2 + status `Aktif` 9.5 di kanan + switch 52 × 44 (track 52 × 30 radius 15 kuning border ink 2.2, knob 24 krem). Satu baris tinggi 64 (area sentuh 52 × 44).
- Kartu Akun 350 × 76 di (12,308): avatar 44 (kuning, `A` Lilita 22), nama `Ayu` 19, sublabel `Pemain` 9.2, pill ID 130 × 30 di (206,23) berisi `ID` 7.6 + `a1b2c3d4` JetBrains Mono 10.
- Kartu Room 350 × 76 di (12,396): label `KODE ROOM` 7.8, kode `7K2P` JetBrains Mono 18, tombol salin 44 × 44 di (70,16), divider di x=176, `MATCH` 7.8, `Match ke-2` Lilita 15, `Target 100` 9.
- Kartu Riwayat 350 × 124 di (12,484): judul `Riwayat skor` Lilita 14 + pill `contoh` 15 dp kuning; header kolom `MATCH`/`SKOR`/`TOTAL` 7.4; baris 1 `Match 1 +12 12`; baris 2 `Match 2 +23 35` dengan latar sorot kuning `#FFE66D5C`, border ink 1.4, dan pill `sekarang`; data masih dummy.
- Footer: `Pengaturan disimpan lokal di perangkat ini.` 9.2 di y=622; tombol `Selesai` 350 × 56 (Lilita 17, ikon centang, gradien primary, border ink 3, bevel 4) di (12,646); teks `CEKI! · v0.2` 10 ExtraBold `ink-soft` di y=754.

### 10.7 Gestur & perilaku (Big Boss final)

Prasyarat umum: aksi giliran hanya saat giliran sendiri dan fase yang sesuai (`draw` untuk ambil, `arrange` untuk susun/buang); klien tidak melakukan aksi optimistis; server tetap wasit; penolakan server = toast overlay dan state tidak berubah.

| Aksi | Gestur | Efek | Gagal |
|---|---|---|---|
| Ambil dari Deck | tap tombol Deck 62 × 44 | kirim draw; 1 kartu masuk Hand ujung kanan; fase `arrange`; animasi kartu 180 ms | toast (mis. `Sudah mengambil kartu`, `Deck habis`, `Bukan giliranmu`) |
| Ambil dari Discard | tap kartu target (slot 44 × 86) → pilih; tap kartu yang sama lagi → ambil | kirim `drew_from_discard`; Discard dipotong sampai target; target + kartu di atasnya masuk Hand ujung kanan; fase `arrange` | toast (`Terlalu awal ambil dari Discard`, etc.); pilihan tetap |
| Pindah target Discard | tap kartu lain saat ada target terpilih | pilihan pindah ke kartu itu; tidak mengirim event | — |
| Mulai mode pilih | hold kartu Hand 180–250 ms (mode normal) | kartu itu terpilih; kartu terangkat 10 + ring + centang; haptic ringan | — |
| Pilih / batal pilih | tap kartu saat mode pilih | toggle; 0 terpilih → keluar mode pilih; pill `N dipilih` ikut berubah | — |
| Turunkan combo | mode pilih: hold kartu terpilih → seret grup ke TableBar (zona drop) → lepas | kirim `table_set` = pending lama + grup baru; valid → chip Combo Sementara `Belum final`; tidak valid → grup “mental” balik ke Hand + toast; pilihan tetap | toast; kartu kembali ke posisi semula |
| Tarik kembali | seret chip Combo Sementara 44 dp ke Hand tray → lepas | kirim `table_set` tanpa grup itu (atau `groups: []`); kartu kembali ke Hand ujung kanan | lepas di luar tray = batal |
| Buang | mode normal: seret 1 kartu Hand ke meja/Discard rail → lepas | kirim `discarded`; server memfinalkan pending, cek Explosion/Ceki, pindah giliran; kartu jadi slot terakhir rail | toast (`Ambil dulu sebelum membuang`, `Kartu tidak ada di tangan`, dll.) |
| Buang dari mode pilih | hold-drag kartu terpilih ke Discard | hanya bila tepat 1 kartu terpilih: diperlakukan sebagai Buang; bila >1 → mental balik + toast | toast |
| Urut manual | mode normal: drag horizontal kartu di tray | ubah urutan lokal; tidak mengirim event | lepas di luar tray = batal |
| Auto-sort | tap tombol `Urut nilai` / `Urut simbol` 82 × 44 | satu kali tap mengurutkan sesuai kriteria; tap berikutnya ganti kriteria; kartu baru tetap ujung kanan | — |
| Buka Table | tap TableBar / `Lihat ›` | bottom sheet `Meja Terbuka` naik 180 ms | — |
| Buka Pengaturan | tap Settings 44 × 44 | panel Pengaturan; state meja di belakang tidak berubah | — |

Matriks zona drop:

| Yang diseret | Zona valid | Highlight saat drag | Batal |
|---|---|---|---|
| 1 kartu Hand (mode normal) | area meja / Discard rail | rail/meja menyala + label `Lepas untuk buang` | lepas di luar zona, kartu kembali |
| Grup terpilih (mode pilih, hold) | TableBar | TableBar kuning dashed `Lepas untuk menurunkan · Combo Sementara` | lepas di luar zona |
| Chip Combo Sementara | Hand tray | tray menyala + label `Lepas untuk menarik kembali` | lepas di luar tray, pending tetap |
| 1 kartu terpilih (mode pilih, hold) | Discard rail (hanya bila tepat 1 terpilih) | rail menyala | >1 terpilih → mental balik + toast |

Aturan penting:

- Di mode pilih, drag biasa tidak ada; semua drag wajib dimulai dengan hold pada kartu terpilih.
- Di mode normal, drag horizontal = urut manual; hold = mulai pilih; menyeret keluar tray ke meja = Buang.
- Combo Sementara hanya terlihat pemilik; server tidak mengirim pending pemain lain ke klien lain. Setelah Discard, pending final dan tidak dapat diubah.
- Target Discard tidak memakai timer double-tap: pemilihan eksplisit (tap 1 = pilih, tap 2 pada kartu sama = ambil), sehingga tidak bertabrakan dengan tap untuk pindah target.
- Tidak ada peringatan Explosion, Jago, combo, atau kartu valid sebelum aksi.

Aksesibilitas gestur (wajib di implementasi):

- Aksi kustom TalkBack: tiap kartu Hand — `Pilih/Batal pilih`, `Pilih mode`, `Buang kartu ini`, `Turunkan terpilih`, `Pindah kiri/kanan`; grup pending — `Tarik kembali ke Hand`; Deck — `Ambil dari Deck`; tiap kartu Discard — `Pilih target` / `Ambil target ini`; TableBar — `Buka daftar Meja Terbuka`; Settings — `Buka Pengaturan`.
- Toast dan banner koneksi putus diumumkan sebagai live region; label kursi menyebut nama, giliran, Ceki, terputus, jumlah kartu, skor.
- Fokus keyboard/switch selalu terlihat: ring emas 3 px + celah tinta di semua elemen interaktif, termasuk kartu Hand.
- Slider: role adjustable, nilai % terbaca; switch: role switch dengan status `Aktif`/`Nonaktif`; semua target sentuh ≥ 44 × 44 dp.

### 10.8 Kepatuhan aturan, catatan fungsional, dan arsip

Kepatuhan STYLE (batas yang tidak boleh dilanggar):

1. **Status tidak bergantung warna:** giliran = segitiga pointer + halo + teks `GILIRANMU`/`Giliran Rina`; Ceki = ring + ikon bintang + label TalkBack; terputus = border dashed + ikon colokan + teks `Terputus`; target Discard = ring + centang + chip `Target: 6♦`; kartu terpilih = angkat 10 + ring + centang + pill `N dipilih`; pending = border dashed orange + pill `Belum final`; kartu teratas = kartu penuh + ring + mahkota; error = ikon peringatan + teks `danger-ink`.
2. **Kartu terbaca:** ukuran terkecil Table 42 × 56 dengan rank 14.5 (`10`: 12.5) dan suit 11; rank + suit selalu di kiri-atas; dekorasi tidak menutupi index. ♥♦ 4.92:1, ♠♣ 16.96:1 di krem.
3. **Tanpa petunjuk visual:** tidak ada highlight/pengurutan/animasi yang mengungkap Jago, combo, `K(pemain)`, atau Explosion; sortir hanya dilakukan pemain.
4. **Kesalahan dan status bukan blokir:** toast overlay non-modal, banner koneksi putus menggantikan slot top bar tanpa menggeser layout, badge Ceki bagian dari tile.
5. **Font:** teks teknis monospace (`JetBrains Mono`); semua font dibundel lokal di `design/fonts/`.
6. **Fokus keyboard terlihat:** token ring fokus emas 3 px; aksi alternatif TalkBack tersedia.
7. **Muat tanpa scroll horizontal:** semua elemen utama muat di 390 dp; Discard rail penuh 28 slot; Table di overlay dengan scroll vertikal internal; tidak ada scroll horizontal di layar mana pun.
8. **Gerak minimal:** one-shot saja (100–180 ms), tanpa loop; reduced motion = 0 ms; latar statis.
9. **Bahasa UI Indonesia:** semua teks Indonesia; siap dipindah ke modul i18n.
10. **Kontras WCAG AA:** semua pasangan utama ≥ 4.5:1 (tabel 10.5.1); batas komponen ≥ 3:1; legend rail sudah putih solid 4.73:1.
11. **Tidak meniru merek:** tidak ada logo/nama/karakter/font/tata kartu Mattel atau Uno; ikon dan kartu belakang (bintang 4 sudut) orisinal.

Catatan fungsional yang tidak tampak di gambar:

- **Persistensi Pengaturan:** slider musik/efek, mute, dan getaran disimpan lokal di perangkat (mis. AsyncStorage), berlaku langsung, tanpa jaringan. Aset audio belum ada di sesi desain; file audio menyusul. Toggle getaran default ON dan mengendalikan haptic umpan balik. Tombol salin menyalin kode room ke clipboard.
- **Overlay:** Pengaturan dan Meja Terbuka menangkap fokus; tombol Back Android menutup overlay lebih dulu; state meja di belakang tidak di-reset. Fokus awal masuk ke kontrol pertama/tombol tutup dan kembali ke pemicu saat ditutup. Buka/tutup 180 ms; reduced motion instan.
- **Privasi:** `sessionId`, kunci host, urutan deck, Hand lawan, kartu Jago, dan `K(pemain)` tidak pernah dikirim/ditampilkan. Yang tampil hanya info publik: jumlah kartu, skor total game, status Ceki boolean, koneksi. Combo Sementara milik sendiri hanya ada di klien pemilik; pemain lain tidak menerimanya sampai final.
- **Server & event:** semua aksi memakai kontrak API PRD 8.4 yang ada (`draw`/`drew_from_deck`, `drew_from_discard`, `table_set`, `discarded`); tidak ada endpoint baru. Tidak ada aksi optimistis; saat koneksi pulih, state disinkronkan ulang dari server.
- **Sortir & urutan:** sortir hanya mengubah urutan tampilan (lokal); kriteria tidak disimpan ke server; kartu baru selalu ditambahkan di ujung kanan. Saran implementasi: simpan pilihan berdasarkan id kartu agar pilihan bertahan saat sortir, dan bersihkan pilihan untuk kartu yang keluar dari Hand (table_set/discard).
- **Ruang 3 pemain:** frame memakai sampel 4 pemain (3 SeatTile + tray sendiri). Untuk 3 pemain, render 2 SeatTile dengan ukuran sama (disarankan rata tengah atau mulai kiri), dan TableBar menampilkan 3 pil kursi; tidak digambar sebagai frame terpisah.
- **Discard > 28 kartu:** rail menjadi scroll vertikal internal 4 baris; placeholder tetap digambar untuk sisa slot; kartu teratas tetap ditandai. Meja Terbuka juga scroll vertikal internal bila combo melebihi area 208 dp. Tidak ada scroll horizontal.
- **Empty state** (Discard kosong, Hand kosong, pemain belum punya combo) belum digambar; rekomendasi: tampilkan placeholder rail/`belum ada combo` yang sama dan jangan kirim error sebelum pengguna melakukan aksi.
- **Host:** tombol Host, HostSheet, baris `Lewati giliran`/`Lepas kursi`/`Batalkan game`, dan konfirmasi inline tidak ada di layar pemain; seluruhnya diarsipkan. Ini menyimpang dari PRD F11/F14.4 — usulan perubahan dokumen untuk pemilik (host system terpisah, menyusul).
- **Arsip:** halaman `Arsip — v0.1` dan `design/arsip/ceki-mobile-v0.1.figcraft` menyimpan seluruh frame v0.1, SG v0.1, dan komponen yang dilepas (header dengan wordmark/room/Tersambung/Host, turn ribbon, SeatPod + pill Terputus/badge CEKI/ribbon GILIRAN, HostSheet, seluruh action button, baris error dedicated, DiscardStack lama, DeckStack besar, sparkle/confetti latar). Tidak ada yang dihapus permanen.
- **Riwayat skor dummy:** label `contoh` dan `sekarang` menandai data dummy; field final yang perlu disiapkan: match ke-n, penyebab selesai, delta, total, peringkat.
- **Layar lain:** Buat/Gabung Room, Ruang Tunggu, Hasil Match, Akhir Game sudah dilanjutkan di v0.3 (lihat bagian 11).

### 10.9 Verifikasi v0.2

Dijalankan pada sesi ini (2026-12-22, `figcraft-cli 0.21.0`):

- `figcraft-cli --version` → `figcraft-cli 0.21.0`.
- Generator headless: `python3 /tmp/ceki-design/build_v2.py` → 2.302 perintah; `figcraft-cli run /tmp/ceki-design/v2_test.json --in /tmp/ceki-design/v01_copy.figcraft --out design/ceki-mobile.figcraft` → selesai tanpa error, menulis ulang `design/ceki-mobile.figcraft` (identik dengan `v02_final.figcraft` sebelum patch legenda; setelah patch legenda nomor node tetap 3736). Halaman arsip utuh (identik dengan `design/arsip/ceki-mobile-v0.1.figcraft`).
- `figcraft-cli info design/ceki-mobile.figcraft --json` → 2 halaman:
  - `Arsip — v0.1`: 9 frame top-level, 1.438 node;
  - `Meja v0.2 — Style Guide & Layar`: 16 frame top-level, 2.296 node;
  - total 3.736 node, 33 variable (`Ceki Mobile`), `missingFonts: []`, `notes: []`.
- `figcraft-cli export design/ceki-mobile.figcraft --page 'Meja v0.2 — Style Guide & Layar' --scale 1 -o /tmp/ceki-verify2` → 16 PNG berhasil; halaman arsip → 9 PNG; tanpa peringatan drop.
- Pemeriksaan `design.audit` (scope document, limit 100000) → `truncated: false`, `unchecked: []`, `nodes: 3736`, `score: 0.0`, `counts: {high: 8, medium: 852, low: 3097}`. Temuan `high` seluruhnya `color.gradient-text` pada wordmark `CEKI!` (2 di SG v0.2, 6 di arsip) — gaya 3D wordmark yang disengaja, bukan masalah struktur. Temuan medium/low didominasi aturan ilustrasi untuk mock (hardcoded color 463, border opacity 1086, colored shadow 479, radius off-scale 686, `type.too-small` 687 untuk label micro/annotasi). Audit tidak dipakai sebagai gate; tidak ada temuan struktural yang menghalangi.
- Inspeksi visual: export 2× frame Meja 01–07 dan panel anotasi; sesi ini memeriksa ulang Meja 01 (setelah perbaikan legenda), Meja 02, Meja 04, Meja 06. Tidak ada overflow horizontal, teks terpotong, atau tumpang tindih yang merusak keterbacaan; sheet Meja 06 berhenti tepat di bawah rail; 4 baris sampel pas di area 208 dp.
- Kontras dihitung manual rumus WCAG 2.1: seluruh pasangan teks/latar utama ≥ 4.5:1 (tabel 10.5.1). Perbaikan sesi ini: legenda rail dari `#FFFFFFD9` (3.85:1 di `royal-top`) menjadi `#FFFFFF` solid (4.73:1) dan weight 800.

Belum diverifikasi / belum dikerjakan:

- Belum ada implementasi React Native; belum diuji di perangkat Android nyata (safe area, rendering font Lilita/Nunito/JetBrains Mono, TalkBack, haptic, fokus keyboard/switch, target sentuh fisik).
- Prototipe Motion/interaksi FigCraft belum dibuat; durasi hanya token.
- Layar Buat/Gabung Room, Ruang Tunggu, Hasil Match, Akhir Game sudah didesain di v0.3 (bagian 11); belum diimplementasikan di React Native.
- `PRD.md`, `STYLE.md`, `AGENTS.md`, `DECISIONS.md`, `PROGRESS.md` tidak diubah; usulan perubahan PRD (kode room sebagai alur utama, komponen `TableBar` + overlay Table, arsip kontrol host F11/F14.4, status kursi terintegrasi menggantikan badge/ribbon) dicatat untuk pemilik.

---

## 11. Spesifikasi aktif v0.3 — Lobby, Room, Ruang Tunggu, Hasil Match, Akhir Game (2026-12-22)

Status: **dieksekusi**. Halaman baru `Lobby & Hasil — v0.3` (20 frame top-level: 13 layar + 7 anotasi, 1.471 node) di `design/ceki-mobile.figcraft`. Dua halaman lain tetap utuh: `Arsip — v0.1` (9 frame) dan `Meja v0.2 — Style Guide & Layar` (16 frame). Total berkas: 5.208 node, 33 variable warna koleksi `Ceki Mobile`, `missingFonts: []`.

### 11.1 Ringkasan keputusan v0.3

1. **Startup bertingkat.** Intro animasi 1,6 dtk (wordmark 3D + tiga kartu kipas) → layar `Menghubungkan` (progres nyata + tiga titik tahap) → bila timeout/gagal layar `Gagal Terhubung` dengan `Coba lagi` dan `Masuk ke Menu`. Kegagalan tidak memblokir menu utama.
2. **Menu Utama 4 tombol.** `Lawan AI` (nonaktif, pill `SEGERA`), `Online` (nonaktif, pill `SEGERA`), `Custom Room` (primary kuning-oranye), `Pengaturan` (secondary krem). Profil di atas: default **Tamu** dengan tombol `Masuk dengan Google`; varian login menampilkan nama, email, dan chip Google.
3. **Pengaturan dari menu = varian v0.2.** Audio, getaran, akun, bahasa; **kartu Room dan Riwayat Skor dihapus**; ditambah field **Nama pemain + tombol edit**, tombol **Masuk dengan Google** (tamu) / **Keluar** (login), dan **Bahasa** dengan pill `SEGERA`. Pengaturan in-game `Meja 07` tetap seperti v0.2 (room + riwayat dummy).
4. **Buat / Gabung Room.** Satu panel: field nama (prefill profil), kartu `Buat room baru` (tombol `Buat Room`), divider `atau`, kartu `Gabung pakai kode` (field mono 4 karakter + tombol `Gabung`). Error tetap toast overlay satu baris tanpa ruang khusus.
5. **Ruang Tunggu.** Kartu kode room besar + tombol `Salin` 88×44, daftar 4 baris pemain (avatar, nama, `KAMU`, `Siap`/`Belum siap`, hanya status `Terputus` yang ditampilkan), slot kosong dashed, info menunggu, tombol `Siap`/`Batal Siap`, dan `Keluar Room`. **Tidak ada kontrol host** (Mulai/Kick) di aplikasi pemain; perintah mulai ada di host system terpisah.
6. **Hasil Match.** Kartu pemenang/penyebab + dua varian frame (Ceki win dan Explosion). Tabel rincian skor padat: `Combo`, `Finisher`, `Unmatched`, `Trap`, `Explosion`, `Match`, `Total` (7 kolom angka + pemain), baris Trap, label `Tersalip …` pada korban Overtaken, dan kartu `Hand akhir` semua pemain terbuka. Tidak ada tombol Match berikutnya/Kembali ke ruang tunggu untuk pemain; teks menunggu host.
7. **Akhir Game.** Kartu juara (avatar, mahkota, total akhir 108 dari target 100), kartu Peringkat akhir 1–4, info menunggu host, tombol `Menu Utama`.
8. **Host tetap diarsipkan** di layar pemain; semua rujukan tombol host di PRD F2/F11/F14 ditandai sebagai usulan perubahan dokumen (11.6).
9. **Tidak ada perubahan token warna inti.** 33 variable v0.2 dipakai ulang; nilai lokal baru (dijelaskan di 11.4) hanya untuk state nonaktif, highlight, dan huruf `G` Google (`#174EA6` di atas putih 7,85:1; `#4285F4` 3,56:1 diganti agar lolos AA).

### 11.2 Alur layar

```
Cold start
  └─ Lobby 01 Intro (1,6 dtk / Lewati)
       └─ Lobby 02 Menghubungkan Server
            ├─ berhasil ─► Lobby 04/05 Menu Utama
            └─ gagal/timeout ─► Lobby 03 Gagal Terhubung ─► [Coba lagi] atau [Masuk ke Menu]
Menu Utama
  ├─ Lawan AI (SEGERA, nonaktif)
  ├─ Online (SEGERA, nonaktif)
  ├─ Custom Room ─► Room 01 Buat / Gabung Room ─► Ruang Tunggu 01/02
  │                                                  └─ (host system mulai) ─► Meja v0.2
  │                                                       └─ Hasil 01/02 ─► (match berikutnya)
  │                                                                          └─ Akhir Game ─► Menu Utama
  └─ Pengaturan ─► Lobby 06/07 Pengaturan (Tamu/Login Google) ─► kembali ke Menu
Meja v0.2 ─► Settings ─► Meja 07 (Pengaturan in-game dengan room + riwayat dummy)
```

### 11.3 Keputusan visual v0.3

- **Konsisten dengan Ceki Toy Table:** langit gradien, matahari lembut, awan puffy statis, panel krem chunky, outline tinta, bevel keras, gloss tipis. Tidak ada sparkle/confetti di latar (bintang kecil pada wordmark adalah bagian logo, bukan latar).
- **Intro:** energi ala game mobile kasual (Supercell/Mobile Legends) — wordmark besar 3D dengan glow, tiga kartu kipas (`A♠ 7♥ K♦`) yang terlihat index-nya, tagline pill, tombol `Lewati` 96×44 di kanan atas. Orisinal, bukan aset merek lain.
- **Menu Utama:** kartu profil di atas (mirip kartu pemain) lalu empat tombol besar bertumpuk; dua tombol nonaktif memakai permukaan abu-krem dashed + pil `SEGERA` (ikon + teks), sehingga tidak terlihat seperti error; `Custom Room` menonjol dengan gradien kuning→oranye; `Pengaturan` krem.
- **Buat/Gabung Room:** panel krem besar; field nama dan kode besar (≥52 dp); `Buat Room` primary kuning, `Gabung` biru commit dengan teks putih (5,24:1+) agar dua aksi mudah dibedakan.
- **Ruang Tunggu:** kode room paling menonjol (mono 32 + tombol Salin), baris pemain krem, baris sendiri ber-halo kuning + pill `KAMU`, `Siap` limau dengan centang, `Belum siap` krem dengan ikon tunggu, `Terputus` pill merah + border dashed + avatar abu + ikon colokan. Tidak ada label `Tersambung`.
- **Hasil Match:** tabel padat untuk dibandingkan sekilas (sesuai STYLE: padat untuk pembanding), kartu `Hand akhir` 42×56 tetap terbaca; angka negatif memakai tanda `−` + warna `danger-ink` (tanda adalah penanda utama); baris trap eksplisit; label Overtaken berupa teks di bawah nama.
- **Akhir Game:** kartu juara gradien kuning (kontras `ink` tinggi), peringkat akhir dengan baris juara disorot + pill `Pemenang`; satu fokus, tidak ada scroll horizontal.
- **Tombol dan target sentuh:** semua tombol utama ≥ 44 dp (menu 358×80/90, tombol form 310×52, Siap 358×60, Menu Utama 370×58, Salin 88×44, Lewati 96×44, back/close/edit 44×44). Tidak ada hover.

### 11.4 Token v0.3

#### Warna

33 token v0.2 dipakai ulang tanpa perubahan (koleksi `Ceki Mobile`). Nilai lokal baru di v0.3:

| Nilai | Hex | Pakai / catatan |
|---|---|---|
| Google G | `#174EA6` | huruf G pada logo tombol/chip Google di atas putih; 7,85:1 (menggantikan `#4285F4` 3,56:1 yang gagal AA) |
| Menu nonaktif | `#EFEAD9 → #E2DCCB` | gradien tombol `Lawan AI`/`Online`; border dashed `muted-disabled`; tile ikon `#F7F4EA` |
| Juara atas | `#FFF6A8 → #FFE66D → #FFC93C` | kartu juara Akhir Game (teks `ink`, kontras ≥7:1) |
| Sorot juara | `#FFE66D40` / `#FFE66D5C` | latar baris juara di tabel hasil / peringkat akhir |
| Placeholder hand | `#FFFFFF99` + dashed `ink-soft` | kotak `Hand kosong` di Hasil Match |
| Garis baris | `#17153F14` | pemisah baris tabel skor |
| Kilau panel | `#FFFFFFB3` | strip glossy di panel/kartu, sama seperti v0.2 |
| Commit button | `#2560F0 → #1A46D8` + teks `white` | tombol `Gabung`; 5,24–7,21:1 |
| Konfirmasi | `#C4F66A → #6FE02A → #48BE1E` + teks `ink` | tombol `Siap`; mengikuti pola tombol konfirmasi v0.1/v0.2 |

Warna status tetap semantik: `lime` untuk siap/centang/cek, `danger-bg`/`danger-ink` untuk terputus/error/negatif, `yellow` untuk aksi/target, `royal` untuk meja dan tombol biru. Tidak ada warna status yang bekerja tanpa penanda kedua (ikon/teks/bentuk).

#### Ukuran & tata letak

| Layar | Konstanta |
|---|---|
| Semua | viewport 390×844; status chrome 0–28; tombol back 44×44 di (16,30); judul layar Lilita 21–24 di x=72 atau x=16 |
| Lobby 01 Intro | wordmark 82 (×3,65 ≈ 299 lebar); 3 kartu `intro` 88×128 di (70,486), (151,420), (232,486); tagline pill h32 di y=366; `Lewati` 96×44 di (278,30) |
| Lobby 02 Menghubungkan | wordmark 40 di (122,74); title 27 di y=148; kartu 330×246 di (30,222); track 250×14; info pill 330×44 di (30,492) |
| Lobby 03 Gagal | kartu 330×218 di (30,216); warning 36; tombol 330×56 di y=462 dan y=530; helper y=600 |
| Lobby 04/05 Menu | wordmark 44 di (20,46); kartu belakang 44×60 di (324,42); profil 358×76 di (16,148); tombol menu 358×80/90 di x=16 y=238, 330, 422, 524; info pill 358×44 di (16,622) |
| Profil | avatar 44 di (12,16); nama 15; sub 8.8; tombol Google tamu 148×44 di (196,16); chip Google login 98×30 di (246,23) |
| Menu button | icon tile 48×48 di (14, tengah); judul Lilita 19 di x=74; sub 9.4; pill SEGERA h26 icon tunggu; chevron circle 34 di (w−48, tengah) |
| Lobby 06/07 Pengaturan | panel 374×794 di (8,28); Audio 350×152 di (12,68); Getaran 350×64 di (12,228); Akun 350×180 di (12,308); Bahasa 350×64 di (12,500); footer text y=586; `Selesai` 350×56 di (12,610); brand y=754 |
| Room 01 | panel 370×518 di (10,86); field nama 338×52 di (16,14); kartu Buat 338×132 di (16,112); kartu Gabung 338×212 di (16,290); tombol 310×52; info pill 370×44 di (10,622) |
| Ruang Tunggu | kode room 358×92 di (16,84); baris pemain 358×72 di y=224, 304, 384, 464; info pill 358×44 di y=548; Siap/Batal 358×60 di y=602; Keluar Room 358×50 di y=672; helper y=734 |
| Hasil Match | top bar 30–74; kartu hero 370×64 di (10,82); kartu skor 370×252 (dengan Trap) / 370×232 (tanpa) di (10,154); kolom mulai x=102, lebar 36, 7 kolom; baris 42 mulai y=48; kartu Hand akhir 370×384 di y=414 (Ceki) / 394 (Explosion); baris hand 82; kartu 42×56 pitch 44 adaptif |
| Akhir Game | hero 370×148 di (10,84); Peringkat akhir 370×270 di (10,246), baris 54; info pill 370×44 di (10,534); `Menu Utama` 370×58 di (10,592) |
| Status | kartu 42×56 selalu muat 7 kartu per baris (7×44−2 = 306 ≤ 346); 8 kartu Explosion memakai pitch 43,4; 9 kartu 3 pemain dihitung ulang oleh pitch adaptif `min(44, (346 − gaps − 42)/(n−1))` |

#### Tipografi

Skala v0.2 dipakai ulang: Display XL 34–82 (`CEKI!`), Display L 24–30 (judul layar/juara), Title/Button 15–19 (tombol/menu/hero hasil), Body 10–13 (Nunito 600–800), Label 9–11, Micro 6–9.5, Mono (JetBrains Mono 700) untuk kode room, ID, `ERR_NETWORK`. Baru di v0.3: header kolom tabel skor 5,25 (padat, satu baris; di implementasi RN boleh 2 baris atau ≥8 sp bila ruang memungkinkan), angka tabel 9,2 Lilita, angka total akhir 42, nama juara 30, kode room 32.

#### Gerak

| Token | Nilai | Pakai |
|---|---|---|
| `intro-logo` | 400 ms, scale 0.85→1 + opacity 0→1 | wordmark masuk |
| `intro-cards` | 420 ms, stagger 80 ms | tiga kartu kipas deal-in |
| `intro-glow` | 300 ms | bloom glow logo |
| `intro-total` | ±1.600 ms | durasi total sebelum pindah ke Menghubungkan |
| `dur-card` | 180 ms | progres koneksi & transisi layar (mengikuti v0.2) |
| `dur-reveal` | 240 ms | masuknya layar Hasil/Akhir Game (one-shot) |
| `dur-press` | 100 ms | tekan tombol |
| `dur-toast` | 120 ms | toast error/info |
| `dur-overlay` | 180 ms | panel/overlay |
| `hold-delay` | — | tidak dipakai di layar v0.3 selain gestur Meja |
| `motion-reduced` | 0 ms | intro dilewati; semua transisi instan |

Tidak ada spinner loop berkedip; progres loading mengikuti tahap nyata dan berhenti saat gagal/timeout. Tidak ada animasi loop di menu/ruang tunggu/hasil.

### 11.5 Catatan komponen v0.3

#### Menu button (4 tombol utama)

- 358 × 80 (Lawan AI, Online, Pengaturan) atau 358 × 90 (Custom Room); radius 22; bevel 4/3; outline tinta 3/2,8/2,2.
- Isi: tile ikon 48×48 radius 15 di kiri (14, tengah), judul Lilita 19 di x=74, subjudul Nunito 800 9,4 di bawahnya, lalu di kanan pill `SEGERA` (h26, ikon tunggu 9, kuning) atau lingkaran chevron 34×34.
- Varian: `primary` (gradien `#FFF08A → #FFD21F → #FFA61F`), `secondary` (krem), `disabled` (gradien abu-krem, border dashed `muted-disabled`, tanpa shadow, tile `#F7F4EA`). Tombol disabled tetap punya label teks + ikon; tidak mengirim aksi; fokus keyboard boleh melewati atau dibaca `aria-disabled`.

#### Kartu profil

- 358 × 76, radius 22, border 2,6, bevel 4; avatar 44; nama 15 Lilita; sub 8,8 Nunito 600.
- Tamu: avatar abu dengan ikon user, nama `Tamu`, sub `Mode tamu · belum masuk`, tombol `Masuk dengan Google` 148×44 di kanan (logo G 22 + teks 10).
- Login Google: avatar kuning dengan inisial, nama `Ayu`, sub email, chip `Google` 98×30 (logo G 18 + teks 9,6). `Keluar` tidak di kartu ini, ada di Pengaturan.

#### Field & tombol form

- Field: label uppercase 8,4 di atas, kotak tinggi 52 (nama) / 56 (kode) radius 16, border 2,4, bevel 3, ikon 18 di kiri, teks 14,5 ExtraBold atau mono 18 (kode). Helper 8,6 di bawah. Varian error: border + label `danger-ink`, ikon peringatan di toast.
- Tombol form 310 × 52 radius 22, bevel 4: `Buat Room` primary + ikon plus, `Gabung` commit biru + ikon login.

#### Pengaturan menu (Lobby 06/07)

- Panel 374 × 794 identik dengan Meja 07; kartu Audio/Getaran memakai `slider_row` dan switch yang sama.
- Kartu Akun 350 × 180: avatar 44 + nama 19 + status/email 9,2 + pill ID 130×30; divider; field nama 270×44 + tombol edit 44×44; tombol login Google 322×44 (tamu) atau `Keluar` 322×44 (login).
- Kartu Bahasa 350 × 64: label `Bahasa`, nilai `Indonesia`, pill `SEGERA` (nonaktif).
- Tidak ada kartu Room, Match, atau Riwayat Skor di layar ini (kartu itu tetap ada di `Meja 07`).

#### Room code card

- 358 × 92, radius 24, border 3, bevel 4; label `KODE ROOM` 8,4; kode `7K2P` JetBrains Mono 32 dengan letter spacing 2; caption `Bagikan kode ini ke teman` 8,8; tombol `Salin` 88×44 di (w−104, 24) dengan ikon copy 16.

#### Baris pemain Ruang Tunggu

- 358 × 72, radius 20, border 2,2 (dashed `ink-soft` saat terputus), bevel 3.
- Avatar 40; nama 13,2 ExtraBold (truncate 170); baris kedua pill `KAMU` (21 tinggi, limau muda) + pill status (`Siap` limau + centang, `Belum siap` putih + ikon tunggu).
- Baris sendiri: halo kuning 3 px di luar tile.
- Terputus: permukaan redup `#F7F3E8 → #EAE4D4`, border dashed, avatar abu + badge colokan 18×18, pill `Terputus` di kanan (danger-bg, ikon plug, teks). Tidak ada label untuk status tersambung.
- Slot kosong: 358 × 72 radius 20, border dashed `ink-soft`, avatar plus, `Kursi kosong` + caption `Menunggu pemain bergabung`.

#### Tabel rincian skor Hasil Match

- Kartu 370 × 252 (dengan baris Trap) atau 232 (tanpa Trap), radius 24, border 2,6, bevel 3.
- Header kolom `PEMAIN` + 7 kolom angka: `COMBO`, `FINISHER`, `UNMATCHED`, `TRAP`, `EXPLOSION`, `MATCH`, `TOTAL`; kolom mulai x=102, lebar 36; baris mulai y=48, tinggi 42.
- Sel pemain: badge peringkat 18, avatar 22, nama 10,5 Lilita lebar 44; label `Tersalip <nama>` 5,7 `danger-ink` di bawah nama bila Overtaken.
- Nilai: Lilita 9,2; nol `ink-soft`, positif `ink`, negatif `danger-ink`; tanda `+`/`−` selalu ada; `Total` selalu tanpa tanda plus. Baris juara disorot `#FFE66D40`.
- Baris Trap: divider + label `TRAP` 7,8 `danger-ink` + teks `7♠ · Ayu membuang → Rina mengambil · Ayu −5` 8,2. Contoh angka Hasil 01: sebelum match Ayu 35, Rina 48, Budi 22, Dedi 12; delta Ayu −1 (Combo +6, Unmatched −2, Trap −5), Rina +11 (Combo +6, Finisher +5), Dedi +12 (Combo +12), Budi −5 (Unmatched −5); setelah Overtaken: Rina 59, Ayu 34, Dedi 24, Budi 0 (Tersalip Dedi). Hasil 02 Explosion: Budi −25, total −3, pemain lain 0.

#### Hand akhir

- Kartu 370 × 384, radius 24; header `Hand akhir` + caption `Terbuka setelah match`; 4 baris, masing-masing tinggi 82: avatar 18 + nama 11,2, kartu 42×56 di y+22.
- Kartu dalam satu grup berjarak pitch 44 (2 dp) dan antar grup 12 dp; pitch mengecil otomatis bila total kartu melebihi lebar 346. `Hand kosong` memakai kotak dashed 142×44 + catatan `Finisher 9♣` di kanan header.
- Explosion: kartu ditampilkan datar tanpa pengelompokan (sesuai PRD 6.10: pengelompokan tidak dilakukan saat Explosion). Deck habis memakai layar sama dengan pill penyebab `Deck habis`, Finisher 0, tanpa `Hand kosong` khusus.

#### Kartu juara & peringkat akhir

- Hero 370 × 148, gradien `#FFF6A8 → #FFE66D → #FFC93C`, radius 28, border 3, bevel 5; avatar 68, badge mahkota 28, pill `JUARA`, nama `Rina` 30, `TOTAL AKHIR` 7,8, angka 42, caption `dari target 100`.
- Peringkat 370 × 270, baris 54: badge peringkat 28 (kuning untuk #1, `disabled-bg` untuk lainnya), avatar 34, nama 14,5, total 20 di kanan; baris juara disorot + pill `Pemenang` (limau).

### 11.6 Catatan fungsional, keputusan, usulan API & dokumen

**Startup & koneksi**

- Intro hanya berjalan sekali per cold start; `Lewati` (96×44) langsung ke Menghubungkan. Saat aplikasi kembali dari background (resume) intro tidak diulang. `prefers-reduced-motion`/Reduce Motion → intro dilewati.
- Menghubungkan: cek sesi tamu/akun tersimpan dan sambungan ke server (fetch/SSE) dengan progres yang mengikuti tahap nyata (bukan spinner loop); timeout ±8 dtk → layar `Gagal Terhubung`. Belum ada aksi tulis yang dikirim pada layar ini.
- `Gagal Terhubung` tidak memblokir: `Masuk ke Menu` membuka Menu Utama walau server mati; `Coba lagi` mengulang koneksi. Di menu, aksi yang butuh server (`Custom Room`) menampilkan toast error, bukan crash; tombol soon tetap nonaktif. Status koneksi tidak dikirim ke klien lain sebelum room.
- Tidak ada request jaringan keluar selain ke server sendiri; pengecualian yang disengaja: alur OAuth Google (lihat di bawah) hanya saat pengguna menekan login.

**Menu Utama & akun**

- Default **Tamu**: tanpa login, identitas lokal (nama default `Tamu`, `playerId` publik 8 hex mis. `a1b2c3d4`), bisa langsung Custom Room.
- `Masuk dengan Google`: OAuth memakai browser sistem/webview + PKCE; setelah sukses profil menampilkan nama/email/avatar dari akun (varian Lobby 05/07). Token disimpan aman di penyimpanan kredensial perangkat, tidak pernah masuk view/room/data permainan. `Keluar` di Pengaturan menghapus sesi OAuth lokal dan kembali ke Tamu; data permainan/room tidak terhapus.
- `Lawan AI` dan `Online` sengaja nonaktif dengan label `SEGERA` (permintaan pemilik); tidak mengirim aksi, tidak membuka layar. Jangan merender keduanya sebagai error.
- `Edit nama`: field 44 dp; validasi sama dengan server (trim, 1–20 karakter, tanpa karakter kontrol; `invalid_name`/`name_taken`), helper/error toast satu baris. Nama hasil edit dipakai saat join/buat room.
- Pengaturan dari menu menyimpan slider musik/efek, mute, dan getaran di perangkat (AsyncStorage); berlaku langsung; aset audio menyusul. `Bahasa` nonaktif dengan pill `SEGERA`. Tidak ada kartu Room/Match/Riwayat di Pengaturan menu; kartu tersebut tetap ada di Pengaturan in-game (`Meja 07`).

**Room & Ruang Tunggu**

- Alur baru sesuai pemilik: buat room → server mengembalikan kode room 4 karakter (huruf/angka uppercase, mis. `7K2P`) → kode dibagikan; pemain lain bergabung dengan kode + nama. Satu room aktif dulu.
- Usulan kontrak API (belum ada di PRD 8.4, perlu persetujuan sebelum implementasi): `POST /api/room/create {name}` → `{roomCode}`; `POST /api/room/join {name, roomCode}` → masuk lobby; `POST /api/lobby/ready {ready}`, `POST /api/lobby/leave`, dan endpoint game/host yang sudah ada tetap dipakai. Kode error baru yang diusulkan: `room_not_found`; error lama tetap: `invalid_name`, `name_taken`, `room_full`, `game_in_progress`. Kode dinormalisasi uppercase di klien; tombol submit nonaktif selama request.
- Ruang Tunggu: daftar pemain mengikuti urutan join; `Siap`/`Batal Siap` memanggil `/api/lobby/ready`; `Keluar Room`/tombol pintu memanggil `/api/lobby/leave` dan kembali ke Room 01. Salin kode memakai clipboard perangkat.
- Status terputus berasal dari koneksi SSE; pemain tanpa koneksi > `LOBBY_DISCONNECT_MS` dihapus dari daftar; reconnect sebelum batas tetap di room. Hanya status terputus yang ditampilkan (tidak ada label Tersambung).
- **Host diarsipkan dari aplikasi pemain:** tidak ada tombol Mulai/Kick. Info `Menunggu host memulai`/`Semua siap · menunggu host memulai` hanya informasi; perintah mulai dijalankan host system terpisah. Syarat minimal 3, maksimal 4 pemain, semua siap tetap ditampilkan di helper. Untuk 3 pemain, dua baris terisi dan sisanya slot kosong dengan layout yang sama.

**Hasil Match & Akhir Game**

- Semua angka skor/peringkat/Overtaken berasal dari server (hasil turunan log). Layar tidak menghitung ulang skor; hanya memformat tanda `+`/`−`, warna `danger-ink` untuk negatif, dan label `Tersalip <nama>` untuk pemain yang direset Overtaken.
- Hand lawan hanya terbuka di layar hasil (F9/F13). Sebelum match berakhir data itu tidak boleh ada di view. Pengelompokan Hand akhir mengikuti server (PRD 6.10); saat Explosion tidak ada pengelompokan.
- Tiga penyebab match memakai layar yang sama: `Ceki win` (pill hijau, Finisher tampil), `Explosion` (pill merah, −25 pelaku, pemain lain 0, kartu datar), `Deck habis` (pill `Deck habis`, Finisher 0; tidak ada pemenang Ceki). Bila total tertinggi ≥ `TARGET_SCORE` setelah Overtaken → layar Akhir Game.
- Tidak ada tombol `Match berikutnya`/`Kembali ke ruang tunggu` di aplikasi pemain (host system); teks `menunggu host`. Saat host memulai match berikutnya atau mereset room, klien menerima state baru dan berpindah layar.
- Akhir Game: pemenang = peringkat tertinggi (kriteria PRD 6.11), total akhir dari server, target 100. `Menu Utama` hanya navigasi lokal kembali ke menu; room direset oleh host.
- Tabel skor padat (7 kolom angka + pemain) diizinkan STYLE untuk hal yang dibandingkan sekilas; angka tetap memakai tanda +/− dan label teks, bukan warna saja. Hand akhir memakai kartu 42×56 yang sama dengan kartu Table. Tidak ada scroll horizontal di layar mana pun.

**Aksesibilitas & fokus**

- Semua target ≥ 44×44 dp; back/close/edit 44; tombol utama 52–90 tinggi.
- Fokus keyboard/switch terlihat (ring emas 3 px + celah tinta); urutan fokus atas→bawah; overlay menangkap fokus dan mengembalikannya ke pemicu.
- Status punya penanda kedua: `SEGERA` (ikon+teks), `Siap`/`Belum siap` (ikon+teks), `Terputus` (ikon+teks+border dashed), `Tersalip` (teks), error (ikon+teks toast), `Cek/warning` pill penyebab. Toast diumumkan live region.
- Kontras: tambahan v0.3 sudah dihitung: `muted-disabled` di `#EFEAD9` 5,29:1 dan `#E2DCCB` 4,65:1; `ink` di `#FFC93C` 11,25:1; `#174EA6` di putih 7,85:1; `white` di `#2560F0` 5,24:1 dan `#1A46D8` 7,21:1; `danger-ink` di krem 7,91:1. Semua ≥ 4,5:1 untuk teks.

**Usulan perubahan dokumen / konflik yang perlu keputusan pemilik**

1. **Login/OAuth & akun:** PRD bagian 2 (Non-goals) melarang login/akun/OAuth; permintaan v0.3 memasukkan tamu + Login Google. Perlu pembaruan PRD (akun opsional, tamu default, penyimpanan token) dan keputusan apakah server perlu endpoint verifikasi token/OAuth.
2. **Lawan AI / Online (soon):** PRD Non-goals/Nanti melarang bot/online; pemilik meminta tombol tampil nonaktif `SEGERA`. Diperlakukan sebagai penanda fitur mendatang; PRD perlu mencatat pengecualian UI ini.
3. **Kode room:** PRD 8.4 belum punya create/join dengan kode (room tunggal). Perlu tambahan API seperti usulan di atas dan kode error `room_not_found`.
4. **Host:** F2/F11/F14 masih mewajibkan kontrol host di aplikasi pemain. v0.2/v0.3 mengarsipkannya; host system terpisah. Perlu pembaruan PRD.
5. **Pengaturan:** F14 menyebut pengaturan in-game; v0.3 memisahkan Pengaturan menu (tanpa room/riwayat) dan in-game (dengan room/riwayat). Perlu konfirmasi apakah pembagian ini dipertahankan.
6. **Tanpa jaringan keluar:** PRD bagian 9 melarang request keluar saat runtime; OAuth Google adalah pengecualian yang hanya aktif saat pengguna login. Mode tamu dan seluruh gameplay tetap tanpa layanan luar. Perlu catat di PRD/DECISIONS.
7. **Font & token:** `Lilita One`, `Nunito`, `JetBrains Mono` tetap dibundel lokal; token v0.3 menambah nilai lokal (tabel 11.4) tanpa mengubah 33 variable inti. Sinkronkan ke modul token RN.

### 11.7 Verifikasi v0.3

Dijalankan pada sesi ini (2026-12-22, `figcraft-cli 0.21.0`):

- `python3 /tmp/ceki-design/build_v3.py` → 1.476 perintah; `figcraft-cli run /tmp/ceki-design/v3_test.json --in /tmp/ceki-design/v02_base.figcraft --out design/ceki-mobile.figcraft` → selesai tanpa error. Dua halaman lama tidak diubah (input `v02_base.figcraft` identik dengan berkas v0.2).
- `figcraft-cli info design/ceki-mobile.figcraft --json` → 3 halaman: `Arsip — v0.1` (9 frame, 1.438 node), `Meja v0.2 — Style Guide & Layar` (16 frame, 2.296 node), `Lobby & Hasil — v0.3` (20 frame top-level: 13 layar + 7 anotasi, 1.471 node); total 5.208 node, 33 variable, `missingFonts: []`, `notes: []`.
- `figcraft-cli export design/ceki-mobile.figcraft --page 'Lobby & Hasil — v0.3' --scale 1 -o /tmp/ceki-verify3` → 20 PNG berhasil tanpa peringatan drop.
- Inspeksi visual 2× (frame preview): `Lobby 01` intro, `Lobby 02` menghubungkan, `Lobby 03` gagal, `Lobby 04/05` menu tamu & login Google, `Lobby 06/07` pengaturan tamu & login, `Room 01`, `Ruang Tunggu 01/02`, `Hasil 01` Ceki win, `Hasil 02` Explosion, `Akhir Game`, dan anotasi `Hasil Match`. Tidak ada overflow/teks terpotong setelah perbaikan (tombol Google di kartu profil, header tabel skor single-line, padding kartu akun, posisi kartu intro, kontras huruf G).
- `design.audit` (scope document, limit 100000) → `truncated: false`, `unchecked: []`, `nodes: 5208`, `score: 0.0`, `counts: {high: 13, medium: 1202, low: 4052}`. Seluruh 13 temuan `high` adalah `color.gradient-text` pada wordmark `CEKI!` (gaya 3D yang disengaja di intro/menu/SG/arsip). Temuan `color.contrast` untuk huruf G Google (`#4285F4` 3,56:1) sudah diperbaiki menjadi `#174EA6` (7,85:1). Temuan medium/low adalah aturan ilustrasi mock (hardcoded color, border opacity, colored shadow, radius off-scale, font micro/headers di bawah 11, dll.).
- Perhitungan kontras manual untuk nilai baru v0.3 (lihat 11.6) semuanya ≥ 4,5:1.

Belum diverifikasi / belum dikerjakan:

- Belum ada implementasi React Native dan pengujian perangkat Android nyata (safe area, render font, TalkBack, keyboard/switch fokus, haptic, ukuran teks micro di layar fisik).
- Alur OAuth Google nyata, backend create/join room dengan kode, dan `room_not_found` belum ada di server/repo; usulan kontrak di 11.6 belum diimplementasikan.
- Animasi intro/loading hanya token dan spesifikasi; belum dibuat prototipe Motion FigCraft.
- Layar host system terpisah tidak didesain pada sesi ini.
- `PRD.md`, `STYLE.md`, `AGENTS.md`, `DECISIONS.md`, `PROGRESS.md` tidak diubah.
