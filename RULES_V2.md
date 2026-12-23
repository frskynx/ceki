# RULES_V2.md — Ceki tanpa Host

Versi 2.1 • 2026-12-23 • Keputusan pemilik

> Catatan 2.1 (2026-12-23): bagian 1–8 dipertahankan tanpa perubahan. Bagian 9–11 adalah amandemen dari keputusan pemilik pada 2026-12-23 dan berlaku di atas PRD/desain lama.

Dokumen ini mengatur aturan permainan dan siklus room untuk Ceki tanpa host. Untuk hal yang tidak disebut di sini, PRD tetap berlaku. Jika bertentangan, dokumen ini yang menang. Detail teknis (event log, API, format state, kode error) diserahkan ke agent teknis.

## 1. Host dihapus

Tidak ada host. Semua wewenang host digantikan sistem:

| Wewenang host lama | Pengganti |
|---|---|
| Menekan Mulai | Sistem memulai match setelah semua pemain siap |
| Menekan Match berikutnya | Sistem memulai match berikutnya setelah semua pemain siap |
| Melewati giliran pemain | Hakim giliran 90 detik dan bot (bagian 3 dan 4) |
| Melepas / mengklaim kursi | Dihapus; sesi dan kode ambil alih (bagian 5) |
| Membatalkan / mengembalikan ke ruang tunggu | Tidak ada; room dibakar saat semua kursi bot (bagian 7) |

## 2. Siklus match dan kesiapan

- Match pertama dimulai sistem setelah semua pemain siap.
- Match berikutnya dimulai sistem setelah semua pemain siap.
- Tombol di layar hasil match untuk melanjutkan berlabel **"Siap Lanjut"** (bukan "Lanjut").
- Next match tidak dimulai sebelum semua pemain menekan "Siap Lanjut".
- Bot hanya ada di dalam match. Di ruang tunggu dan layar hasil tidak ada bot; tombol siap hanya ditekan manusia.
- Jika pemain menekan siap lalu pergi sebelum match berikutnya dimulai, match tetap dimulai dan kursi itu dimainkan bot sesuai aturan giliran.
- Ruang tunggu dan layar hasil tidak punya batas waktu. Pemain yang tidak menekan siap ditunggu selamanya atau sampai ia keluar.

## 3. Hakim giliran

### 3.1 Timer

- Setiap turn punya timer 90 detik. Satu blok penuh untuk seluruh turn (ambil, susun, buang), bukan per fase.
- Timer mulai saat turn menjadi aktif.
- Timer berlaku untuk semua pemain, terhubung maupun terputus.
- Putus di tengah turn tidak mempercepat timer: waktu tetap berjalan sampai 90 detik habis.
- Sisa waktu sedikit tidak memberi perpanjangan; pemain yang mengambil di detik terakhir memang hanya punya sisa waktu itu untuk menyusun.

### 3.2 Saat timer habis

a. Belum mengambil apa pun:
   - otomatis ambil dari Deck;
   - lalu otomatis buang 1 kartu Hand acak.

b. Sudah mengambil dari Deck:
   - otomatis buang 1 kartu Hand acak.

c. Sudah mengambil dari Discard (fase susun):
   - otomatis membuka Jago dan kartu target;
   - semua combo pending lain dibuang (hilang), tidak diturunkan;
   - Jago dan target tidak dianggap combo pending;
   - sisa kartu Hand dibiarkan apa adanya;
   - lalu otomatis buang 1 kartu Hand acak.

Hanya Jago dan target yang dibuka. Combo valid lain hilang. Explosion dicek oleh algoritma pengecekan Explosion yang berlaku setelah langkah otomatis.

Tafsir teknis: combo pending lain yang "dibuang (hilang)" pada cabang c dibatalkan dan kartunya kembali ke Hand (tidak ada kartu yang hilang); lihat 11.5.

### 3.3 Kondisi terputus

- Jika timer habis saat pemain terputus: turn berikutnya untuk kursi itu tidak punya timer, dan bot berjalan otomatis.
- Bot terus memainkan kursi itu sampai pemain tersambung kembali dan berhasil mengambil alih (bagian 3.4).
- Jika timer habis saat pemain terhubung: timer 90 detik tetap berlaku seperti biasa.

### 3.4 Ambil alih saat bot bermain

- Saat pemain tersambung kembali ke kursi yang sedang dijalankan bot, UI ditutup overlay:
  **"Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih"**
- Overlay menampilkan 4 karakter acak: huruf kapital + angka.
- Jika karakter diketik benar, kendali kembali ke pemain dan bot berhenti; giliran berlaku normal dengan timer 90 detik.

## 4. Bot

Bot adalah pengganti kendali untuk kursi pemain yang timernya habis saat terputus. Bot tidak memilih strategi.

### 4.1 Giliran bot

- Bot otomatis mengambil dari Deck, lalu membuang 1 kartu Hand acak.
- Bot tidak pernah mengambil dari Discard atas inisiatif sendiri. Kalau pemain terputus saat fase susun (punya kartu dari Discard), langkah otomatis cabang c (3.2) yang berlaku sekali itu.
- Buang acak boleh kartu mana saja di Hand, termasuk kartu yang baru diambil.
- Finisher, discard, dan pengacakan tidak diubah.

### 4.2 Ceki, Trap, Explosion

- Status Ceki diumumkan otomatis oleh sistem. Bot dan pemain tidak punya andil dalam pengumuman Ceki.
- Trap tetap berlaku. Pembuangan acak bot dapat memicu kondisi Trap untuk kursi itu; konsekuensi diterima.
- Bot dapat memicu Explosion; konsekuensi diterima. Explosion memakai aturan dan algoritma yang berlaku.
- Bot tidak bisa menang. Tidak ada jalur kemenangan otomatis untuk bot; edge case yang mustahil dibiarkan.

## 5. Identitas dan kursi

- Pintu kepercayaan identitas dihapus sepenuhnya: tidak ada host yang melepas atau mengesahkan klaim kursi.
- Pemain kembali ke kursinya lewat sesi yang sama.
- Jika sesi/cookie hilang atau pemain ganti perangkat, tidak ada cara mengklaim kursi itu; kursi dimainkan bot sampai akhir match.
- Mengambil alih kursi bot dilakukan lewat overlay kode di bagian 3.4.

## 6. Polisi ruang

- Polisi ruang dihapus. Tidak ada kick dan tidak ada penjaga ruang.

## 7. Akhir room

- Jika semua kursi dijalankan bot, room dibakar: seluruh permainan dihentikan dan room tidak bisa dilanjutkan.

## 8. Konsekuensi yang diterima pemilik

- Bot bisa membuat pemain kena Explosion, Trap, atau perubahan status Ceki tanpa pemain itu hadir.
- Bot bisa berputar tanpa pernah menang.
- Pemain yang kehilangan sesi tidak bisa kembali ke kursinya.
- Room bisa berakhir dibakar saat semua pemain terputus.

## 9. Turunkan langsung (`lay_down`) — amandemen 2026-12-23

Bagian ini menambahkan aksi menurunkan combo langsung dari Hand tanpa melalui fase susun.

### 9.1 Aksi dan event

- Aksi pemain: `lay_down`, body berisi satu group kartu (`group`: array id kartu).
- Event log: `laid_down` (mencatat kursi, group, dan konteks turn saat itu). Table final, Hand, dan status Ceki tetap diturunkan dari event log lewat reducer murni.
- Aksi hanya untuk kartu di Hand sendiri. Kartu dari pending atau Table final ditolak dan state tidak berubah.

### 9.2 Waktu yang diizinkan dan dilarang

- Diizinkan kapan saja selama match aktif, termasuk di luar giliran sendiri dan di fase `draw` milik sendiri sebelum Draw.
- Dilarang pada fase `arrange` milik sendiri. Pada fase itu pemain wajib memakai Combo Sementara/Sheet Susun (bagian 11).
- `lay_down` tidak mengubah giliran, fase, atau timer. Turn/timer tetap seperti sebelumnya.

### 9.3 Syarat sah

- Kartu yang dipilih minimal 3 kartu dan semuanya ada di Hand sendiri.
- Kartu membentuk Seri atau Reel yang valid menurut PRD 6.2.
- Reel selain 4 Ace hanya boleh bila Table final pemain itu sudah memuat Seri atau 4 Ace (Seri aktif, PRD 6.3). 4 Ace selalu boleh diturunkan kapan saja.
- Bila syarat tidak terpenuhi, server menolak dan state tidak berubah (kode error diserahkan ke agent teknis).

### 9.4 Efek

- Kartu berpindah dari Hand ke Table final secara langsung dan segera: final, bukan pending, tidak bisa ditarik kembali atau diubah siapa pun.
- Status Ceki dihitung ulang untuk semua pemain segera setelah `laid_down`.
- `lay_down` tidak memicu Trap dan tidak memicu Explosion. Batas Hand dan Explosion tetap dicek setelah Discard (PRD 6.6).
- `lay_down` tidak memicu akhir match; Ceki win tetap dievaluasi setelah Discard (PRD 6.8 dan bagian 10). Bila `lay_down` menghabiskan Hand, tidak ada Ceki win otomatis; status Ceki memakai PRD 6.7.
- Kartu yang sudah diturunkan lewat `lay_down` sudah berada di Table final, bukan Hand, sehingga tidak bisa menjadi kartu Jago (bagian 11.3).

### 9.5 Aturan UI

- Tombol `Turunkan` hanya muncul setelah pemain memilih minimal 3 kartu yang valid dan sah menurut 9.3. Tidak ada pemindaian otomatis dan tidak ada petunjuk combo/Jago/Explosion sebelum pemain memilih.
- Bila pilihan kurang dari 3 kartu atau tidak membentuk combo sah, tombol tidak tampil; tidak ada toast/petunjuk yang membocorkan combo.
- Di Meja, pemilihan kartu Hand tidak dibatasi 2 kartu (batas pilihan Fase Ambil pada DESIGN v0.5 digantikan). Pembatasan 2 kartu hanya berlaku untuk deklarasi Jago pada `draw_discard` (bagian 11.2).
- Di luar giliran sendiri dan di fase `draw` sendiri, pemain boleh memilih kartu Hand untuk `lay_down`; aksi tidak mengubah turn/timer.

## 10. Akhir match karena Deck habis — amandemen 2026-12-23

Bagian ini menggantikan PRD 6.8 penyebab 3 (pengecekan Deck kosong di awal turn berikutnya).

### 10.1 Pemicu

- Pemicu Deck habis adalah `draw_deck` yang mengambil kartu terakhir dari Deck sehingga Deck menjadi kosong.
- Match berakhir setelah Discard pada turn yang sama. Tidak ada pengecekan Deck kosong di awal turn berikutnya; tidak ada akhir match tanpa aksi di awal turn.
- Pemicu ini berlaku sama bila kartu terakhir diambil lewat bot atau lewat aksi otomatis timeout (RULES_V2 3.2 cabang a).

### 10.2 Urutan setelah Discard

Setelah event `discarded`, urutan pengecekan:

1. Explosion (PRD 6.6).
2. Ceki win (PRD 6.8).
3. Deck habis.

Jika Explosion atau Ceki win terjadi, penyebab itu yang menang. Jika keduanya tidak terjadi dan Deck kosong karena pengambilan terakhir tadi, penyebabnya Deck habis.

### 10.3 Finisher

- Finisher hanya ada pada Ceki win, termasuk bila Ceki win terjadi pada turn yang mengambil kartu terakhir Deck.
- Deck habis tidak punya Finisher.
- Bot tidak punya jalur kemenangan (RULES_V2 4.2): kondisi Ceki win pada kursi bot tidak menghasilkan kemenangan bot.

### 10.4 Contoh

- Deck tinggal 1 kartu. Pemain mengambilnya, lalu Discard dan sisa Hand 7 kartu tanpa kondisi Explosion/Ceki win: match berakhir Deck habis, tanpa Finisher.
- Deck tinggal 1 kartu. Pemain mengambilnya, lalu Discard sehingga Hand kosong atau seluruh Hand habis terbagi menjadi combo valid: Ceki win menang atas Deck habis, Finisher adalah kartu yang dibuang.
- Deck tinggal 1 kartu. Pemain mengambilnya, lalu Discard dan Hand melebihi batas: Explosion menang atas semua; pelaku −25, pemain lain 0.
- Pemain tidak mengambil apa pun lalu timer habis di fase `draw`: cabang 3.2(a) mengambil kartu terakhir Deck dan otomatis membuang kartu acak; setelah Discard urutan 10.2 berlaku.
- Bot mengambil kartu terakhir Deck lalu membuang kartu acak; setelah Discard urutan 10.2 berlaku, dengan 10.3 untuk batas kemenangan bot.
- Pemain mengambil kartu terakhir Deck lalu menurunkan combo lewat `table_set` sebelum Discard: match tetap berakhir setelah Discard dengan urutan 10.2.

## 11. Combo Sementara & Jago manual — amandemen 2026-12-23

### 11.1 Combo Sementara privat

- Combo Sementara (pending dari `table_set`) hanya milik pemiliknya sampai Discard. Aturan ini menggantikan PRD 6.5 yang menyebut pending tampil ke semua pemain.
- Server tetap menyimpan dan memvalidasi pending. View pemain lain tidak pernah menerima pending pemilik lain; mereka hanya melihat Table final. Setelah Discard, pending menjadi Table final dan publik.
- `table_set` dan `discard` tetap menjadi aksi pengelola pending; `groups = []` mengembalikan pending ke Hand. Reconnect/restore memulihkan pending milik sendiri.
- Kartu pending bukan kartu Hand dan tidak dihitung untuk batas Hand (PRD 6.6).

### 11.2 `draw_discard` dengan Jago yang dideklarasikan

- Body aksi `draw_discard` membawa target dan dua id kartu Jago yang dideklarasikan: `{ target, jago: [idA, idB] }`.
- Server memvalidasi aturan PRD 6.4 yang sama: target ada di Discard, giliran melewati satu putaran penuh, dua kartu Jago ada di Hand saat Draw dikirim dan membentuk pasangan Jago yang melengkapi target, serta syarat Reel/Seri aktif dan pengecualian Ace ke-4.
- Klien tidak mencari Jago otomatis dan tidak menandai target valid sebelumnya. Jumlah Jago yang tidak tepat, pasangan tidak valid, atau target tidak sah ditolak; state tidak berubah.
- Bila valid: target dan semua kartu di atasnya masuk Hand, fase menjadi `arrange`, Sheet Susun dibuka, dan metadata privat `turn.draw` dicatat (11.4).

### 11.3 Sumber Hand untuk Jago

- Pasangan Jago dihitung dari Hand pada saat Draw dikirim, setelah `lay_down` yang dilakukan sebelum Draw pada turn itu.
- Kartu yang sudah diturunkan lewat `lay_down` sudah berada di Table final dan tidak bisa menjadi Jago.
- Selain sumber Hand untuk Jago, ketentuan PRD 6.4 lainnya tetap berlaku; status Seri aktif mengikuti PRD 6.3 terhadap Table final sendiri.

### 11.4 Metadata privat `turn.draw`

- Setelah Draw dari Discard yang valid, server mencatat metadata privat khusus pemilik: `turn.draw = { kind: "discard", target, jago: [idA, idB], above: [id...] }`. `above` adalah kartu di atas target yang ikut terambil.
- Metadata ini hanya dikirim ke klien pemilik dan dipakai untuk memulihkan tanda `JAGO`/`TARGET`/`IKUT` setelah reconnect/restore. Tanda menempel pada id kartu, bukan posisi, dan terbawa saat sort maupun pindah ke Combo Sementara.
- Metadata hanya memuat kartu yang sudah menjadi milik pemain itu; ia tidak menggantikan validasi server dan tidak membocorkan informasi ke pemain lain. Metadata dibersihkan saat turn berakhir.
- Draw dari Deck tidak menghasilkan tanda JAGO/TARGET/IKUT.

### 11.5 Kompatibilitas dengan timeout (RULES_V2 3.2)

- Cabang 3.2(a) (belum mengambil apa pun): otomatis `draw_deck` lalu otomatis buang 1 kartu Hand acak; tidak ada Jago yang dibuka.
- Cabang 3.2(b) (sudah mengambil dari Deck): otomatis buang 1 kartu Hand acak; tidak ada Jago yang dibuka.
- Cabang 3.2(c) (sudah mengambil dari Discard): server memakai `target` dan `jago` dari metadata `turn.draw` untuk membuka Jago dan kartu target sebagai combo final di Table final; semua combo pending lain dibatalkan dan kartunya kembali ke Hand (tidak diturunkan); `dibuang (hilang)` berarti pending dibatalkan, bukan kartu dihapus sehingga invarian 52 kartu tetap; Jago dan target tidak dianggap pending; sisa Hand dibiarkan apa adanya; lalu otomatis buang 1 kartu Hand acak. Pengecekan Explosion, Ceki win, dan Deck habis (bagian 10) berjalan setelah Discard.
- Bila timer habis saat pemain terputus, setelah langkah otomatis turn itu, turn-turn berikutnya kursi dijalankan bot tanpa timer sampai ambil alih (RULES_V2 3.3–3.4). Bila timer habis saat pemain terhubung, bot tidak menggantikan kursi (RULES_V2 3.3).
