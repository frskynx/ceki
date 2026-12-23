# PRD: Ceki Mobile v2

Versi 2.0 • 2026-12-23 • Branch `mobile`

Status: PRD aktif untuk produk mobile v2. PRD ini, `STYLE.md`, dan `AGENTS.md` di branch `mobile` adalah dokumen v2; dokumen web v1 versi lama diarsipkan di branch `web-v1` (tag `v1.0-web`).
Dokumen ini mengatur produk dan acceptance criteria. Aturan domain: `RULES_V2.md`. Visual: `docs/mobile/DESIGN.md`. Teknis: `docs/mobile/ARCHITECTURE.md`.

## 1. Ringkasan

Ceki Mobile v2 adalah aplikasi Android native (React Native + Expo, portrait) untuk memainkan Ceki 3–4 pemain bersama teman. Server Fastify 5/Node 24 di Oracle Cloud Always Free ARM VM memegang deck, Hand semua pemain, aturan, timer, dan skor; data di SQLite lokal (`node:sqlite`, WAL). Pemain masuk lewat HTTPS (Cloudflare Tunnel/Caddy).

Masalah yang diselesaikan:

1. Aturan Ceki rumit (Jago, Seri aktif, Trap, Overtaken); skor dan Overtaken dihitung sistem dari log event.
2. Hand pemain harus tersembunyi; server menjadi wasit dan hanya mengirim view milik sesi.
3. Pemain bisa AFK/terputus; pengganti tanpa host: timer 90 detik, aksi otomatis, bot, dan kode ambil alih.
4. Riwayat hasil harus bisa dilihat per identitas (Google atau tamu) tanpa menyimpan total skor.

Posisi: maksimal satu room aktif global, 3–4 pemain, tanpa host. Biaya hosting 0. Distribusi lewat APK GitHub Releases.

## 2. Otoritas & cara baca

Urutan otoritas: keputusan pemilik terbaru (chat) > `RULES_V2.md` (aturan domain) > `docs/mobile/DESIGN.md`, `FLOWS.md`, `ARCHITECTURE.md` (visual, alur, teknis) > `PRD.md` (dokumen ini) > `STYLE.md` > `AGENTS.md`. Dokumen web v1 lama diarsipkan di `web-v1`/`v1.0-web`.

| Dokumen | Isi | Menang untuk |
|---|---|---|
| `RULES_V2.md` | Aturan domain tanpa host | Aturan permainan dan siklus room |
| `docs/mobile/DESIGN.md` (turunan aktif; arsip `design/arsip/DESIGN_MOBILE_v0.5.md`) | Spesifikasi visual & komponen | Tampilan, token, interaksi |
| `docs/mobile/ARCHITECTURE.md` | Skema data, API, auth, deploy | Teknis |
| `PRD.md` (ini) | Produk dan acceptance criteria | Lingkup dan definisi selesai |
| `docs/mobile/FLOWS.md`, `UI_GAPS.md`, `EXPERIMENTS.md`, `README.md` | Alur, celah UI, eksperimen, indeks | Pendukung; `EXPERIMENTS.md` menampung fitur Nanti |

Butir yang ditulis sebagai kriteria acceptance bersifat Wajib. Hal yang tidak diatur: pilih opsi paling sederhana yang tidak melanggar dokumen di atas, lalu catat satu baris di `DECISIONS.md`.

## 3. Non-goals v2 / Nanti

Tidak dibangun di v2 dan tidak dibuatkan placeholder UI atau data dummy. Daftar lengkap dan alasan ada di `docs/mobile/EXPERIMENTS.md`.

- Ajukan Banding; pembukaan Deck/Discard setelah match (tab `Discard & Deck`).
- Auto-sort Hand (termasuk auto-sort di Sheet Susun).
- Audio, musik, SFX, dan slider audio.
- Riwayat dummy; rank/Elo; replay.
- Bot AI Normal/Hard (hanya Easy).
- Online publik, matchmaking, lebih dari satu room aktif, chat, penonton.
- Aturan yang bisa dikonfigurasi lewat UI; gabung akun tamu ke Google; pemilih bahasa (UI hanya Indonesia).
- Play Store, iOS, WebView; database terkelola.

## 4. Alur utama

1. Pasang APK release dari GitHub Releases (sideload), lalu buka aplikasi.
2. Layar awal: intro dan cek koneksi server. Gagal terhubung tidak memblokir; menu tetap bisa dibuka untuk Lawan AI.
3. Pilih identitas: Tamu (tanpa akun) atau Masuk dengan Google (daftar otomatis saat login pertama). Sesi disimpan di secure store.
4. Menu: Lawan AI, Custom Room, Riwayat, Pengaturan. Tidak ada tombol Online/matchmaking.
5. Lawan AI: pilih 3 atau 4 pemain, Easy, mulai latihan lokal (tanpa room/timer); hasil masuk riwayat lokal.
6. Custom Room: buat room → kode 4 karakter dibagikan; teman bergabung dengan nama + kode. 3–4 pemain, maksimal 1 room aktif global.
7. Ruang tunggu: semua menekan Siap. Saat ≥3 pemain dan semua siap, server menjalankan hitung mundur 5 detik lalu match dimulai. Pemain ke-4 yang masuk saat hitung mundur menjeda sampai ia siap.
8. Match: giliran, timer 90 detik, ambil Deck/Discard (Jago manual), Sheet Susun, Turunkan langsung, buang; Ceki/Trap/Explosion/Deck habis.
9. Timeout: aksi otomatis; bila terputus, bot memainkan kursi. Saat pemain kembali, overlay 4 karakter untuk ambil alih.
10. Match selesai: layar Hasil (Ringkasan/Rincian Kartu). Bila total tertinggi <100, posisi 1 adalah pemimpin dan semua menekan "Siap Lanjut" untuk match berikutnya (setelah ditekan tampil "Menunggu pemain lain"; kesiapan per pemain terlihat). Bila ≥100 setelah Overtaken, game selesai dan ada juara; tidak ada "Siap Lanjut".
11. Riwayat: menu Riwayat menampilkan game yang menghasilkan pemenang (≥100), dari Custom Room dan Lawan AI, per identitas.

## 5. Data model tingkat tinggi

Skema, tabel, dan kontrak API ada di `docs/mobile/ARCHITECTURE.md`. Ringkasnya:

| Entitas | Isi utama |
|---|---|
| User Google | `sub` Google, nama, email, avatar; dibuat otomatis saat login pertama |
| Tamu | identitas lokal perangkat; hanya bisa Lawan AI dan Custom Room; tetap punya riwayat |
| Session | token acak di secure store; server mengenali sesi; tidak pernah dikirim ke klien lain |
| Room | maksimal 1 room aktif global; kode 4 karakter; 3–4 kursi; status menunggu/bermain/selesai |
| Game | event log adalah sumber kebenaran; state, skor, Ceki, Trap, Overtaken, akhir match diturunkan reducer murni |
| Riwayat | indeks per identitas (Google atau tamu) untuk game ber-pemenang; menunjuk event log; diturunkan dari log |

- Tidak ada total skor, peringkat, atau status turunan yang disimpan sebagai angka final. Semua dihitung ulang dari event log.
- Lawan AI berjalan lokal di perangkat; riwayatnya disimpan lokal dan ditampilkan bersama riwayat identitas itu.
- Informasi tersembunyi (Hand pemain lain, urutan Deck, K(pemain), pasangan Jago, Combo Sementara, `sessionId`, token) tidak pernah dikirim ke klien yang tidak berhak.

## 6. Aturan domain ringkas

Aturan dasar: PRD web v1 bagian 6.1–6.11 (arsip `web-v1`) tetap berlaku sepanjang tidak bertentangan; `RULES_V2.md` menang untuk hostless, timer, bot, dan pengambilalihan.

**Siklus room dan timer**
- Tidak ada host. Tidak ada tombol Mulai, Kick, Lepas/Klaim kursi, Batalkan, atau Match berikutnya. Semua wewenang host diganti sistem.
- Match dimulai otomatis setelah 3–4 pemain dan semua Siap; hitung mundur 5 detik berbasis waktu server. Pemain ke-4 yang bergabung saat hitung mundur menjeda sampai ia Siap. Batal Siap/keluar/terputus menghentikan hitung mundur.
- Layar hasil memakai tombol "Siap Lanjut"; match berikutnya mulai setelah semua pemain manusia menekannya; setelah ditekan tombol menampilkan "Menunggu pemain lain" dan kesiapan tiap pemain terlihat. Pemain yang pergi setelah Siap tetap ikut match itu dan kursinya dimainkan bot.
- Tidak ada batas waktu di ruang tunggu dan layar hasil. Tidak ada bot di ruang tunggu/layar hasil.
- Setiap turn di match Custom Room punya satu timer 90 detik (ambil, susun, buang) untuk semua kursi, termasuk yang terputus; waktu tetap berjalan saat terputus. Lawan AI lokal tidak memakai timer atau timeout auto-action.
- Saat timer habis, aksi otomatis mengikuti RULES_V2 3.2 (termasuk membuka Jago+target dan membatalkan combo pending lain bila berada di fase susun; kartu pending yang dibatalkan kembali ke Hand).
- Timer habis saat terputus: turn berikutnya kursi itu dijalankan bot tanpa timer sampai pemain kembali dan berhasil ambil alih. Bot mengambil Deck lalu membuang acak; tidak pernah mengambil Discard atas inisiatif sendiri; bot tidak bisa menang (RULES_V2 4.1–4.2).
- Ambil alih: overlay menutup UI dengan teks persis **"Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih"** dan 4 karakter acak (huruf kapital + angka). Input benar → kendali kembali, timer 90 detik normal.
- Jika semua kursi dijalankan bot, room dibakar: permainan berhenti dan room tidak bisa dilanjutkan.

**Giliran, Jago, dan Table**
- Ambil dari Discard: pemain mendeklarasikan sendiri 2 kartu Jago di Hand lalu memilih target; UI tidak memindai atau menandai target valid. Server tetap memvalidasi PRD 6.4.
- Setelah Draw (Deck atau Discard), fase arrange memakai Sheet Susun modal yang wajib diselesaikan (tanpa tombol tutup; Back diabaikan; dipulihkan saat reconnect). Draw dari Discard membawa tanda JAGO/TARGET/IKUT privat.
- Combo Sementara (pending) hanya milik pemain itu sampai Discard; pemain lain tidak menerimanya. Setelah Discard, pending menjadi Table final dan publik. Ini menggantikan PRD 6.5 yang menyebut pending publik.
- `lay_down` (Turunkan langsung): kartu Hand terpilih (≥3) yang membentuk combo valid langsung menjadi Table final kapan pun kecuali saat fase arrange giliran sendiri. Reel butuh Seri aktif atau 4 Ace pada Table final sendiri; 4 Ace selalu boleh. Tidak ada pemindaian hint. Ceki dihitung ulang; `lay_down` tidak mengubah giliran/fase/timer, tidak memicu akhir match (Ceki win dievaluasi setelah Discard), dan tidak memicu Trap atau Explosion.
- Alur fase, penguncian `lock_violated`, `table_set` pending, Discard, dan Sheet Susun mengikuti PRD 6.5 dan `docs/mobile/DESIGN.md` v0.5.

**Akhir match dan skor**
- Urutan setelah Discard: Explosion → Ceki win → Deck habis. Deck habis dipicu pengambilan kartu terakhir Deck dan match berakhir setelah Discard pada turn yang sama; tidak ada cek di awal turn berikutnya; Deck habis tidak punya Finisher. Ini menggantikan cek Deck habis PRD 6.8.
- Explosion (6.6), Ceki dan Trap (6.7), pengelompokan Hand (6.10), skor (6.9), peringkat/Overtaken/akhir game target 100 (6.11) tetap berlaku.
- Status Ceki diumumkan otomatis; tidak ada klaim Ceki. Semua skor diturunkan dari log.

## 7. Fitur dan acceptance criteria

### F1. Auth Google, tamu, dan sesi

1. Login Google hanya lewat OAuth/OIDC; login pertama membuat akun otomatis tanpa langkah pendaftaran terpisah. Token Google diverifikasi server (JWKS); tidak ada login lain.
2. Token sesi disimpan di secure store perangkat dan dikirim ke server; logout (`Keluar Akun`) ada di Pengaturan dan menghapus token perangkat serta mengakhiri sesi; riwayat akun Google tetap ada di server.
3. Mode tamu tersedia tanpa akun dan bertahan setelah aplikasi ditutup; tamu hanya dapat membuka Lawan AI dan Custom Room; tamu tetap memiliki riwayat sendiri.
4. Tidak ada alur menggabungkan akun tamu ke Google di v1; login Google dari mode tamu tidak memindahkan riwayat tamu.
5. Sesi kedaluwarsa/tidak valid kembali ke keadaan tamu/login tanpa crash; riwayat lokal tidak hilang.

### F2. Menu dan Lawan AI

1. Menu utama memuat Lawan AI, Custom Room, Riwayat, Pengaturan, serta status profil (Tamu/Google); tidak ada tombol Online publik.
2. Lawan AI berjalan lokal di perangkat tanpa room, kode, timer, atau koneksi ke room server; tamu diizinkan.
3. Lawan AI mendukung 3 pemain (1 manusia + 2 bot) dan 4 pemain (1 manusia + 3 bot); hanya Easy yang dapat dipilih.
4. Bot Easy latihan mengikuti `FLOWS §7` (berbeda dari bot pengganti `RULES_V2`): tidak menyusun combo (`table_set`/`lay_down`); pada gilirannya boleh mencoba target Discard acak yang valid dengan mendeklarasikan pasangan Jago, jika tidak ada ambil Deck, lalu buang kartu acak; RNG dapat di-seed untuk test; tanpa `Math.random` di engine.
5. Hasil Lawan AI tidak menambah total online dan tersimpan sebagai riwayat lokal identitas perangkat; tampil di Riwayat.

### F3. Custom Room

1. Buat room mengembalikan kode unik 4 karakter (huruf besar/angka) dan kursi pembuat; gabung memakai kode + nama; kode tidak valid menghasilkan error yang jelas.
2. Room menerima 3–4 pemain; pemain ke-5 ditolak; **maksimal 1 room aktif global** di server; `POST /api/rooms/create` gagal dengan `room_exists` bila ada room aktif lain (dan `already_in_room` bila pembuat sudah duduk); room berakhir setelah game selesai (juara) atau dibakar, melepas slot aktif sehingga room baru bisa dibuat.
3. Tamu dan pengguna Google dapat membuat/bergabung; nama divalidasi (trim 1–20 karakter, tanpa karakter kontrol, unik tanpa membedakan huruf besar/kecil).
4. Keluar dari ruang tunggu menghapus kursi; keluar saat match tidak menghapus kursi (kursi lanjut dengan aturan terputus/bot). Tidak ada kick.
5. Ruang tunggu menampilkan kode, 3–4 kursi, status siap, status terhubung, dan tidak memiliki timeout; tidak ada kontrol host.

### F4. Siklus tanpa host

1. Tidak ada peran/kontrol host di API maupun UI: mulai, kick, lepas/klaim kursi, batal, dan match berikutnya tidak tersedia.
2. Match pertama dan berikutnya dimulai otomatis setelah 3–4 pemain dan semua Siap, dengan hitung mundur 5 detik berbasis waktu server.
3. Pemain ke-4 yang bergabung saat hitung mundur menjeda hitung mundur; hitung mundur mulai lagi 5 detik setelah semua Siap. Batal Siap/keluar/terputus menghentikan hitung mundur.
4. Layar hasil memakai "Siap Lanjut"; semua pemain manusia harus menekannya sebelum match berikutnya; setelah ditekan tombol menampilkan "Menunggu pemain lain" dan kesiapan tiap pemain terlihat. Pemain yang sudah Siap lalu pergi tetap diikutkan dan kursinya dimainkan bot.
5. Timer turn 90 detik berlaku untuk semua kursi; saat habis, aksi otomatis RULES_V2 3.2 dijalankan. Timer habis saat terputus → bot mengambil alih turn berikutnya sampai ambil alih berhasil.
6. Overlay ambil alih menampilkan teks persis dan 4 karakter acak; input benar mengembalikan kendali dan timer 90 detik; tidak ada klaim kursi lewat sesi lain.
7. Semua kursi bot → room dibakar dan tidak bisa dilanjutkan; ruang tunggu dan layar hasil tidak punya batas waktu dan tidak berisi bot.

### F5. Gameplay mobile

1. Giliran: ambil dari Deck atau dari Discard (deklarasi tepat 2 kartu Jago manual + target; di Fase Ambil pemilihan kartu Hand boleh lebih dari 2 untuk kebutuhan `lay_down`). UI tidak memindai/menandai target valid atau memberi hint; server memvalidasi PRD 6.4.
2. Setelah Draw (Deck atau Discard), Sheet Susun wajib selesai: pilih kartu, hold-drag ke Combo Sementara, tarik kembali, penguncian `lock_violated`, lalu "Selesai & buang" hanya aktif saat tepat 1 kartu Hand terpilih.
3. Combo Sementara bersifat privat pemilik sampai Discard; setelah Discard menjadi Table final publik; tanda JAGO/TARGET/IKUT privat dan dipulihkan saat reconnect.
4. Turunkan langsung (`lay_down`): pilihan ≥3 kartu Hand yang valid menjadi Table final segera, kapan pun kecuali fase arrange sendiri; Reel butuh Seri aktif/4A di Table final sendiri; 4A selalu sah; Ceki dihitung ulang; tidak mengubah giliran/fase/timer dan tidak memicu akhir match, Trap, atau Explosion. Tombol `Turunkan` hanya ada di Meja (action area di atas Hand tray), bukan Sheet Susun; tampil saat pilihan valid dan prasyarat terpenuhi; pilihan tidak sah menyembunyikan tombol tanpa error hint.
5. Setelah Discard: Explosion → Ceki win → Deck habis. Deck habis dicek setelah kartu terakhir Deck diambil lalu Discard, tanpa cek awal turn berikutnya dan tanpa Finisher.
6. Ceki diumumkan otomatis, Trap tercatat sesuai 6.7, Explosion 6.6, skor 6.9, pengelompokan 6.10, Overtaken 6.11; tidak ada tombol klaim Ceki dan tidak ada peringatan Explosion.
7. Tidak ada layar/aksi tab Discard & Deck, Banding, atau auto-sort Hand di v2.

### F6. Hasil match

1. Layar Hasil menampilkan penyebab (Ceki win/Explosion/Deck habis), tabel skor per pemain (Combo, Finisher, Unmatched, Trap, Explosion, skor match, total) dan peringkat/Overtaken dari server.
2. Total tertinggi <100 setelah Overtaken: posisi 1 berlabel "memimpin"; tombol "Siap Lanjut" tersedia; setelah ditekan tombol menampilkan "Menunggu pemain lain" dan kesiapan tiap pemain terlihat di layar Hasil; total ≥100 (Hasil 05): game selesai, juara dirayakan, dan tidak ada "Siap Lanjut"/match berikutnya, hanya keluar/menu.
3. Hanya dua tab: Ringkasan dan Rincian Kartu. Tidak ada tab Discard & Deck, tidak ada Ajukan Banding, tidak ada tombol host.
4. Rincian Kartu menampilkan data per pemain yang dipilih (Combo Terbuka, Combo di Tangan, Finisher, Unmatched, Explosion); Hand akhir hanya dikirim setelah match selesai.
5. Layar Hasil tidak punya batas waktu; "Siap Lanjut" hanya memulai match berikutnya setelah semua pemain manusia menekannya; keluar dari Hasil meminta konfirmasi dan mengikuti aturan kursi/room.
6. Semua angka berasal dari event log; setelah server restart hasil yang sama.

### F7. Riwayat

1. Tombol Riwayat ada di menu; data dipisah per identitas (akun Google atau tamu perangkat).
2. Hanya game yang menghasilkan pemenang (selesai dengan total ≥100 setelah Overtaken) yang masuk; game tanpa pemenang atau room dibakar tidak masuk.
3. Sumber: Custom Room (disimpan server di SQLite, untuk identitas Google maupun tamu; tamu terikat `guestId` persisten) dan Lawan AI (disimpan lokal di perangkat); UI menggabungkan keduanya untuk identitas yang sama.
4. Kartu daftar menampilkan posisi akhir, pemain lain, tanggal/waktu, dan sumber (Custom Room/Lawan AI).
5. Detail menampilkan tabel dengan baris nomor match, kolom pemain, dan sel skor match; seluruh nilai diturunkan dari event log, bukan total yang disimpan.
6. Tamu melihat riwayatnya sendiri (room + AI); akun Google melihat riwayat akunnya; tidak ada peringkat/Elo dan tidak ada merge tamu→Google.

### F8. Persistensi, reconnect, restart

1. Server menyimpan event log game dan data riwayat di SQLite lokal (`node:sqlite`, WAL), tanpa database terkelola; penulisan dalam transaksi; file data di direktori yang bisa dikonfigurasi.
2. State, skor, Ceki, Trap, Overtaken, akhir match, dan riwayat selalu diturunkan dari event log; tidak ada total skor tersimpan.
3. Restart server di tengah match: room, kursi, Hand, Table, Discard, Deck, giliran, dan skor sama; semua SSE tersambung ulang; bot/timer melanjutkan sesuai RULES_V2.
4. Klien menyambung ulang SSE otomatis tanpa aksi pemain; view dipulihkan; Sheet Susun dan tanda privat dipulihkan bila masih fase arrange; overlay ambil alih muncul bila kursi dijalankan bot.
5. Restart aplikasi: sesi (secure store) dan riwayat lokal AI tetap; login Google/tamu dikenali kembali.
6. Data rusak tidak ditimpa; server menolak memuat log tidak valid dan mencatat error sesuai ARCHITECTURE.

### F9. UI, aksesibilitas, privasi

1. Tampilan mengikuti `docs/mobile/DESIGN.md` (Ceki Toy Table, portrait Android); token warna/spasi/radius/teks di satu modul; teks UI Indonesia di satu modul i18n.
2. Semua target sentuh ≥44×44 dp; kontras teks memenuhi DESIGN; status tidak hanya dibedakan warna (ikon + teks/bentuk); TalkBack dan urutan fokus berfungsi; teks dapat diperbesar tanpa memotong aksi.
3. Tidak ada petunjuk permainan: tidak ada sorotan target valid, Jago, combo, atau peringatan Explosion; tanda JAGO/TARGET/IKUT hanya muncul setelah pemain mendeklarasikannya.
4. Error server tampil sebagai toast satu baris dekat aksi (live region, non-blokir); modal hanya untuk konfirmasi keluar yang disengaja; status terputus berupa banner "Terputus, menyambung ulang".
5. Reduced motion: transisi 0 ms, tanpa animasi loop; timer dan hitung mundur tetap berjalan.
6. Informasi tersembunyi tidak pernah dikirim: Hand pemain lain sebelum match selesai, urutan Deck, K(pemain), pasangan Jago, Combo Sementara pemain lain, `sessionId`, token, dan rahasia server; semua view dibuat lewat satu fungsi di `views`.

### F10. Distribusi dan non-fungsional

1. Release APK dibangun CI dan diunggah ke GitHub Releases; dapat dipasang sideload; keystore/signing di secret CI, tidak di repo; tidak ada Play Store/iOS di v1.
2. Server berjalan di Oracle Cloud Always Free ARM VM (fallback GCP e2-micro), HTTPS lewat Cloudflare Tunnel/Caddy, biaya 0, tanpa managed DB.
3. Satu-satunya request keluar runtime server adalah verifikasi Google OAuth/JWKS; tidak ada telemetry/analytics/CDN; font dan aset dibundel lokal.
4. Test: unit engine, properti/simulasi 200 game (3 dan 4 pemain), integrasi server dengan direktori data sementara, test klien/logika UI, smoke end-to-end, pemeriksaan offline; `typecheck`, `lint`, `test` lulus; build APK lulus di CI.
5. Performa pada beban 1 room/4 pemain: POST aksi ke view SSE < 500 ms, replay 10.000 event < 1 detik, pengelompokan Hand 9 kartu < 50 ms.
6. Tidak ada data asli pengguna yang tersentuh test; direktori data test sementara.

## 8. Stack dan arsitektur ringkas

Detail di `docs/mobile/ARCHITECTURE.md` dan `docs/mobile/STACK.md`.

- Klien: React Native + Expo (SDK stabil terbaru saat implementasi), Expo Router, TypeScript strict, CNG (tanpa folder `android/ios` di repo), portrait Android; gesture-handler/reanimated, expo-haptics, expo-font lokal; expo-secure-store; react-native-sse; token desain RN (tanpa Tailwind/NativeWind).
- Server: Fastify 5 + TypeScript di Node 24 LTS, monorepo `apps/server` + `packages/engine` (engine murni dipakai bersama klien); SSE untuk server→klien, POST JSON untuk klien→server.
- Data: SQLite file lokal via `node:sqlite`, WAL; event log sumber kebenaran; indeks riwayat per identitas; tidak ada DB terkelola.
- Auth: Google OAuth/OIDC; verifikasi ID token/JWKS di server; sesi perangkat di secure store.
- Hosting: Oracle Cloud Always Free ARM VM; fallback GCP e2-micro; HTTPS Cloudflare Tunnel atau Caddy; build APK oleh GitHub Actions.

## 9. Non-fungsional

- **Skala:** 1 room aktif, 3–4 pemain, maksimal 4 kursi; maksimal 8 koneksi SSE per room (cukup untuk 4 pemain + reconnect/duplikat terkendali); detail di `ARCHITECTURE.md`. Log game hingga 10.000 event.
- **Performa:** sesuai F10 butir 5; animasi UI one-shot, tidak ada animasi loop.
- **Keamanan:** HTTPS wajib; token sesi acak kuat dan disimpan aman; validasi bentuk/size body JSON; rate limit dasar di `ARCHITECTURE.md`; nama tidak dirender sebagai HTML; server bind ke loopback/interface privat dan hanya diekspos lewat tunnel/proxy; secret tidak di repo.
- **Privasi:** data minimal (profil Google, identitas tamu, riwayat); tanpa analytics/telemetry; informasi tersembunyi hanya di server; riwayat dihapus hanya lewat fitur yang diminta pemilik.
- **Jaringan keluar:** pengecualian hanya endpoint Google OAuth/JWKS untuk verifikasi login; tidak ada request keluar lain dari server atau klien saat runtime; font/aset lokal.
- **Biaya:** 0 (Oracle Always Free/GCP Always Free, GitHub Releases/Actions gratis, Cloudflare Tunnel/Caddy, SQLite lokal).
- **Bahasa:** teks UI Indonesia di satu modul i18n; kode, komentar, commit dalam bahasa Inggris.

## 10. Milestone

Satu sesi agent mengerjakan satu milestone. M0–M7 web v1 selesai dan diarsipkan di `web-v1`/`v1.0-web`; mobile dimulai dari M8.

**M8. Monorepo + engine v2 murni.**
Monorepo `apps/server` + `packages/engine`; pindahkan engine v1 yang relevan; terapkan amandemen: Jago manual (`draw_discard` dengan `jago`), Combo Sementara privat, `lay_down`, urutan akhir match (Explosion → Ceki win → Deck habis setelah Discard), kebijakan bot + takeover, view tanpa bocor.
**Selesai:** `typecheck`, `lint`, `test` lulus; semua contoh 6.1–6.11 yang tetap berlaku plus test baru untuk Jago manual, pending privat, `lay_down`, deck-end, bot; simulasi 200 game 3/4 pemain lulus; 52 kartu tepat satu tempat; skor dari log sama dengan bertahap; `Math.random` dilarang di engine/server.

**M9. Server v2, SQLite, auth, room hostless, riwayat.**
Fastify 5/Node 24; SQLite `node:sqlite` WAL; Google OAuth/JWKS + auto-register; tamu; sesi; room kode 4 karakter (maks 1 aktif, 3–4 pemain); hitung mundur 5 detik + jeda pemain ke-4; Siap Lanjut; timer 90 detik + aksi otomatis; bot + ambil alih; room dibakar; API riwayat; SSE; siap deploy.
**Selesai:** test integrasi F1, F3, F4, F7 (server), F8 lulus dengan data dir sementara; restart memulihkan game; logout/pencabutan sesi; verifikasi Google diuji dengan kunci lokal; tidak ada request keluar selain Google; panduan deploy Oracle/GCP + health check ada; build server lulus.

**M10. Mobile shell, auth, menu, room, ruang tunggu, pengaturan.**
Proyek Expo di monorepo; intro/cek koneksi; Google OAuth + tamu + secure store; menu; Pengaturan (nama, akun, preferensi yang ada di DESIGN tanpa slider audio); Custom Room buat/gabung; ruang tunggu + Siap + hitung mundur/jeda; keluar; build APK pertama lewat CI.
**Selesai:** `typecheck`, `lint`, `test` lulus; APK release terpasang di perangkat/emulator dan bisa login tamu/Google, membuat dan bergabung room, menekan Siap sampai hitung mundur; tidak ada UI host; tamu dibatasi ke Lawan AI/Custom Room; APK menjadi artefak CI.

**M11. Meja v0.5, Turunkan langsung, Sheet Susun, timer/bot/ambil alih, reconnect.**
Meja v0.5: Jago manual, pilih target, Sheet Susun wajib, tanda JAGO/TARGET/IKUT privat, Combo Sementara privat, draw Deck/Discard, `lay_down`, penguncian, Discard, Ceki/Trap/Explosion, deck-end; tampilan timer, aksi otomatis, bot, overlay ambil alih 4 karakter; reconnect SSE + pemulihan sheet; pengaturan in-game + konfirmasi keluar.
**Selesai:** test logika/gestur dan reduksi view lulus; match penuh 3–4 klien dari server berjalan sampai Ceki win, Explosion, dan Deck habis; skenario timeout saat terhubung, timeout saat terputus → bot, dan ambil alih kode diuji; tidak ada hint; reconnect di tengah arrange memulihkan sheet; typecheck/lint/test lulus.

**M12. Hasil, riwayat, latihan AI, polish, rilis APK, verifikasi deploy.**
Layar Hasil (Ringkasan/Rincian Kartu, memimpin/juara, Siap Lanjut); Riwayat daftar/detail (Custom Room + Lawan AI, hanya game ber-pemenang); Lawan AI Easy lokal 3/4 pemain + riwayat lokal; polish aksesibilitas (44 dp, TalkBack, reduced motion, toast, i18n); APK release ditandatangani di GitHub Release; deploy Oracle Always Free (fallback GCP) + HTTPS tunnel/Caddy; verifikasi produksi.
**Selesai:** seluruh F1–F10 terverifikasi; `typecheck`, `lint`, `test` lulus; APK di GitHub Releases terpasang dan terhubung ke server HTTPS terdeploy; 3–4 manusia memainkan satu game Custom Room penuh sampai juara; riwayat menampilkan game Custom Room dan Lawan AI; restart server saat match memulihkan permainan; tidak ada fitur Nanti yang terbangun; biaya 0.

## 11. Definisi selesai v2

1. M8–M12 berstatus Selesai di `PROGRESS.md`.
2. `typecheck`, `lint`, `test` lulus pada sesi terakhir; build APK release lulus di CI.
3. APK dari GitHub Releases terpasang di Android dan 3–4 orang memainkan satu game Custom Room penuh sampai juara lewat HTTPS.
4. Semua butir F1–F10 lulus.
5. Siklus hostless terbukti: hitung mundur 5 detik + jeda pemain ke-4, "Siap Lanjut", timer 90 detik, aksi otomatis, bot, ambil alih 4 karakter, room dibakar.
6. Riwayat tampil per identitas untuk tamu dan Google, mencakup Custom Room dan Lawan AI, hanya game ber-pemenang.
7. Restart server di tengah match memulihkan state; tidak ada total skor tersimpan.
8. Pemeriksaan jaringan keluar hanya mengizinkan Google OAuth/JWKS; tidak ada fitur dari Non-goals/Nanti yang terbangun.
9. Biaya hosting 0 dan data user ada di direktori data yang bisa dikonfigurasi.

## 12. Nanti

Ditunda ke setelah v2; rincian di `docs/mobile/EXPERIMENTS.md`. Tidak boleh dibangun di v2:

- Ajukan Banding; Deck reveal dan tab `Discard & Deck`; auto-sort Hand.
- Audio/musik/SFX + slider audio; riwayat dummy; rank/Elo; replay.
- AI Normal/Hard; Online publik/matchmaking; multi-room (>1 room aktif).
- Chat/penonton; aturan yang bisa dikonfigurasi; merge akun tamu ke Google; pemilih bahasa.
- Play Store, iOS, WebView/versi web baru; database terkelola.

## 13. Lampiran

- `RULES_V2.md` — aturan domain hostless, timer, bot, takeover, room.
- `DESIGN_MOBILE.md` — pointer ke arsip desain mobile v0.5; arsip lengkap ada di `design/arsip/DESIGN_MOBILE_v0.5.md`; `docs/mobile/DESIGN.md` — ringkasan visual aktif.
- `docs/mobile/FLOWS.md` — alur layar; `docs/mobile/UI_GAPS.md` — celah desain vs implementasi.
- `docs/mobile/ARCHITECTURE.md` — skema SQLite, API, auth, SSE, deploy; `docs/mobile/STACK.md` — keputusan stack.
- `docs/mobile/EXPERIMENTS.md` — fitur Nanti/deferred; `docs/mobile/README.md` — indeks dokumen mobile.
- Arsip web v1: branch `web-v1`, tag `v1.0-web` (`PRD.md`, `STYLE.md`, `AGENTS.md`); PRD v1 bagian 6.1–6.11 tetap acuan aturan yang tidak diganti.
- `fixtures/` — fixture test; test memakai direktori data sementara dan tidak menyentuh data asli.
