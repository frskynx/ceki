# DESIGN_MOBILE.md — Ceki untuk Android (React Native)

Status: **v0.5 — revisi alur giliran sendiri Meja (Jago manual + Sheet Susun) sudah dieksekusi** (halaman aktif Meja `Meja v0.5 — Ambil Jago Manual & Sheet Susun`; halaman `Lobby & Hasil — v0.4` tetap dengan frame konfirmasi `Meja 08`; halaman `Meja v0.2 — Style Guide & Layar` tetap untuk style guide + layar yang tidak berubah, frame alur lama Meja 01–03 diberi prefix `Arsip —`; arsip v0.3/v0.1 tidak diubah).
Acuan: Android portrait 390 × 844 dp (react-native-safe-area-context untuk inset status bar & gesture bar).
Berkas FigCraft: `design/ceki-mobile.figcraft` (5 halaman, 9.699 node, 33 variable, `missingFonts: []`, `notes: []`).

Dokumen ini: **bagian 1–8 = spesifikasi v0.1 (arsip referensi; beberapa komponen sudah tidak dipakai)**, **bagian 9 = rencana revisi v0.2**, **bagian 10 = Meja v0.2 (sebagian diarsipkan v0.5)**, **bagian 11 = spesifikasi v0.3 (diarsipkan)**, **bagian 12 = spesifikasi v0.4 (Startup, Lobby, Room, Ruang Tunggu, Hasil Match)**, **bagian 13 = spesifikasi aktif v0.5 (giliran sendiri Meja: Jago manual, Sheet Susun, kapasitas 34 kartu/11 combo)**. Untuk implementasi baca bagian 13 untuk alur giliran sendiri Meja, bagian 10 untuk komponen Meja yang tidak berubah, bagian 12 untuk layar Lobby/Room/Ruang Tunggu/Hasil; pemisahan desain vs fungsional ada di 12.4 dan 13.4.

---

## 1. Daftar layar

| # | Layar | Isi wajib (PRD) | Status |
|---|---|---|---|
| 0 | **Intro, Menghubungkan, Menu Utama** | Intro animasi, loading menghubungkan server (gagal tetap bisa ke menu), menu 4 tombol (Lawan AI — uji coba aktif, Online soon, Custom Room, Pengaturan), profil tamu/login Google | **Didesain v0.4 — Lobby 01–05, 08** |
| 1 | **Buat / Gabung Room** | Input nama, buat room baru (dapat kode room) atau gabung dengan kode room 4 karakter; error toast overlay satu baris; satu room aktif | **Didesain v0.4 — Room 01** |
| 2 | **Ruang Tunggu** | Daftar pemain + Siap, koneksi (hanya terputus yang ditampilkan), kode room + salin, tombol Siap / Batal Siap; mulai otomatis saat ≥3 pemain siap dengan hitung mundur 5 detik; pemain ke-4 yang bergabung menghentikan hitung mundur sampai dia siap; kontrol host diarsipkan (host system terpisah) | **Didesain v0.4 — Ruang Tunggu 01–03** |
| 3 | **Meja Permainan** | Hand sendiri, Table final + pending semua pemain, Discard berurutan, Deck, giliran/fase, aksi (gestur), Ceki, koneksi, total game; kontrol host diarsipkan | **Didesain v0.5 — 10 frame alur giliran sendiri + 4 anotasi; Meja 04–07 v0.2 tetap (giliran orang lain, koneksi, Table, Pengaturan); Meja 08 konfirmasi di halaman v0.4; frame lama Meja 01–03 v0.2 diarsipkan** |
| 4 | **Hasil Match** | Penyebab selesai (Ceki win / Explosion / Deck habis), tab Ringkasan / Rincian Kartu / Discard & Deck (Discard + Deck dibuka setelah match), rincian skor 7 kolom, peringkat + label Overtaken, baris Trap, Ajukan Banding; bila belum ada ≥100: posisi 1 hanya memimpin + `Lanjut Match` (lebih besar) + `Keluar Match` (confirm); bila ≥100: juara dirayakan di halaman skor, hanya `Ajukan Banding` + `Keluar` | **Didesain v0.4 — Hasil 01–07** |
| 5 | **Akhir Game** | Pemenang, peringkat akhir, total akhir, target 100 | **Dihapus dari alur aktif v0.4 — perayaan di Hasil 05; frame v0.3 diarsipkan** |
| 6 | **Pengaturan (overlay)** | In-game (`Meja 07`): slider musik + mute, slider sound + mute, getaran, akun, kode room + match ke-n, riwayat skor dummy, auto-save, `Keluar Match` + confirm (`Meja 08`). Dari Menu (`Lobby 06/07`): audio + getaran + akun (edit nama, login/logout) + bahasa (soon), auto-save, `Keluar Game` + confirm (`Lobby 09`), tanpa kartu room & riwayat | **Didesain v0.4 — Lobby 06/07/09, Meja 07/08** |

> Catatan v0.2–v0.4: kontrol host di layar pemain diarsipkan (bagian 9.7, 10.7, 11.6, 12.1); komponen/frame yang dihapus dari layar tidak dibuang, tersimpan di halaman `Arsip — v0.1`, `Arsip — Lobby & Hasil v0.3`, dan salinan `design/arsip/`.

Tidak didesain dan tidak dibuat placeholder UI-nya: rank/Elo, chat/emoji, penonton, timer giliran, multi-room publik, input skor manual, hint Jago/combo/Explosion. Tombol `Online` tetap nonaktif dengan label `SEGERA`; `Lawan AI` aktif sebagai mode latihan uji coba v0.4 (hanya Easy). Login memakai Google OAuth dengan default tamu.

### Frame Meja Permainan v0.2 & Arsip Alur Lama di FigCraft

Halaman `Meja v0.2 — Style Guide & Layar` (16 frame): style guide, layar Meja yang tidak berubah (giliran orang lain, koneksi putus, Table overlay, Pengaturan), dan arsip alur lama. **Alur giliran sendiri aktif sekarang ada di halaman `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (bagian 13).**

| Frame | State | Fokus |
|---|---|---|
| `SG v0.2 — Arah, Warna, Tipografi` | Style guide 1 | Arah visual, 20 swatch warna, tipografi, radius/bevel, token gerak |
| `SG v0.2 — Komponen & Interaksi` | Style guide 2 | Discard Rail 28 slot, TableBar, toast, SeatTile, kartu, topbar, auto-sort, StatChip |
| `Arsip — Meja 01 — Giliran Sendiri · Fase Ambil (hold-drag lama)` | Arsip v0.2 | Rail Discard 28 slot, target 6♦ terpilih, toast error overlay, TableBar ringkasan, Deck tap di top bar (digantikan Meja 01 v0.5) |
| `Arsip — Meja 02 — Giliran Sendiri · Fase Susun` | Arsip v0.2 | Mode pilih (2 kartu), Combo Sementara di TableBar, auto-sort "Urut simbol", stat KARTU/SKOR (digantikan Meja 04–07 v0.5) |
| `Arsip — Meja 03 — Seret Combo ke Combo Sementara` | Arsip v0.2 | Ghost grup 2 kartu, TableBar menjadi drop zone (digantikan Meja 05 v0.5) |
| `Meja 04 — Giliran Orang Lain · Ceki · Terputus` | Giliran Rina, Ceki, Budi terputus | SeatTile terpadu (halo/pointer, ring+bintang, dashed+plug+teks), topbar giliran lain |
| `Meja 05 — Koneksi Putus` | SSE viewer putus | Banner "Terputus, menyambung ulang" menggantikan slot giliran+Deck di top bar |
| `Meja 06 — Table Semua Kursi (Overlay)` | Bottom sheet Table | Semua combo final + pending milik sendiri, rail Discard tetap terlihat di atas |
| `Meja 07 — Pengaturan (Overlay)` | Overlay Pengaturan | Audio slider+mute, getaran, akun, room+match, riwayat skor dummy; auto-save; `Keluar Match` 350×56; tanpa `Selesai` (diperbarui v0.4; footer `CEKI! · v0.4`) |

Setiap frame layar didampingi frame `Anotasi — ...` (state, perilaku, aksesibilitas) di kanvas. Halaman `Arsip — v0.1` menyimpan 9 frame v0.1 (tidak dihapus).

### Frame Meja v0.5 — Ambil Jago Manual & Sheet Susun di FigCraft

Halaman aktif: `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (14 frame top-level: 10 layar + 4 anotasi; 2.043 node). Halaman ini menggantikan alur giliran sendiri Meja 01–03 v0.2 (yang sudah berprefix `Arsip —` di halaman v0.2); `Meja 07` (Pengaturan) dan `Meja 08` (konfirmasi keluar) tetap dipakai.

| ID | Frame | State / fokus |
|---|---|---|
| 7660 | `Meja 01 — Fase Ambil · Giliran Sendiri` | Hand 4♥5♥K♥Q♥7♠8♠9♠ (7 kartu); Discard 11 kartu dengan 6♥ di bawah 3♥ (top bermahkota); belum ada target/Jago; TableBar ringkasan |
| 7895 | `Meja 02 — Fase Ambil · Target Ditolak (Tanpa Jago)` | Double-tap 6♥ tanpa Jago → toast error "Pilih 2 kartu Jago di tangan dulu"; target 6♥ tetap tertarget; sheet tidak terbuka |
| 8141 | `Meja 03 — Fase Ambil · Jago Dipilih & Target Siap` | Hold 4♥ → mode pilih; tap 5♥ → 4♥5♥ terangkat + ring/centang + pill "2 Jago"; target 6♥ ring + chip "Target: 6♥"; tanpa drag keluar tray |
| 8391 | `Meja 04 — Sheet Susun · Tanda Jago, Target, Ikut` | Sheet modal; legenda JAGO/TARGET/IKUT; Combo Sementara 0/11; Hand 9 kartu 60×84 (4♥5♥ JAGO, 6♥ TARGET, 3♥ IKUT); tombol "Pilih 1 kartu untuk dibuang" disabled |
| 8519 | `Meja 05 — Sheet Susun · Seret Combo ke Combo Sementara` | 7♠8♠9♠ dipilih (pill "3 dipilih"); ghost 3 kartu di area Combo Sementara; panel border kuning dashed "Lepas untuk menurunkan"; tombol selesai disabled |
| 8673 | `Meja 06 — Sheet Susun · Validasi Gagal (Jago & Target Belum Turun)` | Combo Sementara Seri 7♠8♠9♠ (+3); K♥ terpilih; tombol "Selesai & buang K♥"; toast "Jago & target harus turun dulu" |
| 8813 | `Meja 07 — Sheet Susun · Siap Selesai` | Combo Sementara Seri 7♠8♠9♠ (+3) + Seri 3♥4♥5♥6♥ (+4) dengan ikon tanda; K♥ terpilih; legenda "Jago + target turun"; tombol aktif |
| 8948 | `Meja 08 — Kembali ke Meja · Giliran Berikutnya` | Setelah selesai: topbar "Giliran Rina · fase ambil"; Hand Kamu Q♥ (KARTU 1); TableBar Kamu 2 combo; Discard 10 dengan K♥ teratas |
| 9158 | `Meja 09 — Sheet Susun · 34 Kartu di Tangan` | Mode padat 7×5 kartu 44×60; 34 kartu (35 slot) tanpa scroll; Combo Sementara 0/11; tombol disabled |
| 9384 | `Meja 10 — Sheet Susun · 11 Combo × 3 Kartu + 1 Buang` | Combo Sementara 11/11 (33 kartu, scroll internal); 1 kartu K♥ terpilih; tombol "Selesai & buang K♥" aktif |
| 9644–9689 | 4 frame `Anotasi — ...` | STATE 11–14: Jago manual/target, Sheet Susun & tanda/drag, penguncian & kembali, kapasitas 34 kartu & 11 combo |

### Frame Lobby, Room, Ruang Tunggu, Hasil Match v0.4 di FigCraft

Halaman aktif: `Lobby & Hasil — v0.4` (31 frame top-level: 21 layar + 10 anotasi; 2.446 node). Halaman `Meja v0.2 — Style Guide & Layar` tetap 16 frame (Meja 07 diperbarui). Halaman `Arsip — Lobby & Hasil v0.3` (20 frame) dan `Arsip — v0.1` (9 frame) tidak diubah.

| ID | Frame | State / fokus |
|---|---|---|
| 5213 | `Lobby 01 — Intro` | Animasi intro 1,6 dtk: wordmark CEKI 3D + 3 kartu kipas A♠ 7♥ K♦, tombol `Lewati` 96×44 |
| 5275 | `Lobby 02 — Menghubungkan Server` | Loading menghubungkan server: kartu progres 62%, tiga titik langkah, info tetap bisa ke menu |
| 5347 | `Lobby 03 — Gagal Terhubung` | Gagal: peringatan, `Coba lagi` 330×56, `Masuk ke Menu` 330×56, kode `ERR_NETWORK` |
| 5406 | `Lobby 04 — Menu Utama (Tamu)` | 4 tombol: Lawan AI aktif (uji coba), Online SEGERA, Custom Room, Pengaturan; profil Tamu + Masuk dengan Google |
| 5497 | `Lobby 05 — Menu Utama (Login Google)` | Varian login: Ayu, email, chip Google |
| 5588 | `Lobby 06 — Pengaturan (Tamu)` | Pengaturan menu tanpa `Selesai`: audio, getaran, akun tamu (nama + edit + Google), bahasa SEGERA, auto-save, `Keluar Game` 350×56 |
| 5687 | `Lobby 07 — Pengaturan (Login Google)` | Varian login: avatar Ayu, Akun Google, tombol `Keluar Akun` 322×44 |
| 5785 | `Lobby 08 — Lawan AI` | Panel 370×498: 3/4 pemain, kesulitan Easy (DIPILIH) / Normal SEGERA / Hard SEGERA, `Mulai Latihan` 338×56 |
| 5876 | `Room 01 — Buat / Gabung Room` | Field nama prefill, `Buat Room` 310×52, divider, field kode mono + `Gabung` 310×52 |
| 5949 | `Ruang Tunggu 01 — Menunggu Pemain` | 2/4 pemain, Ayu belum siap, Rina siap, 2 slot kosong, info butuh 1 pemain, `Siap` 358×60 |
| 6045 | `Ruang Tunggu 02 — Hitung Mundur 5 Detik` | 3/4 semua siap, banner hitung mundur 5 dtk (5 segmen kuning), `Batal Siap` |
| 6152 | `Ruang Tunggu 03 — Pemain ke-4 Bergabung` | 4/4, Dedi BARU belum siap, banner hitung mundur dihentikan (ikon jeda, segmen redup), `Batal Siap` |
| 6265 | `Hasil 01 — Hasil Match (Memimpin)` | Tab Ringkasan; hero `Rina memimpin` (bukan pemenang); tabel 7 kolom + Trap; `Ajukan Banding` 48, `Lanjut Match` 64, `Keluar Match` 44 |
| 6405 | `Hasil 02 — Rincian Kartu` | Tab Rincian Kartu; pemilih 4 pemain; detail Rina: Combo Terbuka (Table), Combo di Tangan, Finisher 9♣, Unmatched, Explosion |
| 6544 | `Hasil 03 — Discard & Deck` | Tab Discard & Deck; Discard 11 kartu berurutan (teratas 9♣ bermahkota), Deck 18 kartu terbuka (grid 6×3) |
| 6714 | `Hasil 04 — Ajukan Banding` | Susunan sistem (+2) vs susunan banding DRAF (+6): Seri 2♠3♠4♠ + Reel 5♠5♥5♣; selisih +4 poin; `Ajukan Banding` 56, `Batal` 48 |
| 6846 | `Hasil 05 — Game Selesai (Juara)` | Total ≥100: hero emas `Rina Juara!` total 108/target 100; hanya `Ajukan Banding` 52 + `Keluar` 48; tanpa `Lanjut` |
| 6988 | `Hasil 06 — Konfirmasi Keluar` | Scrim + dialog `Keluar Match?` 334×228; `Batal` dan `Keluar` (danger) |
| 7140 | `Hasil 07 — Hasil Match (Explosion)` | Explosion: hero `Rina memimpin`, tabel, Budi −25, pemain lain 0; `Lanjut Match` 64 + `Keluar Match` 44; tanpa Banding |
| 7278 | `Lobby 09 — Konfirmasi Keluar Game` | Scrim + dialog `Keluar Game?` di atas pengaturan menu; `Batal` dan `Keluar` |
| 7539 | `Meja 08 — Konfirmasi Keluar Match` | Duplikat `Meja 07` + scrim + dialog `Keluar Match?`; pola sama dengan Hasil 06 |
| 7390–7524 | 10 frame `Anotasi — ...` | STATE 01–10: semua state v0.4 + konfirmasi keluar; tiap panel memisahkan `Tampil (Desain)` dan `Fungsional (Tidak Tampak di FigCraft)` |

### Arsip — Frame Lobby, Room, Ruang Tunggu, Hasil Match, Akhir Game v0.3 di FigCraft

Halaman arsip di berkas aktif bernama `Arsip — Lobby & Hasil v0.3`; salinan mandiri (sebelum pembaruan v0.4, termasuk `Meja 07` lama dengan tombol `Selesai` dan layar `Akhir Game`) ada di `design/arsip/ceki-mobile-v0.3.figcraft`. Halaman: 20 frame top-level (13 layar + 7 anotasi).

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

> Catatan v0.2–v0.4: arah di bawah adalah rumusan v0.1. Sparkle dan confetti di latar sudah dihapus sejak v0.2; latar kini hanya langit gradien, matahari lembut, dan awan puffy statis. Kontrol host diarsipkan (bagian 9.7, 12.10). Spesifikasi aktif ada di bagian 10 (Meja v0.2) dan bagian 12 (v0.4).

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

## 10. Spesifikasi Meja v0.2 — hasil eksekusi (2026-12-22; sebagian diarsipkan v0.5)

> **Catatan v0.5:** alur giliran sendiri di Meja (Meja 01–03 v0.2: hold-drag kartu terpilih ke TableBar, target Discard valid otomatis) digantikan halaman `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (bagian 13). Frame lama di halaman v0.2 sudah berprefix `Arsip —`; komponen style guide dan frame Meja 04–07 (giliran orang lain, koneksi putus, Table overlay, Pengaturan) tetap berlaku. Bagian 10.7 digantikan 13.8 untuk gestur giliran sendiri.

Status: **dieksekusi**. Halaman `Meja v0.2 — Style Guide & Layar` (16 frame) di `design/ceki-mobile.figcraft`; v0.1 disimpan di halaman `Arsip — v0.1` (9 frame) dan salinan `design/arsip/ceki-mobile-v0.1.figcraft`. **Bagian ini mengikat implementasi React Native untuk komponen/Meja yang tidak diubah v0.5.**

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

## 11. Spesifikasi v0.3 — Lobby, Room, Ruang Tunggu, Hasil Match, Akhir Game (2026-12-22) — DIARSIPKAN

> **Diarsipkan 2026-12-22:** digantikan bagian 12 (v0.4). Halaman FigCraft menjadi `Arsip — Lobby & Hasil v0.3`; salinan mandiri di `design/arsip/ceki-mobile-v0.3.figcraft`. Bagian ini dipertahankan sebagai rujukan komponen yang diarsipkan (kartu Akhir Game, tombol host, tombol `Selesai`, alur menunggu host). Keputusan v0.3 yang diubah v0.4: `Lawan AI` aktif sebagai uji coba; Ruang Tunggu tanpa host dan mulai otomatis; Hasil Match memakai tab + banding + tombol Lanjut/Keluar; halaman Akhir Game dihapus dari alur aktif.

Status saat dibuat: **dieksekusi**. Halaman baru `Lobby & Hasil — v0.3` (20 frame top-level: 13 layar + 7 anotasi, 1.471 node) di `design/ceki-mobile.figcraft`. Dua halaman lain tetap utuh: `Arsip — v0.1` (9 frame) dan `Meja v0.2 — Style Guide & Layar` (16 frame). Total berkas: 5.208 node, 33 variable warna koleksi `Ceki Mobile`, `missingFonts: []`.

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

---

## 12. Spesifikasi aktif v0.4 — Startup, Lobby, Room, Ruang Tunggu, Hasil Match (2026-12-22)

Status: **dieksekusi di FigCraft**. Halaman aktif `Lobby & Hasil — v0.4` (31 frame top-level: 21 layar + 10 anotasi, 2.446 node) ada di `design/ceki-mobile.figcraft`; halaman `Meja v0.2 — Style Guide & Layar` (16 frame, 2.296 node) tetap dan `Meja 07` diperbarui; `Arsip — Lobby & Hasil v0.3` (20 frame, 1.471 node) dan `Arsip — v0.1` (9 frame, 1.438 node) tidak diubah. Total berkas: **7.655 node, 4 halaman, 33 variable koleksi `Ceki Mobile`, `missingFonts: []`, `notes: []`**.

> Catatan v0.5: bagian ini tetap berlaku untuk Lobby/Room/Ruang Tunggu/Hasil Match; alur giliran sendiri Meja kini mengikuti bagian 13 (Jago manual + Sheet Susun). Total berkas terbaru setelah v0.5: 9.699 node, 5 halaman.

**Cara membaca bagian ini:** setiap layar dipisah menjadi **Tampil (Desain)** — yang benar-benar tergambar di frame FigCraft — dan **Fungsional (Tidak Tampak di FigCraft)** — perilaku animasi, audio, haptic, jaringan, penyimpanan, validasi server, dan aturan main yang tidak bisa ditunjukkan oleh gambar diam. Ringkasan pemisahan ada di 12.4, detail fungsional di 12.8.

### 12.1 Ringkasan keputusan v0.4

1. **Pengaturan auto-save, tanpa tombol `Selesai`.** `Selesai` dihapus dari `Lobby 06/07` dan `Meja 07`; perubahan slider/mute/getaran/nama langsung tersimpan (AsyncStorage, debounce ≤150 ms) dengan caption `Perubahan tersimpan otomatis di perangkat ini.` Tombol `Keluar Game` (menu) dan `Keluar Match` (in-game) berwarna bahaya dan selalu membuka confirm popup (`Lobby 09`, `Meja 08`, `Hasil 06`).
2. **Lawan AI aktif sebagai mode latihan uji coba.** Menu `Lawan AI` membuka `Lobby 08`: pilihan 3p/4p dan kesulitan Easy / Normal (SEGERA) / Hard (SEGERA). Bot Easy sengaja bodoh: tidak pernah menyusun combo/`table_set`; pada gilirannya hanya mencoba target Discard valid secara acak, jika tidak ada ambil Deck, lalu buang 1 kartu Hand acak. Skor latihan lokal, tidak menambah total online.
3. **Custom Room tanpa host; mulai otomatis.** Minimal 3 pemain dan semua siap → server menjalankan hitung mundur 5 detik lalu `match_started`. Pemain ke-4 yang bergabung saat hitung mundur menghentikannya; hitung mundur mulai lagi dari 5 detik setelah pemain ke-4 siap. Tidak ada tombol Mulai/Kick/wewenang host di aplikasi pemain (konsep host diarsipkan; host system terpisah).
4. **Hasil Match dengan tab dan banding.** Tab `Ringkasan` / `Rincian Kartu` / `Discard & Deck`. `Rincian Kartu` menampilkan Combo Terbuka (Table), Combo di Tangan, Finisher, Unmatched, Explosion untuk pemain terpilih. `Discard & Deck` menampilkan seluruh urutan Discard (sudah publik sejak awal sesuai PRD F13.1) dan seluruh sisa kartu Deck yang **baru dibuka setelah match selesai**. `Ajukan Banding` memungkinkan pemain memindahkan kartu antar pengelompokan Hand; server memvalidasi dan menghitung ulang skor/peringkat/Overtaken/total.
5. **Memimpin ≠ juara.** Bila belum ada total ≥100: posisi 1 adalah **pemimpin** (`Rina memimpin`), tanpa perayaan; tersedia `Lanjut Match` (358×64, lebih besar) dan `Keluar Match` (190×44, lebih kecil, confirm). Bila sudah ada total ≥100 setelah Overtaken: **halaman Akhir Game dihapus dari alur aktif**; perayaan juara dilakukan di halaman skor (`Hasil 05`, hero emas `Rina Juara!`); hanya `Ajukan Banding` dan `Keluar` (confirm), tanpa `Lanjut Match`.
6. **Deck & Discard di Hasil.** Tab `Discard & Deck` menampilkan Discard berurutan (kartu teratas bermahkota) dan semua kartu Deck dalam grid 6×3; sebelum match berakhir urutan Deck tetap rahasia (F13.2), jadi payload view baru dikirim setelah match selesai.
7. **Visual v0.4 mempertahankan Ceki Toy Table.** Tidak ada sparkle/confetti di latar; langit/awan/matahari statis; tidak ada animasi loop; warna jenuh selalu dengan outline tinta dan penanda kedua (ikon + teks/bentuk).

### 12.2 Frame v0.4 di FigCraft

Daftar lengkap dengan state tiap frame ada di bagian 1 (`### Frame Lobby, Room, Ruang Tunggu, Hasil Match v0.4 di FigCraft`). Ringkasan ID:

| Kelompok | Frame (ID) |
|---|---|
| Startup & Lobby | `Lobby 01` 5213, `Lobby 02` 5275, `Lobby 03` 5347, `Lobby 04` 5406, `Lobby 05` 5497, `Lobby 06` 5588, `Lobby 07` 5687, `Lobby 08` 5785 |
| Room & Ruang Tunggu | `Room 01` 5876, `Ruang Tunggu 01` 5949, `Ruang Tunggu 02` 6045, `Ruang Tunggu 03` 6152 |
| Hasil Match | `Hasil 01` 6265, `Hasil 02` 6405, `Hasil 03` 6544, `Hasil 04` 6714, `Hasil 05` 6846, `Hasil 06` 6988, `Hasil 07` 7140 |
| Konfirmasi keluar | `Lobby 09` 7278, `Meja 08` 7539 |
| Anotasi | 7390–7524 (10 frame: STATE 01–10) |
| Meja 07 (halaman `Meja v0.2`) | Diperbarui: node teks 3601 & 3605, tombol `Keluar Match` 5209–5211; tombol `Selesai` lama (node 3604) diarsipkan di `design/arsip/ceki-mobile-v0.3.figcraft` |

`Meja 08` dibuat dengan menduplikasi `Meja 07` (peta node 3499 → 7539, teks footer 3605 → 7642) lalu menambahkan scrim + dialog di halaman v0.4; frame ini menampilkan konteks pengaturan in-game yang diredupkan.

### 12.3 Alur layar v0.4

```text
Cold start
  └─ Lobby 01 Intro (1,6 dtk / Lewati) ─► Lobby 02 Menghubungkan Server
        ├─ berhasil ─► Lobby 04/05 Menu Utama
        └─ gagal/timeout ─► Lobby 03 Gagal Terhubung ─► [Coba lagi] atau [Masuk ke Menu]
Menu Utama
  ├─ Lawan AI ─► Lobby 08 Lawan AI ─► [Mulai Latihan] ─► Meja v0.2 (tanpa ruang tunggu; 3p/4p, Easy)
  ├─ Online (SEGERA, nonaktif)
  ├─ Custom Room ─► Room 01 Buat / Gabung Room ─► Ruang Tunggu 01
  │     ├─ ≥3 pemain & semua siap ─► Ruang Tunggu 02 (hitung mundur 5 dtk) ─► Meja v0.2
  │     └─ pemain ke-4 masuk saat hitung mundur ─► Ruang Tunggu 03 (jeda) ─► setelah pemain ke-4 Siap, ulang 5 dtk
  └─ Pengaturan ─► Lobby 06/07 ─► [Keluar Game] ─► Lobby 09 Konfirmasi ─► exit aplikasi
Meja v0.2 ─► Pengaturan (Meja 07) ─► [Keluar Match] ─► Meja 08 Konfirmasi ─► Ruang Tunggu / Menu Utama
Match selesai
  ├─ Hasil 01 (belum ada ≥100; posisi 1 memimpin) / Hasil 07 (Explosion; belum ada ≥100)
  ├─ tab Ringkasan / Rincian Kartu / Discard & Deck
  ├─ Ajukan Banding ─► Hasil 04 ─► server validasi + hitung ulang ─► Hasil diperbarui
  ├─ Lanjut Match (hanya bila total <100) ─► match berikutnya
  ├─ Keluar Match / Keluar ─► Hasil 06 Konfirmasi ─► Ruang Tunggu / Menu
  └─ total tertinggi ≥100 ─► Hasil 05 Game Selesai (Juara) ─► hanya Ajukan Banding + Keluar (confirm)
```

### 12.4 Pemisahan Desain (tergambar) vs Fungsional (tidak tergambar)

| Layar / fitur | Desain — tampak di FigCraft | Fungsional — tidak tampak di FigCraft |
|---|---|---|
| `Lobby 01–03` Startup | Frame intro, menghubungkan, gagal; wordmark, 3 kartu, tombol Lewati/Coba lagi/Masuk ke Menu, teks error `ERR_NETWORK` | Timing intro 1,6 dtk, sekali per cold start, reduced motion melewati intro; pengecekan sesi + koneksi nyata, progres mengikuti tahap, timeout ±8 dtk; gagal tidak memblokir menu |
| `Lobby 04–05` Menu | 4 tombol menu, profil Tamu/Login Google, pill `SEGERA` untuk Online, footer info | Navigasi tombol; OAuth Google + PKCE; token di penyimpanan kredensial; fallback tanpa server menampilkan toast, bukan crash |
| `Lobby 08` Lawan AI | Panel 3p/4p, 3 baris kesulitan, `Mulai Latihan`, pill `UJI COBA` | 3p = 1 pemain + 2 bot, 4p = 1 pemain + 3 bot; Easy aktif; bot random tanpa combo; RNG test-able; match lokal tanpa room; skor latihan tidak memengaruhi online |
| `Lobby 06/07` Pengaturan menu | Panel tanpa `Selesai`, caption auto-save, `Keluar Game`, kartu akun/bahasa | Auto-save seketika (debounce ≤150 ms); validasi nama; `Keluar Game` minta konfirmasi lalu exit; `Keluar Akun` logout OAuth |
| `Lobby 09` Konfirmasi Keluar Game | Scrim + dialog `Keluar Game?` dengan Batal/Keluar | Modal menangkap fokus; Batal/scrim/Back menutup tanpa aksi; Keluar memanggil exit aplikasi; tidak menghapus data |
| `Room 01` | Field nama, kartu Buat Room, divider, field kode mono, tombol Gabung, pill info | Panggilan create/join room ke server; kode uppercase 4 karakter; toast error satu baris; tombol nonaktif selama request; masuk Ruang Tunggu |
| `Ruang Tunggu 01–03` | 4 baris kursi / slot kosong, pill Siap/Belum siap, kode room + Salin, banner hitung mundur aktif/jeda, `Batal Siap`, `Keluar Room` | Server memulai otomatis saat ≥3 pemain & semua siap; hitung mundur 5 dtk berbasis waktu server; pemain ke-4 menghentikan hitung mundur hingga dia siap; disconnect/leave menghentikan hitung mundur; status terputus dari SSE; hapus > `LOBBY_DISCONNECT_MS` |
| `Meja 07` / `Meja 08` | `Meja 07` auto-save + `Keluar Match`; `Meja 08` = pengaturan diredupkan + dialog `Keluar Match?` | `Keluar Match` meminta konfirmasi lalu memanggil leave match ke server; seat dilepas/terputus sesuai aturan; kembali ke Ruang Tunggu atau Menu; mode AI menghentikan match lokal |
| `Hasil 01` Memimpin | Tab Ringkasan, hero `Rina memimpin`, tabel 7 kolom, Trap, tombol Banding/Lanjut/Keluar | <100: posisi 1 bukan pemenang; `Lanjut Match` memulai match berikutnya di server (AI: match lokal baru); `Keluar Match` membuka confirm; semua angka dari server |
| `Hasil 02` Rincian Kartu | Pemilih 4 pemain, detail per pemain: Combo Terbuka, Combo di Tangan, Finisher, Unmatched, Explosion | Data dari server per pemain; pemilih mengganti detail; TalkBack membaca tiap grup; tampilan 0 bila kosong |
| `Hasil 03` Discard & Deck | Discard 11 kartu berurutan dengan teratas bermahkota; Deck 18 kartu grid 6×3 | Data Discard sudah publik sejak awal; urutan Deck baru dikirim setelah match selesai; format urutan kiri→kanan/atas dulu; tidak ada aksi di tab ini |
| `Hasil 04` Ajukan Banding | Susunan sistem vs susunan banding DRAF; kartu dipindah ber-halo + centang; ringkasan skor +2 → +6 (+4 poin); tombol Ajukan/Batal | Pemain memilih kartu/grup lalu memindahkan; server memvalidasi grup disjoint & combo valid; jika valid hitung ulang skor, peringkat, Overtaken, total, status game; jika tidak valid toast error; batas satu banding per pemain per match (usulan) |
| `Hasil 05` Juara | Hero emas `Rina Juara!` total 108/target 100; tabel; hanya Banding + Keluar | ≥100 setelah Overtaken: game selesai, juara = peringkat tertinggi; tidak ada `Lanjut`; perayaan satu kali 240 ms; jika banding menurunkan juara di bawah 100, server menilai ulang status (perlu keputusan) |
| `Hasil 06` Konfirmasi Keluar | Scrim + dialog `Keluar Match?` 334×228 dengan Batal/Keluar | Dialog yang sama dipakai semua aksi keluar; Batal/scrim/Back menutup tanpa perubahan; Keluar memanggil leave; fokus awal Batal |
| `Hasil 07` Explosion | Hero `Rina memimpin`, tabel, Budi −25, pemain lain 0, tanpa tombol Banding | Explosion: hanya pelaku −25, pemain lain 0, tanpa pengelompokan/banding; bila <100 tetap `Lanjut Match` dan `Keluar Match`; bila ≥100 juara dirayakan di halaman skor |

**Yang tidak digambar di FigCraft dan tidak boleh dianggap sudah ada:** implementasi React Native, backend room/AI/banding, payload Deck setelah match, OAuth, audio/haptic, animasi aktual, prototipe Motion, dan pengujian perangkat. Semua itu hanya spesifikasi di 12.8 / belum diverifikasi di 12.11.

### 12.5 Keputusan visual v0.4

- **Pengaturan auto-save:** tombol `Selesai` hilang; caption auto-save ditempatkan di bawah kartu Bahasa; tombol `Keluar Game`/`Keluar Match` dibuat gradien merah bahaya dengan ikon pintu + teks putih, tinggi 56, agar jelas aksi destruktif namun tetap satu fokus. `Keluar Akun` (login) tetap tombol sekunder krem.
- **Confirm popup serbaguna:** dialog 334×228, scrim `#17153F99`, ikon peringatan kuning, judul Lilita 19, deskripsi Nunito 600 9,4, dua tombol 136×48 (`Batal` krem, `Keluar` merah). `Lobby 09` dan `Meja 08` memakai latar layar sebelumnya yang diredupkan; `Hasil 06` memakai latar Hasil 01. Ini memenuhi aturan “error/status bukan blokir” — modal hanya untuk aksi keluar yang disengaja.
- **Menu:** `Lawan AI` berubah dari disabled menjadi tombol sekunder aktif dengan subjudul `Mode latihan (uji coba) · 3 atau 4 pemain`; `Online` tetap disabled dashed + pill `SEGERA`; `Custom Room` tetap primary.
- **Lawan AI:** panel 370×498; pilihan 3p/4p berupa kartu 165×76 dengan lingkaran centang; baris kesulitan 338×64 dengan ikon robot; Easy kuning + `DIPILIH`, Normal/Hard abu dashed + `SEGERA`; tombol `Mulai Latihan` primary 338×56; info pill `Masuk langsung ke Meja tanpa ruang tunggu`.
- **Ruang Tunggu:** banner hitung mundur 358×64 dengan badge 44×44 (`5`) + lima segmen 7×14; state aktif kuning-oranye; state jeda memakai badge abu, ikon jeda, segmen redup, judul `Hitung mundur dihentikan`. Baris ke-4 yang baru masuk memakai pill `BARU`.
- **Hasil Match:** tab 114×44 dengan ikon; header memuat pill penyebab (`Ceki win`, `Explosion`, `Game selesai`); **pemimpin** memakai hero krem 370×64 `Rina memimpin`; **juara** memakai hero emas 370×148 `Rina Juara!` dengan mahkota, bintang statis, total 108 dan target 100. Tabel 7 kolom tetap padat untuk dibandingkan; baris Trap eksplisit; label `Tersalip …` tetap teks.
- **Rincian Kartu:** pemilih pemain berupa chip 85×64 (avatar, nama, total, delta); detail pemain menampilkan kelompok Combo Terbuka (Table) dengan kotak kartu 42×56 yang tetap terbaca, Combo di Tangan, Finisher, Unmatched, Explosion. Kartu dalam grup berjarak 44 pitch (2 dp) dan dibungkus kotak 156×82.
- **Discard & Deck:** Discard ditata 7 kolom dengan pitch horizontal 44 (kartu 64×86 saling tumpang sehingga urutan bawah→atas terbaca) dan jarak baris 92; kartu teratas 9♣ diberi halo kuning + mahkota 18×18. Deck ditata grid 6×3 kartu 42×56, pitch 49/62, setelah divider; label `Deck · 18` dan keterangan `dibuka setelah match`. Tidak ada scroll horizontal.
- **Banding:** dua panel perbandingan (`Susunan sistem` +2, `Susunan banding` DRAF +6); kartu yang dipindah 5♠ diberi halo kuning dan centang hijau 15×15 di pojok kanan bawah kartu (tidak menutupi label grup); ringkasan skor +2 → +6 dengan pill `+4 poin`.
- **Konsistensi & orisinalitas:** tidak ada logo/karakter/font/tata kartu Mattel atau Uno; ikon vektor garis tebal; kartu selalu memakai simbol suit ♠ ♥ ♦ ♣ + warna (♥♦ merah, ♠♣ tinta); dekorasi tidak menutupi rank/suit.

### 12.6 Token v0.4

#### Warna (nilai lokal baru; 33 variable inti v0.2 tidak diubah)

| Token / nilai | Hex | Pakai & catatan |
|---|---|---|
| `scrim-dialog` | `#17153F99` | scrim 390×844 di belakang confirm popup (60% tinta) |
| `danger-top → danger-bottom` | `#D52138 → #B1102A` + teks `#FFFFFF` | tombol `Keluar Game`, `Keluar Match`, `Keluar`; teks 5,12:1–7,05:1; bevel 3 `#17153F55` |
| `dialog-surface` | `#FFFDF4 → #FFF6E2 → #FFEFD1` | panel dialog konfirmasi; border `ink` 3; bevel 5 `#17153F66`; radius 24 |
| `tab-active` | `#FFF6A8 → #FFD21F` | tab terpilih; border `ink` 2,3; bevel 2 `#17153F55` |
| `tab-idle` | `#FFFDF4 → #FFF3D8` | tab tidak terpilih; border `ink` 1,8; bevel 2 `#17153F33` |
| `hero-leader` | `#FFFDF4 → #FFF4DC → #FFEBC4` | kartu pemimpin (`Rina memimpin`); border 2,6; bevel 3 |
| `hero-champion` | `#FFF6A8 → #FFE66D → #FFC93C` | kartu juara; sparkle statis `#FFFFFFB3/#FFFFFF99/#FFFFFFCC`; border 3; bevel 5 |
| `countdown-active` | `#FFE66D → #FFD21F → #FFA61F` | badge angka hitung mundur 44×44; panel banner `#FFFDF4 → #FFF6E2` |
| `countdown-paused` | badge `#E9E4D6`; segmen `#D5D0C2`; ikon `ink-soft` | state `Hitung mundur dihentikan` |
| `card-halo` | `#FFD21F` + border `ink` 2,0 | kartu teratas Discard (mahkota) dan kartu dipindah di Banding |
| `moved-check` | `#7BE32B` + ikon `ink` | badge centang 15×15 di pojok kanan bawah kartu yang dipindah |
| `disabled-surface` | `#EFEAD9 → #E2DCCB`; teks/ikon `#5F5B80`; dashes [5,3] | kesulitan Normal/Hard (`SEGERA`), tombol menu Online |
| `pill-baru / pill-segera / pill-dipilih` | `#FFE66D` / `#FFE66D` / `#7BE32B`; teks `ink` | status ruang tunggu (`BARU`), kesulitan/menu (`SEGERA`), AI (`DIPILIH`) |
| `row-champion` | `#FFE66D66` | sorot baris juara di tabel hasil |
| `score-negative` | `#A10E26` | angka negatif (`danger-ink`); tanda `−` tetap penanda utama |
| `trap-label` | `#A10E26`; teks `ink` | baris Trap/Catatan di tabel skor |

Warna semantik lain memakai token v0.2/v0.3 (`ink`, `ink-soft`, `cream`, `yellow`, `lime`, `blue`/`royal`, `danger-bg`, `danger-ink`, `muted-disabled`, `commit`).

#### Spasi & ukuran

| Bagian | Konstanta |
|---|---|
| Semua layar | viewport 390×844; status chrome 0–28; margin konten 16 (lebar 358); panel utama x=10 (370) atau x=8 (374); grid 4 px |
| Pengaturan menu (Lobby 06/07) | panel 374×794 di (8,28); Audio 350×152 di (12,68); Getaran 350×64 di (12,228); Akun 350×180 di (12,308); Bahasa 350×64 di (12,500); caption auto-save y=586; `Keluar Game` 350×56 di (12,610); brand y=754 |
| Confirm dialog | dialog 334×228 di (28,300); ikon peringatan 28 di (153,18); judul y=52; isi y=82; tombol 136×48 di x=24 & x=174, y=160; scrim 390×844 |
| Lawan AI | panel 370×498 di (10,86); opsi 3p/4p 165×76 di x=16/189, y=60; baris kesulitan 338×64 di y=168/240/312; `Mulai Latihan` 338×56 di panel y=420; info pill 370×44 di (10,602) |
| Room 01 | panel 370×518 di (10,86); field nama 338×52 di (16,14); kartu Buat 338×132 di (16,112); kartu Gabung 338×212 di (16,290); tombol 310×52; info pill 370×44 di (10,622); helper y=682 |
| Ruang Tunggu | kode room 358×92 di (16,84); baris pemain 358×72 di y=224, 304, 384, 464; info pill 358×44 di y=556 (state menunggu); banner hitung mundur 358×64 di y=546; `Siap`/`Batal Siap` 358×60 di y=620; `Keluar Room` 358×50 di y=690; helper y=752 |
| Hasil — header & tab | judul 22 di (16,32); meta 8,8 di y=56; pill penyebab 138×28 di (236,32); tab 114×44 di x=16/136/256, y=74 |
| Hasil — pemimpin | hero 370×64 di (10,126); tabel 370×252 di (10,198) dengan Trap / 370×232 tanpa Trap; `Ajukan Banding` 358×48 di y=462; `Lanjut Match` 358×64 di y=522; `Keluar Match` 190×44 di (100,598); catatan y=654 |
| Hasil — juara | hero 370×148 di (10,126); tabel 370×232 di (10,284); `Ajukan Banding` 358×52 di y=528; `Keluar` 200×48 di (95,592); catatan y=652 |
| Hasil — Explosion | hero 370×64 di (10,126); tabel 370×252 di (10,198); `Lanjut Match` 358×64 di y=470; `Keluar Match` 190×44 di (100,546); catatan y=602 |
| Hasil — Rincian Kartu | chip pemain 85×64 di x=16+i×91, y=126; detail 358×414 di (16,202); grup 156×82 di dalam detail; kartu 42×56; centang 15×15 |
| Hasil — Discard & Deck | panel 358×468 di (16,126); Discard 7 kolom pitch 44 (kartu 64×86) × baris 92; halo teratas 70×92 + mahkota 18×18; divider y=226; Deck 6×3 kartu 42×56, x=35,5+kolom×49, y=258+baris×62 |
| Hasil — Banding | panel sistem 370×168 di (10,86); panel banding 370×190 di (10,264); ringkasan 370×110 di (10,464); `Ajukan Banding` 358×56 di y=590; `Batal` 358×48 di y=658; grup 222×82/112×82 (sistem), 160×82 (banding); halo kartu 48×62; centang 15×15 |
| Target sentuh | semua tombol ≥44; tab 114×44; chip pemain 85×64; opsi AI 165×76; baris kesulitan 338×64; tombol back/close/mute 44×44; kartu grup 42×56 dibungkus area tekan ≥44 |

#### Radius, garis, bevel

- Dialog 24 / border 3 / bevel 5; tombol bahaya 22 / bevel 3; tab 14 / border 2,3 (aktif) atau 1,8 (idle) / bevel 2; hero pemimpin 22 / border 2,6 / bevel 3; hero juara 28 / border 3 / bevel 5; panel hasil 24 / border 2,6 / bevel 3; kotak grup 12 / border 1,8 / bevel 2; banner hitung mundur 20 / border 2,4 / bevel 3; badge angka 22.
- Outline tinta selalu `ink` (#17153F); nada nonaktif memakai `#5F5B80`; garis pemisah `#17153F14`–`#17153F22`.

#### Tipografi

Font tetap `Lilita One` (display/angka), `Nunito` (UI/teks), `JetBrains Mono` (kode room, ID, kode error). Skala v0.2/v0.3 dipakai ulang; ukuran baru v0.4:

- Judul panel/layar: Lilita 21–24; judul dialog Lilita 19; hero pemimpin 19; judul juara 28; angka total juara 40; tab 9,8 ExtraBold/Black; label grup 7,2 Black; deskripsi dialog Nunito 600 9,4 (line 13); caption auto-save 9,2; helper 8,6–8,8; tombol keluar 17 (label) / 12–13,5 (ikon); kode room tetap mono 32; ID mono 10.
- Angka tabel hasil memakai Lilita 9,2; header kolom 5,25 adalah ukuran mock untuk kepadatan; di RN naikkan ke ≥8 sp atau dua baris bila ruang memungkinkan. Label mikro lain di mock (≤9) juga dijadikan ≥11 sp untuk teks bacaan di implementasi.

#### Gerak

| Token | Nilai | Pakai |
|---|---|---|
| `dur-dialog` | 160 ms masuk / 120 ms keluar | confirm popup (scrim fade + dialog scale 0,96→1); reduced motion 0 |
| `dur-tab` | 140 ms | konten tab crossfade; tab indicator berubah instan |
| `dur-countdown-step` | 150 ms | opsional angka badge berpindah (scale 1→1,06→1) per tick; tidak loop, reduced motion 0 |
| `dur-champion` | 240 ms | hero juara masuk (fade/scale 0,97→1, satu kali); bintang statis |
| `dur-reveal` | 240 ms | masuk layar/tab Hasil (v0.3) |
| `dur-press` | 100 ms | tekan tombol |
| `dur-overlay` | 180 ms | panel/overlay (pengaturan, sheet) |
| `dur-toast` | 120 ms | toast error/info satu baris |
| `motion-reduced` | 0 ms | semua transisi instan; hitung mundur tetap berjalan (teks berganti tanpa animasi) |

Tidak ada animasi loop di layar mana pun. Hitung mundur adalah timer server (fungsional), bukan animasi.

### 12.7 Catatan komponen v0.4

#### Pengaturan auto-save & tombol keluar (`Lobby 06/07`, `Meja 07`)

- Panel 374×794 (koordinat 8,28), kartu krem radius 20; `Selesai` dihapus di kedua konteks. Caption `Perubahan tersimpan otomatis di perangkat ini.` (Nunito 600 9,2, `ink-soft`, center) berada di bawah kartu Bahasa pada menu; di `Meja 07` posisi yang sama menggantikan teks lama.
- `Keluar Game` (menu) dan `Keluar Match` (in-game): tombol lebar 350×56, radius 22, gradien bahaya, border tinta 2,5, bevel 3, ikon pintu 16–18 + label putih Lilita 17. `Keluar Akun` login tetap tombol sekunder krem 322×44.
- Pengaturan menu tetap memuat kartu Akun (avatar, nama, ID, edit nama, login/logout) dan Bahasa (Indonesia, pill SEGERA); kartu Room/Match/Riwayat hanya ada di `Meja 07` (data dummy riwayat: Match 1 +12/12, Match 2 +23/35 sekarang).

#### Confirm dialog (`Lobby 09`, `Meja 08`, `Hasil 06`)

- Scrim `#17153F99` full 390×844; dialog 334×228 di (28,300), radius 24, border tinta 3, bevel 5, permukaan krem bergradien; ikon peringatan 28 di tengah atas; judul Lilita 19 center; isi Nunito 600 9,4 center (line 13); dua tombol 136×48 radius 22 di y=160: `Batal` (sekunder, ikon close) dan `Keluar` (bahaya, ikon pintu).
- `Lobby 09` memakai latar `Lobby 06` yang diredupkan; `Meja 08` memakai duplikat `Meja 07` yang diredupkan; `Hasil 06` memakai latar `Hasil 01`. Fokus awal ada di `Batal`; judul/isi diumumkan TalkBack; Batal, tap scrim, atau Back menutup tanpa aksi.

#### Menu button (pembaruan v0.4)

- Spesifikasi v0.3 dipertahankan (358×80/90, radius 22, bevel 4/3, ikon tile 48, judul Lilita 19, subjudul 9,4).
- `Lawan AI` kini varian `secondary` aktif dengan ikon robot + subjudul `Mode latihan (uji coba) · 3 atau 4 pemain`; `Online` tetap `disabled` abu dashed + pill `SEGERA`; `Custom Room` primary; `Pengaturan` secondary.

#### Lawan AI (opsi & baris kesulitan)

- Panel 370×498 di (10,86), radius 32, border 3, bevel 6; judul layar Lilita 21 di x=72; pill `UJI COBA` 104×30 di (270,34).
- Opsi 3 pemain (`Kamu + 2 bot`) dan 4 pemain (`Kamu + 3 bot`) masing-masing 165×76, radius 18; terpilih memakai gradien `#FFF9D1 → #FFE66D`, border 2,6, centang 20×20 hijau limau; tidak terpilih putih + lingkaran kosong 16×16.
- Baris kesulitan 338×64, radius 18, ikon robot 24 di kiri; `Easy` aktif kuning + pill `DIPILIH` (centang); `Normal` dan `Hard` abu dashed, teks `#5F5B80`, pill `SEGERA` (jam). Deskripsi: `Bot acak: tarik, buang, tanpa menyusun combo` / `Segera hadir · bot lebih pintar` / `Segera hadir · bot sulit`.
- Tombol `Mulai Latihan` 338×56 primary + ikon play; info pill 370×44 di (10,602) `Masuk langsung ke Meja tanpa ruang tunggu`; catatan 8,8 di y=662.

#### Ruang Tunggu (baris & banner hitung mundur)

- Baris pemain mengikuti v0.3: 358×72, radius 20, border 2,2, bevel 3; avatar 40; `KAMU` limau; `Siap` limau + centang; `Belum siap` putih + ikon tunggu; baris sendiri ber-halo kuning; status terputus hanya berupa pill + border dashed + ikon colokan (tidak ada label tersambung); slot kosong dashed dengan ikon plus.
- Banner hitung mundur 358×64, radius 20, border 2,4, bevel 3, permukaan krem; badge 44×44 radius 22 berisi angka 5 (atau ikon jeda saat berhenti); judul 12,5 ExtraBold; sub 8,6; lima segmen 7×14 radius 3,5 di kanan. Aktif: badge gradien kuning-oranye, segmen kuning. Jeda: badge `#E9E4D6`, segmen `#D5D0C2`, ikon `pause`, judul `Hitung mundur dihentikan`, sub `Pemain ke-4 bergabung · menunggu Dedi siap`.
- Pemain ke-4 yang baru bergabung memakai pill `BARU` kuning di kanan atas barisnya.

#### Hasil Match — tab, header, hero

- Header: judul `Hasil Match` Lilita 22 di (16,32), meta 8,8 di (16,56), pill penyebab 138×28 di (236,32) (Ceki win limau+centang, Explosion merah muda+peringatan, Game selesai kuning+mahkota), tab `Ringkasan`/`Rincian Kartu`/`Discard & Deck` masing-masing 114×44 radius 14 dengan ikon 14 di kiri label 9,8.
- Hero pemimpin (`Hasil 01/07`) 370×64 di (10,126): avatar 40 di kiri + badge peringkat 20, judul `Rina memimpin` Lilita 19, sub 9, delta 22 di kanan, `Total …` 8,8 di bawah. Hero juara (`Hasil 05`) 370×148 di (10,126): gradien emas, kilau, 4 bintang statis, avatar 64 dengan badge mahkota 28, pill `JUARA`, nama 28, keterangan total/target 9,2, `TOTAL AKHIR` 7,6, angka 40, caption 8,2.
- Tabel skor 370×252 (dengan Trap/Catatan) atau 370×232; 7 kolom angka (Combo, Finisher, Unmatched, Trap, Explosion, Match, Total) + kolom pemain; baris 42; tanda `+`/`−`/`0`; sel negatif `#A10E26`; baris juara disorot `#FFE66D66`; label `Tersalip …` 5,7 di bawah nama; baris Trap/Catatan di divider bawah.

#### Hasil Match — pemilih pemain & kotak grup (`Hasil 02`)

- Pemilih 4 chip 85×64 di x=16+i×91, y=126: avatar 24, nama 10,2 Lilita, total 14 Lilita, delta 7,8; chip terpilih memakai halo kuning 3 px, gradien `#FFF6A8 → #FFD21F`, border 2,4, centang 16×16; chip lain putih, border 1,7, lingkaran kosong 14×14.
- Detail pemain 358×414 di (16,202), radius 24; header avatar 38 + nama 20 + `Peringkat 1 · Match +11 · Total 59` 8,4; heading bagian 7,4 Black `ink-soft` + nilai kanan Lilita 11,5.
- Kotak grup 156×82 radius 12, border 1,8, bevel 2; label 7,2 Black di (10,5); kartu `table` 42×56 di (10+j×44, 17); halo kartu dipindah 48×62 di (cx−3, 14); centang pindah 15×15 radius 7,5 di (cx+27, 61) (pojok kanan bawah kartu, tidak menutupi label).
- Finisher: kotak 156×84; kartu 42×56 + `+5` Lilita 16 + `poin finisher` 7,2. Unmatched: kotak 156×84 dengan `Tidak ada` / `0 kartu`. Explosion: baris 330×46 dengan status `Tidak ada · skor dihitung normal`; varian Explosion menampilkan `−25` dan tanpa pengelompokan.

#### Discard & Deck (`Hasil 03`)

- Panel 358×468 di (16,126), radius 24, border 2,6, bevel 3; heading `Discard · 11` Lilita 14 di (14,10), caption `kiri → kanan · baris atas dulu · teratas 9♣` 7,8 di kanan; kartu `discardrail` 64×86 disusun 7 kolom pitch 44, baris 92; kartu teratas mendapat halo 70×92 kuning + border tinta dan badge mahkota 18×18 di pojok kanan atas.
- Divider y=226; heading `Deck · 18` Lilita 14; caption `sisa kartu · dibuka setelah match`; grid 6×3 kartu `table` 42×56, pitch x=49, y=62; semua kartu menghadap depan dengan rank + simbol suit.
- Catatan di bawah panel: `Semua sisa urutan Discard dan kartu Deck dibuka setelah match selesai.`; tidak ada tombol aksi di tab ini.

#### Ajukan Banding (`Hasil 04`)

- Panel `Susunan sistem` 370×168 di (10,86): dua kotak grup (`Seri +4` berisi 2♠3♠4♠5♠, `Unmatched −2` berisi 5♥5♣), ringkasan `Skor kombo +4 · Unmatched −2 = +2`.
- Panel `Susunan banding` 370×190 di (10,264): pill `DRAF` kuning; kotak `Seri +3` (2♠3♠4♠) dan `Reel +3` (5♠5♥5♣) dengan 5♠ ber-halo + centang 15×15 di pojok kanan bawah; keterangan `5♠ dipindah dari Seri ke Reel`; `Skor usulan: Combo +6`.
- Panel ringkasan 370×110 di (10,464): `SKOR SEKARANG +2` → panah → `SKOR SETELAH BANDING +6`, pill `+4 poin` limau; caption bahwa server menghitung ulang.
- Tombol `Ajukan Banding` 358×56 primary + ikon bendera; `Batal` 358×48 sekunder + ikon close; catatan `Banding hanya mengubah pengelompokan Hand; combo Table tetap.` di y=720.

#### Meja 08 (konfirmasi keluar in-game)

- Duplikat `Meja 07` (background pengaturan in-game) + scrim + dialog `Keluar Match?` yang sama dengan `Hasil 06`; tombol `Keluar Match` di `Meja 07` menjadi pemicunya. Footer duplikat `CEKI! · v0.4`.

### 12.8 Catatan fungsional v0.4 (tidak tampak di FigCraft)

**Pengaturan & keluar**

- **Auto-save:** setiap perubahan slider Musik/Efek suara, tombol mute, switch Getaran, dan field Nama pemain langsung disimpan ke perangkat (AsyncStorage; debounce ≤150 ms) — tidak ada tombol simpan/`Selesai`. Nilai berlaku seketika; kegagalan penyimpanan diberitahukan lewat toast/live region. Semua perubahan tersimpan sebelum pengguna menekan `Keluar Game`.
- **Edit nama:** tombol edit 44×44 mengaktifkan field (maks 20 karakter); validasi sama dengan server (trim, 1–20 karakter, tanpa karakter kontrol; `invalid_name`/`name_taken`); nama dipakai saat join/buat room. `Bahasa` masih nonaktif (`SEGERA`).
- **Keluar Game (menu):** membuka confirm popup (`Lobby 09`); `Keluar` memanggil exit aplikasi (BackHandler Android/native exit); tidak menghapus akun, data, atau pengaturan yang sudah auto-save. `Keluar Akun` tetap logout Google.
- **Keluar Match (in-game):** membuka confirm popup (`Meja 08`); `Keluar` memanggil aksi leave match ke server (seat dilepas atau ditandai terputus sesuai aturan server); pemain kembali ke Ruang Tunggu bila room masih aktif, atau Menu Utama; pada mode AI match lokal dihentikan. Batal/tap scrim/Back menutup dialog tanpa perubahan. Dialog modal menangkap fokus; tidak ada timer.
- **Akun:** default Tamu (`Tamu`, playerId 8 hex mis. `a1b2c3d4`); `Masuk dengan Google` memakai OAuth browser sistem + PKCE; token disimpan di penyimpanan kredensial, tidak pernah masuk view/room/data game; profil login menampilkan nama/email/avatar (Lobby 05/07).

**Lawan AI (mode latihan uji coba)**

- `Lawan AI` di menu membuka `Lobby 08`; `3 pemain` = 1 manusia + 2 bot, `4 pemain` = 1 manusia + 3 bot; default 4 pemain + Easy; `Normal` dan `Hard` belum diimplementasikan (`SEGERA`, tidak bisa dipilih).
- **Bot Easy (sengaja bodoh):** tidak pernah memanggil `table_set`/menyusun combo; pada gilirannya hanya (1) mencoba target Discard acak yang valid — bila server menolak, tidak dipakai; (2) jika tidak ada, `draw_deck`; (3) membuang 1 kartu acak dari Hand. Tidak ada strategi Jago/Explosion. RNG bot harus dapat di-seed untuk test; `Math.random` dilarang di `src/engine`/`src/server` (gunakan `crypto.randomInt` atau RNG test).
- `Mulai Latihan` langsung membuat match lokal tanpa room/kode; skor latihan dicatat lokal untuk sesi latihan dan **tidak** menambah total online. Di Hasil Match mode AI, `Lanjut Match` memulai match baru dengan konfigurasi sama; `Keluar Match` kembali ke menu. Interpretasi ini mengikuti arahan pemilik (“bot tolol tidak bisa mikir”); aturan detail skor/penyimpanan latihan perlu dicatat di PRD/DECISIONS sebelum implementasi.

**Room & Ruang Tunggu (tanpa host, mulai otomatis)**

- `Room 01`: `Buat Room` → server membuat room dan mengembalikan kode unik 4 karakter; langsung ke `Ruang Tunggu` (kode besar + `Salin`). `Gabung` mengirim nama + kode uppercase; valid → `Ruang Tunggu`; error → toast overlay satu baris + border/ikon error pada field. Kode error: `invalid_name`, `name_taken`, `room_full`, `game_in_progress`, `room_not_found` (usulan). Tombol nonaktif selama request. Satu room aktif.
- `Ruang Tunggu`: tidak ada tombol/konsep host di aplikasi pemain. Server memulai match otomatis saat jumlah pemain ≥3 dan semua siap: hitung mundur **5 detik** (sumber waktu server) lalu `match_started` dikirim ke semua klien dan semua masuk Meja.
- **Pemain ke-4 saat hitung mundur:** timer dibatalkan/dihentikan (state jeda, `Ruang Tunggu 03`); hitung mundur hanya dimulai lagi dari 5 detik setelah pemain ke-4 menekan `Siap` dan semua pemain masih siap. Jika ada yang `Batal Siap` atau terputus saat hitung mundur, timer berhenti dan menunggu semua siap lagi. Jika pemain ke-4 masuk setelah match mulai, server menolak (`room_full`/`game_in_progress`).
- Status terputus berasal dari SSE; pemain tanpa koneksi > `LOBBY_DISCONNECT_MS` dihapus dari daftar; reconnect sebelum batas tetap di room. Komposisi baris: 2 pemain = 2 baris + 2 slot kosong; 3 pemain = 3 baris + 1 slot kosong; 4 pemain = 4 baris. `Salin` menyalin kode ke clipboard; `Keluar Room` memanggil leave.

**Hasil Match**

- **Pemimpin vs juara:** selama total tertinggi < `TARGET_SCORE` (100) setelah Overtaken, peringkat 1 hanya “memimpin” — tidak ada perayaan, tombol `Lanjut Match` tersedia (lebih besar dari `Keluar Match`). Bila total tertinggi ≥100, game selesai: juara = peringkat tertinggi (PRD 6.11), halaman Akhir Game tidak ada lagi, hero emas + bintang statis dirayakan di `Hasil 05`, dan hanya `Ajukan Banding` + `Keluar` (confirm) yang tersedia; `Lanjut Match` tidak ditampilkan.
- **Sumber angka:** semua skor/delta/total/peringkat/Overtaken berasal dari server (diturunkan dari log); klien hanya memformat tanda `+`/`−`, warna negatif, dan label `Tersalip …`. Tiga penyebab match memakai layar yang sama: `Ceki win`, `Explosion`, `Deck habis` (tanpa Finisher). Varian Explosion (`Hasil 07`) menampilkan Budi −25 dan pemain lain 0, tanpa Banding.
- **Tab Ringkasan:**hero pemimpin/juara, 7 kolom skor, baris Trap/Catatan; tabel tidak di-scroll horizontal.
- **Tab Rincian Kartu:** pemilih pemain (4 chip) mengganti detail; tiap pemain menampilkan Combo Terbuka (Table) per grup, Combo di Tangan, Finisher, Unmatched (jumlah kartu), dan Explosion. Data Hand akhir hanya dikirim setelah match selesai; Explosion tidak dikelompokkan. Semua kelompok dapat diakses lewat tab + pemilih pemain (tidak harus satu layar).
- **Tab Discard & Deck:** menampilkan seluruh urutan Discard (sudah publik sejak awal sesuai F13.1) dan seluruh sisa urutan Deck yang **baru dikirim/dibuka setelah match selesai** (pengecualian F13.2 yang perlu dicatat di PRD). Urutan tampil kiri→kanan, baris atas dulu, kartu teratas diberi mahkota; semua kartu Deck menghadap depan. Tidak ada aksi tulis di tab ini.
- **Ajukan Banding:** khusus pengelompokan Hand akhir (combo di tangan vs unmatched); combo Table final tidak berubah. Contoh: Hand 2♠3♠4♠5♠5♥5♣; sistem mengelompokkan 5♠ ke Seri (+4) + 5♥5♣ unmatched (−2) = +2; banding memindahkan 5♠ ke Reel 5♠5♥5♣ sehingga Seri +3 + Reel +3 = +6 (selisih +4). Interaksi: pilih kartu/grup lalu pindahkan ke grup baru/target; susunan usulan harus memakai kartu Hand yang sama, disjoint, tiap grup combo valid. Server memvalidasi: jika valid, skor match, peringkat, Overtaken, total, dan status akhir game dihitung ulang, semua klien menerima hasil baru; jika tidak valid → toast error dan skor tetap. Usulan batas: satu banding per pemain per match (keputusan pemilik). Banding tidak tersedia untuk Explosion. **Catatan aturan:** contoh layar adalah skenario koreksi pengelompokan; PRD 6.10 mewajibkan server memilih pengelompokan dengan poin tercakup tertinggi (maka susunan +6 seharusnya sudah dipilih sistem), sehingga definisi kasus valid banding perlu diputuskan pemilik (lihat 12.12 butir 5).
- **Keluar dari Hasil:** `Keluar Match` (`Hasil 01/07`) dan `Keluar` (`Hasil 05`) membuka confirm popup `Hasil 06`; setelah dikonfirmasi panggil leave/exit match, kembali ke Ruang Tunggu atau Menu; server mereset ruang tunggu bila game selesai.
- **Perayaan:** hero emas + bintang statis; animasi masuk 240 ms fade/scale (reduced motion instan); haptic/audio perayaan menyusul (aset belum ada). Jika banding menurunkan juara hingga total <100, server menilai ulang status game; UI harus menampilkan `Lanjut Match` kembali — aturan ini perlu konfirmasi pemilik.
- **Motion/audio/haptic yang tidak tampak di FigCraft:** durasi `dur-dialog`, `dur-tab`, `dur-countdown-step`, `dur-champion`, `dur-reveal`, `dur-overlay`, `dur-press`, `dur-toast` ada di 12.6; semuanya nol saat reduced motion. Preferensi audio (musik/efek, mute) dan getaran disimpan auto-save dan berlaku langsung; aset audio/haptic belum disiapkan dan belum diimplementasikan.

**Error, status, dan fokus**

- Error server selalu tampil sebagai toast overlay satu baris dekat aksi (bukan modal, bukan ruang khusus), dengan ikon + teks dan live region; hilang saat aksi berikutnya. Confirm modal hanya untuk aksi keluar yang disengaja.
- Status non-blokir: Ceki/terputus/SEGERA/BARU/`Siap`/`Belum siap` memakai ikon + teks/bentuk, bukan warna saja. Saat koneksi putus di Meja, banner `Terputus, menyambung ulang` tetap informasi (v0.2).
- Server tidak mengirim informasi tersembunyi saat permainan: Hand pemain lain sebelum match selesai, urutan Deck selama permainan, K(pemain), pasangan Jago, `sessionId`, kunci host — sesuai F13; satu pengecualian baru yang diusulkan: urutan sisa Deck dibuka khusus setelah match selesai untuk tab `Discard & Deck`.

### 12.9 Aksesibilitas & kepatuhan PRD/STYLE v0.4

- **Target sentuh:** semua tombol ≥44×44; tab 114×44; chip pemain 85×64; opsi AI 165×76; baris kesulitan 338×64; tombol back/close/mute 44×44; kartu grup 42×56 dibungkus area tekan ≥44. Tidak ada hover.
- **Fokus & screen reader:** ring emas 3 px; urutan fokus atas→bawah; modal confirm menangkap fokus dan mengembalikannya ke pemicu; `Batal` adalah fokus awal; TalkBack mengumumkan judul + isi dialog, status Siap/Belum siap/Terputus, perubahan tab, dan ringkasan skor per pemain; hitung mundur diumumkan sopan tanpa memotong setiap detik.
- **Penanda kedua:** `SEGERA` dan `DIPILIH` memakai ikon + teks; `BARU` teks; pemimpin vs juara dibedakan teks (`memimpin` vs `Juara!` + mahkota) dan bentuk hero; `+`/`−`/`0` selalu ada; `Tersalip` teks di bawah nama; ikon peringatan + judul pada dialog; ikon pintu + teks pada tombol bahaya.
- **Kontras (dihitung WCAG 2.1):** teks putih di `#D52138` 5,12:1 dan di `#B1102A` 7,05:1; `ink` di `#FFF6A8` 15,63:1, `#FFE66D` 13,81:1, `#FFC93C` 11,25:1, `#FFD21F` 11,92:1, `#7BE32B` 10,58:1, `#FFA61F` 8,82:1; `ink-soft` di `#FFFDF4` 6,57:1, `#FFF6E2` 6,23:1, `#FFEFD1` 5,9:1, `#E9E4D6` 5,27:1; `#5F5B80` di `#EFEAD9` 5,29:1 dan `#E2DCCB` 4,65:1; `#A10E26` di `#FFE3E6` 6,67:1; putih di `#C4162E` 6,0:1. `#5A5785` di `#D5D0C2` 4,35:1 hanya untuk ikon/segmen non-teks, bukan teks.
- **Kartu terbaca:** kartu terkecil 42×56 dengan rank 14,5 (10 memakai 12,5) dan simbol suit 11; suit selalu simbol ♠ ♥ ♦ ♣ + warna; tidak ada dekorasi yang menutupi rank/suit; kartu Hand akhir, Deck, Table, Discard memakai ukuran yang sama.
- **Tanpa petunjuk permainan:** tidak ada sorotan kartu Discard yang bisa diambil, Jago, combo, K(pemain), atau Explosion di Meja; banding hanya menampilkan pengelompokan Hand akhir yang sudah terbuka setelah match selesai; Mahkota hanya menandai kartu teratas Discard di layar Hasil, bukan petunjuk saat bermain.
- **Gerak minimal:** durasi token 0 ms saat reduced motion; tidak ada animasi loop; hitung mundur tetap berjalan secara logis walau animasi dimatikan.
- **Non-blokir:** error/status memakai toast overlay atau banner informasi; tidak ada modal yang menutupi layar kecuali confirm aksi keluar yang disengaja.

### 12.10 Arsip & hal yang tidak diubah

- Halaman tidak dihapus permanen: `Arsip — v0.1` (9 frame), `Arsip — Lobby & Hasil v0.3` (20 frame, termasuk layar `Akhir Game`, tombol host, tombol `Selesai` di Lobby 06/07). Salinan mandiri: `design/arsip/ceki-mobile-v0.1.figcraft` dan `design/arsip/ceki-mobile-v0.3.figcraft`; salinan v0.3 tetap memuat `Meja 07` lama dengan tombol `Selesai` (node 3604) dan footer `CEKI! · v0.2`.
- Komponen v0.4 yang diganti tetap tersimpan: tombol `Selesai` (arsip v0.3), kartu `Akhir Game` (arsip v0.3), komponen host (v0.1/v0.2/v0.3), teks pengaturan lama di arsip. Tidak ada penghapusan permanen.
- `Meja 07` di halaman `Meja v0.2 — Style Guide & Layar` hanya diperbarui sesuai v0.4 (tanpa `Selesai`, tambah `Keluar Match`, teks auto-save, footer `CEKI! · v0.4`); komponen Meja lain tidak diubah.
- Tidak diubah: `PRD.md`, `STYLE.md`, `AGENTS.md`, `DECISIONS.md`, `PROGRESS.md`; tidak ada commit baru pada sesi desain ini. Tidak ada fitur “Nanti” yang didesain.

### 12.11 Verifikasi v0.4

Dijalankan pada sesi ini (2026-12-22, `figcraft-cli 0.21.0`, Linux):

- Generator headless: `python3 /tmp/ceki-v4/build_v4.py` → 2.331 perintah (halaman v0.4 + Lobby 09 + 10 panel anotasi); `figcraft-cli run /tmp/ceki-v4/v4_test.json --in /tmp/ceki-mobile-pre-v04.figcraft --out /tmp/v04_stage.figcraft` → exit 0. Post-pass `post_v4.py` menduplikasi `Meja 07` → `Meja 08` (node 7539) + overlay dialog; `finalize.json` merapikan nama layer footer; `fix_rt.json` dan `fix_state07.json` memperbaiki dua teks anotasi. Hasil akhir disalin ke `design/ceki-mobile.figcraft`.
- `figcraft-cli info design/ceki-mobile.figcraft --json` → 4 halaman: `Arsip — v0.1` (9 frame, 1.438 node), `Meja v0.2 — Style Guide & Layar` (16 frame, 2.296 node), `Arsip — Lobby & Hasil v0.3` (20 frame, 1.471 node), `Lobby & Hasil — v0.4` (31 frame top-level: 21 layar + 10 anotasi, 2.446 node); total 7.655 node, 33 variable, `missingFonts: []`, `notes: []`.
- `figcraft-cli export design/ceki-mobile.figcraft --page 'Lobby & Hasil — v0.4' --scale 1 -o /tmp/v4verify` → 31 PNG berhasil, exit 0, tanpa peringatan drop.
- Inspeksi visual 2× frame v0.4: seluruh layar (Lobby 01–09, Room 01, Ruang Tunggu 01–03, Hasil 01–07, Meja 08) dan anotasi. Diperiksa khusus: `Lobby 09` dan `Meja 08` (dialog + scrim pas, tombol 48), `Hasil 04` (centang pindah pindah ke pojok kanan bawah kartu, tidak menutupi label `Reel +3`), `Hasil 03` (Deck · 18, grid 6×3 pas di panel), `Hasil 05` (hero juara + tombol tanpa Lanjut), `Lobby 08` (pilihan 3p/4p + Easy/Normal/Hard).
- `design.audit` (scope document, limit 100000) → `ok: true`, `score: 0.0`, `nodes: 7.655`, `truncated: false`, `counts: {high: 18, medium: 1.849, low: 7.245}`, `unchecked: [{layers: 235, reason: measure-cap, rule: layout.clipped}]`, `framesUnmeasured: 235`. Seluruh 18 temuan `high` adalah `color.gradient-text` pada wordmark `CEKI!` (gaya 3D yang disengaja, tersebar di seluruh halaman); `color.contrast` 0 temuan; `layout.clipped` 0 temuan. Temuan medium/low didominasi aturan ilustrasi mock (`token.hardcoded-color`, `color.border-opacity`, `type.too-small`, `radius.off-scale`, `color.colored-shadow`, `spacing.off-grid`). Audit tidak dipakai sebagai gate; 235 layer tidak terukur untuk `layout.clipped` karena measure-cap (bukan berarti lolos tanpa cek — dicek visual lewat export).
- Kontras nilai baru v0.4 dihitung manual dengan rumus WCAG 2.1 (lihat 12.9); semua pasangan teks/latar utama ≥ 4,5:1.

**Belum diverifikasi / belum dikerjakan:**

- Belum ada implementasi React Native; belum diuji di perangkat Android nyata (safe area, rendering Lilita/Nunito/JetBrains Mono, TalkBack, fokus switch/keyboard, target sentuh fisik, text scaling).
- Backend create/join room dengan kode, auto-start/countdown server, leave match, payload Deck setelah match, banding (validasi + hitung ulang), bot AI lokal, dan OAuth Google belum ada di repo/server; semua masih usulan kontrak di 12.12.
- Animasi, audio, haptic, toast, dan transisi hanya token/spesifikasi di dokumen; belum dibuat prototipe Motion FigCraft dan belum ada aset audio.
- Layar host system terpisah, fitur Online, Normal/Hard, riwayat skor nyata, multi-room, chat, penonton, dan rank/Elo tidak didesain (di luar lingkup v0.4).
- `PRD.md`, `STYLE.md`, `AGENTS.md`, `DECISIONS.md`, `PROGRESS.md` tidak diubah.

### 12.12 Usulan perubahan dokumen & konflik yang perlu keputusan pemilik

1. **Host diarsipkan vs PRD F2/F11/F14/6.12/6.13.** PRD masih mewajibkan peran host, tombol Mulai/Kick, Lewati giliran, Lepas kursi, Batalkan game, dan host memulai match. v0.4 menghapus semua kontrol host dari aplikasi pemain dan menggantinya dengan auto-start ≥3 siap + hitung mundur 5 detik; host system terpisah diasumsikan. Perlu pembaruan PRD (dan keputusan nasib F11/AFK pada host system).
2. **API room & auto-start.** PRD 8.4 belum mendefinisikan create/join room dengan kode, auto-start/countdown, atau leave match. Usulan endpoint: `POST /api/room/create {name}` → `{roomCode}`, `POST /api/room/join {name, roomCode}`, `POST /api/lobby/ready {ready}`, `POST /api/lobby/leave`, `POST /api/game/leave` (`leave match`), `POST /api/game/banding` (usulan di bawah), plus event SSE `lobby_countdown`/`lobby_countdown_cancelled`/`match_started`. Usulan kode error: `room_not_found`, `countdown_cancelled`/`not_enough_ready`, `banding_invalid`, `banding_used`. Perlu dicatat di DECISIONS setelah disetujui.
3. **Hasil Match & hapusnya layar Akhir Game.** PRD F10.3/F10.4/F14.3 menyebut layar akhir game dan tombol `Match berikutnya`/`Kembali ke ruang tunggu` hanya untuk host. v0.4: `Lanjut Match` dapat dipakai pemain biasa, tidak ada host; layar Akhir Game dihapus dan perayaan pindah ke `Hasil 05`. Perlu pembaruan F10/F14 dan definisi siapa yang boleh memicu match berikutnya.
4. **F13 informasi tersembunyi vs Deck dibuka setelah match.** F13.2 melarang urutan Deck dikirim ke klien. v0.4 membuka seluruh sisa urutan Deck (dan menampilkan ulang seluruh Discard) di tab `Discard & Deck` **hanya setelah match selesai**. Perlu pengecualian eksplisit di PRD F13 dan perubahan payload `views.ts` pasca-match; selama match tetap rahasia.
5. **Ajukan Banding adalah fitur baru (tidak ada di PRD 6.9–6.11).** Perlu aturan resmi: kartu mana yang boleh dipindah (hanya pengelompokan Hand akhir? Table tetap?), validasi grup (disjoint, combo valid, Seri/Reel mengikuti 6.3), urutan hitung ulang (skor match → peringkat → Overtaken → total → status akhir game), batas jumlah banding (usulan: 1 per pemain per match), siapa yang boleh mengajukan (semua pemain kecuali Explosion?), apakah banding dapat mengubah juara/≥100 dan bagaimana bila juara turun <100 (tombol `Lanjut Match` muncul lagi?), serta apakah banding dicatat sebagai event log/`banding` dan memengaruhi audit. Perlu dicatat: contoh di `Hasil 04` (sistem +2 → +6) adalah skenario koreksi bila sistem salah mengelompokkan; PRD 6.10 saat ini mewajibkan pengelompokan optimal, sehingga jika server selalu optimal banding tidak akan mengubah skor. Putuskan apakah banding untuk koreksi bug/edge case atau pemain boleh memilih pengelompokan alternatif (mis. yang setara).
6. **Mode Lawan AI & bot.** PRD Non-goals/Nanti melarang bot; v0.4 membuka `Lawan AI` sebagai mode latihan uji coba (hanya Easy; Normal/Hard SEGERA). Perlu catatan PRD tentang bot latihan, perilaku bot (random, tanpa combo), RNG test-able tanpa `Math.random`, penyimpanan skor latihan lokal (tidak memengaruhi total online), dan akses tanpa room/kode.
7. **Login/akun, OAuth, dan pengaturan.** PRD Non-goals melarang login/akun/OAuth; v0.3/v0.4 memakai tamu default + Login Google opsional. Perlu keputusan: penyimpanan token di credential store, endpoint verifikasi token/OAuth di server (atau klien saja), dan pencatatan pengecualian jaringan keluar. Auto-save pengaturan (AsyncStorage, tanpa tombol Selesai) dan pemisahan pengaturan menu vs in-game (menu tanpa Room/Riwayat) perlu dicatat di PRD F14. Penggantian nama pemain dan ID publik juga perlu sinkron dengan 5.6.
8. **Target perangkat & token.** PRD/STYLE masih menyebut target desktop 1280 px dan token `src/client/styles/tokens.css`; sesi desain ini mengabaikan batas desktop dan menargetkan Android portrait 390×844 (React Native). Perlu pembaruan PRD/STYLE/AGENTS untuk target RN, modul token RN (mis. `src/mobile/theme/tokens.ts`), dan daftar layar mobile; desain web lama tetap sebagai arsip.
9. **Riwayat skor dummy & data lokal.** `Meja 07` masih menampilkan riwayat skor dummy (Match 1 +12/12, Match 2 +23/35). Perlu definisi produk apakah riwayat disimpan lokal setelah match, sumber datanya, dan apakah skor latihan AI masuk riwayat (saat ini diusulkan tidak).
10. **Error/toast & konfirmasi.** v0.4 memakai toast overlay satu baris untuk error dan confirm modal untuk aksi keluar. Perlu konsistensi kode error baru (`room_not_found`, `banding_invalid`, `countdown_cancelled`, dll.) dengan tabel PRD 8.4/C.
11. **Salinan UI.** Beberapa teks masih mencampur istilah (`Ceki win`, `Deck`, `match`) — sudah mengikuti PRD; bila ingin konsisten bahasa Indonesia penuh, perlu keputusan i18n. Semua teks tetap dikumpulkan di modul i18n saat implementasi.

**Usulan keputusan pemilik yang memblokir implementasi v0.4:** (a) aturan banding (batas 1×, pengaruh ke juara/≥100, event log); (b) izin PRD untuk membuka urutan Deck setelah match; (c) siapa yang boleh memicu `Lanjut Match` tanpa host; (d) definisi bot latihan & penyimpanan skor lokal; (e) kontrak API room/countdown/leave/banding; (f) target React Native resmi menggantikan web 1280 px di PRD/STYLE/AGENTS.

---

## 13. Spesifikasi aktif v0.5 — Fase Ambil Jago Manual & Sheet Susun (2026-12-22)

Status: **dieksekusi di FigCraft**. Halaman baru `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (14 frame top-level: 10 layar + 4 anotasi, 2.043 node) ada di `design/ceki-mobile.figcraft`. Halaman `Meja v0.2 — Style Guide & Layar` (16 frame, 2.296 node) tetap; frame `Meja 01–03` alur lama di sana sudah berprefix `Arsip —`, sedangkan `Meja 04–07` tetap berlaku. Halaman `Lobby & Hasil — v0.4` (2.446 node), `Arsip — Lobby & Hasil v0.3` (1.471 node), dan `Arsip — v0.1` (1.438 node) tidak diubah. Total berkas: **9.699 node, 5 halaman, 33 variable koleksi `Ceki Mobile`, `missingFonts: []`, `notes: []`**.

**Cara membaca:** 13.4 memisahkan **Tampil (Desain)** vs **Fungsional (Tidak Tampak di FigCraft)**; 13.8 memuat aturan fungsional/API yang tidak bisa digambar.

### 13.1 Ringkasan keputusan v0.5

1. **Hapus hold-drag kartu terpilih dari Hand Meja.** Di Meja tidak ada lagi menyeret kartu terpilih ke TableBar. Kartu Hand di Fase Ambil hanya bisa dipilih (hold untuk masuk mode pilih + tap toggle) untuk mendeklarasikan pasangan Jago. `TableBar` kembali menjadi ringkasan 4 kursi, bukan zona drop.
2. **Jago dipilih manual; server tetap wasit.** Syarat ambil Discard tidak dicari otomatis oleh UI. Pemain memilih sendiri 2 kartu Jago di Hand, lalu double-tap target Discard (atau 1 tap bila sudah tertarget). Permintaan `draw_discard` membawa target + 2 id kartu Jago yang dideklarasikan; server memvalidasi aturan 6.4. Bila valid → target + semua kartu di atasnya masuk Hand, fase `arrange`, **Sheet Susun** terbuka. Bila tidak valid → toast error satu baris, state tidak berubah, pilihan tetap.
3. **Sheet Susun modal sebagai pengganti area kerja di meja.** Setelah ambil Discard valid, Sheet Susun menutup Meja dan tidak bisa ditinggalkan sampai selesai (tanpa tombol tutup; Back diabaikan; Settings/Deck/Table tidak dapat dibuka). Di dalam sheet: tap untuk memilih kartu, hold-drag kartu terpilih ke **Combo Sementara** untuk menurunkan combo, drag tile combo kembali ke Hand untuk menarik kembali, serta sort manual/otomatis tetap di dalam sheet.
4. **Tanda asal kartu yang tidak bisa dilupakan.** Di sheet, kartu diberi tanda yang berbeda: **JAGO** (2 kartu yang dipilih sebelum ambil), **TARGET** (kartu Discard yang di-double-tap), **IKUT** (kartu di atas target yang ikut terambil). Tanda menempel pada identitas kartu, ikut terbawa saat sort dan saat kartu diturunkan ke Combo Sementara. Legenda JAGO/TARGET/IKUT selalu tampil di header sheet.
5. **Selesai & buang hanya dengan 1 kartu terpilih.** Tombol bawah hanya aktif bila tepat 1 kartu Hand terpilih; labelnya `Selesai & buang <kartu>` (di mock: `Selesai & buang K♥`). Server memeriksa penguncian 6.5: target T harus berada di salah satu group pending dan group itu memuat kedua kartu minimal satu pasangan Jago dari Hand awal turn. Gagal → `lock_violated` + toast `Jago & target harus turun dulu`, sheet tetap terbuka.
6. **Kapasitas ekstrem ditangani.** Sheet memakai grid adaptif: ≤10 kartu → mode nyaman 5 kolom × 2 baris, kartu 60×84 (10 slot); 11–34 kartu → mode padat 7 kolom × 5 baris, kartu 44×60 (35 slot, cukup untuk 34 kartu) tanpa scroll horizontal. Combo Sementara menampung sampai 11 combo (2 kolom, scroll vertikal internal) — 34 kartu maksimum dapat menjadi 11 combo × 3 kartu (33 kartu) + 1 kartu untuk dibuang.
7. **Tanda dan validasi tidak saling mengunci.** Tanda hanya membantu pemain mengingat asal kartu; validasi tetap di server. Pemain boleh menambah kartu lain (mis. sisa kartu di atas target yang menemukan combo dengan Jago/target) ke dalam group selama combo valid dan aturan 6.3 terpenuhi.
8. **Arsip alur lama.** Frame `Meja 01–03` v0.2 dan tiga anotasinya tidak dihapus, hanya diberi prefix `Arsip —` di halaman `Meja v0.2`. `Meja 04–07` v0.2 (giliran orang lain, koneksi putus, Table overlay, Pengaturan) tetap dipakai; `Meja 07` sudah diperbarui v0.4 dan `Meja 08` konfirmasi keluar ada di halaman v0.4.

### 13.2 Frame v0.5 dan pemetaan alur contoh

Daftar lengkap frame + ID ada di bagian 1 (`### Frame Meja v0.5 — Ambil Jago Manual & Sheet Susun di FigCraft`). Pemetaan contoh pemilik ke frame:

| Langkah contoh | Frame | Yang terlihat |
|---|---|---|
| 1. Giliran mulai: Hand 4♥5♥K♥Q♥7♠8♠9♠; Discard berakhir 6♥ lalu 3♥ | `Meja 01` (7660) | Hand 7 kartu, Discard 11 kartu, top 3♥ bermahkota, belum ada target/Jago |
| 2. Double-tap 6♥ tanpa Jago → tidak valid | `Meja 02` (7895) | Toast error "Pilih 2 kartu Jago di tangan dulu"; 6♥ tetap tertarget; tidak ada sheet |
| 2–5. Hold 4♥ → mode select; tap 5♥; target 6♥ siap | `Meja 03` (8141) | 4♥5♥ terangkat + ring/centang + pill `2 Jago`; chip `Target: 6♥` |
| 6–8. Sheet terbuka; tanda 4♥5♥ JAGO, 6♥ TARGET, 3♥ IKUT; tap untuk memilih | `Meja 04` (8391) | Sheet modal, legenda + catatan `Wajib turun: Jago + Target`, Hand 9 kartu 60×84, Combo Sementara 0/11 |
| 10–11. Pilih 7♠8♠9♠ lalu hold-drag ke Combo Sementara | `Meja 05` (8519) | Ghost 3 kartu di area Combo Sementara, border kuning dashed `Lepas untuk menurunkan`, pill `3 dipilih` |
| 9–10. Pilih K saja / hanya 7♠8♠9♠ yang turun lalu Selesai → ditolak | `Meja 06` (8673) | Combo Sementara Seri 7♠8♠9♠ (+3), K♥ terpilih, tombol `Selesai & buang K♥`, toast `Jago & target harus turun dulu` |
| 11–12. Turunkan 4♥5♥+6♥+3♥ sebagai Seri 3♥4♥5♥6♥; pilih K♥; `Selesai & buang K♥` | `Meja 07` (8813) | Combo Sementara Seri 7♠8♠9♠ (+3) + Seri 3♥4♥5♥6♥ (+4) dengan ikon tanda; legenda `Jago + target turun`; tombol aktif |
| 13–14. Kembali ke Meja; giliran berikutnya | `Meja 08` (8948) | Topbar `Giliran Rina · fase ambil`, Rina disorot; Hand Kamu Q♥ (KARTU 1); TableBar Kamu 2 combo; Discard 10 dengan K♥ teratas |
| Kondisi terburuk A — 34 kartu di tangan | `Meja 09` (9158) | Mode padat 7×5 kartu 44×60; 34 kartu dalam 35 slot; Combo Sementara 0/11; tombol disabled |
| Kondisi terburuk B — 11 combo × 3 kartu + 1 buang | `Meja 10` (9384) | Combo Sementara 11/11 (2 kolom, scroll internal, scrollbar); 1 kartu K♥ terpilih; tombol `Selesai & buang K♥` aktif |

Catatan contoh: langkah 7 pemilik menyebut “kartu 6, dan 10”, sedangkan langkah 11 menyebut “3 selaku kartu diatas target”; desain memakai **3♥ sebagai kartu di atas target 6♥** (kartu `IKUT`). Jika yang dimaksud 10, tanda dan mekanismenya sama. Langkah 14 “giliran player dimulai” ditafsirkan sebagai giliran **berikutnya** (Rina) karena Discard mengakhiri turn sesuai PRD 6.5/6.8; `Meja 08` menggambarkan konsekuensi itu.

### 13.3 Ringkasan aturan yang berubah

1. UI tidak lagi menganggap target Discard valid otomatis: pemain mendeklarasikan 2 kartu Jago di Hand; server tetap memvalidasi aturan 6.4.
2. Hold-drag kartu terpilih dari Hand Meja ke TableBar dihapus; seluruh penyusunan combo dan sort dilakukan di Sheet Susun.
3. Tanda JAGO/TARGET/IKUT melekat pada identitas kartu dan terbawa ke Combo Sementara.
4. Tombol `Selesai & buang` hanya aktif saat tepat 1 kartu Hand terpilih; penguncian 6.5 tetap divalidasi server.
5. Kapasitas ekstrem (34 kartu; 11 combo × 3 kartu) ditangani grid adaptif 60×84/44×60 dan scroll internal Combo Sementara.

### 13.4 Pemisahan Desain (tergambar) vs Fungsional (tidak tergambar) — v0.5

| Fitur | Desain — tampak di FigCraft | Fungsional — tidak tampak di FigCraft |
|---|---|---|
| Fase Ambil (`Meja 01–03`) | Hand 7 kartu 64×94, target ring + chip, selected ring/centang + pill `2 Jago`, toast error dekat aksi, TableBar ringkasan | Hold 180–250 ms untuk mode pilih; tap toggle; 0 terpilih keluar mode; maksimal 2 kartu Jago di Fase Ambil; tidak ada drag terpilih dari Hand Meja; TabBar bukan zona drop |
| Ambil Discard | Double-tap 6♥ tanpa Jago → frame `Meja 02`; setelah 4♥5♥ dipilih → `Meja 03` | Target terpilih: tap pertama memilih, tap pada kartu sama mengirim `draw_discard`; bila sudah tertarget cukup 1 tap. Klien tidak menilai validitas; server memeriksa 6.4 terhadap pasangan Jago yang dideklarasikan; valid → sheet terbuka; tidak valid → toast + state tetap |
| Sheet Susun (`Meja 04–07`, `09–10`) | Sheet modal cream mulai y=28, handle, header `Susun & Buang`, pill `FASE SUSUN` + `HARUS SELESAI`, legenda, Combo Sementara royal blue, grid Hand, tombol selesai | Modal tanpa tombol tutup; Back/gesture ditolak; Settings/Deck/Table tidak dapat dibuka; state sheet dipulihkan saat reconnect/restore bila giliran sendiri masih `arrange` |
| Tanda Jago/Target/Ikut | Strip bawah kartu Hand (ikon + teks) dan ikon pojok kartu pada tile combo; legenda di header; catatan `Wajib turun` / pill `Jago + target turun` | Tanda melekat pada identitas kartu: JAGO = id yang dipilih sebelum ambil; TARGET = id target; IKUT = id kartu di atas target yang ikut terambil. Ikut terbawa sort dan pindah ke Combo Sementara; dipakai untuk membantu pemain, bukan validasi |
| Tap pilih di sheet | Kartu terpilih memakai halo kuning + centang hijau; pill `N dipilih` di header Hand | Tap = toggle pilih; boleh banyak untuk membentuk combo; pilihan tidak mengubah state server sampai di-drop |
| Drag combo | `Meja 05`: ghost 3 kartu di area Combo Sementara, panel border kuning dashed, label `Lepas untuk menurunkan`; `Meja 06/07`: tile combo | Hold-drag kartu terpilih ke Combo Sementara → kirim `table_set` pending + grup baru; server memvalidasi combo/Seri aktif/kartu; valid → tile tampil, pilihan bersih; invalid → kartu mental ke Hand + toast, pilihan tetap. Drag tile kembali ke Hand → `table_set` tanpa grup itu (tarik kembali) |
| Combo Sementara | Panel 2 kolom tile combo (166×80 untuk 3 kartu; membungkus 4 kartu/baris untuk combo panjang), placeholder dashed, scrollbar, counter `0/11`–`11/11` | Pending hanya milik sendiri, tidak dikirim ke pemain lain (aturan pemilik; PRD 6.5 menyebut pending tampil semua — perlu pembaruan). Sampai 11 combo; tile panjang (Seri 9 kartu) membungkus baris dan menambah tinggi tile; scroll vertikal internal |
| Sort manual/auto di sheet | Tombol `Urut nilai` 82×44 di header Hand; grid kartu rapi | Auto-sort: tap urut nilai 2→…→10→J→Q→K→A; tap lagi urut simbol ♠→♦→♣→♥; tap lagi kembali nilai; label menunjukkan kriteria berikutnya. Manual: hold-drag kartu **tidak terpilih** ke slot Hand lain (drop indicator); kartu baru selalu di ujung kanan. Sort hanya urutan tampilan, tidak mengirim event |
| Selesai & buang | Tombol disabled dashed `Pilih 1 kartu untuk dibuang` (0 atau >1 dipilih); tombol primary `Selesai & buang K♥` saat tepat 1 dipilih; toast error di atas tombol (`Meja 06`) | Tombol hanya aktif saat tepat 1 kartu Hand terpilih. Menekan mengirim `discard`; server memeriksa lock 6.5 (`lock_violated`); gagal → toast + sheet tetap; valid → pending difinalkan, kartu dibuang, cek Explosion lalu Ceki win, giliran pindah; sheet tutup; bila match berakhir → Hasil Match v0.4 |
| Kembali ke Meja | `Meja 08`: Meja giliran Rina, Hand Q♥, TableBar Kamu 2, Discard 10 top K♥ | Setelah discard valid, server memfinalkan pending dan menghitung skor; Meja menampilkan giliran berikutnya. Contoh: 3♥4♥5♥6♥ + 7♠8♠9♠ menjadi Table final (2 combo), K♥ dibuang, sisa Q♥ |
| 34 kartu & 11 combo | `Meja 09`: grid padat 7×5 kartu 44×60 penuh 34 kartu; `Meja 10`: 11 tile combo (2 kolom, gulir) + 1 kartu terpilih | Ambang kepadatan: ≤10 kartu → 5×2 kartu 60×84 (10 slot); >10 → 7×5 kartu 44×60 (35 slot). 34 kartu tidak butuh scroll; Combo Sementara scroll internal untuk >baris terlihat. Server tetap membatasi Hand/Explosion 6.6 |

**Yang tidak digambar di FigCraft dan tidak boleh dianggap sudah ada:** implementasi React Native, perubahan API `draw_discard`/`table_set`/view metadata tanda, backend validasi Jago manual, drag-and-drop nyata, scroll internal, TalkBack/haptic/audio, prototipe Motion, pengujian perangkat.

### 13.5 Keputusan visual v0.5

- **Meja bersih dari drag tersembunyi.** Tray Hand tetap 370×162; di Fase Ambil kartu hanya dipilih (terangkat 10, ring kuning 70×100, centang 19, pill `2 Jago` di header). Tidak ada zona drop di TableBar dan tidak ada ghost drag di Meja. Target Discard tetap memakai ring kuning + centang hijau + chip lime `Target: 6♥`; error tetap toast overlay satu baris di y=606 tanpa dedicated line.
- **Sheet Susun sebagai papan main kedua.** Sheet cream penuh mulai y=28 (radius atas 28) dengan handle, header `Susun & Buang`, pill `FASE SUSUN` (kuning + lock), pill `HARUS SELESAI` (abu + lock), lalu legenda `JAGO` (limau, bintang), `TARGET` (merah muda, bendera), `IKUT` (biru langit, panah bawah) dan catatan `Wajib turun: Jago + Target`. Area **Combo Sementara** memakai permukaan biru royal seperti meja mini agar terasa masih di meja yang sama; tile combo krem di atasnya.
- **Tanda kartu yang jelas.** Kartu Hand mode nyaman 60×84 memakai strip bawah 13 dp berisi ikon + teks `JAGO`/`TARGET`/`IKUT`; kartu mode padat 44×60 memakai strip 10 dp (ikon + teks 6,2 dp — di RN naikkan ke ≥8 sp, ikon tetap penanda utama). Tile combo memakai ikon pojok 12×12 pada kartu (bintang/bendera/panah) agar tanda tetap terbaca setelah kartu turun. Pemilihan kartu memakai halo kuning + centang hijau (bentuk berbeda dari tanda).
- **Drag state ikut digambar.** `Meja 05`: panel Combo Sementara berborder kuning dashed, overlay drop kuning tipis, ghost 3 kartu dengan halo kuning + pill `3 kartu`; kartu terpilih di grid tetap ter-ring + centang; pill `3 dipilih`.
- **Tombol selesai komunikatif.** Disabled: permukaan abu `#EFEAD9 → #E2DCCB`, border dashed `#5F5B80`, ikon lock + label `Pilih 1 kartu untuk dibuang`. Enabled: tombol primary kuning 358×56, ikon centang + `Selesai & buang K♥`. Toast error diletakkan tepat di atas tombol (y=698), bukan menutupi tombol.
- **Mode padat untuk 34 kartu.** Grid 7 kolom × 5 baris kartu 44×60 (gap 4) = 35 slot; rank 14,5 / suit 11 / emblem 15 — tetap terbaca dan area sentuh ≥44×60. Mode nyaman 5×2 kartu 60×84 (rank 20 / suit 13) untuk ≤10 kartu, sehingga kasus normal terasa lapang dan kasus ekstrem tetap memenuhi target sentuh. Tidak ada scroll horizontal di layar.
- **Combo Sementara 11 tile.** 2 kolom tile 166 px; 3 kartu per tile tampil satu baris, 4 kartu memakai pitch 38 agar muat, combo >4 kartu membungkus 4 per baris dan tinggi tile bertambah. Area gulir vertikal dengan track `#FFFFFF33` dan thumb kuning `#FFD21F`; header menghitung `COMBO SEMENTARA · N/11` dan caption berubah menjadi `N combo · gulir` bila melebihi baris terlihat.
- **Kartu tetap terbaca & orisinal.** Semua wajah kartu memakai rank/suit kiri-atas + emblem; suit selalu simbol ♠♥♦♣ (♥♦ merah, ♠♣ tinta); tidak ada dekorasi yang menutupi rank/suit; tidak meniru Mattel/Uno.

### 13.6 Token v0.5

#### Warna

| Token / nilai | Hex | Pakai & catatan |
|---|---|---|
| `marker-jago` | bg `#7BE32B`, fg `ink`, border `ink` | strip/ikon `JAGO` (bintang); kontras `ink` 10,58:1 |
| `marker-target` | bg `#FFE3E6`, fg `#A10E26`, border `#A10E26` | strip/ikon `TARGET` (bendera); kontras 6,67:1 |
| `marker-ikut` | bg `#D5F2FF`, fg `ink`, border `ink` | strip/ikon `IKUT` (panah bawah); kontras 14,79:1 |
| `sheet-surface` | `#FFFDF4 → #FFF8E7 → #FFF0CF` | panel Sheet Susun; radius atas 28; border `ink` 3; bevel 6 |
| `combo-mat` | `#2A66FF → #1F5BFF → #1540D6` | panel Combo Sementara; border `ink` 2,8; bevel 4; caption putih (5,25–7,67:1) |
| `combo-placeholder` | fill `#FFFFFF0A`, stroke `#FFFFFF36` dashed [4,3] | slot combo kosong (166×80, 2 kolom) |
| `drop-highlight` | fill `#FFD21F14`, stroke `#FFD21F` dashed [6,4] | state drag di area Combo Sementara; panel border kuning |
| `combo-scroll` | track `#FFFFFF33`, thumb `#FFD21F` | scrollbar internal area combo |
| `sheet-disabled` | `#EFEAD9 → #E2DCCB`, teks/ikon `#5F5B80`, border dashed [5,3] | tombol selesai disabled; kontras 5,29:1–4,65:1 |
| `pick-halo` | `#FFD21F` + centang `#7BE32B` | kartu terpilih (halo 3 px + centang 16/13) |
| `toast-error` | bg `#FFF7EC`, border/teks `#A10E26` | toast error di atas tombol selesai atau y=606 di Meja |
| `sheet-lock-pill` | bg `#B7F45A`, fg `ink` | pill `Jago + target turun` saat lock terpenuhi |

Catatan kontras: `#FFD21F` di atas biru `#1F5BFF` hanya 3,62:1 → tidak dipakai untuk teks; caption di panel combo memakai putih. Nilai lama (ink, cream, yellow, lime, danger-bg/ink, muted-disabled) dipakai ulang.

#### Spasi & ukuran

| Bagian | Konstanta |
|---|---|
| Sheet | frame 390×816 di y=28; handle 48×4 di (171,12 rel); header rel y=20–44; legenda rel y=52–74; panel combo rel y=90 (h=338 mode nyaman / 232 mode padat); header Hand rel y=438 / 330; grid rel y=490 / 380; tombol selesai rel y=716 (358×56); footnote rel y=780 |
| Header sheet | judul Lilita 19 di (16,20); pill `FASE SUSUN` 96×24 di (158,20); pill `HARUS SELESAI` 112×24 di (262,20); chip legenda `JAGO` 58×22, `TARGET` 72×22, `IKUT` 56×22 di x=16/80/158; catatan lock di x=222..374 |
| Kartu sheet — nyaman | 60×84, radius 11, grid 5 kolom × 2 baris, gap 6; grid 324×174 terpusat x=33; kapasitas 10 kartu |
| Kartu sheet — padat | 44×60, radius 8,5, grid 7 kolom × 5 baris, gap 4; grid 332×316 terpusat x=29; kapasitas 35 slot (34 kartu) |
| Tanda kartu | mode nyaman strip 56×13 di (2,68); mode padat strip 40×10 di (2,48); ikon pojok tile combo 12×12 di kanan atas kartu |
| Combo Sementara | panel 358×338 (nyaman) / 358×232 (padat); area gulir 338×292 / 338×186; tile 166×80 (1 baris), 138 (2 baris), 196 (3 baris); pitch kartu 4 per baris = (166−10−42)/3 ≈ 38; baris 58 |
| Sort & pilihan | tombol urut 82×44 di x=292; pill pilihan 68×24 di x=214 (header Hand); tombol selesai 358×56 di x=16 |
| Meja | tidak berubah dari v0.2: rail 28 slot, TableBar 342×60, tray 370×162, kartu Hand 64×94, kartu rail 64×86, kartu Table 42×56, toast y=606 |

#### Radius, garis, bevel

- Sheet: radius atas 28, border ink 3, bevel 6; panel Combo 24, border 2,8, bevel 4; tile combo 12, border 1,8, bevel 2; kartu sheet 11 / 8,5; strip tanda radius 999; tombol selesai radius 22; pill/badge radius 999; checkbox centang lingkaran.
- Border: 1,2–1,4 untuk chip/legenda/tanda; 1,8–2,3 untuk tile/kartu; 2,6–3 untuk panel/tombol; 3 untuk sheet. Bevel keras 0 blur, offset 2–6.

#### Tipografi

- Sheet title `Susun & Buang` Lilita 19; header Hand `TANGAN · N kartu` Nunito 800 12,5; pill fase/harus selesai 7,4–7,8 Black; legenda 7,8 Black; caption combo 8,0 ExtraBold; label tile 7,2 Black; label tanda 7,4 (nyaman) / 6,2 (padat); tombol selesai Lilita 16; footnote 8,6 SemiBold.
- Kartu sheet: normal rank 20 (`10`: 16,5), suit 13, emblem 24; padat rank 14,5 (`10`: 12,5), suit 11, emblem 15. Semua teks kartu memakai Lilita One seperti kartu lain.
- Di implementasi RN, label mikro <8 sp (tanda padat, caption tile) dinaikkan bila perlu tanpa menghilangkan ikon; verifikasi text scaling Android.

#### Gerak

| Token | Nilai | Pakai |
|---|---|---|
| `dur-sheet` | 180 ms | Sheet Susun naik dari bawah (translateY 24→0 + fade); keluar 150 ms saat selesai; reduced motion 0 |
| `dur-select` | 160 ms | ring/centang pilihan kartu di Meja/sheet |
| `dur-card` | 180 ms | kartu pindah Hand ↔ Combo Sementara; kartu mental balik saat invalid |
| `dur-toast` | 120 ms | toast error/info masuk-keluar |
| `dur-turn` | 180 ms | highlight giliran berikutnya setelah sheet tutup (v0.2) |
| `dur-dialog` | 160 ms | confirm popup v0.4 (tidak berubah) |
| `motion-reduced` | 0 ms | semua transisi instan; sheet muncul tanpa animasi |

Tidak ada animasi loop; ghost drag hanya muncul selama gesture; scroll memakai perilaku native.

### 13.7 Catatan komponen v0.5

#### `SheetSusun`
- Panel modal 390×816 di y=28; handle 48×4; header, legenda, area Combo, header Hand, grid, tombol selesai, footnote. Tidak ada tombol close/back; `HARUS SELESAI` adalah informasi, bukan aksi.
- Dua mode kepadatan dipilih otomatis dari jumlah kartu Hand: **nyaman** (≤10) dan **padat** (11–34). Mode boleh berubah saat kartu turun/kembali; posisi scroll Combo dipertahankan.
- Toast error muncul di y=698 (rel 670), tepat di atas tombol selesai; tidak menggeser layout.

#### `SheetCard` (60×84 / 44×60)
- Wajah krem, border ink, shadow keras; rank+suit kiri-atas, emblem tengah, area bawah 16/12 dp disisihkan untuk strip tanda agar tidak menutupi index.
- Mode normal: 60×84, radius 11, rank 20, suit 13, emblem 24. Mode padat: 44×60, radius 8,5, rank 14,5, suit 11, emblem 15. Area sentuh = ukuran kartu (≥44×60).
- Terpilih: halo kuning 3 px di luar kartu + centang limau 16×16 (nyaman) / 13×13 (padat) di pojok kanan atas; tidak mengangkat kartu di grid agar tidak menimpa baris lain.

#### `MarkerBadge` & `LegendChip`
- `JAGO`: latar limau, ikon bintang, teks ink. `TARGET`: latar merah muda, ikon bendera, teks `#A10E26`. `IKUT`: latar biru langit, ikon panah bawah, teks ink. Bentuk ikon berbeda + teks + warna (tidak bergantung warna saja).
- Strip kartu Hand: 56×13 (nyaman) / 40×10 (padat), radius pill, ikon 8/6,5 + teks 7,4/6,2. Tile combo: badge bulat 12×12 di kanan atas kartu 42×56 dengan ikon 7.
- Legend chip di header sheet memakai ikon + teks yang sama; selalu terlihat bahkan saat Combo Sementara kosong.

#### `ComboArea` & `ComboTile`
- Panel biru royal 358×338/232; header pill `COMBO SEMENTARA · N/11` kuning + caption putih; area dalam 338×292/186 dengan placeholder dashed 166×80 (2 kolom) dan scroll vertikal internal.
- Tile 166×80 untuk 3 kartu (4 kartu pitch 38 dalam satu baris); combo >4 kartu membungkus 4 kartu per baris (tinggi tile 22 + baris×58). Label jenis/poin di kiri atas (mis. `Seri +3`, `Reel +3`), ikon grip di kanan atas (isyarat bisa ditarik kembali ke Hand).
- State drag: border panel kuning dashed, overlay drop, ghost 3 kartu di tengah + pill `3 kartu`; caption `Lepas untuk menurunkan` putih. State kosong: placeholder dashed; state >baris terlihat: track + thumb scrollbar di kanan.

#### `HandGrid` adaptif & sort
- Nyaman: 5 kolom × 2 baris, kartu 60×84, gap 6, x0=33; Padat: 7 kolom × 5 baris, kartu 44×60, gap 4, x0=29. Urutan baris-major; kartu baru (dari Discard) ditambahkan di ujung kanan daftar; sort manual/auto mengubah urutan tampilan.
- Sort button 82×44 di header Hand (kanan), pill `N dipilih` 68×24 di kirinya; label tombol menunjukkan kriteria aksi berikutnya (`Urut nilai` → `Urut simbol` → `Urut nilai`).
- Manual sort: hold-drag kartu tidak terpilih ke slot lain; drop indicator garis vertikal; tidak mengirim event. Kartu terpilih di-hold-drag ke Combo Sementara, bukan untuk reorder.

#### `FinishDiscardButton` & toast
- Disabled (0 atau >1 terpilih): 358×56, gradien abu, border dashed `#5F5B80`, ikon lock, teks `Pilih 1 kartu untuk dibuang`. Enabled (tepat 1): tombol primary 358×56, ikon centang, label `Selesai & buang <kartu>`; nama kartu (mis. K♥) ditampilkan sebagai simbol.
- Error server (`lock_violated`) tampil sebagai toast 336×36 di y=698 (di atas tombol); teks `Jago & target harus turun dulu`; ikon peringatan + live region. Tidak menutup sheet; tombol tetap bisa dicoba lagi setelah pemain menurunkan combo.

#### `Meja` v0.5
- Kerangka Meja sama dengan v0.2 (topbar, 3 SeatTile, mat royal, rail 28 slot, TableBar ringkasan, Hand tray). Perubahan: TableBar tidak lagi punya mode drop/`Combo Sementara`; chip target dan ring target tetap di rail; error toast di y=606; frame `Meja 08` menunjukkan konsekuensi selesai (giliran Rina, Hand Q♥, TableBar Kamu 2, Discard top K♥).
- `Meja 07` (Pengaturan) tetap dari halaman v0.2 (v0.4); `Meja 08` v0.4 (Konfirmasi Keluar Match) tetap berlaku.

### 13.8 Catatan fungsional v0.5 (tidak tampak di FigCraft)

**Fase Ambil — Jago manual & target**
- Di Meja, hold 180–250 ms pada kartu Hand (mode normal) masuk mode pilih dan memilih kartu itu; tap kartu saat mode pilih men-toggle; 0 terpilih keluar mode. Di Fase Ambil maksimal 2 kartu terpilih (pasangan Jago); percobaan memilih kartu ke-3 ditolak dengan info satu baris `Jago: pilih 2 kartu`. Tidak ada hold-drag kartu terpilih keluar dari tray dan TableBar bukan zona drop. Sort manual/auto di tray Meja tetap berfungsi (lihat 10.6) dan tidak mengirim event.
- Tap kartu Discard pertama kali memilih target (ring + centang + chip `Target: …`); tap kartu yang sama lagi (atau 1 tap bila sudah tertarget) mengirim `draw_discard`. Klien **tidak** mencari Jago otomatis dan **tidak** menandai target valid/tidak valid; validitas diputuskan server berdasarkan pasangan Jago yang dideklarasikan pemain.
- Body usulan `POST /api/game/action`: `{type:"draw_discard", target:"6h", jago:["4h","5h"]}` (jago boleh kosong/1 kartu agar server menolak dengan kode yang jelas). Server memeriksa PRD 6.4 terhadap Hand awal turn: 2 kartu Jago ada di Hand awal, melengkapi target, syarat Reel butuh Seri aktif/4 Ace, turn > jumlah pemain. Usulan kode error baru: `jago_required` (belum memilih 2 kartu) dan `jago_invalid` (pasangan tidak melengkapi target / bukan Jago); kode lama tetap: `no_jago`, `too_early`, `reel_needs_seri`, `unknown_target`.
- Valid → server mencatat event draw, memindahkan target + semua kartu di atasnya ke Hand (urutan ditambahkan di ujung kanan tampilan), fase menjadi `arrange`, dan klien membuka Sheet Susun. Metadata tanda yang perlu dikirim server (private, hanya pemain itu): `turn.draw = {kind:"discard", target:"6h", jago:["4h","5h"], above:["3h"]}`; tanpa metadata ini reconnect/restore tidak bisa memulihkan tanda. Tanda ditentukan dari id kartu, bukan posisi.
- Tidak valid → toast error satu baris dekat aksi (Meja 02: `Pilih 2 kartu Jago di tangan dulu`), state tidak berubah, target tetap tertarget, pilihan tetap. Tidak ada modal.

**Sheet Susun (fase `arrange` yang dipicu Discard)**
- Sheet adalah modal penuh; tidak ada aksi tutup/Back/gesture dismiss; tombol Settings, Deck, Table, dan kartu Hand di belakang tidak dapat disentuh. Satu-satunya jalan keluar: `Selesai & buang` yang valid, atau match berakhir dari server (Ceki win / Explosion / Deck habis). Jika koneksi putus, tampilkan status koneksi di dalam sheet dan sambung ulang; state sheet dipulihkan dari view server (termasuk tanda `turn.draw`).
- Tap kartu Hand di sheet = toggle pilih (multi-pilih). Hold-drag kartu terpilih ke area Combo Sementara → kirim `table_set` dengan `groups = pending sekarang + grup baru`; server memvalidasi setiap group (6.2), Seri aktif (6.3), ketersediaan kartu (6.5). Valid → kartu keluar dari Hand dan tampil sebagai tile combo; pilihan dibersihkan. Invalid → kartu "mental" kembali ke posisi semula di Hand + toast; pilihan tetap untuk koreksi.
- Drag tile combo dari Combo Sementara ke area Hand → kirim `table_set` tanpa grup tersebut (tarik kembali); kartu kembali ke Hand di ujung kanan, tanda tetap menempel. Drop di luar area valid = batal tanpa perubahan.
- Sort otomatis: tombol `Urut nilai`/`Urut simbol` 82×44; tap mengurutkan tampilan sesuai kriteria, tap berikutnya berganti kriteria (nilai 2→…→10→J→Q→K→A, lalu simbol ♠→♦→♣→♥, lalu kembali nilai); kartu baru selalu datang di ujung kanan; sort tidak mengirim event dan tidak mengubah tanda. Sort manual: hold-drag kartu tidak terpilih ke slot Hand lain (drop indicator); hanya urutan lokal, tidak dikirim ke server.
- `Selesai & buang <kartu>` hanya bisa ditekan saat tepat 1 kartu Hand terpilih (0 atau >1 → disabled dengan label `Pilih 1 kartu untuk dibuang`). Menekan mengirim `{type:"discard", card:"..."}`; server memeriksa 6.5: target T ada di salah satu group pending dan group itu memuat kedua kartu minimal satu pasangan Jago dari Hand awal turn. Gagal → `lock_violated`; toast `Jago & target harus turun dulu`; sheet tetap terbuka; pending dan pilihan tidak berubah. Valid → server memfinalkan pending, membuang kartu terpilih, menjalankan cek Explosion lalu Ceki win (6.6/6.8), memindahkan giliran; klien menutup sheet dan menampilkan Meja. Bila match berakhir → layar Hasil Match v0.4 (bukan sheet).
- **Contoh validasi alur pemilik:** (9) pilih K saja → tolak karena Jago+target belum turun; (10) turunkan 7♠8♠9♠ saja + K terpilih → tolak dengan alasan sama; (11) turunkan 4♥5♥ (Jago pembuka) + 6♥ (target) + 3♥ (ikut) sebagai satu Seri 3♥4♥5♥6♥ → penguncian terpenuhi; (12) pilih K♥ lalu `Selesai & buang K♥` → diterima; Table final berisi Seri 3♥4♥5♥6♥ (+4) dan Seri 7♠8♠9♠ (+3); Hand sisa Q♥; (13–14) Meja kembali dengan giliran Rina.
- **Combo Sementara hanya milik sendiri:** server memvalidasi pending tetapi tidak mengirim pending pemain lain ke klien lain; setelah Discard, pending menjadi final di Table dan publik. Aturan ini dari pemilik (v0.2) dan bertentangan dengan PRD 6.5 yang menyebut pending tampil ke semua pemain — perlu pembaruan PRD.
- **Kapasitas & edge case:** Hand maksimum yang ditangani UI 34 kartu (35 slot mode padat); Combo Sementara maksimum 11 tile × 3 kartu (33 kartu) + 1 kartu buang. Combo lebih panjang (Seri sampai 9 kartu, Reel 4) membungkus 4 kartu/baris dan menambah tinggi tile; area combo scroll vertikal internal. Server tetap menegakkan batas Hand dan Explosion 6.6; UI tidak melakukan pengecekan Explosion/Ceki sendiri. Jika jumlah kartu turun di bawah/naik melewati ambang 10, grid beralih mode otomatis tanpa kehilangan pilihan/tanda.
- **Data & privasi:** Hand pemain lain, urutan Deck, K(pemain), pasangan Jago, `sessionId`, kunci host tidak dikirim ke klien (F13). Metadata `turn.draw` hanya berisi kartu yang sudah menjadi milik pemain itu dan hanya untuk kliennya; tidak membocorkan informasi ke pemain lain.
- **Umpan balik (tidak tampak di FigCraft):** transisi sheet 180 ms (reduced motion 0); drag/drop kartu 180 ms; kartu invalid mental 160 ms; haptic ringan saat memilih/menurunkan; error toast diumumkan live region; audio/haptic mengikuti preferensi pengaturan auto-save (v0.4) dan asetnya belum disiapkan. Tidak ada animasi loop.
- **Aksesibilitas gestur:** TalkBack actions pada kartu Hand: `Pilih Jago`/`Batal pilih`, `Pilih target`/`Ambil target ini`, `Baca tanda` (Jago/Target/Ikut); di sheet: `Pilih`/`Batal pilih`, `Pindahkan ke Combo Sementara`, `Kembalikan ke Hand`, `Urutkan nilai/simbol`, `Selesai & buang <kartu>`; fokus keyboard/switch selalu terlihat (ring emas 3 px); semua target ≥44; area Combo scroll dapat dijangkau TalkBack dan diumumkan.

**Keputusan yang perlu dikonfirmasi pemilik (tidak menghambat desain):** (a) arti “syarat ambil Discard tidak lagi divalidasi otomatis” — desain ini menafsirkan: UI tidak mencari Jago otomatis, pemain mendeklarasikan 2 kartu Jago, server tetap memvalidasi (6.4); (b) langkah 7 “10” vs langkah 11 “3” — dipakai 3♥; (c) “giliran player dimulai” — ditafsirkan giliran berikutnya (Rina); (d) kode error baru `jago_required`/`jago_invalid` vs memakai `no_jago`; (e) metadata `turn.draw` di view; (f) batas maksimal pilihan kartu di Fase Ambil (2).

### 13.9 Aksesibilitas & kepatuhan PRD/STYLE v0.5

- **Target sentuh:** kartu Meja 64×94; kartu sheet mode nyaman 60×84; mode padat 44×60 (≥44×44); tile combo 166×80; tombol urut 82×44; tombol selesai 358×56; back/close/mute/setting 44×44. Tidak ada hover.
- **Status tidak bergantung warna:** JAGO/TARGET/IKUT dibedakan ikon (bintang/bendera/panah) + teks + warna; pilihan dibedakan halo + centang; tombol disabled memakai ikon lock + teks; pill `FASE SUSUN`/`HARUS SELESAI` memakai ikon lock; error memakai ikon peringatan + teks; `Jago + target turun` memakai ikon centang + teks.
- **Kontras (WCAG 2.1 manual):** putih di `#2A66FF` 4,73:1, di `#1F5BFF` 5,25:1, di `#1540D6` 7,67:1; `ink` di `#7BE32B` 10,58:1, di `#D5F2FF` 14,79:1, di `#FFD21F` 11,92:1; `#A10E26` di `#FFE3E6` 6,67:1; `#5F5B80` di `#EFEAD9` 5,29:1 dan `#E2DCCB` 4,65:1. `#FFD21F` di atas biru `#1F5BFF` 3,62:1 tidak dipakai untuk teks; caption panel memakai putih.
- **Kartu terbaca:** kartu terkecil di sheet 44×60 memakai rank 14,5 (`10` 12,5), suit 11, emblem 15 — setara kartu Table 42×56; mode nyaman 60×84 lebih besar. Rank/suit selalu kiri-atas; strip tanda di bawah tidak menutupi index. Semua suit memakai simbol ♠♥♦♣ + warna.
- **Tanpa petunjuk permainan:** Meja tidak menandai kartu Discard yang valid/Jago/combo/Explosion sebelum pemain memilih; tanda hanya muncul setelah pemain mendeklarasikan Jago dan mengambil target. Legenda menjelaskan tanda buatan pemain sendiri, bukan petunjuk kartu tersembunyi.
- **Non-blokir:** error tetap toast overlay satu baris; sheet modal hanya karena fase susun wajib selesai (bukan error); confirm keluar v0.4 tetap modal terpisah.
- **Gerak minimal:** semua transisi one-shot; reduced motion 0 ms; tidak ada animasi loop.

### 13.10 Arsip & hal yang tidak diubah

- Frame alur lama **tidak dihapus**: `Arsip — Meja 01/02/03` + tiga anotasi `Arsip — Anotasi — ...` tetap di halaman `Meja v0.2 — Style Guide & Layar` (16 frame). Halaman `Arsip — Lobby & Hasil v0.3` dan `Arsip — v0.1` utuh; `design/arsip/ceki-mobile-v0.3.figcraft` tetap memuat `Meja 07` lama dengan tombol `Selesai`.
- `Meja 04–07` v0.2 (giliran orang lain · Ceki · terputus, koneksi putus, Table semua kursi, Pengaturan) tidak diubah dan tetap berlaku untuk layar yang tidak terdampak v0.5. `Meja 07` (footer `CEKI! · v0.4`) dan `Meja 08` v0.4 (konfirmasi keluar match) tetap.
- Tidak diubah: `PRD.md`, `STYLE.md`, `AGENTS.md`, `DECISIONS.md`, `PROGRESS.md`; tidak ada commit baru pada sesi desain ini. Tidak ada fitur “Nanti” yang didesain.

### 13.11 Verifikasi v0.5

Dijalankan pada sesi ini (2026-12-22, `figcraft-cli 0.21.0`, Linux):

- Generator headless `/tmp/ceki-v5/build_v5.py` → 2.054 perintah; `figcraft-cli run /tmp/ceki-v5/v5.json --in /tmp/ceki-mobile-pre-v05.figcraft --out /tmp/v05_test3.figcraft` → exit 0; hasil disalin ke `design/ceki-mobile.figcraft`. Perbaikan iterasi: nilai `KARTU`/`SKOR` chip tidak lagi tertutup ikon; placeholder Combo Sementara tampil di belakang tile; caption drag memakai putih; suit kartu padat 11.
- `figcraft-cli info design/ceki-mobile.figcraft --json` → 5 halaman: `Arsip — v0.1` (9 frame, 1.438 node), `Meja v0.2 — Style Guide & Layar` (16 frame, 2.296 node; Meja 01–03 berprefix `Arsip —`), `Arsip — Lobby & Hasil v0.3` (20 frame, 1.471 node), `Lobby & Hasil — v0.4` (31 frame, 2.446 node), `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (14 frame top-level: 10 layar + 4 anotasi, 2.043 node); total **9.699 node, 33 variable, `missingFonts: []`, `notes: []`**.
- `figcraft-cli export design/ceki-mobile.figcraft --page 'Meja v0.5 — Ambil Jago Manual & Sheet Susun' --scale 1 -o /tmp/v05verify` → 14 PNG, exit 0, tanpa peringatan drop.
- Inspeksi visual 2× seluruh 10 layar v0.5 + 4 anotasi: `Meja 01–03` (base, target ditolak, Jago dipilih), `Meja 04–05` (sheet kosong + ghost drag), `Meja 06–07` (error lock + siap selesai), `Meja 08` (kembali ke Meja), `Meja 09` (34 kartu), `Meja 10` (11 combo + scrollbar). Tidak ada overflow horizontal/teks terpotong; label tanda terbaca; tombol minimum 44×60.
- `design.audit` (scope document, limit 100000) → `ok: true`, `score: 0.0`, `nodes: 9.699`, `truncated: false`, `counts: {high: 18, medium: 2.160, low: 10.659}`, `unchecked: [{layers: 404, reason: measure-cap, rule: layout.clipped}]`, `framesUnmeasured: 404`. Seluruh 18 temuan `high` tetap `color.gradient-text` pada wordmark `CEKI!` (disengaja); `color.contrast` 0; `layout.clipped` 0. Audit bukan gate; 404 layer tidak terukur untuk `layout.clipped` karena measure-cap (dicek visual lewat export).
- Kontras nilai baru v0.5 dihitung manual (13.9): semua pasangan teks/latar utama ≥4,5:1; `#FFD21F` di atas biru tidak dipakai untuk teks.

**Belum diverifikasi / belum dikerjakan:**

- Belum ada implementasi React Native; belum diuji di perangkat Android nyata (safe area, rendering font, TalkBack, drag/hold, scroll internal, text scaling, haptic/audio).
- Perubahan API (`draw_discard` dengan `jago`, metadata `turn.draw`, kode error baru), validasi Jago manual di server, dan pemulihan sheet setelah reconnect/restore belum ada di repo/server; masih usulan di 13.8/13.12.
- Prototipe Motion/interaksi FigCraft belum dibuat; durasi hanya token; audio/haptic belum ada aset.
- Layar host system terpisah, fitur Online, Normal/Hard, banding backend, riwayat skor nyata, multi-room, chat, penonton, rank/Elo tetap di luar lingkup.
- `PRD.md`, `STYLE.md`, `AGENTS.md`, `DECISIONS.md`, `PROGRESS.md` tidak diubah.

### 13.12 Usulan perubahan dokumen & konflik yang perlu keputusan pemilik

1. **PRD 6.4 / F15.3 — Jago manual.** PRD saat ini mendefinisikan target valid bila ada pasangan Jago di Hand awal turn; UI v0.5 mewajibkan pemain mendeklarasikan 2 kartu Jago secara manual. Perlu tambahan di F15.3 dan 6.4 (atau catatan API) bahwa klien mengirim `jago:[id,id]`; server tetap memvalidasi aturan yang sama dan tidak mencari Jago otomatis untuk pemain. Perlu keputusan apakah server menolak jika `jago` kosong dengan `jago_required` atau tetap `no_jago`.
2. **PRD 8.4 — kontrak API.** Tambah field `jago` pada `POST /api/game/action` tipe `draw_discard`; tambah metadata private `turn.draw = {kind:"discard", target, jago, above}` di view agar tanda JAGO/TARGET/IKUT dapat dipulihkan setelah reconnect/restore. `table_set` dan `discard` tetap; usulan kode error `jago_required`, `jago_invalid` di samping kode lama. Perlu dicatat di DECISIONS setelah disetujui.
3. **PRD 6.5 — Combo Sementara terlihat atau tidak.** PRD 6.5 menyebut pending tampil ke semua pemain langsung; aturan pemilik (v0.2, dipertahankan v0.5) menyembunyikan Combo Sementara dari pemain lain, baru publik setelah Discard. Perlu pembaruan PRD 6.5/F15 agar konsisten.
4. **Fase susun wajib selesai & modal.** Perlu aturan PRD/UX: selama fase `arrange` klien tidak dapat membuka layar lain; Back/gesture ditolak; reconnect membuka kembali Sheet Susun. Perlu ditentukan apakah pemain boleh meninggalkan aplikasi tanpa menyelesaikan turn (state tetap di server, giliran tertahan) atau ada kebijakan AFK/host system terpisah.
5. **Kapasitas 34 kartu & 11 combo.** PRD 6.6/6.5 membatasi Hand (7/9) dan memicu Explosion setelah Discard; 34 kartu di tengah fase susun mungkin terjadi. UI v0.5 menangani 34 kartu/11 combo; perlu dicatat bahwa server tetap wasit batas Hand/Explosion, dan tidak ada batas UI tambahan yang mengubah aturan.
6. **Tafsir contoh pemilik.** Langkah 7 menulis “kartu 6, dan 10” sedangkan langkah 11 menulis “3 selaku kartu diatas target”; desain memakai 3♥. Langkah 14 “giliran player dimulai” ditafsirkan giliran berikutnya (Rina) karena Discard mengakhiri turn; konfirmasi bila yang dimaksud giliran sendiri berlanjut.
7. **Sort manual di grid padat.** Perlu konfirmasi aturan interaksi: hold-drag kartu tidak terpilih = reorder manual; hold-drag kartu terpilih = turunkan ke Combo Sementara. Jika pemilik ingin sort manual juga untuk kartu terpilih, definisikan prioritas gesture agar tidak bentrok.
8. **Aksesibilitas & token.** Seperti v0.4: target React Native resmi menggantikan web 1280 px di PRD/STYLE/AGENTS; modul token RN menggantikan `src/client/styles/tokens.css`; label tanda mikro di mode padat perlu ≥8 sp saat implementasi.

**Usulan keputusan pemilik yang memblokir implementasi v0.5:** (a) kontrak `draw_discard` + `jago` dan kode error; (b) metadata `turn.draw` untuk tanda; (c) aturan pending tersembunyi vs PRD 6.5; (d) modal sheet wajib selesai/Back ditolak; (e) prioritas gesture sort manual vs turunkan combo; (f) konfirmasi tafsir langkah 7/14.
