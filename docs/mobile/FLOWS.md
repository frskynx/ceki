# FLOWS.md — Perilaku fungsional mobile v2

Status: aktif untuk mobile v2 (2026-12-23).

Dokumen ini mengatur **perilaku fungsional**, bukan spesifikasi visual. Urutan acuan: keputusan pemilik terbaru > `RULES_V2.md` > `docs/mobile/DESIGN.md` (turunan aktif dari arsip `DESIGN_MOBILE.md` v0.5) > `PRD.md` > `STYLE.md` > `AGENTS.md`; dokumen web v1 lama diarsipkan di `web-v1`/`v1.0-web`. Aturan permainan dan siklus room ada di `RULES_V2.md` (termasuk bagian 9–11). Stack ada di `docs/mobile/STACK.md`. Bagian visual/interaksi yang belum tergambar dicatat di `docs/mobile/UI_GAPS.md`; fitur yang ditunda ada di `docs/mobile/EXPERIMENTS.md`.

Tidak ada host di seluruh aplikasi: tidak ada tombol Mulai, Kick, Lewati giliran, Lepas/Klaim kursi, Batalkan game, tombol host, kunci host, atau layar host system di klien pemain. Sistem menggantikan seluruh wewenang host sesuai `RULES_V2.md` bagian 1–8.

## 1. Identitas, sesi, startup, dan menu

### 1.1 Identitas dan autentikasi

- Akun memakai Google OAuth/OIDC saja. Login pertama otomatis mendaftarkan akun; server memverifikasi ID token/JWKS Google.
- Server menerbitkan token sesi aplikasi; token disimpan di `expo-secure-store` dan tidak pernah masuk view, room, event log, atau data permainan.
- Request jaringan keluar dari server hanya untuk verifikasi Google OAuth/OIDC.
- Tamu adalah identitas default. Tamu hanya boleh memakai **Lawan AI** dan **Custom Room** (serta Pengaturan dan Riwayat miliknya). Tamu tidak mendapat fitur online lain.
- Riwayat tamu disertakan untuk identitas tamu tersebut. Tidak ada penggabungan tamu ke akun Google di v1: login Google membuat identitas terpisah, riwayat tamu tidak dipindahkan, dan logout kembali ke identitas tamu perangkat.
- Berganti identitas berarti berganti sesi. Kursi yang terikat pada sesi lama tidak dapat diklaim oleh identitas baru (`RULES_V2.md` 5).

### 1.2 Startup

- Intro berjalan sekali per cold start (sekitar 1,6 detik; bisa `Lewati`; dilewati saat reduced motion) lalu layar `Menghubungkan`.
- `Menghubungkan` memeriksa sesi tersimpan dan koneksi ke server. Timeout/gagal membuka `Gagal Terhubung` dengan `Coba lagi` dan `Masuk ke Menu`; kegagalan tidak memblokir menu.
- Aksi yang membutuhkan server saat offline menampilkan toast error, bukan crash. Lawan AI dan riwayat Lawan AI tetap dapat dibuka tanpa server.
- Saat aplikasi resume dari background, intro tidak diulang.

### 1.3 Menu utama dan profil

- Menu aktif berisi: kartu profil (Tamu atau Google), **Lawan AI**, **Custom Room**, **Riwayat**, dan **Pengaturan**.
- Tidak ada tombol `Online` dan tidak ada placeholder fitur yang ditunda (`EXPERIMENTS.md`).
- Profil tamu menampilkan nama tamu dan tombol `Masuk dengan Google`. Profil Google menampilkan nama, email, dan status identitas akun; menu profil hanya status, tanpa logout. `Keluar Akun` tetap di Pengaturan.
- Login Google memakai browser sistem/PKCE. Logout menghapus sesi OAuth lokal dan kembali ke Tamu; data lokal perangkat dan data permainan tidak dihapus.
- Edit nama mengikuti validasi server: trim, 1–20 karakter, tanpa karakter kontrol; nama bentrok ditolak. Nama yang dipakai saat membuat/masuk room adalah nama profil aktif.

## 2. Pengaturan dan penyimpanan lokal

- Pengaturan auto-save tanpa tombol Simpan/`Selesai` (debounce ≤150 ms) dan berlaku langsung. Perubahan disimpan ke perangkat.
- Pengaturan menu berisi: switch `Getaran` (haptic default ON, diimplementasikan dengan `expo-haptics`), info akun, edit nama, login Google/logout (`Keluar Akun`), dan aksi keluar aplikasi dengan konfirmasi. Haptic ringan dipakai pada pemilihan kartu/aksi sesuai token desain.
- Tidak ada slider audio/musik/SFX, pemilih bahasa, atau riwayat dummy di pengaturan (`EXPERIMENTS.md`). Bahasa UI tetap Indonesia dan seluruh teks dikumpulkan di modul i18n.
- Pengaturan in-game (`Meja`) berisi getaran, kode room, nomor match, dan `Keluar Match` dengan konfirmasi. Tidak ada riwayat dummy, audio, atau kontrol host.
- Penyimpanan lokal yang dipakai:
  - `expo-secure-store`: token sesi server dan token OAuth; tidak pernah di-log atau dikirim ke klien lain.
  - Penyimpanan preferensi lokal: getaran, nama lokal, urutan tampilan Hand per game, dan catatan Lawan AI lokal.
  - Catatan Lawan AI lokal menyimpan event log/derived snapshot per identitas dan tidak diunggah ke server.
- `Keluar Match`/`Keluar` membuka dialog konfirmasi. Batal, tap scrim, atau Back menutup dialog tanpa aksi. Konfirmasi tidak menghapus data lokal/riwayat.

## 3. Custom Room

### 3.1 Model room

- Maksimal **satu room aktif** secara global. Saat room aktif ada, permintaan membuat room baru ditolak server dengan error `room_exists` dan ditampilkan sebagai toast. Room berakhir (kosong, juara, atau dibakar) melepas slot room aktif sehingga room baru bisa dibuat.
- Kode room 4 karakter huruf kapital/angka (contoh `7K2P`), unik, dan dinormalisasi uppercase saat dimasukkan.
- Kapasitas 3–4 kursi manusia; urutan kursi mengikuti urutan join. Pemain ke-5 ditolak. Join saat match berjalan ditolak.
- Tamu boleh membuat/masuk Custom Room; tidak perlu akun Google.
- Tidak ada host, kick, lepas kursi, klaim kursi, atau batal game. Tidak ada pengelolaan kursi oleh pemain lain dan tidak ada penghapusan otomatis oleh host; pemain hanya keluar lewat aksinya sendiri.

### 3.2 Buat / gabung dan ruang tunggu

- `Buat Room` membuat room dan langsung membawa pembuat ke Ruang Tunggu.
- `Gabung` membawa pemain ke Ruang Tunggu bila kode valid, room belum penuh, dan match belum berjalan.
- Ruang Tunggu menampilkan kode room (dengan tombol salin), daftar kursi manusia, status `Siap`/`Belum siap`, status `Terputus`, dan slot kosong. Tidak ada bot di Ruang Tunggu.
- Tidak ada batas waktu di Ruang Tunggu. Pemain yang belum menekan `Siap` ditunggu sampai menekan `Siap` atau keluar.
- Pemain terputus tetap tercantum dan menahan syarat semua siap sampai tersambung kembali atau keluar eksplisit; tidak ada kick/penghapusan otomatis.
- `Siap`/`Batal Siap` mengubah status siap. `Keluar Room` mengeluarkan pemain dari daftar; bila room kosong, room berakhir dan tidak lagi aktif.
- Reconnect dengan sesi yang sama sebelum keluar mengembalikan pemain ke Ruang Tunggu; status siap dan daftar dipulihkan dari server.

### 3.3 Hitung mundur dan mulai otomatis

- Saat jumlah pemain 3 atau 4 dan **semua** pemain siap, server menjalankan hitung mundur **5 detik** (waktu server) lalu memulai match otomatis. Tidak ada tombol Mulai.
- Hitung mundur **dijeda/dihentikan** bila:
  - pemain ke-4 bergabung saat hitung mundur aktif (status jeda, menunggu dia siap),
  - ada pemain `Batal Siap`,
  - ada pemain terputus atau keluar.
- Setelah syarat terpenuhi lagi (semua kursi terisi 3–4, semua siap, semua terhubung), hitung mundur dimulai lagi dari 5 detik.
- Pemain ke-4 yang mencoba bergabung setelah match mulai ditolak.
- Saat hitung mundur selesai, server mencatat `match_started`; semua klien masuk Meja. Match 1 dimulai sesuai aturan starter engine/PRD 6.11.

### 3.4 Akhir match, hasil, dan Siap Lanjut

- Saat match berakhir, bot berhenti berperan; layar Hasil tidak menampilkan bot dan tidak ada bot yang menekan siap. Hanya manusia yang menekan tombol.
- Tombol untuk melanjutkan match berikutnya berlabel **`Siap Lanjut`**. Semua pemain manusia harus menekannya. Setelah ditekan, tombol menampilkan **`Menunggu pemain lain`**; kesiapan tiap pemain terlihat di layar Hasil.
- Match berikutnya tidak dimulai sebelum semua pemain manusia menekan `Siap Lanjut`. Tidak ada batas waktu di layar Hasil; sistem menunggu sampai semua menekan atau keluar.
- Bila pemain sudah menekan `Siap Lanjut` lalu pergi sebelum match berikutnya dimulai, match tetap dimulai dan kursinya dimainkan bot sesuai `RULES_V2.md`.
- Bila permainan sudah mencapai pemenang (`total` tertinggi ≥100 setelah Overtaken), game selesai (Hasil 05): tidak ada `Siap Lanjut`, tidak ada match berikutnya di room itu. Layar menampilkan juara; pemain keluar ke Menu. Room berakhir, riwayat dicatat, dan slot room aktif dilepas sehingga room baru bisa dibuat.
- `Keluar Match`/`Keluar` membuka konfirmasi. Keluar dari tampilan match tidak membebaskan kursi; kursi tetap milik sesi itu dan match berlanjut sesuai timer/bot (`RULES_V2.md` 2, 5).

### 3.5 Keluar, reconnect, dan room dibakar

- Keluar eksplisit dari Ruang Tunggu menghapus pemain dari daftar dan menghentikan hitung mundur. Keluar saat match berjalan hanya memutus koneksi tampilan; kursi tidak dilepas dan tidak bisa diklaim sesi lain.
- Reconnect dengan sesi yang sama mengembalikan pemain ke layar yang sesuai: Ruang Tunggu, Meja (termasuk Sheet Susun jika masih fase susun sendiri), overlay ambil alih bila kursi dijalankan bot, atau layar Hasil.
- Sesi hilang atau ganti perangkat tidak bisa mengklaim kursi; kursi dimainkan bot sampai match selesai (`RULES_V2.md` 5).
- Bila **semua kursi** dalam match dijalankan bot, room dibakar: permainan dihentikan, tidak ada hasil/pemenang, riwayat tidak dicatat, room tidak bisa dilanjutkan, dan slot room aktif dilepas. Pemain yang tersambung melihat notice layar penuh: judul **`Room berakhir`**, isi **`Semua kursi dijalankan bot. Room ini tidak bisa dilanjutkan.`**, dan satu tombol **`Kembali ke Menu`**.

## 4. Meja permainan

### 4.1 Sumber state dan fase

- Server adalah wasit. Klien tidak melakukan aksi optimistis; penolakan server berarti state tidak berubah dan error tampil sebagai toast.
- State, skor, status Ceki, Table, Hand, Discard, dan hasil selalu diturunkan dari event log lewat reducer engine bersama. Skor tidak pernah disimpan sebagai total.
- Informasi tersembunyi tidak pernah dikirim ke klien yang salah: Hand lawan sebelum match selesai, urutan Deck selama permainan, K(pemain), pasangan Jago, pending pemain lain, token sesi, dan kode ambil alih. Hanya view publik dan metadata privat milik sendiri yang dikirim.
- Fase giliran: `draw` (belum Draw) lalu `arrange` (sudah Draw, wajib Discard untuk mengakhiri turn). Aturan domain lengkap mengikuti `RULES_V2.md` dan PRD 6.

### 4.2 Timer giliran 90 detik

- Setiap turn aktif punya satu timer **90 detik** untuk seluruh blok turn (Draw, susun, Discard), bukan per fase. Timer mulai saat turn menjadi aktif dan tampil di **top bar Meja** serta **header Sheet Susun** untuk giliran berjalan (Sheet bersifat full-screen; deadline server tetap otoritatif). Tidak ada animasi loop; reduced motion memperbarui teks timer secara instan.
- Timer berlaku untuk pemain terhubung maupun terputus; putus tidak mempercepat timer. Mengambil di detik terakhir tidak menambah waktu.
- Timer berjalan juga saat Sheet Susun terbuka. Timer tidak reset saat pindah fase.
- Kursi yang dijalankan bot tidak memakai timer.
- Saat timer habis, server menjalankan aksi otomatis sesuai `RULES_V2.md` 3.2:
  - **a. Belum Draw:** otomatis ambil dari Deck, lalu buang 1 kartu Hand acak.
  - **b. Sudah Draw dari Deck:** otomatis buang 1 kartu Hand acak.
  - **c. Sudah Draw dari Discard:** buka Jago dan kartu target sebagai combo final, batalkan semua pending lain (kartunya kembali ke Hand, tidak diturunkan), biarkan sisa Hand, lalu buang 1 kartu Hand acak.
- Setelah langkah otomatis, pengecekan match berjalan dengan urutan `RULES_V2.md` 10/PRD 6.8 (Explosion, Ceki win, lalu Deck habis).
- Bila timer habis saat pemain **terhubung**, kursi tetap manusia dan timer 90 detik berlaku lagi di turn berikutnya.
- Bila timer habis saat pemain **terputus**, setelah langkah otomatis turn itu, turn berikutnya kursi tersebut dijalankan bot tanpa timer sampai pemain tersambung dan berhasil mengambil alih (`RULES_V2.md` 3.3–3.4).
- Ruang Tunggu dan layar Hasil tidak memakai timer 90 detik.

### 4.3 Draw dari Deck

- Tap tombol Deck pada giliran sendiri fase `draw` mengirim `draw_deck`; kartu teratas masuk Hand, fase menjadi `arrange`, dan Sheet Susun dibuka.
- Deck kosong ditolak server (toast error).
- Bila `draw_deck` mengambil kartu terakhir sehingga Deck menjadi kosong, match berakhir setelah Discard turn itu dengan urutan `RULES_V2.md` 10: Explosion → Ceki win → Deck habis. Finisher hanya untuk Ceki win.

### 4.4 Draw dari Discard dan Jago manual

- Di fase `draw` milik sendiri, pemain mendeklarasikan **tepat dua** kartu Jago di Hand, lalu memilih target Discard: tap pertama memilih target, tap pada kartu yang sama (atau satu tap bila sudah tertarget) mengirim `draw_discard` dengan body `{ target, jago: [idA, idB] }`.
- Klien tidak mencari Jago otomatis dan tidak menandai target yang valid. Server memvalidasi aturan PRD 6.4 yang sama; sumber Hand untuk Jago adalah Hand saat Draw dikirim, setelah `lay_down` yang dilakukan sebelum Draw pada turn itu. Kartu yang sudah diturunkan lewat `lay_down` tidak bisa menjadi Jago.
- Bila jumlah Jago belum tepat 2 atau pasangan tidak sah, server menolak dan state tidak berubah; UI menampilkan toast (mis. `Pilih 2 kartu Jago di tangan dulu`) dan pilihan/target tetap sesuai desain.
- Bila valid: target dan semua kartu di atasnya masuk Hand, fase menjadi `arrange`, Sheet Susun terbuka, dan server mengirim metadata privat `turn.draw = { kind: "discard", target, jago, above }` hanya ke pemilik. Metadata memulihkan tanda `JAGO`/`TARGET`/`IKUT` setelah reconnect/restore; tanda menempel pada id kartu.
- Pemilihan kartu di Meja tidak dibatasi 2 kartu karena kartu yang dipilih ≥3 dapat dipakai untuk `lay_down`; batas 2 hanya berlaku untuk deklarasi Jago pada `draw_discard`.

### 4.5 Sheet Susun, Combo Sementara, dan Discard

- Setelah Draw (dari Deck atau Discard), fase `arrange` memakai **Sheet Susun** sebagai permukaan susun. Sheet bersifat modal: tidak ada tombol tutup, Back/gesture ditolak, dan kontrol Meja di belakang tidak dapat dipakai. State sheet dipulihkan dari view server saat reconnect/restore.
- Pada Draw dari Discard, Sheet menampilkan tanda `JAGO` (dua kartu yang dideklarasikan), `TARGET` (kartu target), dan `IKUT` (kartu di atas target yang ikut terambil), plus catatan wajib turun Jago + target. Pada Draw dari Deck tidak ada tanda khusus dan tidak ada penguncian target.
- **Combo Sementara (pending) privat milik pemilik** sampai Discard; pemain lain tidak pernah menerimanya. Server tetap memvalidasi pending. Setelah Discard, pending menjadi Table final dan publik.
- Aksi susun: pilih kartu Hand (multi-pilih), hold-drag kartu terpilih ke Combo Sementara untuk mengirim `table_set` berisi pending + grup baru; drag tile combo kembali ke Hand untuk `table_set` tanpa grup itu (kartu kembali ke Hand). Validasi combo (PRD 6.2), Seri aktif (6.3), dan ketersediaan kartu (6.5) dilakukan server. Gagal → kartu mental kembali + toast, state tidak berubah.
- Sort di Sheet Susun hanya **manual** (hold-drag kartu tidak terpilih ke slot lain). Tidak ada tombol auto-sort di Sheet (`EXPERIMENTS.md`). Sort hanya mengubah urutan tampilan lokal dan tidak mengirim event; kartu baru ditambahkan di ujung kanan.
- Tombol selesai hanya aktif saat **tepat 1 kartu Hand terpilih**, dengan label `Selesai & buang <kartu>`; saat 0 atau >1 terpilih tombol disabled berlabel `Pilih 1 kartu untuk dibuang`.
- Menekan tombol mengirim `discard`. Server memeriksa penguncian PRD 6.5 untuk turn yang mengambil Discard: target harus ada di salah satu pending group dan group itu memuat kedua kartu minimal satu pasangan Jago dari Hand saat Draw. Gagal → `lock_violated`, toast `Jago & target harus turun dulu`, sheet tetap terbuka, pending dan pilihan tidak berubah.
- Discard valid memfinalkan pending menjadi Table final, membuang kartu, lalu menjalankan urutan pengecekan Explosion → Ceki win → Deck habis, menghitung ulang status Ceki, dan memindahkan giliran. Bila match berakhir, Sheet ditutup dan layar Hasil tampil.
- Satu-satunya jalan keluar Sheet adalah Discard valid atau match berakhir dari server. Timeout tetap berjalan; cabang timeout 3.2(b)/(c) menyelesaikan turn tanpa menunggu pemain.

### 4.6 Turunkan langsung (`lay_down`)

- Aksi `lay_down` membawa satu group kartu dan menghasilkan event `laid_down`. Aksi ini boleh dilakukan kapan saja selama match aktif, termasuk di luar giliran sendiri dan di fase `draw` sendiri sebelum Draw, **kecuali** di fase `arrange` sendiri (di sana wajib memakai Combo Sementara/Sheet Susun).
- Syarat: minimal 3 kartu dari Hand sendiri yang membentuk Seri atau Reel valid; Reel selain 4 Ace membutuhkan Table final sendiri sudah memuat Seri atau 4 Ace (Seri aktif 6.3); 4 Ace selalu boleh.
- Efek: kartu pindah dari Hand ke Table final segera, final, tanpa pending, tidak bisa ditarik kembali; turn/fase/timer tidak berubah; status Ceki dihitung ulang untuk semua pemain segera; tidak memicu Trap/Explosion; batas Hand/Explosion tetap dicek setelah Discard.
- Tombol `Turunkan` hanya ada di **Meja** (action area di atas Hand tray), bukan di Sheet Susun; tombol muncul setelah pemain memilih minimal 3 kartu Hand yang valid dan sah serta prasyarat terpenuhi. Di Fase Ambil pemilihan kartu Hand boleh lebih dari 2 kartu untuk kebutuhan `lay_down` langsung; deklarasi Jago pada `draw_discard` tetap memakai tepat 2 kartu terpilih. Tidak ada pemindaian otomatis atau petunjuk combo/Jago/Explosion; bila pilihan tidak sah tombol tidak tampil (tanpa error hint).
- Kartu yang sudah diturunkan tidak bisa menjadi Jago.

### 4.7 Akhir match, hasil, dan Siap Lanjut

- Tiga penyebab match: Explosion, Ceki win, Deck habis. Urutan setelah Discard: Explosion → Ceki win → Deck habis (`RULES_V2.md` 10). Finisher hanya untuk Ceki win. Bot tidak punya jalur kemenangan (`RULES_V2.md` 4.2).
- Skor match, peringkat, Overtaken, total, dan penyebab berasal dari server (turunan event log). Klien tidak menghitung ulang skor. Hand semua pemain baru dibuka di layar Hasil.
- Ceki adalah status publik boolean yang diumumkan sistem; tidak ada tombol klaim Ceki dan K(pemain) tidak pernah dikirim.
- Layar Hasil hanya memuat tab **Ringkasan** dan **Rincian Kartu**. Tab `Discard & Deck`/Deck reveal dan `Ajukan Banding` tidak ada (`EXPERIMENTS.md`).
- Bila total tertinggi <100 setelah Overtaken, posisi 1 adalah pemimpin (bukan juara). Tombol utama berlabel **`Siap Lanjut`**; semua pemain manusia harus menekannya; tidak ada bot yang menekan; tidak ada batas waktu. Setelah ditekan, tombol menampilkan **`Menunggu pemain lain`**; kesiapan tiap pemain terlihat di layar Hasil.
- Bila total tertinggi ≥100 setelah Overtaken, game selesai (Hasil 05) dan juara dirayakan di layar Hasil. Tidak ada `Siap Lanjut`; hanya aksi keluar ke Menu. Game dicatat ke riwayat.
- Semua pemain menerima pembaruan state yang sama lewat SSE; tidak ada host yang memicu match berikutnya.

## 5. Bot pengganti dan ambil alih

- Bot hanya ada di dalam match. Bot muncul sebagai pengganti kendali kursi pemain yang timer 90 detiknya habis saat pemain terputus (`RULES_V2.md` 3.3).
- Giliran bot: otomatis `draw_deck`, lalu buang 1 kartu Hand acak. Bot tidak mengambil Discard atas inisiatif sendiri; bila pemain terputus saat fase susun setelah Draw dari Discard, cabang timeout 3.2(c) berlaku sekali. Kartu yang dibuang acak boleh kartu mana saja di Hand.
- Bot dapat memicu Trap atau Explosion; konsekuensi diterima. Status Ceki diumumkan otomatis sistem. Bot tidak punya strategi dan tidak bisa menang (`RULES_V2.md` 4).
- Saat pemain tersambung kembali ke kursi yang sedang dijalankan bot, UI menutup dengan overlay berteks persis:
  **"Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih"**
- Overlay menampilkan 4 karakter acak: huruf kapital A–Z dan angka 0–9. Kode hanya untuk sesi pemilik kursi dan tidak dikirim ke klien lain.
- Input kode 4 karakter; tombol submit aktif hanya setelah 4 karakter dimasukkan.
- Input benar → kendali kembali ke pemain, bot berhenti, dan giliran berlaku normal dengan timer 90 detik. Input salah → overlay tetap, state tidak berubah, dan error ditampilkan: **`Kode salah. Coba lagi.`**
- Bila semua kursi dijalankan bot, room dibakar sesuai `RULES_V2.md` 7 dan bagian 3.5.

## 6. Riwayat

- Riwayat dibuka dari Menu. Riwayat dipisah per identitas (Google atau tamu yang terikat ke guest id persisten); UI menggabungkan riwayat Custom Room (server) dan Lawan AI (lokal) untuk identitas aktif. Tidak ada penggabungan tamu ke Google; data tamu hilang bila secure storage perangkat dihapus.
- Yang dicatat hanya game yang **menghasilkan pemenang** (game selesai mencapai total ≥100 setelah Overtaken), dari:
  - **Custom Room** — disimpan server (per identity, termasuk tamu).
  - **Lawan AI** — catatan lokal perangkat per identity.
- Game yang dibakar, ditinggalkan sebelum selesai, atau belum mencapai pemenang tidak masuk riwayat.
- Kartu daftar riwayat menampilkan: posisi akhir pemain, nama pemain lain (co-players), dan tanggal/waktu.
- Detail riwayat: tabel dengan baris = nomor match, kolom = pemain, sel = skor pemain pada match tersebut. Angka berasal dari event log/reducer, bukan total tersimpan.
- Skor total tidak pernah disimpan; semua skor/posisi diturunkan dari event log lewat reducer. Catatan Lawan AI lokal menyimpan event log/derived snapshot lokal.
- Tidak ada rank/Elo.

## 7. Lawan AI (latihan lokal)

- Mode latihan berjalan lokal di perangkat memakai engine bersama; tidak butuh room, kode room, atau server. Tamu boleh memainkan.
- Pilihan: 3 pemain (1 manusia + 2 bot) atau 4 pemain (1 manusia + 3 bot). Kesulitan hanya **Easy**; Normal dan Hard ditunda dan tidak ditampilkan sebagai placeholder (`EXPERIMENTS.md`).
- `Mulai Latihan` langsung membuka Meja tanpa Ruang Tunggu. Skor latihan tidak menambah total online. Riwayat latihan disimpan lokal dan ikut tampil di Riwayat identitas aktif.
- Bot Easy latihan mengikuti kebijakan latihan ini (berbeda dari bot pengganti `RULES_V2.md` §4): tidak pernah menyusun combo (`table_set`) dan tidak memanggil `lay_down`; pada gilirannya secara acak boleh mencoba target Discard yang valid menurut engine (dengan mendeklarasikan pasangan Jago yang cocok), jika tidak ada ambil dari Deck, lalu buang 1 kartu Hand acak. Karena bot tidak memanggil `table_set`, bila berhasil mengambil Discard, fase susunnya diselesaikan otomatis dengan jalur `RULES_V2.md` 3.2(c).
- Bot tidak punya strategi menang; Trap, Explosion, Ceki, Deck habis, dan pengecekan pemenang mengikuti engine dan `RULES_V2.md` 4.2.
- Lawan AI tidak memakai timer 90 detik dan tidak ada aksi otomatis timeout; pemain bebas berpikir selama gilirannya dan bot bertindak otomatis tanpa timer. Meninggalkan match latihan menghentikan match lokal; match yang tidak selesai tidak masuk riwayat.
- Riwayat Lawan AI hanya mencatat game latihan yang selesai dengan pemenang (≥100 setelah Overtaken) dan disimpan sebagai event log/derived snapshot lokal.

## 8. Jaringan, reconnect, error, dan aksesibilitas

### 8.1 Jaringan dan reconnect

- Realtime server→klien memakai SSE; aksi klien→server memakai POST JSON dengan token sesi. Klien tidak mengirim aksi optimistis.
- Saat koneksi putus di Meja, banner `Terputus, menyambung ulang` tampil dan koneksi tersambung ulang otomatis. Saat tersambung kembali, klien menyinkronkan ulang view lengkap dari server tanpa menghapus state permainan.
- Reconnect memulihkan posisi sesuai state: Ruang Tunggu (jika belum match), Meja, Sheet Susun dengan pending dan tanda `turn.draw` (jika masih fase susun sendiri), overlay ambil alih (jika kursi dijalankan bot), atau layar Hasil.
- Token sesi hilang/kedaluwarsa tidak bisa dipakai untuk mengklaim kursi; sesi baru mengikuti alur identitas (tamu/Google) dan tidak mewarisi kursi sesi lama.
- Room yang dibakar mengirim state terminal; klien kembali ke Menu setelah memberi tahu pemain.

### 8.2 Error dan toast

- Error server dan validasi tampil sebagai toast overlay satu baris di dekat aksi, non-modal, ikut diumumkan live region, dan hilang saat aksi berikutnya atau otomatis. State tidak berubah saat aksi ditolak.
- Pesan yang sudah ditetapkan desain antara lain: `Pilih 2 kartu Jago di tangan dulu`, `Jago & target harus turun dulu`, `Pilih 1 kartu untuk dibuang` (label tombol disabled), `Terputus, menyambung ulang`, `Kode salah. Coba lagi.`, dan teks overlay ambil alih.
- Form room menonaktifkan tombol selama request. Error kode server dipetakan ke teks Indonesia di modul i18n.
- Dialog konfirmasi modal hanya untuk aksi keluar/berhenti yang disengaja; error permainan tidak memakai modal.

### 8.3 Aksesibilitas

- Semua target sentuh minimal 44×44 dp; kartu Sheet mode padat tetap ≥44×60.
- Status tidak bergantung warna: giliran, Ceki, terputus, target, pilihan, pending, tanda JAGO/TARGET/IKUT, siap/belum siap, error, dan pemenang selalu punya penanda kedua (ikon/teks/bentuk).
- Fokus keyboard/switch terlihat (ring emas 3 px); modal/overlay menangkap fokus dan mengembalikannya ke pemicu; Back Android menutup overlay yang boleh ditutup lebih dulu, kecuali Sheet Susun.
- Aksi TalkBack kustom mencakup: kartu Hand (`Pilih`/`Batal pilih`, `Turunkan terpilih` bila sah, `Baca tanda`, `Pindah`), Deck (`Ambil dari Deck`), kartu Discard (`Pilih target`/`Ambil target ini`), TableBar (`Buka Meja Terbuka`), Settings, Sheet Susun (`Pindahkan ke Combo Sementara`, `Kembalikan ke Hand`, `Selesai & buang <kartu>`), tombol `Turunkan`, timer turn, dan overlay ambil alih.
- Timer, toast, banner koneksi, hitung mundur, dan status siap diumumkan sopan tanpa memotong setiap tick.
- Reduced motion membuat semua transisi instan; timer dan hitung mundur tetap berjalan secara logis. Latar statis, tanpa animasi loop.

## 9. Celah desain dan fitur ditunda

- Visual yang belum tergambar untuk perilaku aktif ini — timer 90 detik, tombol `Turunkan`, overlay ambil alih, layar Riwayat, tombol `Siap Lanjut`, penyesuaian menu/pengaturan tanpa fitur ditunda — dicatat di `docs/mobile/UI_GAPS.md` dan wajib mengikuti `STYLE.md` serta token.
- Fitur yang ditunda dan tidak boleh dibangun/diberi placeholder ada di `docs/mobile/EXPERIMENTS.md`.
