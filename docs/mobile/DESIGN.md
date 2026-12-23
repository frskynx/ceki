# DESIGN.md — Spesifikasi visual aktif Ceki Mobile

Status: aktif untuk branch `mobile`. Dokumen ini adalah satu-satunya spesifikasi visual aktif; ekstraksi dan konsolidasi dari `DESIGN_MOBILE.md` v0.5 (arsip penuh di `design/arsip/DESIGN_MOBILE_v0.5.md`).

Acuan: Android portrait 390 × 844 dp (React Native; `react-native-safe-area-context` untuk inset status bar & gesture bar). Berkas FigCraft: `design/ceki-mobile.figcraft` (5 halaman, 9.699 node, 33 variable koleksi `Ceki Mobile`, `missingFonts: []`, `notes: []`).

Otoritas di branch `mobile`: keputusan pemilik di chat terbaru > `RULES_V2.md` > dokumen ini (turunan aktif `DESIGN_MOBILE.md` v0.5) > PRD/STYLE/AGENTS lama. Delta UI yang diwajibkan aturan lebih tinggi dan belum tergambar di FigCraft ada di `docs/mobile/UI_GAPS.md`; bila bertentangan, `UI_GAPS.md` menang.

---

## 1. Arah visual — "Ceki Toy Table"

Vibrant casual mobile game, chunky 3D toy-like, orisinal.

- **Suasana:** meja main plastik ceria di bawah langit cerah; **latar statis** berupa langit gradien, matahari lembut, dan awan puffy. Sejak v0.2 tidak ada sparkle atau confetti di latar; awan dan matahari tidak bergerak/berkedip.
- **Bentuk:** semua sudut membulat tebal; garis tinta `#17153F` 2–4 px; bevel bawah keras (drop shadow 0 px blur, offset 2–6 px) agar tombol/panel terasa bisa ditekan. Glossy highlight hanya garis kilau tipis di atas panel/tombol, tidak pernah menutupi rank/suit atau teks.
- **Warna:** palet primer hiper-jenuh — kuning matahari, merah permen, biru royal, hijau limau, oranye vivid — di atas langit biru muda. Biru royal dipakai untuk permadani meja agar kartu krem/putih menonjol. Krem hangat dipakai untuk panel, pod kursi, dan wajah kartu.
- **Tipografi 3D:** hanya untuk wordmark `CEKI!` dan judul hasil: Lilita One dengan lapisan ekstrusi tinta + wajah gradien kuning→oranye + outline tinta. Teks UI lain tetap datar dan tajam agar terbaca.
- **Kartu:** wajah krem bersih, index rank + suit di kiri atas, emblem suit besar di bawah. Dekorasi tidak menyentuh area index. Tidak ada penanda Jago/combo/Explosion; tidak ada sorotan kartu Discard yang bisa diambil (target hanya terjadi karena aksi pemain sendiri).
- **Ikon:** vektor garis tebal (stroke 2–3, ujung bulat) digambar sendiri — bukan emoji, bukan logo/karakter Mattel atau Uno. Ikon yang dipakai: play, crown, check, warning, plug, settings sliders, sort, speaker/mute, copy, close, chevron, grip, star 4 sudut untuk kartu belakang. Kartu belakang memakai bintang emas 4 sudut, bukan oval/logo merek lain.
- **Tidak meniru merek:** tidak ada logo, nama, karakter, font, atau tata kartu milik Mattel/Uno. Nuansa hanya "chunky toy card game".
- **Kepadatan:** **padat** untuk yang dibandingkan (rail Discard, kartu Table, header TableBar, SeatTile, rincian skor/hasil), **renggang** untuk yang disentuh (kartu Hand, tombol urut, topbar, Pengaturan, form/ruang tunggu, hasil). Tidak ada scroll horizontal di layar mana pun.
- **Tanpa kontrol host di layar pemain:** tombol Host, HostSheet, `Lewati giliran`, `Lepas kursi`, `Batalkan game` tidak ada di alur aktif (diarsipkan).

---

## 2. Frame aktif di FigCraft

Arsip tidak termasuk spesifikasi aktif: halaman `Arsip — v0.1` (9 frame), `Arsip — Lobby & Hasil v0.3` (20 frame), serta frame berprefix `Arsip —` di halaman `Meja v0.2` (Meja 01–03 ID 1969/2221/2455 + anotasi 3606/3628/3650). Salinan mandiri: `design/arsip/ceki-mobile-v0.1.figcraft`, `design/arsip/ceki-mobile-v0.3.figcraft`. Halaman `Akhir Game` v0.3 juga arsip (perayaan pindah ke `Hasil 05`).

### 2.1 Halaman `Lobby & Hasil — v0.4` (31 frame: 21 layar + 10 anotasi; 2.446 node)

| ID | Frame | State / fokus |
|---|---|---|
| 5213 | `Lobby 01 — Intro` | Animasi intro 1,6 dtk: wordmark CEKI 3D + 3 kartu kipas A♠ 7♥ K♦, tombol `Lewati` 96×44 |
| 5275 | `Lobby 02 — Menghubungkan Server` | Loading menghubungkan server: kartu progres 62%, tiga titik langkah, info tetap bisa ke menu |
| 5347 | `Lobby 03 — Gagal Terhubung` | Peringatan, `Coba lagi` 330×56, `Masuk ke Menu` 330×56, kode `ERR_NETWORK` |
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

### 2.2 Halaman `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (14 frame: 10 layar + 4 anotasi; 2.043 node)

Halaman ini menggantikan alur giliran sendiri Meja 01–03 v0.2. `Meja 07` (Pengaturan) dan `Meja 08` (konfirmasi keluar) tetap dipakai.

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

### 2.3 Halaman `Meja v0.2 — Style Guide & Layar` (16 frame; hanya frame aktif)

Frame aktif: 2 style guide, `Meja 04–07`, dan 4 anotasi aktif. `Meja 07` diperbarui v0.4 (tanpa `Selesai`, tambah `Keluar Match`, caption auto-save, footer `CEKI! · v0.4`).

| ID | Frame | State / fokus |
|---|---|---|
| 1441 | `SG v0.2 — Arah, Warna, Tipografi` | 3 prinsip, 20 swatch warna, skala tipografi, radius/bevel, chip durasi gerak |
| 1623 | `SG v0.2 — Komponen & Interaksi` | Rail 28 slot, TableBar (default/pending/drop), toast, SeatTile 6 varian, kartu semua ukuran, topbar, auto-sort, StatChip |
| 2692 | `Meja 04 — Giliran Orang Lain · Ceki · Terputus` | Rina giliran + Ceki, Budi terputus, Dedi normal; Deck diredupkan; giliran Rina di top bar |
| 2945 | `Meja 05 — Koneksi Putus` | Banner `Terputus, menyambung ulang` menggantikan slot pil giliran + Deck; Settings tetap |
| 3189 | `Meja 06 — Table Semua Kursi (Overlay)` | Bottom sheet `Meja Terbuka`; rail Discard tetap utuh di atas |
| 3499 | `Meja 07 — Pengaturan (Overlay)` | Panel Pengaturan penuh: audio, getaran, akun, room + match, riwayat dummy (diperbarui v0.4) |
| 3668 | `Anotasi — Giliran orang lain · Ceki · terputus` | State 04 |
| 3686 | `Anotasi — Koneksi putus` | State 05 |
| 3701 | `Anotasi — Table semua kursi (overlay)` | State 06 |
| 3718 | `Anotasi — Pengaturan (overlay)` | State 07 |

---

## 3. Token master

Semua token inti ada sebagai 33 variable FigCraft koleksi `Ceki Mobile`; saat implementasi jadikan satu modul token RN. Tidak ada nilai mentah di komponen. Semua teks UI Indonesia; teks teknis memakai monospace.

### 3.1 Warna

**Token inti (33 variable `Ceki Mobile`)**

| Token | Hex | Pakai |
|---|---|---|
| `ink` | `#17153F` | outline, teks utama di terang, suit ♠♣, bevel |
| `ink-soft` | `#5A5785` | caption, label micro, ikon sekunder |
| `cream` | `#FFFDF4` | wajah kartu, panel, tray, tombol sekunder |
| `cream-deep` | `#FFF0CF` | ujung gradien krem |
| `error-bg` | `#FFF7EC` | latar toast error (nilai lokal dari v0.1) |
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
| `orange-deep` | `#E06100` | border dashed pending, ujung gradien oranye |
| `red` | `#FF3B4E` | kartu belakang (atas), aksen dekoratif permen |
| `red-deep` | `#C4162E` | bahaya, avatar kursi merah |
| `danger-bg` | `#FFE3E6` | latar banner terputus, badge ikon terputus, pill terputus |
| `danger-ink` | `#A10E26` | teks/ikon error & terputus |
| `lime` | `#7BE32B` | centang, target, pilihan, track switch, avatar |
| `lime-light` | `#B7F45A` | gradien konfirmasi atas, pill lock |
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

**Nilai lokal aktif (dipakai komponen v0.3–v0.5)**

| Token / nilai | Hex / nilai | Pakai & catatan |
|---|---|---|
| `google-g` | `#174EA6` | huruf G Google di atas putih; 7,85:1 (menggantikan `#4285F4` 3,56:1) |
| `menu-disabled` | `#EFEAD9 → #E2DCCB` | tombol menu Online / permukaan nonaktif; border dashed `muted-disabled`; tile `#F7F4EA` |
| `disabled-surface` | `#EFEAD9 → #E2DCCB`; teks/ikon `#5F5B80`; dashed `[5,3]` | kesulitan Normal/Hard (`SEGERA`), tombol menu Online, tombol selesai Sheet disabled |
| `commit-button` | `#2560F0 → #1A46D8` + teks `#FFFFFF` | tombol `Gabung`; 5,24:1–7,21:1 |
| `confirm-button` | `#C4F66A → #6FE02A → #48BE1E` + teks `ink` | tombol `Siap`; konfirmasi |
| `sorot-juara` / `riwayat-highlight` | `#FFE66D66` / `#FFE66D5C` | sorot baris juara di tabel hasil / baris riwayat dummy |
| `hand-empty-placeholder` | `#FFFFFF99` + dashed `ink-soft` | kotak `Hand kosong` |
| `line-row` | `#17153F14` | pemisah baris tabel skor |
| `panel-gloss` | `#FFFFFFB3` | strip glossy di panel/kartu |
| `scrim-dialog` | `#17153F99` | scrim 390×844 di belakang confirm popup (60% tinta) |
| `danger-top → danger-bottom` | `#D52138 → #B1102A` + teks `#FFFFFF` | tombol `Keluar Game`, `Keluar Match`, `Keluar`; teks 5,12:1–7,05:1; bevel 3 `#17153F55` |
| `dialog-surface` | `#FFFDF4 → #FFF6E2 → #FFEFD1` | panel dialog konfirmasi; border `ink` 3; bevel 5 `#17153F66`; radius 24 |
| `tab-active` | `#FFF6A8 → #FFD21F` | tab terpilih; border `ink` 2,3; bevel 2 `#17153F55` |
| `tab-idle` | `#FFFDF4 → #FFF3D8` | tab tidak terpilih; border `ink` 1,8; bevel 2 `#17153F33` |
| `hero-leader` | `#FFFDF4 → #FFF4DC → #FFEBC4` | kartu pemimpin (`Rina memimpin`); border 2,6; bevel 3 |
| `hero-champion` | `#FFF6A8 → #FFE66D → #FFC93C` | kartu juara; sparkle statis `#FFFFFFB3/#FFFFFF99/#FFFFFFCC`; border 3; bevel 5 |
| `countdown-active` | `#FFE66D → #FFD21F → #FFA61F`; panel `#FFFDF4 → #FFF6E2` | badge angka hitung mundur 44×44; panel banner |
| `countdown-paused` | badge `#E9E4D6`; segmen `#D5D0C2`; ikon `ink-soft` | state `Hitung mundur dihentikan` |
| `card-halo` | `#FFD21F` + border `ink` 2,0 | kartu teratas Discard (mahkota) dan kartu dipindah di Banding |
| `moved-check` | `#7BE32B` + ikon `ink` | badge centang 15×15 di pojok kanan bawah kartu yang dipindah |
| `pill-baru` / `pill-segera` / `pill-dipilih` | `#FFE66D` / `#FFE66D` / `#7BE32B`; teks `ink` | status ruang tunggu (`BARU`), kesulitan/menu (`SEGERA`), AI (`DIPILIH`) |
| `row-champion` | `#FFE66D66` | sorot baris juara di tabel hasil |
| `score-negative` / `trap-label` | `#A10E26`; teks `ink` | angka negatif (`danger-ink`, tanda `−` tetap penanda utama) / baris Trap |
| `ai-option-selected` | `#FFF9D1 → #FFE66D` | opsi 3p/4p terpilih di Lawan AI |
| `seat-disconnected` | `#F7F3E8 → #EAE4D4` | SeatTile / baris Ruang Tunggu terputus |
| `stat-chip-surface` | `#FFFFFF → #FFF9E8` | latar StatChip |
| `marker-jago` | bg `#7BE32B`, fg `ink`, border `ink` | strip/ikon `JAGO` (bintang); `ink` 10,58:1 |
| `marker-target` | bg `#FFE3E6`, fg `#A10E26`, border `#A10E26` | strip/ikon `TARGET` (bendera); 6,67:1 |
| `marker-ikut` | bg `#D5F2FF`, fg `ink`, border `ink` | strip/ikon `IKUT` (panah bawah); 14,79:1 |
| `sheet-surface` | `#FFFDF4 → #FFF8E7 → #FFF0CF` | panel Sheet Susun; radius atas 28; border `ink` 3; bevel 6 |
| `combo-mat` | `#2A66FF → #1F5BFF → #1540D6` | panel Combo Sementara; border `ink` 2,8; bevel 4; caption putih (5,25–7,67:1) |
| `combo-placeholder` | fill `#FFFFFF0A`, stroke `#FFFFFF36` dashed `[4,3]` | slot combo kosong (166×80, 2 kolom) |
| `drop-highlight` | fill `#FFD21F14`, stroke `#FFD21F` dashed `[6,4]` | state drag di area Combo Sementara; panel border kuning |
| `combo-scroll` | track `#FFFFFF33`, thumb `#FFD21F` | scrollbar internal area combo |
| `sheet-disabled` | `#EFEAD9 → #E2DCCB`, teks/ikon `#5F5B80`, border dashed `[5,3]` | tombol selesai disabled; 5,29:1–4,65:1 |
| `pick-halo` | `#FFD21F` + centang `#7BE32B` | kartu terpilih (halo 3 px + centang 16/13) |
| `toast-error` | bg `#FFF7EC`, border/teks `#A10E26` | toast error di atas tombol selesai atau y=606 di Meja |
| `sheet-lock-pill` | bg `#B7F45A`, fg `ink` | pill `Jago + target turun` saat lock terpenuhi |

Nilai turunan lain: isi pending `#FFE06633`; gloss panel `#FFFFFFB3`; divider `#17153F22`; border halus baris `#17153F1F`; placeholder rail fill `#FFFFFF08` + stroke `#FFFFFF36`; shadow `#17153F` alpha 33–66%; Deck nonaktif opacity 0,72; teks legenda rail putih solid `#FFFFFF`; pemisah baris `#17153F14`–`#17153F22`.

**Gradien**

- Langit: `#37BBFF → #7ED7FF → #A9ECFF` (vertikal).
- Rim meja: `#FFF08A → #FFD21F → #FF8A1F`; permukaan meja: `#2A66FF → #1F5BFF → #1540D6`.
- Panel/sheet/tray/tile krem: `#FFFDF4 → #FFF4DC/#FFF6E2 → #FFEBC4/#FFEFD1`; Sheet Susun `#FFFDF4 → #FFF8E7 → #FFF0CF`; dialog `#FFFDF4 → #FFF6E2 → #FFEFD1`; hero pemimpin `#FFFDF4 → #FFF4DC → #FFEBC4`; tab idle `#FFFDF4 → #FFF3D8`; panel hitung mundur `#FFFDF4 → #FFF6E2`.
- Wajah kartu: `#FFFFFF → #FFFDF4 → #FFF7E6`.
- Tombol utama / pil giliran sendiri: `#FFF08A → #FFD21F → #FFA61F` atau `#FFE66D → #FFD21F → #FFA61F`, teks `ink`.
- Tombol sekunder/putih: `#FFFFFF → #FFFDF4 → #FFF0D2`, teks `ink`.
- Tombol konfirmasi: `#C4F66A → #6FE02A → #48BE1E`, teks `ink`; tombol biru gelap `#2560F0 → #1A46D8`, teks `white`; tombol bahaya `#D52138 → #B1102A`, teks `white`.
- Kartu belakang: `#FF5F68 → #EE2F45 → #D91E36`, bingkai dalam `#FFE066`, bintang `#FFE66D`.
- Nonaktif menu/kesulitan/sheet: `#EFEAD9 → #E2DCCB`; opsi AI terpilih `#FFF9D1 → #FFE66D`; hero juara `#FFF6A8 → #FFE66D → #FFC93C`; hitung mundur aktif `#FFE66D → #FFD21F → #FFA61F`; mat Combo `#2A66FF → #1F5BFF → #1540D6`; StatChip `#FFFFFF → #FFF9E8`; SeatTile/baris terputus `#F7F3E8 → #EAE4D4`.

**Kontras (WCAG 2.1, terverifikasi)**

| Pasangan | Rasio |
|---|---|
| `ink` di `cream` / putih | 16,96:1 / 17,7:1 |
| `ink-soft` di `cream` / putih | 6,57:1 / 6,69:1 |
| `ink-soft` di `#FFF6E2` / `#FFEFD1` / `#E9E4D6` | 6,23:1 / 5,9:1 / 5,27:1 |
| `suit-red` di `cream` / putih | 4,92:1 / 5,01:1 |
| `white` di `royal-top` / `royal-deep` | 4,73:1 / 7,67:1 |
| `white` di `royal` (`#1F5BFF`) / `#2A66FF` | 5,25:1 / 4,73:1 |
| `white` di `red-deep` (`#C4162E`) | 6,00:1 |
| `white` di `#D52138` / `#B1102A` | 5,12:1 / 7,05:1 |
| `white` di `#2560F0` / `#1A46D8` | 5,24:1 / 7,21:1 |
| `danger-ink` di `#FFF7EC` (toast error) | 7,58:1 |
| `danger-ink` di `danger-bg` (`#FFE3E6`) | 6,67:1 |
| `danger-ink` di krem | 7,91:1 |
| `ink` di `yellow` / `yellow-light` / `orange` / `lime` / `gold` | 11,92 / 13,81 / 7,33 / 10,58 / 7,9 |
| `ink` di `#FFF6A8` / `#FFE66D` / `#FFC93C` / `#FFD21F` / `#7BE32B` / `#FFA61F` | 15,63 / 13,81 / 11,25 / 11,92 / 10,58 / 8,82 |
| `ink` di `#D5F2FF` | 14,79:1 |
| `muted-disabled` di `disabled-bg` (`#E9E4D6`) | 5,02:1 |
| `#5F5B80` di `#EFEAD9` / `#E2DCCB` | 5,29:1 / 4,65:1 |
| `#174EA6` di putih | 7,85:1 |
| `white` solid (legenda rail) di `royal-top` | 4,73:1 |
| `#5A5785` di `#D5D0C2` | 4,35:1 — hanya ikon/segmen non-teks, bukan teks |
| `#FFD21F` di `#1F5BFF` | 3,62:1 — tidak untuk teks; caption panel combo memakai putih |

Aturan: tidak ada teks putih di atas kuning/oranye/limau; selalu `ink`. Teks putih hanya di royal/`red-deep`/biru gelap. Label kecil memakai `ink` atau `ink-soft` (bukan putih transparan).

### 3.2 Spasi & ukuran

- **Skala 4 dp:** `2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 48, 60`. Pengecualian kecil yang disengaja: gap 5 antar SeatTile, overlap/pitch rail 44, gap kartu Table 2, gap grup Table 8.
- **Base:** `screen-x` 16 (topbar kiri/kanan; baris kursi mulai x=16); `panel-x` 10 (mat & hand tray lebar 370); `inner-8` 8 (TableBar/table sheet dari tepi surface; padding kartu internal); `touch-min` 44×44.

**Tata letak Meja (v0.2, dipertahankan v0.5)**

| Konstanta | Nilai | Pakai |
|---|---|---|
| `seat-w`/`seat-h`/`seat-gap` | 116 / 76 / 5 | 3 kursi: 3×116 + 2×5 = 358 |
| `mat` | 370 × 488 (rim 4, inset 6) | x=10, y=158; radius 38, border ink 4, bevel 8 |
| `surface` | 358 × 476 | inset 6 di dalam mat, radius 32 |
| `rail-header` | 342 × 22 | di (8,8) dalam surface |
| `rail` | 358 × 362 | di (0,33); 4 baris × 7 slot, slot 42×86, pitch x 44, pitch y 92 |
| `rail-inset-x` | 15 | slot kolom 0 mulai x=15; kolom 6 berakhir x=343 |
| `tablebar` | 342 × 60 | di (8,401) dalam surface; radius 18, border 2,4, bevel 3 |
| `hand-tray` | 370 × 162 | (10,650), radius 28, border ink 3, bevel 6 |
| `hand-card` | 64 × 94 | base y=60; step = min(68, (346−64)/(n−1)); selected lift 10 |
| `sort-btn` | 82 × 44 | di (212,2) dalam tray |
| `stat-chip` | 50 × 26 | SeatTile (6,38) & (60,38); header tray (104,11) & (158,11) |
| `sheet` (Meja Terbuka) | 374 × 264 | (8,560); radius 28, border ink 3, shadow atas `0 -5` |
| `settings-panel` | 374 × 794 | (8,28); radius 32, border ink 3, bevel 6 |
| `toast` | tinggi 36, max-w 358 | y=606, centered; wrapper 390×36 |
| Posisi vertikal Meja | status bar 0–28; top bar 358×44 di y=30–74; baris kursi y=78–154 (16,78); mat y=158–646; Hand tray y=650–812; inset bawah y=812–844 (gesture bar 831) | `topbar` 358×44 di (16,30), `spaceBetween` |
| Target sentuh | 44 × 44 | kartu rail 44×86, Deck 62×44, Settings/close/mute/copy 44, sort 82×44, tombol keluar 350×56, baris slider 50, switch 52×44 |

**Startup, Menu, Room, Ruang Tunggu, Hasil, Dialog (aktif)**

| Layar / bagian | Konstanta |
|---|---|
| Semua layar | viewport 390×844; status chrome 0–28; back 44×44 di (16,30); judul layar Lilita 21–24 di x=72 atau x=16; margin konten 16 (lebar 358); panel utama x=10 (370) atau x=8 (374); grid 4 px |
| Lobby 01 Intro | wordmark 82 (×3,65 ≈ 299 lebar); 3 kartu `intro` 88×128 di (70,486), (151,420), (232,486); tagline pill h32 di y=366; `Lewati` 96×44 di (278,30) |
| Lobby 02 Menghubungkan | wordmark 40 di (122,74); title 27 di y=148; kartu 330×246 di (30,222); track 250×14; info pill 330×44 di (30,492) |
| Lobby 03 Gagal | kartu 330×218 di (30,216); warning 36; tombol 330×56 di y=462 dan y=530; helper y=600 |
| Lobby 04/05 Menu | wordmark 44 di (20,46); kartu belakang 44×60 di (324,42); profil 358×76 di (16,148); tombol menu 358×80/90 di x=16 y=238, 330, 422, 524; info pill 358×44 di (16,622) |
| Profil | avatar 44 di (12,16); nama 15; sub 8,8; tombol Google tamu 148×44 di (196,16); chip Google login 98×30 di (246,23) |
| Menu button | icon tile 48×48 di (14, tengah); judul Lilita 19 di x=74; sub 9,4; pill SEGERA h26 ikon tunggu; chevron circle 34 di (w−48, tengah) |
| Lobby 06/07 Pengaturan | panel 374×794 di (8,28); Audio 350×152 di (12,68); Getaran 350×64 di (12,228); Akun 350×180 di (12,308); Bahasa 350×64 di (12,500); caption auto-save y=586; `Keluar Game` 350×56 di (12,610); brand y=754 |
| Confirm dialog | dialog 334×228 di (28,300); ikon peringatan 28 di (153,18); judul y=52; isi y=82; tombol 136×48 di x=24 & x=174, y=160; scrim 390×844 |
| Lawan AI | panel 370×498 di (10,86); opsi 3p/4p 165×76 di x=16/189, y=60; baris kesulitan 338×64 di y=168/240/312; `Mulai Latihan` 338×56 di panel y=420; info pill 370×44 di (10,602) |
| Room 01 | panel 370×518 di (10,86); field nama 338×52 di (16,14); kartu Buat 338×132 di (16,112); kartu Gabung 338×212 di (16,290); tombol 310×52; info pill 370×44 di (10,622); helper y=682 |
| Ruang Tunggu | kode room 358×92 di (16,84); baris pemain 358×72 di y=224, 304, 384, 464; info pill 358×44 di y=556; banner hitung mundur 358×64 di y=546; `Siap`/`Batal Siap` 358×60 di y=620; `Keluar Room` 358×50 di y=690; helper y=752 |
| Hasil — header & tab | judul 22 di (16,32); meta 8,8 di y=56; pill penyebab 138×28 di (236,32); tab 114×44 di x=16/136/256, y=74 |
| Hasil — pemimpin | hero 370×64 di (10,126); tabel 370×252 di (10,198) dengan Trap / 370×232 tanpa Trap; `Ajukan Banding` 358×48 di y=462; `Lanjut Match` 358×64 di y=522; `Keluar Match` 190×44 di (100,598); catatan y=654 |
| Hasil — juara | hero 370×148 di (10,126); tabel 370×232 di (10,284); `Ajukan Banding` 358×52 di y=528; `Keluar` 200×48 di (95,592); catatan y=652 |
| Hasil — Explosion | hero 370×64 di (10,126); tabel 370×252 di (10,198); `Lanjut Match` 358×64 di y=470; `Keluar Match` 190×44 di (100,546); catatan y=602 |
| Hasil — Rincian Kartu | chip pemain 85×64 di x=16+i×91, y=126; detail 358×414 di (16,202); grup 156×82; kartu 42×56; centang 15×15 |
| Hasil — Discard & Deck | panel 358×468 di (16,126); Discard 7 kolom pitch 44 (kartu 64×86) × baris 92; halo teratas 70×92 + mahkota 18×18; divider y=226; Deck 6×3 kartu 42×56, x=35,5+kolom×49, y=258+baris×62 |
| Hasil — Banding | panel sistem 370×168 di (10,86); panel banding 370×190 di (10,264); ringkasan 370×110 di (10,464); `Ajukan Banding` 358×56 di y=590; `Batal` 358×48 di y=658; grup 222×82/112×82 (sistem), 160×82 (banding); halo kartu 48×62; centang 15×15 |
| Tabel hasil | kolom mulai x=102, lebar 36 (7 kolom); baris mulai y=48, tinggi 42; kartu 42×56 selalu 7 kartu per baris (7×44−2 = 306 ≤ 346); 8 kartu Explosion pitch 43,4; 9 kartu 3 pemain pitch adaptif min(44, (346 − gaps − 42)/(n−1)) |
| Target sentuh | semua tombol ≥44; tab 114×44; chip pemain 85×64; opsi AI 165×76; baris kesulitan 338×64; tombol back/close/mute 44×44; kartu grup 42×56 dibungkus area tekan ≥44 |

**Sheet Susun v0.5**

| Bagian | Konstanta |
|---|---|
| Sheet | frame 390×816 di y=28; handle 48×4 di (171,12 rel); header rel y=20–44; legenda rel y=52–74; panel combo rel y=90 (h=338 mode nyaman / 232 mode padat); header Hand rel y=438 / 330; grid rel y=490 / 380; tombol selesai rel y=716 (358×56); footnote rel y=780 |
| Header sheet | judul Lilita 19 di (16,20); pill `FASE SUSUN` 96×24 di (158,20); pill `HARUS SELESAI` 112×24 di (262,20); chip legenda `JAGO` 58×22, `TARGET` 72×22, `IKUT` 56×22 di x=16/80/158; catatan lock di x=222..374 |
| Kartu sheet — nyaman | 60×84, radius 11, grid 5 kolom × 2 baris, gap 6; grid 324×174 terpusat x=33; kapasitas 10 kartu |
| Kartu sheet — padat | 44×60, radius 8,5, grid 7 kolom × 5 baris, gap 4; grid 332×316 terpusat x=29; kapasitas 35 slot (34 kartu) |
| Tanda kartu | mode nyaman strip 56×13 di (2,68); mode padat strip 40×10 di (2,48); ikon pojok tile combo 12×12 di kanan atas kartu |
| Combo Sementara | panel 358×338 (nyaman) / 358×232 (padat); area gulir 338×292 / 338×186; tile 166×80 (1 baris), 138 (2 baris), 196 (3 baris); pitch kartu 4 per baris = (166−10−42)/3 ≈ 38; baris 58 |
| Sort & pilihan | tombol urut 82×44 di x=292; pill pilihan 68×24 di x=214 (header Hand); tombol selesai 358×56 di x=16 |
| Meja (v0.5) | tidak berubah dari v0.2: rail 28 slot, TableBar 342×60, tray 370×162, kartu Hand 64×94, kartu rail 64×86, kartu Table 42×56, toast y=606 |

Safe area: konten dimulai y=30 (status bar 30) dan berakhir y=814 (gesture bar 30; mock y=831). Latar langit boleh penuh sampai tepi. Layout portrait terkunci; terapkan ulang `react-native-safe-area-context` saat inset berubah.

### 3.3 Radius, garis, bevel

| Token / area | Nilai |
|---|---|
| `radius-xs` | 8,5 — kartu Table 42×56 |
| `radius-sm` | 8 / 9 / 10 — StatChip, slot placeholder, kartu rail, kartu belakang |
| `radius-md` | 12 / 14 — kartu Hand, tag Table, tombol urut, chip pending, tombol salin |
| `radius-lg` | 16 / 18 — tombol Deck, SeatTile, TableBar |
| `radius-xl` | 20 / 22 — kartu Pengaturan, tombol utama |
| `radius-2xl` | 28 — hand tray, sheet, panel |
| `radius-3xl` | 32 / 38 — surface meja / rim meja, panel Pengaturan |
| `radius-pill` | 999 — pil, badge, chip, pil giliran |
| v0.3 aktif | profil 22; menu button 22; field 16; tombol form 22; room code card 24; baris Ruang Tunggu 20; kartu skor hasil 24; panel AI 32; opsi AI 18; baris kesulitan 18 |
| v0.4 | dialog 24; tombol bahaya 22; tab 14; hero pemimpin 22; hero juara 28; panel hasil 24; kotak grup 12; banner hitung mundur 20; badge angka 22 |
| v0.5 | sheet atas 28; panel Combo 24; tile combo 12; kartu sheet 11 / 8,5; strip tanda 999; tombol selesai 22; pil/badge 999; centang lingkaran |

Garis: 1,2–1,8 divider/border halus/placeholder; 2–2,5 kartu, chip, tile, tombol kecil; 2,4–3 panel, tray, sheet; 4 rim meja. v0.5: 1,2–1,4 chip/legenda/tanda; 1,8–2,3 tile/kartu; 2,6–3 panel/tombol; 3 sheet. Outline tinta selalu `ink`; nada nonaktif `#5F5B80`; garis pemisah `#17153F14`–`#17153F22`.

Bevel selalu `dropShadow` keras (blur 0, offset `[0, bevel]`, `#17153F` alpha 33–66%): 2 untuk kontrol kecil; 3 untuk tile/TableBar/kartu; 4 untuk tombol utama; 6 untuk tray/panel; 8 untuk mat; sheet memakai offset `[0,-5]`. Nilai v0.4: tombol bahaya bevel 3 `#17153F55`; dialog bevel 5 `#17153F66`; tab bevel 2 (`#17153F55` aktif / `#17153F33` idle); hero pemimpin bevel 3; hero juara bevel 5; panel hasil bevel 3; kotak grup bevel 2; banner hitung mundur bevel 3. v0.5: sheet bevel 6; panel Combo 4; tile combo 2.

### 3.4 Tipografi

Font dibundel lokal di `design/fonts/`: `LilitaOne-Regular.ttf`, `Nunito.ttf` (+ `OFL-*.txt`); `JetBrains Mono` untuk teks teknis (dibundel saat implementasi). Tidak ada request jaringan. Semua teks UI Indonesia; teks teknis (kode room, ID, kode error) monospace.

| Peran | Family / weight | Ukuran / line-height | Pakai |
|---|---|---|---|
| Display XL | Lilita One | 34–82 / 1,0–1,1 | wordmark `CEKI!` (intro 82, menu 44/40, SG/footer 34–64) |
| Display L | Lilita One | 21–30 / 26 | judul layar 21–24, judul Pengaturan 24–25, juara 28–30 |
| Display M / sheet | Lilita One | 18–20 / 22–24 | judul sheet 18, Sheet Susun 19, dialog 19, hero pemimpin 19, panel 21 |
| Title / Button | Lilita One | 15–19 / 16–19 | label tombol 15–17, `Selesai & buang` 16, menu 19, `GILIRANMU` 15, tombol keluar 17, hero hasil 19 |
| Body | Nunito 600–800 | 10–13 / 14–18 | teks UI, toast 12, catatan, dialog 9,4/line 13, helper 8,6–8,8, caption auto-save 9,2, header Hand 12,5 |
| Label | Nunito 800–900 | 9,5–11 / 11–14 | nama pemain 11,2, label kontrol 11,2 |
| Micro | Nunito 800–900 | 6,2–9,8 / 8–12 | label chip `KARTU`/`SKOR` 7,4, `DECK` 6,8, `TABLE` 7,6, `DISCARD` 9,3, `Belum final` 7,4, legenda rail 8,4, tab 9,8, label grup 7,2, caption combo 8,0, label tile 7,2, tanda 7,4/6,2, pill fase 7,4–7,8, legenda 7,8 |
| Mono | JetBrains Mono 700 | 10–32 / 12–21 | kode room 32, ID 10–18, `ERR_NETWORK`, `7K2P`, `a1b2c3d4` |
| Rank/suit Hand | Lilita One | rank 22 (`10`: 18,5), suit 15, emblem 30 | kartu 64×94 |
| Rank/suit Discard rail | Lilita One | rank 18 (`10`: 15,5), suit 13, emblem 26 | kartu 64×86 |
| Rank/suit Table | Lilita One | rank 14,5 (`10`: 12,5), suit 11, emblem 17 | kartu 42×56 |
| Rank/suit Sheet nyaman | Lilita One | rank 20 (`10`: 16,5), suit 13, emblem 24 | kartu 60×84 |
| Rank/suit Sheet padat | Lilita One | rank 14,5 (`10`: 12,5), suit 11, emblem 15 | kartu 44×60 |
| Angka tabel hasil | Lilita One | 9,2; header kolom 5,25 (mock) | sel skor; di RN header ≥8 sp atau 2 baris |
| Juara | Lilita One | total 40; nama 28; `TOTAL AKHIR` 7,6; total/target 9,2; caption 8,2 | hero juara `Hasil 05` |

Aturan: rank dan suit selalu ditampilkan bersama simbol; kartu `10` memakai ukuran rank 2 digit yang diturunkan agar tidak menyempit keluar index. Nama pemain panjang dipotong ellipsis 1 baris; nama lengkap tetap tersedia untuk aksesibilitas. Catatan implementasi RN: label micro di mock 6,8–9,5 dp hanya untuk label non-kalimat; naikkan ke floor 9–10 dp untuk micro, 12 sp untuk body; label bacaan ≤9 sp dijadikan ≥11 sp; label tanda mode padat ≥8 sp; verifikasi text scaling Android/TalkBack.

### 3.5 Gerak & sentuh

| Token | Nilai | Pakai |
|---|---|---|
| `dur-press` | 100 ms | umpan balik tekan (bevel turun) |
| `dur-select` | 160 ms | pilih/batal pilih, lift kartu 10 dp, masuk mode pilih, ring/centang |
| `dur-card` | 180 ms | kartu pindah Deck/Discard/Table/Hand; drop combo; kartu mental balik |
| `dur-turn` | 180 ms | SeatTile pop/naik saat giliran berganti (one-shot) |
| `dur-ceki` | 140 ms | badge Ceki pop-in (one-shot) |
| `dur-toast` | 120 ms | toast fade/slide masuk-keluar |
| `dur-overlay` | 180 ms | sheet Meja Terbuka / panel Pengaturan naik-turun |
| `dur-dialog` | 160 ms masuk / 120 ms keluar | confirm popup (scrim fade + dialog scale 0,96→1) |
| `dur-tab` | 140 ms | konten tab crossfade; tab indicator instan |
| `dur-countdown-step` | 150 ms | opsional angka badge berpindah (scale 1→1,06→1) per tick; tidak loop |
| `dur-champion` | 240 ms | hero juara masuk (fade/scale 0,97→1, satu kali); bintang statis |
| `dur-reveal` | 240 ms | masuk layar/tab Hasil (one-shot) |
| `dur-sheet` | 180 ms masuk / 150 ms keluar | Sheet Susun naik dari bawah (translateY 24→0 + fade) |
| `intro-logo` | 400 ms, scale 0,85→1 + opacity 0→1 | wordmark intro |
| `intro-cards` | 420 ms, stagger 80 ms | tiga kartu kipas deal-in |
| `intro-glow` | 300 ms | bloom glow logo |
| `intro-total` | ±1.600 ms | durasi total sebelum pindah ke Menghubungkan |
| `ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | semua transisi |
| `hold-delay` | 180–250 ms | ambang hold untuk mulai pilih / mengangkat grup |
| `motion-reduced` | 0 ms | reduced motion: semua perubahan instan; intro dilewati; sheet tanpa animasi; hitung mundur tetap berjalan logis |

Tidak ada animasi loop/kedip di layar mana pun; latar statis; ghost drag hanya muncul selama gesture; scroll memakai perilaku native. Grafis bergerak bukan bagian desain; animasi hanya memperjelas perubahan state. Hitung mundur 5 detik adalah timer server (fungsional), bukan animasi.

Target sentuh: minimal 44×44 dp untuk semua elemen interaktif; tidak ada hover; pressed/focus state terlihat; kartu Hand ditargetkan per kartu dengan area ≥44 px (step minimal ~35 px di 9 kartu; hit slop; area antar kartu tidak saling menutupi lebih dari step). Di sheet, area sentuh kartu = ukuran kartu (≥44×60). Fokus keyboard/switch: ring luar 3 px `yellow-light`/emas + celah 2 px `ink` di semua elemen interaktif termasuk kartu Hand.

---

## 4. Catatan komponen

### 4.1 `CardFace` & `CardBack`

| Ukuran | w × h | radius | stroke | rank | rank `10` | suit | emblem | Posisi index |
|---|---|---|---|---|---|---|---|---|
| Hand | 64 × 94 | 12 | 2,5 | 22 | 18,5 | 15 | 30 | pad 6, top 1,5, suit y 22, emblem y 43 |
| Discard rail | 64 × 86 | 10 | 2,4 | 18 | 15,5 | 13 | 26 | pad 6, top 2,5, suit y 21,5, emblem y 44 |
| Table | 42 × 56 | 8,5 | 2,0 | 14,5 | 12,5 | 11 | 17 | pad 3,5, top 1,5, suit y 15, emblem y 29,5 |
| Kartu belakang | 52 × 72 | 10 | 2,5 | — | — | — | bintang 4 sudut `w×0,44` | bingkai dalam 4, kilau & titik dekoratif |

- Wajah: gradien `#FFFFFF → #FFFDF4 → #FFF7E6`, border ink, shadow keras `[0,3]` (Hand/rail) atau `[0,2]` (Table). Suit selalu simbol: ♥♦ `#D91E36`, ♠♣ `ink`.
- Emblem besar di tengah hanya untuk kartu Hand, kartu teratas rail, kartu Table, dan kartu Sheet. Kartu rail non-teratas tidak memakai emblem agar tidak ada dekorasi terpotong di area index.
- Kartu terpilih di Hand: terangkat 10 dp, ring kuning 70×100 (radius 15, border ink 2,2), lencana centang limau 19×19 di kiri-bawah (x+4, y+71), plus pill `2 dipilih`/`N dipilih` di header tray.
- Kartu rail target: ring kuning 70×92, centang 19×19 di kiri-bawah; kartu teratas terangkat 3 dp, halo 70×92 kuning + border ink, mahkota 18×18 di kanan-atas, emblem tampil.
- Tidak ada highlight/animasi yang menandai kartu "valid" atau Jago/combo/Explosion. (Tanda JAGO/TARGET/IKUT hanya muncul setelah pemain mendeklarasikan Jago dan mengambil target di Sheet Susun; lihat 4.10.)
- Kartu belakang: gradien `#FF5F68 → #EE2F45 → #D91E36`, bingkai dalam `#FFE066`, bintang 4 sudut `#FFE66D` lebar `w×0,44`, bingkai dalam 4, kilau & titik dekoratif; 52×72 radius 10 stroke 2,5.
- Deck: 3 kartu belakang bertumpuk + pil `Deck · N`; bila kosong `Deck · 0` dan kartu redup (tetap teks + ikon, bukan hanya warna). Di Meja v0.2 tombol Deck berukuran 62×44 (lihat TopBar).

### 4.2 `DiscardRail`

- Frame 358×362 di dalam surface, header 342×22 di (8,8) relatif surface, rail mulai y=33.
- 28 placeholder selalu digambar: 4 baris × 7, slot 42×86 radius 9, dashed `[4,3]`, fill `#FFFFFF08`, stroke `#FFFFFF36`; posisi x = 15 + c × 44, y = r × 92.
- Kartu 64×86 digambar berurutan; kartu i+1 mulai 44 dp di kanan kartu i, sehingga menimpa 20 dp sisi kanan kartu i dan menyisakan strip kiri 44 dp (index tetap terbaca). Kartu terbaru paling atas.
- Header: pill `DISCARD · N` (Lilita 9,3, kuning gradien, border 1,8) di kiri; legenda 2 baris `kiri → kanan · baris atas dulu` / `★ = kartu teratas (slot terakhir)` (Nunito 8,4 ExtraBold putih solid, center) di tengah; chip target lime `✓ Target: 6♦` di kanan bila ada pilihan.
- Bila kartu >28: rail menjadi area scroll vertikal internal (4 baris terlihat), kartu tetap dapat di-tap; tidak ada scroll horizontal. Slot placeholder tetap ada untuk sisa ruang.
- Server tetap otoritas validitas target; UI tidak menandai kartu yang bisa diambil sebelum dipilih.

### 4.3 `TableBar` & `Meja Terbuka`

- `TableBar` 342×60 di (8,401) dalam surface, radius 18, border 2,4, bevel 3, gradien krem; label `TABLE` (7,6 ExtraBold) + subjudul (`4 kursi · semua combo` atau `Combo Sementara aktif`) + `Lihat ›` di kanan.
- Mode default: 4 pil kursi 76×32 (avatar 16 + nama 9 + jumlah kartu Lilita 11,5), x = 12 + i × 81. (Di v0.5 TableBar tidak lagi punya mode drop/`Combo Sementara`; area Combo Sementara ada di Sheet Susun.)
- Tap TableBar / `Lihat ›` → overlay `Meja Terbuka`: sheet 374×264 di (8,560), radius 28, border ink 3, shadow atas `0 -5`; handle 48×4; judul `Meja Terbuka` Lilita 18; caption 9; tombol tutup 44×44 di (318,4); area daftar 354×208 di (10,50).
- Baris Table: final 56 dp, empty 16 dp (teks `Budi · belum ada combo` 9), pending 72 dp; gap 2. Tag kursi 50×44 (avatar 18 + nama 8,8, truncate); kartu Table 42×56, jarak 2 dalam grup, jarak 8 antar grup. Sampel 4 baris = 56+2+16+2+56+2+72+2 = 208 dp (pas); lebih dari itu scroll vertikal di area daftar.
- Pending hanya digambar untuk pemilik (`row = Kamu`, border dashed orange, latar `#FFE06633`, label `Belum final`). Pending pemain lain tidak ditampilkan; yang tampil hanya combo final.

### 4.4 `SeatTile` & `StatChip`

- `SeatTile` 116×76; tile 116×70 di y=4 (y=2 saat giliran), radius 18, border ink 2,5, bevel 3, gradien krem, gloss 100×10 putih 70% di (8,4).
- Avatar 24×24 di (8,8): warna kursi + inisial Lilita 13; teks putih untuk kursi merah/biru, `ink` untuk kuning/limau. Nama di x=37 y=10, lebar 71, Nunito ExtraBold 11,2, 1 baris truncate.
- `StatChip` 50×26, radius 8, border ink 1,5, gradien `#FFFFFF → #FFF9E8`: ikon 11 di x=4, label micro 7,4 (`KARTU`/`SKOR`) di (17,2), nilai Lilita 12,5 di (17,10,5). KARTU di (6,38), SKOR di (60,38). Komponen yang sama dipakai di header tray Hand.
- **Giliran:** tile naik 2 dp, halo 122×74 radius 21 kuning border 3,2 + glow `#FFD21F80` radius 6, pointer segitiga 16×10 di (50,-2) kuning border ink 1,8. Animasi hanya pop/naik 180 ms one-shot saat giliran berganti. Label aksesibilitas: "Sedang giliran".
- **Ceki:** ring emas 30×30 di (5,5) border 2,6 + badge bintang 14×14 kuning di (20,21) (menempel di avatar). Pop-in 140 ms one-shot. Tidak ada teks di tile; label TalkBack menyebut `Ceki`.
- **Terputus:** tile gradien redup `#F7F3E8 → #EAE4D4`, border `ink-soft` dashed `[4,3]`, avatar abu `ink-soft` dengan ikon colokan 14×14 di (20,21), nama di y=7, microtext `Terputus` 7,5 ExtraBold `danger-ink` di (37,20). Tidak memakai opacity pada seluruh tile agar teks tetap kontras. Label TalkBack: "Terputus".
- Tidak ada badge/ribbon mengambang; status selalu punya penanda bentuk/ikon/teks kedua.

### 4.5 `TopBar`

- 358×44 di (16,30), `spaceBetween`.
- Pil giliran (tinggi 34, radius pill, border ink 2,4, bevel 3): giliran sendiri memakai gradien `#FFE66D → #FFD21F → #FFA61F` dengan ikon play 9 + `GILIRANMU` Lilita 15 + pemisah + fase `Ambil 1 kartu`/`Susun & buang` Nunito 800 10,5; giliran orang lain memakai permukaan krem-putih dengan titik warna kursi 10 + `Giliran <Nama>` Lilita 14,5 + pemisah + `fase ambil`.
- Tombol Deck 62×44: radius 16, border ink 2,4, bevel 3, ikon kartu belakang mini 20×28 (bintang 4 sudut), label `DECK` 6,8, angka deck Lilita 13. Opacity 0,72 saat bukan giliran sendiri. Tap = ambil dari Deck.
- Tombol Settings 44×44: lingkaran radius pill, border ink 2,4, bevel 3, ikon 3 slider horizontal + 3 knob.
- Saat SSE putus: slot pil giliran + Deck diganti banner 306×40 radius pill `danger-bg`, border ink 2,3, ikon colokan 15 + teks `Terputus, menyambung ulang` 12 ExtraBold `danger-ink`; tombol Settings 44 tetap di kanan.
- Wordmark `CEKI!`, kode room, pill `Tersambung`, dan tombol `Host` tidak tampil di Meja.

### 4.6 `Toast` overlay

- Wrapper 390×36 di y=606 (Meja); di Sheet Susun toast error 336×36 di y=698 (rel 670). Komponen pill tinggi 36, max-width 358, padding 0 12, radius pill, border 2,2, shadow `[0,3]`.
- Error: latar `#FFF7EC`, border + teks `danger-ink`, ikon peringatan segitiga kuning 16 (isi `ink`), teks 12 ExtraBold. Info: latar `cream`, border `ink`, ikon centang 12, teks `ink`.
- Bukan modal; pointer-events none; tidak menggeser layout; auto-dismiss ±2,5–3 detik atau hilang saat aksi berikutnya; fade/slide 120 ms (reduced motion instan); diumumkan lewat live region TalkBack.

### 4.7 `HandTray`, `HandGrid` & auto-sort

- **Meja:** tray 370×162 di (10,650), radius 28, border ink 3, bevel 6, gradien krem, gloss 338×12. Header y 2–46: avatar 20×20 (kuning) + `Kamu · Ayu` 11,2 ExtraBold di (38,15); `StatChip` KARTU di (104,11), SKOR di (158,11); tombol urut 82×44 di (212,2) dengan ikon sort 13 + label Nunito 900 9,5 (`Urut nilai` / `Urut simbol`); pill pilihan 22 dp lime di kanan (296–356, y 2–46) berisi centang + `2 dipilih`.
- Kartu 64×94, base y=60, `step = min(68, (346−64)/(n−1))` untuk n>1, `start = (370 − total_w)/2`; kartu terpilih diangkat 10 (y=50), digambar terakhir (paling atas), membawa ring + centang + pill jumlah. Kartu normal tidak terangkat.
- Kartu baru dari Deck/Discard selalu ditambahkan di ujung kanan; tidak ada auto-sort saat kartu datang. Urutan lokal (manual/sort) tidak dikirim ke server sebagai event; state tampilan boleh disimpan lokal per game.
- Auto-sort: tap = urut nilai `2 → … → 10 → J → Q → K → A`; tap berikutnya = urut simbol `♠ → ♦ → ♣ → ♥`; tap berikutnya kembali urut nilai. Bukan switch on/off; label tombol menunjukkan kriteria aksi berikutnya. Sortir hanya mengubah urutan tampilan hand.
- **Sheet HandGrid (v0.5):** nyaman 5 kolom × 2 baris, kartu 60×84, gap 6, x0=33; padat 7 kolom × 5 baris, kartu 44×60, gap 4, x0=29. Urutan baris-major; kartu baru (dari Discard) ditambahkan di ujung kanan daftar; sort manual/auto mengubah urutan tampilan. Sort button 82×44 di header Hand (kanan), pill `N dipilih` 68×24 di kirinya; label tombol menunjukkan kriteria aksi berikutnya (`Urut nilai` → `Urut simbol` → `Urut nilai`). Manual sort: hold-drag kartu tidak terpilih ke slot lain; drop indicator garis vertikal; tidak mengirim event. Kartu terpilih di-hold-drag ke Combo Sementara, bukan untuk reorder.

### 4.8 `SheetSusun`

- Panel modal 390×816 di y=28; handle 48×4; header, legenda, area Combo, header Hand, grid, tombol selesai, footnote. Tidak ada tombol close/back; `HARUS SELESAI` adalah informasi, bukan aksi. Panel memakai `sheet-surface` `#FFFDF4 → #FFF8E7 → #FFF0CF`, radius atas 28, border ink 3, bevel 6.
- Header: judul `Susun & Buang` Lilita 19 di (16,20); pill `FASE SUSUN` 96×24 di (158,20) kuning + lock; pill `HARUS SELESAI` 112×24 di (262,20) abu + lock; legenda chip `JAGO` 58×22, `TARGET` 72×22, `IKUT` 56×22 di x=16/80/158; catatan lock `Wajib turun: Jago + Target` di x=222..374.
- Dua mode kepadatan dipilih otomatis dari jumlah kartu Hand: **nyaman** (≤10) dan **padat** (11–34). Mode boleh berubah saat kartu turun/kembali; posisi scroll Combo dipertahankan.
- Header Hand: `TANGAN · N kartu` Nunito 800 12,5; tombol urut 82×44 di x=292; pill pilihan 68×24 di x=214.
- Grid Hand di rel y=490 (nyaman) / 380 (padat); panel Combo di rel y=90 (tinggi 338 nyaman / 232 padat); tombol selesai rel y=716 (358×56); footnote rel y=780.
- Toast error muncul di y=698 (rel 670), tepat di atas tombol selesai; tidak menggeser layout.

### 4.9 `SheetCard` (60×84 / 44×60)

- Wajah krem, border ink, shadow keras; rank+suit kiri-atas, emblem tengah, area bawah 16/12 dp disisihkan untuk strip tanda agar tidak menutupi index.
- Mode nyaman: 60×84, radius 11, rank 20 (`10`: 16,5), suit 13, emblem 24. Mode padat: 44×60, radius 8,5, rank 14,5 (`10`: 12,5), suit 11, emblem 15. Area sentuh = ukuran kartu (≥44×60).
- Terpilih: halo kuning 3 px di luar kartu + centang limau 16×16 (nyaman) / 13×13 (padat) di pojok kanan atas; tidak mengangkat kartu di grid agar tidak menimpa baris lain. Pilihan memakai bentuk berbeda dari tanda.

### 4.10 `MarkerBadge` & `LegendChip`

- `JAGO`: latar limau, ikon bintang, teks ink. `TARGET`: latar merah muda `#FFE3E6`, ikon bendera, teks `#A10E26`. `IKUT`: latar biru langit `#D5F2FF`, ikon panah bawah, teks ink. Bentuk ikon berbeda + teks + warna (tidak bergantung warna saja).
- Strip kartu Hand: 56×13 (nyaman) / 40×10 (padat), radius pill, ikon 8/6,5 + teks 7,4/6,2. Tile combo: badge bulat 12×12 di kanan atas kartu 42×56 dengan ikon 7.
- Legend chip di header sheet memakai ikon + teks yang sama; selalu terlihat bahkan saat Combo Sementara kosong. Catatan `Wajib turun: Jago + Target`; pill `Jago + target turun` (latar `#B7F45A`, teks ink) saat lock terpenuhi.

### 4.11 `ComboArea` & `ComboTile`

- Panel biru royal 358×338/232, `combo-mat` `#2A66FF → #1F5BFF → #1540D6`, border ink 2,8, bevel 4; header pill `COMBO SEMENTARA · N/11` kuning + caption putih (berubah menjadi `N combo · gulir` bila melebihi baris terlihat); area dalam 338×292/186 dengan placeholder dashed `#FFFFFF0A`/stroke `#FFFFFF36` `[4,3]` 166×80 (2 kolom) dan scroll vertikal internal (track `#FFFFFF33`, thumb `#FFD21F`).
- Tile 166×80 untuk 3 kartu (4 kartu pitch 38 dalam satu baris); combo >4 kartu membungkus 4 kartu per baris (tinggi tile 22 + baris×58; 2 baris 138, 3 baris 196). Label jenis/poin di kiri atas (mis. `Seri +3`, `Reel +3`), ikon grip di kanan atas (isyarat bisa ditarik kembali ke Hand).
- State drag: border panel kuning dashed `[6,4]`, overlay drop `#FFD21F14`, ghost 3 kartu di tengah + pill `3 kartu`; caption `Lepas untuk menurunkan` putih. State kosong: placeholder dashed; state >baris terlihat: track + thumb scrollbar di kanan.
- Pending (Combo Sementara) hanya milik sendiri, tidak dikirim ke pemain lain; baru publik setelah Discard (final).

### 4.12 `FinishDiscardButton` & toast

- Disabled (0 atau >1 terpilih): 358×56, gradien abu `#EFEAD9 → #E2DCCB`, border dashed `#5F5B80`, ikon lock, teks `Pilih 1 kartu untuk dibuang`.
- Enabled (tepat 1): tombol primary 358×56, ikon centang, label `Selesai & buang <kartu>`; nama kartu (mis. K♥) ditampilkan sebagai simbol.
- Error server (`lock_violated`) tampil sebagai toast 336×36 di y=698 (di atas tombol); teks `Jago & target harus turun dulu`; ikon peringatan + live region. Tidak menutup sheet; tombol tetap bisa dicoba lagi setelah pemain menurunkan combo.
- Footnote sheet 8,6 SemiBold; tidak ada tombol tutup.

### 4.13 `Meja` v0.5

- Kerangka Meja sama dengan v0.2 (topbar, 3 SeatTile, mat royal, rail 28 slot, TableBar ringkasan, Hand tray). Perubahan: TableBar tidak lagi punya mode drop/`Combo Sementara`; chip target dan ring target tetap di rail; error toast di y=606; frame `Meja 08` menunjukkan konsekuensi selesai (giliran Rina, Hand Q♥, TableBar Kamu 2, Discard top K♥).
- `Meja 07` (Pengaturan) tetap dari halaman v0.2 (v0.4); `Meja 08` v0.4 (Konfirmasi Keluar Match) tetap berlaku.

### 4.14 Startup, Lobby, Menu, Profil, Form, Room, Ruang Tunggu

- **Intro (`Lobby 01`):** energi game mobile kasual; wordmark besar 3D dengan glow, tiga kartu kipas `A♠ 7♥ K♦` yang terlihat index-nya, tagline pill, tombol `Lewati` 96×44 di kanan atas. Animasi intro 1,6 dtk; reduced motion melewati intro. (`Akhir Game` v0.3 diarsipkan; perayaan di Hasil 05.)
- **Menghubungkan (`Lobby 02`):** kartu progres 62%, tiga titik langkah, track 250×14; info pill 330×44; progres mengikuti tahap nyata, bukan spinner loop; timeout ±8 dtk → `Gagal Terhubung` (`ERR_NETWORK`), `Masuk ke Menu` tetap membuka menu.
- **Menu button (`Lobby 04/05`):** 358×80 (Lawan AI, Online, Pengaturan) atau 358×90 (Custom Room); radius 22; bevel 4/3; outline 3/2,8/2,2; tile ikon 48×48 radius 15 di kiri (14, tengah); judul Lilita 19 di x=74; subjudul Nunito 800 9,4 di bawahnya; di kanan pill `SEGERA` h26 (ikon tunggu 9, kuning) atau lingkaran chevron 34×34. Varian: `primary` gradien `#FFF08A → #FFD21F → #FFA61F`; `secondary` krem; `disabled` gradien abu-krem, border dashed `muted-disabled`, tanpa shadow, tile `#F7F4EA`. Tombol disabled tetap punya label teks + ikon; tidak mengirim aksi. v0.4: `Lawan AI` kini varian `secondary` aktif dengan ikon robot + subjudul `Mode latihan (uji coba) · 3 atau 4 pemain`; `Online` tetap `disabled` abu dashed + pill `SEGERA`; `Custom Room` primary; `Pengaturan` secondary.
- **Kartu profil:** 358×76, radius 22, border 2,6, bevel 4; avatar 44; nama 15 Lilita; sub 8,8 Nunito 600. Tamu: avatar abu dengan ikon user, nama `Tamu`, sub `Mode tamu · belum masuk`, tombol `Masuk dengan Google` 148×44 di kanan (logo G 22 + teks 10). Login Google: avatar kuning dengan inisial, nama `Ayu`, sub email, chip `Google` 98×30 (logo G 18 + teks 9,6). `Keluar` tidak di kartu ini, ada di Pengaturan (`Keluar Akun` 322×44).
- **Field & tombol form (`Room 01`):** field label uppercase 8,4 di atas, kotak tinggi 52 (nama) / 56 (kode) radius 16, border 2,4, bevel 3, ikon 18 di kiri, teks 14,5 ExtraBold atau mono 18 (kode); helper 8,6 di bawah. Varian error: border + label `danger-ink`, ikon peringatan di toast. Tombol form 310×52 radius 22 bevel 4: `Buat Room` primary + ikon plus, `Gabung` commit biru + ikon login. Panel 370×518 di (10,86); kartu Buat 338×132 di (16,112); kartu Gabung 338×212 di (16,290); info pill 370×44 di (10,622); helper y=682.
- **Room code card:** 358×92, radius 24, border 3, bevel 4; label `KODE ROOM` 8,4; kode `7K2P` JetBrains Mono 32 dengan letter spacing 2; caption `Bagikan kode ini ke teman` 8,8; tombol `Salin` 88×44 di (w−104, 24) dengan ikon copy 16.
- **Baris pemain Ruang Tunggu:** 358×72, radius 20, border 2,2 (dashed `ink-soft` saat terputus), bevel 3; avatar 40; nama 13,2 ExtraBold (truncate 170); baris kedua pill `KAMU` (21 tinggi, limau muda) + pill status (`Siap` limau + centang, `Belum siap` putih + ikon tunggu). Baris sendiri: halo kuning 3 px di luar tile. Terputus: permukaan redup `#F7F3E8 → #EAE4D4`, border dashed, avatar abu + badge colokan 18×18, pill `Terputus` di kanan (danger-bg, ikon plug, teks). Tidak ada label untuk status tersambung. Slot kosong: 358×72 radius 20, border dashed `ink-soft`, avatar plus, `Kursi kosong` + caption `Menunggu pemain bergabung`.
- **Banner hitung mundur:** 358×64, radius 20, border 2,4, bevel 3, permukaan krem `#FFFDF4 → #FFF6E2`; badge 44×44 radius 22 berisi angka 5 (atau ikon jeda saat berhenti); judul 12,5 ExtraBold; sub 8,6; lima segmen 7×14 radius 3,5 di kanan. Aktif: badge gradien kuning-oranye, segmen kuning. Jeda: badge `#E9E4D6`, segmen `#D5D0C2`, ikon pause, judul `Hitung mundur dihentikan`, sub `Pemain ke-4 bergabung · menunggu Dedi siap`. Pemain ke-4 yang baru bergabung memakai pill `BARU` kuning di kanan atas barisnya. Hitung mundur adalah timer server; reduced motion tetap mengganti teks tanpa animasi.

### 4.15 Lawan AI (`Lobby 08`)

- Panel 370×498 di (10,86), radius 32, border 3, bevel 6; judul layar Lilita 21 di x=72; pill `UJI COBA` 104×30 di (270,34).
- Opsi 3 pemain (`Kamu + 2 bot`) dan 4 pemain (`Kamu + 3 bot`) masing-masing 165×76, radius 18; terpilih memakai gradien `#FFF9D1 → #FFE66D`, border 2,6, centang 20×20 hijau limau; tidak terpilih putih + lingkaran kosong 16×16.
- Baris kesulitan 338×64, radius 18, ikon robot 24 di kiri; `Easy` aktif kuning + pill `DIPILIH` (centang); `Normal` dan `Hard` abu dashed, teks `#5F5B80`, pill `SEGERA` (jam). Deskripsi: `Bot acak: tarik, buang, tanpa menyusun combo` / `Segera hadir · bot lebih pintar` / `Segera hadir · bot sulit`.
- Tombol `Mulai Latihan` 338×56 primary + ikon play; info pill 370×44 di (10,602) `Masuk langsung ke Meja tanpa ruang tunggu`; catatan 8,8 di y=662.

### 4.16 Hasil Match

- **Header & tab:** judul `Hasil Match` Lilita 22 di (16,32), meta 8,8 di (16,56), pill penyebab 138×28 di (236,32) (Ceki win limau+centang, Explosion merah muda+peringatan, Game selesai kuning+mahkota), tab `Ringkasan`/`Rincian Kartu`/`Discard & Deck` masing-masing 114×44 radius 14 dengan ikon 14 di kiri label 9,8. Tab aktif `#FFF6A8 → #FFD21F` border ink 2,3 bevel 2; tab idle `#FFFDF4 → #FFF3D8` border ink 1,8 bevel 2.
- **Hero pemimpin (`Hasil 01/07`):** 370×64 di (10,126); avatar 40 di kiri + badge peringkat 20, judul `Rina memimpin` Lilita 19, sub 9, delta 22 di kanan, `Total …` 8,8 di bawah; permukaan `#FFFDF4 → #FFF4DC → #FFEBC4`, border 2,6, bevel 3.
- **Hero juara (`Hasil 05`):** 370×148 di (10,126); gradien emas `#FFF6A8 → #FFE66D → #FFC93C`, kilau, 4 bintang statis `#FFFFFFB3/#FFFFFF99/#FFFFFFCC`, avatar 64 dengan badge mahkota 28, pill `JUARA`, nama 28, keterangan total/target 9,2, `TOTAL AKHIR` 7,6, angka 40, caption 8,2; border 3, bevel 5.
- **Tabel skor:** kartu 370×252 (dengan Trap/Catatan) atau 370×232, radius 24, border 2,6, bevel 3; 7 kolom angka (Combo, Finisher, Unmatched, Trap, Explosion, Match, Total) + kolom pemain; kolom mulai x=102 lebar 36, baris mulai y=48 tinggi 42; header `PEMAIN` + 7 kolom; sel pemain: badge peringkat 18, avatar 22, nama 10,5 Lilita lebar 44; label `Tersalip <nama>` 5,7 `danger-ink` di bawah nama bila Overtaken; nilai Lilita 9,2; nol `ink-soft`, positif `ink`, negatif `danger-ink`; tanda `+`/`−` selalu ada, `Total` tanpa plus; baris juara disorot `#FFE66D66`.
- **Baris Trap:** divider + label `TRAP` 7,8 `danger-ink` + teks `7♠ · Ayu membuang → Rina mengambil · Ayu −5` 8,2. Contoh angka `Hasil 01`: sebelum match Ayu 35, Rina 48, Budi 22, Dedi 12; delta Ayu −1 (Combo +6, Unmatched −2, Trap −5), Rina +11 (Combo +6, Finisher +5), Dedi +12 (Combo +12), Budi −5 (Unmatched −5); setelah Overtaken: Rina 59, Ayu 34, Dedi 24, Budi 0 (`Tersalip Dedi`). `Hasil 07` Explosion: Budi −25, total −3, pemain lain 0.
- **Pemilih pemain & kotak grup (`Hasil 02`):** pemilih 4 chip 85×64 di x=16+i×91, y=126: avatar 24, nama 10,2 Lilita, total 14 Lilita, delta 7,8; chip terpilih ber-halo kuning 3 px, gradien `#FFF6A8 → #FFD21F`, border 2,4, centang 16×16; chip lain putih, border 1,7, lingkaran kosong 14×14. Detail 358×414 di (16,202), radius 24; header avatar 38 + nama 20 + `Peringkat 1 · Match +11 · Total 59` 8,4; heading bagian 7,4 Black `ink-soft` + nilai kanan Lilita 11,5. Kotak grup 156×82 radius 12, border 1,8, bevel 2; label 7,2 Black di (10,5); kartu `table` 42×56 di (10+j×44, 17); halo kartu dipindah 48×62 di (cx−3, 14); centang pindah 15×15 radius 7,5 di (cx+27, 61) (pojok kanan bawah kartu, tidak menutupi label). Finisher: kotak 156×84; kartu 42×56 + `+5` Lilita 16 + `poin finisher` 7,2. Unmatched: kotak 156×84 dengan `Tidak ada` / `0 kartu`. Explosion: baris 330×46 dengan status `Tidak ada · skor dihitung normal`; varian Explosion menampilkan `−25` dan tanpa pengelompokan.
- **Discard & Deck (`Hasil 03`):** panel 358×468 di (16,126), radius 24, border 2,6, bevel 3; heading `Discard · 11` Lilita 14 di (14,10), caption `kiri → kanan · baris atas dulu · teratas 9♣` 7,8 di kanan; kartu `discardrail` 64×86 disusun 7 kolom pitch 44, baris 92; kartu teratas mendapat halo 70×92 kuning + border tinta dan badge mahkota 18×18 di pojok kanan atas. Divider y=226; heading `Deck · 18` Lilita 14; caption `sisa kartu · dibuka setelah match`; grid 6×3 kartu `table` 42×56, pitch x=49, y=62; semua kartu menghadap depan dengan rank + simbol suit. Catatan di bawah panel: `Semua sisa urutan Discard dan kartu Deck dibuka setelah match selesai.`; tidak ada tombol aksi di tab ini.
- **Ajukan Banding (`Hasil 04`):** panel `Susunan sistem` 370×168 di (10,86): dua kotak grup (`Seri +4` berisi 2♠3♠4♠5♠, `Unmatched −2` berisi 5♥5♣), ringkasan `Skor kombo +4 · Unmatched −2 = +2`. Panel `Susunan banding` 370×190 di (10,264): pill `DRAF` kuning; kotak `Seri +3` (2♠3♠4♠) dan `Reel +3` (5♠5♥5♣) dengan 5♠ ber-halo + centang 15×15 di pojok kanan bawah; keterangan `5♠ dipindah dari Seri ke Reel`; `Skor usulan: Combo +6`. Panel ringkasan 370×110 di (10,464): `SKOR SEKARANG +2` → panah → `SKOR SETELAH BANDING +6`, pill `+4 poin` limau; caption bahwa server menghitung ulang. Tombol `Ajukan Banding` 358×56 primary + ikon bendera; `Batal` 358×48 sekunder + ikon close; catatan `Banding hanya mengubah pengelompokan Hand; combo Table tetap.` di y=720. Grup: 222×82/112×82 (sistem), 160×82 (banding); halo kartu 48×62; centang 15×15.
- **Keluar dari Hasil:** `Keluar Match` (`Hasil 01/07`) dan `Keluar` (`Hasil 05`) membuka confirm popup `Hasil 06`.

### 4.17 Confirm dialog (`Lobby 09`, `Meja 08`, `Hasil 06`)

- Scrim `#17153F99` full 390×844; dialog 334×228 di (28,300), radius 24, border tinta 3, bevel 5, permukaan krem bergradien `#FFFDF4 → #FFF6E2 → #FFEFD1`; ikon peringatan 28 di tengah atas (153,18); judul Lilita 19 center di y=52; isi Nunito 600 9,4 center (line 13) di y=82; dua tombol 136×48 radius 22 di y=160: `Batal` (sekunder, ikon close) di x=24 dan `Keluar` (bahaya, ikon pintu) di x=174.
- `Lobby 09` memakai latar `Lobby 06` yang diredupkan; `Meja 08` memakai duplikat `Meja 07` yang diredupkan (footer `CEKI! · v0.4`); `Hasil 06` memakai latar `Hasil 01`. Fokus awal di `Batal`; judul/isi diumumkan TalkBack; `Batal`, tap scrim, atau Back menutup tanpa aksi. Motion `dur-dialog` 160 ms masuk / 120 ms keluar (scale 0,96→1), reduced motion instan.

### 4.18 Pengaturan & riwayat skor

- **Panel (Meja 07 & Lobby 06/07):** 374×794 di (8,28), radius 32, border ink 3, bevel 6, latar krem; header `Pengaturan` Lilita 24 + caption 9,5 + close 44×44 di (316,12). v0.4: tombol `Selesai` dihapus; caption `Perubahan tersimpan otomatis di perangkat ini.` Nunito 600 9,2 `ink-soft` center di bawah kartu Bahasa (menu) / posisi yang sama di `Meja 07`; footer brand `CEKI! · v0.4` 10 ExtraBold `ink-soft` di y=754.
- **Audio (Meja 07; menu Lobby 06/07):** kartu 350×152 di (12,68); baris slider 326×50 di x=12; label 11,2 di kiri, track 150×10 (radius 5, border ink 1,5, isi gradien kuning→oranye), thumb bulat 22, nilai `%` teks 9,5 di kanan, tombol mute 44×44 (ikon speaker / speaker-mute; varian mute memakai `danger-bg`/`danger-ink`). Contoh nilai: Musik 70%, Efek suara 80%.
- **Getaran:** kartu 350×64 (menu di (12,228); Meja 07 di (12,232)); label `Getaran` 13 + caption 9,2 + status `Aktif` 9,5 di kanan + switch 52×44 (track 52×30 radius 15 kuning border ink 2,2, knob 24 krem). Satu baris tinggi 64 (area sentuh 52×44).
- **Akun (Meja 07):** kartu 350×76 di (12,308): avatar 44 (kuning, `A` Lilita 22), nama `Ayu` 19, sublabel `Pemain` 9,2, pill ID 130×30 di (206,23) berisi `ID` 7,6 + `a1b2c3d4` JetBrains Mono 10.
- **Akun (Lobby 06/07):** kartu 350×180 di (12,308): avatar 44 + nama 19 + status/email 9,2 + pill ID 130×30; divider; field nama 270×44 + tombol edit 44×44; tombol login Google 322×44 (tamu) atau `Keluar Akun` 322×44 (login).
- **Room (Meja 07):** kartu 350×76 di (12,396): label `KODE ROOM` 7,8, kode `7K2P` JetBrains Mono 18, tombol salin 44×44 di (70,16), divider di x=176, `MATCH` 7,8, `Match ke-2` Lilita 15, `Target 100` 9.
- **Riwayat skor (Meja 07, dummy):** kartu 350×124 di (12,484): judul `Riwayat skor` Lilita 14 + pill `contoh` 15 dp kuning; header kolom `MATCH`/`SKOR`/`TOTAL` 7,4; baris 1 `Match 1 +12 12`; baris 2 `Match 2 +23 35` dengan latar sorot `#FFE66D5C`, border ink 1,4, dan pill `sekarang`; data dummy. (Delta wajib: lihat `UI_GAPS.md` — kartu dummy dihapus, layar Riwayat baru.)
- **Bahasa (Lobby 06/07):** kartu 350×64 di (12,500): label `Bahasa`, nilai `Indonesia`, pill `SEGERA` (nonaktif). (Delta wajib: lihat `UI_GAPS.md`.)
- **Keluar:** `Keluar Game` (menu) dan `Keluar Match` (in-game) 350×56, radius 22, gradien bahaya `#D52138 → #B1102A`, border tinta 2,5, bevel 3, ikon pintu 16–18 + label putih Lilita 17. `Keluar Akun` login tetap tombol sekunder krem 322×44. Pengaturan menu tidak memuat kartu Room/Match/Riwayat; kartu Room/Match/Riwayat ada di `Meja 07`.

---

## 5. Gestur & perilaku

Prasyarat umum: aksi giliran hanya saat giliran sendiri dan fase yang sesuai (`draw` untuk ambil, `arrange` untuk susun/buang); klien tidak melakukan aksi optimistis; server tetap wasit; penolakan server = toast overlay dan state tidak berubah. Timer giliran 90 detik (RULES_V2) belum tergambar: lihat `UI_GAPS.md`.

### 5.1 Gestur aktif

| Aksi | Gestur | Efek | Gagal |
|---|---|---|---|
| Ambil dari Deck | tap tombol Deck 62×44 | kirim draw; 1 kartu masuk Hand ujung kanan; fase `arrange`; animasi kartu 180 ms | toast (mis. `Sudah mengambil kartu`, `Deck habis`, `Bukan giliranmu`) |
| Ambil dari Discard | tap kartu target (slot 44×86) → pilih; tap kartu yang sama lagi (atau 1 tap bila sudah tertarget) → kirim `draw_discard` dengan 2 id Jago | Discard dipotong sampai target; target + kartu di atasnya masuk Hand ujung kanan; fase `arrange`; valid → Sheet Susun terbuka | toast (`Pilih 2 kartu Jago di tangan dulu`, dll.); pilihan tetap |
| Pindah target Discard | tap kartu lain saat ada target terpilih | pilihan pindah ke kartu itu; tidak mengirim event | — |
| Mulai mode pilih (Meja, Fase Ambil) | hold kartu Hand 180–250 ms (mode normal) | kartu itu terpilih; kartu terangkat 10 + ring + centang; haptic ringan; maksimal 2 kartu terpilih (pasangan Jago) | memilih kartu ke-3 ditolak dengan info satu baris `Jago: pilih 2 kartu` |
| Pilih / batal pilih (Meja) | tap kartu saat mode pilih | toggle; 0 terpilih → keluar mode pilih; pill `N dipilih`/`2 Jago` ikut berubah | — |
| Turunkan combo (Sheet Susun) | tap kartu untuk memilih (multi-pilih); hold-drag kartu terpilih ke Combo Sementara → lepas | kirim `table_set` = pending lama + grup baru; valid → tile combo `Belum final`, pilihan dibersihkan; tidak valid → grup "mental" balik ke Hand + toast, pilihan tetap | toast; kartu kembali ke posisi semula |
| Tarik kembali (Sheet Susun) | drag tile Combo Sementara ke area Hand → lepas | kirim `table_set` tanpa grup itu (atau `groups: []`); kartu kembali ke Hand ujung kanan dengan tanda tetap | lepas di luar area = batal |
| Buang (Meja mode normal) | seret 1 kartu Hand ke meja/Discard rail → lepas | kirim `discarded`; server memfinalkan pending, cek Explosion/Ceki, pindah giliran; kartu jadi slot terakhir rail | toast (`Ambil dulu sebelum membuang`, `Kartu tidak ada di tangan`, dll.) |
| Buang (Sheet Susun) | pilih tepat 1 kartu Hand; tap `Selesai & buang <kartu>` | kirim `discard`; server periksa lock 6.5; valid → pending final, kartu dibuang, cek Explosion lalu Ceki win, giliran pindah; sheet tutup; match berakhir → Hasil Match v0.4 | `lock_violated` → toast `Jago & target harus turun dulu`; sheet tetap terbuka |
| Sort manual (Meja) | mode normal: drag horizontal kartu di tray | ubah urutan lokal; tidak mengirim event | lepas di luar tray = batal |
| Sort manual (Sheet) | hold-drag kartu tidak terpilih ke slot Hand lain; drop indicator garis vertikal | ubah urutan lokal; tidak mengirim event | lepas di luar slot = batal |
| Auto-sort | tap tombol `Urut nilai` / `Urut simbol` 82×44 | satu kali tap mengurutkan sesuai kriteria; tap berikutnya ganti kriteria; kartu baru tetap ujung kanan | — |
| Buka Table | tap TableBar / `Lihat ›` | bottom sheet `Meja Terbuka` naik 180 ms | — |
| Buka Pengaturan | tap Settings 44×44 | panel Pengaturan; state meja di belakang tidak berubah | — |
| Sheet Susun | modal penuh; tap toggle pilih; hold-drag ke Combo; drag tile ke Hand; sort; `Selesai & buang` | lihat baris di atas | tidak ada tombol tutup; Back/gesture ditolak; Settings/Deck/Table tidak dapat dibuka |

Matriks zona drop:

| Yang diseret | Zona valid | Highlight saat drag | Batal |
|---|---|---|---|
| 1 kartu Hand (Meja mode normal) | area meja / Discard rail | rail/meja menyala + label `Lepas untuk buang` | lepas di luar zona, kartu kembali |
| Grup terpilih (Sheet Susun, hold-drag) | Combo Sementara | panel kuning dashed + `Lepas untuk menurunkan` | lepas di luar zona |
| Tile Combo Sementara (Sheet Susun) | area Hand | area Hand menyala + label `Lepas untuk menarik kembali` | lepas di luar area, pending tetap |
| Kartu tidak terpilih (Sheet Susun) | slot Hand lain (sort manual) | drop indicator garis vertikal | lepas di luar slot, urutan tetap |

Aturan penting:

- Di Meja Fase Ambil, kartu Hand hanya dipilih untuk mendeklarasikan pasangan Jago; tidak ada hold-drag kartu terpilih keluar dari tray dan TableBar bukan zona drop.
- Di Sheet Susun, drag kartu terpilih selalu untuk menurunkan combo; sort manual hanya untuk kartu tidak terpilih. Semua drag wajib dimulai hold 180–250 ms.
- Combo Sementara hanya terlihat pemilik; server tidak mengirim pending pemain lain ke klien lain. Setelah Discard, pending final dan tidak dapat diubah.
- Target Discard tidak memakai timer double-tap: pemilihan eksplisit (tap 1 = pilih, tap 2 pada kartu sama = ambil; bila sudah tertarget cukup 1 tap), sehingga tidak bertabrakan dengan tap untuk pindah target.
- Tidak ada peringatan Explosion, Jago, combo, atau kartu valid sebelum aksi. Klien tidak mencari Jago otomatis dan tidak menandai target valid/tidak valid.
- `Selesai & buang` hanya aktif saat tepat 1 kartu Hand terpilih; 0 atau >1 → disabled dengan label `Pilih 1 kartu untuk dibuang`.
- Lock 6.5: target T harus berada di salah satu group pending dan group itu memuat kedua kartu minimal satu pasangan Jago dari Hand awal turn. Server memvalidasi; gagal → `lock_violated` + toast.
- Sheet Susun modal: tidak ada aksi tutup/Back/gesture dismiss; tombol Settings, Deck, Table, dan kartu Hand di belakang tidak dapat disentuh. Satu-satunya jalan keluar: `Selesai & buang` yang valid atau match berakhir dari server (Ceki win / Explosion / Deck habis). State sheet dipulihkan dari view server saat reconnect/restore jika giliran sendiri masih `arrange`.

### 5.2 Aksesibilitas gestur (wajib di implementasi)

- Aksi kustom TalkBack kartu Hand (Meja): `Pilih/Batal pilih`, `Pilih mode`, `Pilih Jago`/`Batal pilih`, `Buang kartu ini`, `Turunkan terpilih`, `Pindah kiri/kanan`, `Pilih target`/`Ambil target ini`, `Baca tanda` (Jago/Target/Ikut).
- Aksi kustom Sheet: `Pilih`/`Batal pilih`, `Pindahkan ke Combo Sementara`, `Kembalikan ke Hand`, `Urutkan nilai/simbol`, `Selesai & buang <kartu>`.
- Grup pending — `Tarik kembali ke Hand`; Deck — `Ambil dari Deck`; tiap kartu Discard — `Pilih target`/`Ambil target ini`; TableBar — `Buka daftar Meja Terbuka`; Settings — `Buka Pengaturan`.
- Toast dan banner koneksi putus diumumkan sebagai live region; label kursi menyebut nama, giliran, Ceki, terputus, jumlah kartu, skor.
- Fokus keyboard/switch selalu terlihat: ring emas 3 px + celah tinta di semua elemen interaktif, termasuk kartu Hand. Area Combo scroll dapat dijangkau TalkBack dan diumumkan.
- Slider: role adjustable, nilai % terbaca; switch: role switch dengan status `Aktif`/`Nonaktif`; semua target sentuh ≥44×44 dp.

### 5.3 Catatan fungsional yang memengaruhi desain

- **Persistensi Pengaturan:** nilai preferensi disimpan lokal di perangkat (mis. AsyncStorage), berlaku langsung, tanpa jaringan; kegagalan simpan lewat toast/live region. Audio aset belum ada (delta: `UI_GAPS.md`). Tombol salin menyalin kode room ke clipboard. Auto-save debounce ≤150 ms; tidak ada tombol `Selesai`. Validasi nama: trim, 1–20 karakter, tanpa karakter kontrol (`invalid_name`/`name_taken`).
- **Overlay:** Pengaturan dan Meja Terbuka menangkap fokus; Back Android menutup overlay lebih dulu; state meja di belakang tidak di-reset. Fokus awal ke kontrol pertama/tombol tutup dan kembali ke pemicu saat ditutup. Buka/tutup 180 ms; reduced motion instan.
- **Privasi:** `sessionId`, kunci host, urutan Deck selama permainan, Hand lawan sebelum match selesai, kartu Jago, pasangan Jago, dan `K(player)` tidak pernah dikirim/ditampilkan. Yang tampil hanya info publik: jumlah kartu, skor total game, status Ceki boolean, koneksi, Discard, Table final. Combo Sementara milik sendiri hanya ada di klien pemilik; pemain lain tidak menerimanya sampai final. Metadata `turn.draw` (`{kind:"discard", target, jago, above}`) hanya untuk klien pemilik dan dipakai memulihkan tanda JAGO/TARGET/IKUT.
- **Server & event:** aksi memakai kontrak API (`draw`/`drew_from_deck`, `drew_from_discard` dengan `jago`, `table_set`, `discarded`); tidak ada aksi optimistis; saat koneksi pulih, state disinkronkan ulang dari server. Klien tidak melakukan pengecekan Explosion/Ceki sendiri.
- **Sortir & urutan:** sortir hanya mengubah urutan tampilan (lokal); kriteria tidak disimpan ke server; kartu baru selalu ditambahkan di ujung kanan. Saran implementasi: simpan pilihan berdasarkan id kartu agar pilihan bertahan saat sortir, dan bersihkan pilihan untuk kartu yang keluar dari Hand.
- **Ruang 3 pemain:** frame memakai sampel 4 pemain (3 SeatTile + tray sendiri). Untuk 3 pemain, render 2 SeatTile dengan ukuran sama (disarankan rata tengah atau mulai kiri), dan TableBar menampilkan 3 pil kursi; tidak digambar sebagai frame terpisah.
- **Discard >28 kartu:** rail menjadi scroll vertikal internal 4 baris; placeholder tetap digambar untuk sisa slot; kartu teratas tetap ditandai. Meja Terbuka juga scroll vertikal internal bila combo melebihi area 208 dp. Tidak ada scroll horizontal.
- **Empty state:** Discard kosong, Hand kosong, pemain belum punya combo belum digambar; rekomendasi: tampilkan placeholder rail/`belum ada combo` yang sama dan jangan kirim error sebelum pengguna melakukan aksi.
- **Kapasitas Sheet:** Hand maksimum yang ditangani UI 34 kartu (35 slot mode padat); Combo Sementara maksimum 11 tile × 3 kartu (33 kartu) + 1 kartu buang. Combo lebih panjang (Seri sampai 9 kartu, Reel 4) membungkus 4 kartu/baris dan menambah tinggi tile; area combo scroll vertikal internal. Ambang kepadatan: ≤10 kartu → 5×2 kartu 60×84 (10 slot); >10 → 7×5 kartu 44×60 (35 slot). Server tetap menegakkan batas Hand/Explosion 6.6.
- **Host:** tombol Host, HostSheet, baris `Lewati giliran`/`Lepas kursi`/`Batalkan game`, dan konfirmasi inline tidak ada di layar pemain; seluruhnya diarsipkan.

---

## 6. Kepatuhan & aksesibilitas

- **Status tidak bergantung warna:** giliran = segitiga pointer + halo + teks `GILIRANMU`/`Giliran Rina`; Ceki = ring + ikon bintang + label TalkBack; terputus = border dashed + ikon colokan + teks `Terputus`; target Discard = ring + centang + chip `Target: 6♦`; kartu terpilih = angkat 10 + ring + centang + pill `N dipilih`; pending = border dashed orange + pill `Belum final`; kartu teratas = kartu penuh + ring + mahkota; error = ikon peringatan + teks `danger-ink`; `SEGERA`/`DIPILIH` = ikon + teks; `BARU` = teks; pemimpin vs juara = teks (`memimpin` vs `Juara!` + mahkota) dan bentuk hero; `+`/`−`/`0` selalu ada; `Tersalip` teks di bawah nama; ikon peringatan + judul pada dialog; ikon pintu + teks pada tombol bahaya. v0.5: `JAGO`/`TARGET`/`IKUT` dibedakan ikon (bintang/bendera/panah) + teks + warna; pilihan dibedakan halo + centang; tombol disabled memakai ikon lock + teks; pill `FASE SUSUN`/`HARUS SELESAI` memakai ikon lock; pill `Jago + target turun` memakai ikon centang + teks.
- **Kartu terbaca:** ukuran terkecil Table 42×56 dengan rank 14,5 (`10`: 12,5) dan suit 11; sheet padat 44×60 setara; rank + suit selalu di kiri-atas; dekorasi/strip tidak menutupi index; suit selalu simbol ♠♥♦♣ + warna; ♥♦ 4,92:1, ♠♣ 16,96:1 di krem.
- **Tanpa petunjuk permainan:** tidak ada highlight, warna, animasi, pengurutan, atau penanda kartu Discard yang bisa diambil, Jago, combo, `K(player)`, atau Explosion di Meja; sortir hanya dilakukan pemain. Tanda JAGO/TARGET/IKUT hanya muncul setelah pemain mendeklarasikan Jago dan mengambil target; legenda menjelaskan tanda buatan pemain sendiri. Banding hanya menampilkan pengelompokan Hand akhir yang sudah terbuka; mahkota hanya menandai kartu teratas Discard.
- **Kesalahan dan status bukan blokir:** toast overlay non-modal satu baris dekat aksi; banner koneksi putus menggantikan slot top bar tanpa menggeser layout; badge Ceki bagian dari tile; confirm modal hanya untuk aksi keluar yang disengaja; Sheet Susun modal karena fase susun wajib selesai (bukan error).
- **Font:** `Lilita One`, `Nunito`, `JetBrains Mono` dibundel lokal di `design/fonts/`; tidak ada request jaringan; teks teknis (kode room, ID, kode error) monospace.
- **Fokus keyboard terlihat:** ring emas 3 px + celah tinta di setiap elemen interaktif, termasuk kartu Hand; urutan fokus atas→bawah; modal confirm/Sheet Susun menangkap fokus dan mengembalikannya ke pemicu; `Batal` adalah fokus awal dialog; aksi alternatif TalkBack tersedia.
- **Muat tanpa scroll horizontal:** semua elemen utama muat di 390 dp; rail Discard penuh 28 slot; Table di overlay dengan scroll vertikal internal; Sheet grid tanpa scroll horizontal; tidak ada scroll horizontal di layar mana pun.
- **Gerak minimal:** semua transisi one-shot; tidak ada loop/kedip di layar mana pun; latar statis; reduced motion = 0 ms; intro dilewati; hitung mundur tetap berjalan secara logis walau animasi dimatikan.
- **Bahasa & i18n:** semua teks UI Indonesia; dikumpulkan di modul i18n (`apps/mobile/src/i18n/id.ts`); teks teknis monospace.
- **Kontras WCAG AA:** semua pasangan teks/latar utama ≥4,5:1 (lihat 3.1); batas komponen ≥3:1; legenda rail putih solid 4,73:1.
- **Target sentuh:** semua tombol ≥44×44 dp; tab 114×44; chip pemain 85×64; opsi AI 165×76; baris kesulitan 338×64; kartu sheet 60×84/44×60; tile combo 166×80; tombol selesai 358×56; back/close/mute/settings 44×44; kartu grup 42×56 dibungkus area tekan ≥44. Tidak ada hover.
- **Screen reader:** judul + isi dialog diumumkan; status Siap/Belum siap/Terputus, perubahan tab, ringkasan skor per pemain, toast, dan banner koneksi putus diumumkan; hitung mundur diumumkan sopan tanpa memotong setiap detik; label kursi menyebut nama, giliran, Ceki, terputus, jumlah kartu, skor.
- **Informasi tersembunyi:** desain tidak menampilkan Hand pemain lain (sebelum match selesai), urutan Deck (selama permainan), `K(player)`, pasangan Jago, Combo Sementara pemain lain, `sessionId`, atau kunci host. Yang tampil hanya jumlah kartu, Table publik, Discard publik, jumlah Deck, status Ceki boolean, koneksi, total. Pengecualian yang digambar di hasil: urutan Deck dan seluruh Discard dibuka setelah match selesai di tab `Discard & Deck` (delta `UI_GAPS.md` menghapus tab ini).
- **Tidak meniru merek:** tidak ada logo/nama/karakter/font/tata kartu Mattel atau Uno; ikon dan kartu belakang (bintang 4 sudut) orisinal.
- **Text scaling & perangkat:** angka mock adalah dp 1:1; di RN naikkan label mikro (floor 9–10 dp, body 12 sp, label bacaan ≥11 sp, header tabel ≥8 sp atau 2 baris, label tanda padat ≥8 sp) tanpa mengubah layout; verifikasi ukuran teks sistem Android/TalkBack, safe area, dan fokus switch/keyboard di perangkat nyata.
