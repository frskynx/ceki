# Keputusan

## 2026-12-29 — C6: hosting/online ke M13, M12 fokus gameplay Lawan AI Easy

- Mengikuti `CHANGES.md` C6 (disetujui pemilik 2026-12-29): M12 dibatasi pada gameplay yang dapat diuji lokal di perangkat dengan Lawan AI Easy — Layar Hasil lengkap (dipakai online dan latihan), Riwayat daftar+detail yang menggabungkan Custom Room (server) dan Lawan AI (lokal), riwayat lokal AI, polish aksesibilitas, serta APK uji dari artifact CI. M12 tidak memerlukan Oracle/GCP, HTTPS, domain, variable `EXPO_PUBLIC_CEKI_API_URL`, login Google produksi, 3–4 manusia online, tag rilis, atau tag `v2.0.0`.
- M13 menjadi milestone baru "Hosting, online produksi, rilis v2": deploy server ke Oracle Always Free (fallback GCP) + HTTPS Cloudflare Tunnel/Caddy, APK release bertanda tangan di GitHub Releases, verifikasi 3–4 manusia memainkan Custom Room penuh lewat HTTPS, restart server di tengah match, verifikasi riwayat produksi, audit final, checklist rilis, dan tag `v2.0.0` oleh pemilik. Keputusan 2026-12-27/2026-12-29 yang menempatkan deploy publik dan verifikasi online di M12 digantikan oleh keputusan ini.
- Bot Easy latihan mengikuti arahan pemilik: implementasi yang sudah berjalan (hanya `draw_deck` lalu membuang 1 kartu Hand acak; tidak mengambil Discard, tidak `table_set`, tidak `lay_down`) dipertahankan dan tidak diubah di M12. `FLOWS.md` §7, `ARCHITECTURE.md` §8, dan usulan `PRD.md` F2.4 diselaraskan ke perilaku ini.
- Tidak ada perubahan aturan domain, event log, skema SQLite, kontrak API, dependency, atau biaya (tetap 0). Workflow rilis tag tetap mewajibkan URL HTTPS; artifact APK uji M12 berasal dari build branch/`workflow_dispatch` yang memakai fallback `http://localhost:8787` dan tetap bisa menjalankan Lawan AI tanpa server.

## 2026-12-29 — Persiapan prasyarat M12

- `npm run dev:server` kini default ke `DATA_DIR=$PWD/.tmp/dev-data` bila `DATA_DIR` tidak diisi, sehingga server lokal bisa dijalankan dari root tanpa error `/var/lib/ceki`; `.tmp/` ditambahkan ke `.gitignore`. Server produksi/systemd tetap memakai `DATA_DIR=/var/lib/ceki` dari `/etc/ceki/ceki.env`.
- Workflow Android mendapat langkah `Publish APK to GitHub Release` khusus push tag `v*` (aset `ceki-<versi>.apk`) dengan `contents: write`; branch push tetap hanya artifact dan tidak membuat Release. Release tag tetap menuntut `EXPO_PUBLIC_CEKI_API_URL` HTTPS.
- Prasyarat yang hanya bisa dilakukan pemilik dicatat di laporan sesi: akun/VM Oracle Cloud atau GCP, domain + HTTPS tunnel/Caddy, variable GitHub `EXPO_PUBLIC_CEKI_API_URL`, push/tag rilis, dan verifikasi manual 3–4 pemain. Implementasi layar Hasil, Riwayat detail + riwayat AI lokal, dan polish M12 belum dimulai.

## 2026-12-29 — Revisi gestur Hand dan auto-sort

- Mengikuti arahan pemilik (chat di atas dokumen): di Meja, drag langsung tanpa hold mengubah urutan tampilan Hand secara manual; hold kartu masuk ke mode pilih (`selectedIds.length > 0`), tap kartu men-toggle pilihan, dan memilih-uncheck kartu terakhir keluar dari mode pilih. Selama mode pilih, sort manual maupun auto-sort dinonaktifkan. Posisi `zIndex` kartu tidak berubah saat terselect (Meja dan Sheet Susun).
- Auto-sort ditambahkan di Hand Meja dan Sheet Susun walaupun semula ditunda di `EXPERIMENTS.md`: tap pertama urut simbol ♠♦♣♥, tap kedua urut nilai 2..A, tap ketiga kembali ke susunan awal; siklus satu langkah per tap (bukan switch on/off). Susunan awal lokal disimpan dan diperbarui saat drag manual; kartu baru dari Deck atau yang kembali dari Combo Sementara selalu masuk paling kanan. Sort tidak mengirim event server.
- Urutan awal Hand tetap dari server; sort hanya mengubah tampilan lokal.

## 2026-12-29 — Lawan AI Easy eksperimental lokal

- Mengikuti permintaan pemilik untuk bisa bermain 3–4 pemain di satu HP tanpa menunggu M12, layar Lawan AI kini menjalankan latihan lokal 3/4 pemain dengan engine bersama, tanpa room, server, atau timer 90 detik. Bot Easy hanya `draw_deck` lalu membuang kartu Hand acak (tidak mengambil Discard, tidak `table_set`, tidak `lay_down`); RNG pengocokan dan buang memakai `expo-crypto` melalui rejection sampling. Hasil match memakai panel ringkas dengan `Siap Lanjut`/`Main Lagi`; riwayat lokal AI dan layar Hasil lengkap tetap menjadi sisa M12.
- Mode latihan bisa diakses tamu dan offline; pemain manusia duduk di kursi 0 dan bot di kursi lain. Tidak ada perubahan pada engine, event log, SQLite, atau kontrak API server.

## 2026-12-29 — Endpoint API lokal build branch

- Fallback `EXPO_PUBLIC_CEKI_API_URL` untuk build branch tanpa variabel diubah dari `http://localhost:8789` menjadi `http://localhost:8787`, sama dengan port `npm run dev:server`; manifest cleartext loopback tetap hanya aktif untuk build uji lokal dan build tag tetap mewajibkan HTTPS. Perangkat fisik perlu `adb reverse tcp:8787 tcp:8787` agar `localhost:8787` di HP mengarah ke server laptop, lalu APK baru harus dipasang ulang karena URL dibundel saat build (tidak ada auto-update).

## 2026-12-28 — Penyelesaian M11

- Meja v0.5 diselesaikan di atas WIP M11: urutan tampilan Hand di Meja dapat diatur manual lewat hold-drag memakai helper murni `dragSortTargetIndex`; drag hanya mengubah tampilan lokal dan tidak mengirim event. Tidak ada auto-sort maupun hint combo/Jago.
- `useServerViewStream` menjadwalkan reconnect saat event `close` selain `error`, sehingga penutupan SSE yang bersih dari server tidak meninggalkan layar Meja dalam status terputus permanen. Snapshot SSE tetap menjadi sumber pemulihan Sheet Susun, pending, dan metadata privat `turn.draw`.
- Tes integrasi baru menjalankan match penuh dari server: 4 klien sampai Ceki win dan Explosion, 3 klien sampai Deck habis, serta reconnect SSE di tengah fase arrange yang memulihkan pending dan `turn.draw` hanya untuk pemilik. Tes Deck habis memakai fixture deterministik yang sama dengan engine dan menutup SSE sementara selama 25 giliran lalu menyambung ulang tiap sesi untuk membaca hasil akhir, agar durasi tetap di bawah batas timeout test tanpa mengubah perilaku produksi.
- Logika gestur (zona drop, slot sort grid, offset sort tray) dipisahkan ke helper murni di `features/game/rules.ts` dan diuji; tidak ada perubahan skema SQLite, event log, kontrak API, aturan domain, atau dependency.

## 2026-12-28 — Verifikasi login Google dan pemetaan error exchange

- Login Google nyata terverifikasi setelah masalah DNS pada perangkat uji diperbaiki: aplikasi rilis mengirim `POST /api/auth/google` dan server membalas 200, lalu profil Google tampil di menu. Tidak ada perubahan pada kontrak API, aturan domain, atau penambahan Client Secret; Android Client ID publik tetap `981937588885-fo6j3lv3dgmut2o5gtucsj9li941p6e1.apps.googleusercontent.com`.
- Kegagalan menukar authorization code di aplikasi kini dibedakan dari kegagalan verifikasi server: `GoogleExchangeError` ditampilkan sebagai `id.auth.exchangeFailed`, sedangkan error API tetap memakai `messageForApiError`. Tidak ada kode/token/verifier yang dicatat.

## 2026-12-28 — Cache Gradle di Android CI

- Workflow `Android APK` memakai `actions/cache@v4` untuk `~/.gradle/caches` dan `~/.gradle/wrapper` dengan kunci dari `package-lock.json`, `app.config.ts`, dan plugin lokal. Berbeda dari cache `setup-java` sebelumnya, langkah ini tidak memerlukan file Gradle wrapper sebelum CNG dan berhasil direstorasi pada run `52151662431`.

## 2026-12-28 — Bukti verifikasi M10 dan batas perangkat

- Bukti M10 memakai perangkat fisik Samsung SM_A566B (`RRCY300LFYK`) dengan APK rilis CI `0.1.0-ci.5`; emulator tidak dipakai karena AVD menutup sendiri di mesin pemilik. Sesi pemain ke-3/ke-4 untuk uji hitung mundur adalah sesi tamu dan SSE independen dari server M9 sementara, bukan perangkat kedua; gameplay Meja tetap di M11.
- Tile `Bermain Publik` berlabel `Segera hadir` dipertahankan sebagai pengecualian checklist M10 sesuai arahan chat pemilik terbaru; tidak ada endpoint atau matchmaking yang ditambahkan.

## 2026-12-27 — Arahan terbaru pemilik untuk menu M10

- Menindaklanjuti chat pemilik 2026-12-27: sediakan akses Lawan AI dan pilihan 3/4 pemain saja; gameplay Easy tetap di M12. Tambahkan tile `Bermain Publik` statis/nonaktif dengan teks `Segera hadir`, tanpa endpoint atau matchmaking. Arahan ini menggantikan keputusan sebelumnya untuk menyembunyikan akses Lawan AI; aturan domain dan kontrak API tidak berubah.

## 2026-12-27 — Callback OAuth Android tidak dinavigasikan Expo Router

- URI Google memakai path `/oauthredirect`, yang bukan halaman aplikasi. `app/+native-intent.ts` menahan callback yang cocok dengan URI terkonfigurasi (mengembalikan `null`) agar `expo-auth-session` tetap memprosesnya dan URL aplikasi lain tetap diteruskan. Tidak menambah dependency.

## 2026-12-27 — API lokal untuk artifact uji M10

- Build branch M10 memakai `http://localhost:8789` bila `EXPO_PUBLIC_CEKI_API_URL` belum diatur. Manifest mengizinkan cleartext hanya pada artifact uji loopback tersebut; perangkat Android mengakses server M9 sementara melalui USB port reverse dan direktori data sementara. Build bertag tetap mewajibkan URL HTTPS; deploy publik tetap di M12.

## 2026-12-27 — Lawan AI Easy tetap di M12

- Atas arahan pemilik untuk memilih opsi paling sederhana tanpa menghilangkan Lawan AI Easy: jangan tampilkan item menu M10 yang hanya membuka pesan belum siap. Tambahkan kembali menu saat gameplay Easy benar-benar berfungsi di M12; scope Easy tetap ada di PRD/PROGRESS M12. Sampai itu terlaksana, checklist menu M10 yang menyebut Lawan AI dapat diakses adalah deviasi terbuka dan M10 tidak boleh ditandai selesai.

## 2026-12-27 — CNG dan cache Gradle di Android CI

- Hapus `setup-java` Gradle cache sebelum CNG membuat folder Android: action tersebut memerlukan file Gradle wrapper yang memang tidak disimpan di repo. Cache opsionalnya dihentikan agar setup CI tidak gagal sebelum Expo prebuild.

## 2026-12-27 — Validasi milestone non-blocking dan batas resource Android

- Menambahkan `scripts/milestone-checks.sh` tanpa dependency proyek: `typecheck`, `lint`, dan `test` berjalan satu per satu di background dengan log privat per command di `/tmp`; proses memakai `flock` bawaan Linux agar lock dilepas otomatis, dan status merangkum durasi/exit code. Jalankan sekali, lanjutkan pekerjaan independen, lalu cek status sekali; jangan polling atau menjalankan command wajib paralel.
- Pada mesin ini snapshot 2026-12-27 menunjukkan 8 logical CPU, 15 GiB RAM dengan 4.4 GiB available, root tersisa 7.1 GiB, dan QEMU aktif sekitar 4.8 GiB RSS. Karena itu tidak boot emulator tambahan dan tidak menjalankan Gradle/APK lokal bersamaan dengan test; `WORKFLOW.md` mencatat pagar awal 6 GiB RAM available / 10 GiB disk free dan wajib ukur ulang.
- Pengukuran ulang saat melanjutkan M10: sekitar 3.6 GiB RAM available, 7.0 GiB root bebas; emulator yang sudah berjalan memakai sekitar 4.3 GiB RSS. Tetap gunakan emulator itu saja dan jangan jalankan Gradle/APK lokal atau bundling Metro ulang.
- `apps/mobile/jest.config.cjs` memetakan `react` ke salinan workspace app. Test renderer yang ter-hoist di root sebelumnya memuat React 19.3.1 sementara Expo SDK 59 mengharapkan React 19.3.0; satu salinan membuat test UI bisa mount dengan benar tanpa mengganti versi dependency.
- Langkah fingerprint CI memakai `set -o pipefail` agar kegagalan `keytool` tidak tertutup oleh `sed` yang sukses.

## 2026-12-27 — Batas waktu test integrasi

- Vitest menggunakan batas test dan hook 30 detik. Putaran penuh pertama timeout pada satu test room (1 dari 179); test yang sama lulus sendiri dalam 18,62 detik dan putaran penuh serial berikutnya lulus 179/179 test server/engine serta 20/20 test mobile tanpa perubahan. Batas 30 detik dipertahankan agar timeout nyata tidak tertutup.

## 2026-12-23 — Implementasi M10 tahap 1

- CNG menambahkan release signing ke `app/build.gradle` melalui config plugin lokal; Gradle hanya memakai variabel environment signing di CI dan menolak tugas APK/AAB release bila signing tidak tersedia, tanpa fallback ke debug key. `versionCode` mengikuti `GITHUB_RUN_NUMBER`, `versionName` mengikuti tag `v*` atau versi CI; workflow menyimpan APK sebagai artifact saja dan belum membuat GitHub Release.
- Menu M10 tetap menampilkan Lawan AI, Custom Room, Riwayat, dan Pengaturan sesuai acceptance; daftar Riwayat Custom Room yang tersedia tetap terbatas, sedangkan detail Riwayat dan gameplay AI lengkap berada di M12. Tidak menambah `expo-system-ui`; permukaan aplikasi memakai warna eksplisit dari token dan opsi system UI tidak diperlukan.

## 2026-12-23 — Implementasi M10 tahap 2

- Google sign-in memakai authorization code + PKCE, ditukar di aplikasi menjadi ID token sebelum dikirim ke endpoint sesi M9; konfigurasi menggunakan client ID dan URL API publik melalui Expo config, tanpa menaruh Client Secret di APK.
- Build release CI membaca signing dari Actions Secrets dan konfigurasi publik dari Actions Variables; workflow hanya mengunggah APK artifact dan tidak membuat GitHub Release pada M10.

## 2026-12-27 — Fingerprint signing release di CI

- Workflow Android mencetak hanya SHA-1 sertifikat release memakai `keytool -storepass:env`; material keystore dan password tetap rahasia. Fingerprint diperlukan untuk mengikat OAuth Android ke sertifikat yang dipakai APK rilis, sementara keystore hanya tersedia di GitHub Actions.
- Langkah decode dan cetak SHA-1 dipindah tepat setelah setup Java, sebelum validasi URL API, supaya fingerprint tetap bisa dibaca meski konfigurasi server belum ada. `sed` mengonsumsi seluruh output `keytool` agar pipeline tidak berhenti karena pembaca keluar terlalu dini; file keystore sementara dihapus lewat langkah `always()`.
- Variable Actions untuk Google Client ID sebelumnya diisi dengan ID yang diberikan pemilik; setelah OAuth Android client rilis dibuat, variable itu harus menunjuk ke ID rilis. Workflow sudah dipush ke `mobile` lewat `4e429fe`; run `52102864154` membuktikan cache Gradle gagal karena wrapper belum dibuat CNG, sehingga cache opsional dihapus pada `3a10c21`.
- Run CI `52103045910` melewati setup Java, signing, `npm ci`, typecheck, lint, dan test. SHA-1 sertifikat rilis yang dicetak CI: `01:41:E1:EA:CA:BD:68:40:3F:9F:80:D2:BB:11:89:25:E1:A6:AB:42`. Run berhenti pada konfigurasi publik karena `EXPO_PUBLIC_CEKI_API_URL` belum ditetapkan; APK/artifact belum terbentuk. Password/isi keystore tidak dibaca atau dicetak.

## 2026-12-23 — Implementasi M9

- Fastify 5 menjadi dependency runtime server yang diminta; SQLite memakai `node:sqlite` bawaan Node dan verifikasi RS256 memakai `node:crypto`, tanpa dependency database/auth tambahan. Tes Google memakai kunci/JWKS lokal; satu-satunya fetch runtime memakai URL JWKS Google tetap.
- `rooms.turn_deadline_at` menyimpan deadline absolut giliran untuk pemulihan restart. Countdown lobby yang tersimpan saat restart direset; countdown baru dimulai setelah sesi asli kembali terhubung dan siap, sesuai persetujuan pemilik.
- `Siap Lanjut`: setelah semua kursi manusia siap, server menyimpan deadline 5 detik pada `rooms.countdown_ends_at` sambil mempertahankan fase `results`; timer lalu memulai match berikutnya. Pemain yang sudah siap lalu terputus tidak membatalkan countdown dan kursinya mengikuti timer/bot saat match berjalan. Tidak ada perubahan skema tambahan atau endpoint baru.
- Timeout cabang C membentuk pending Jago+target wajib sebelum bot memilih buangan; kebijakan bot mengizinkan buang hanya jika grup wajib itu sudah pending. Regresi engine dan integrasi menguji pemulihan kartu pending lain serta timeout kursi terputus.

## 2026-12-23 — Implementasi M8

- Workspace npm aktif mencakup `packages/engine` dan `apps/server`; `@ceki/engine` diekspor dari hasil build `dist`, dan workspace server hanya berupa scaffold yang bergantung pada engine. Implementasi Fastify, timer, timeout, dan orkestrasi takeover tetap untuk M9.
- Skrip root `typecheck`, `lint`, dan `test` hanya memeriksa engine v2; konfigurasi mengecualikan `src/` web v1 yang sudah dibekukan. `build` memverifikasi paket engine; baseline Node disetel `>=24.2`. Tooling yang dipakai dipin ke versi lockfile yang sudah ada dan dependensi runtime web v1 dikeluarkan dari root; tidak ada dependency baru.
- Kebijakan bot engine hanya memilih aksi pengganti murni dengan RNG yang diinjeksi; timer dan cabang timeout/takeover tetap tanggung jawab server M9.

## 2026-12-23 — Mobile v2 (ADR)

- **ADR-01 — Cabang mobile menggantikan web v1.** Keputusan web v1 (Vite/Fastify loopback/NPM/desktop 1280/tanpa login/tanpa bot) digantikan untuk branch `mobile`. Web v1 dipertahankan utuh di branch `web-v1` dan tag `v1.0-web`; `PRD.md`, `STYLE.md`, dan `AGENTS.md` web diarsipkan di sana. Di branch `mobile`, dokumen web lama sudah superseded oleh dokumen v2; `DESIGN_MOBILE.md` menjadi pointer/index dan salinan penuh v0.5 diarsipkan di `design/arsip/DESIGN_MOBILE_v0.5.md` dan `WORKFLOW.md` diberi catatan warisan web v1.
- **ADR-02 — Stack, hosting, database.** Client React Native + Expo (SDK stabil terbaru; riset 2026-12-16: Expo SDK 59; Expo Router; TypeScript strict; CNG tanpa `android/`/`ios/` ter-commit; StyleSheet + token module `apps/mobile/src/theme/tokens.ts`; font Lilita One/Nunito/JetBrains Mono dibundel lokal; `react-native-sse`; gesture-handler/reanimated/haptics/secure-store; tanpa WebView/Tailwind). Server Fastify 5 + Node 24 LTS (built-in `node:sqlite` stabil sejak Node 24.2) di Oracle Cloud Always Free ARM VM (batas riset saat keputusan: 1.500 OCPU-jam + 9.000 GB-jam/bulan, 200 GB block storage, 10 TB egress/bulan; fallback GCP e2-micro US dengan egress ketat, APK tetap di GitHub Releases), SQLite lokal mode WAL tanpa managed DB, HTTPS lewat Cloudflare Tunnel/Caddy, bind `127.0.0.1:8787`, budget 0. APK sideload via GitHub Releases; GitHub Actions membangun release APK; keystore hanya di GitHub Secrets, tidak di repo. Panduan `skills.sh` `vercel-labs/agent-skills@vercel-react-native-skills` dan `expo/skills` (building-native-ui, native-data-fetching) hanya referensi, bukan dependensi proyek.
- **ADR-03 — Auth, sesi, tamu, pengecualian jaringan keluar.** Login hanya Google OAuth/OIDC, auto-register saat login pertama; server memverifikasi Google ID token/JWKS; token sesi disimpan di `expo-secure-store`. Tamu hanya boleh Lawan AI dan Custom Room; riwayat tamu disertakan; tidak ada merge tamu ke akun Google. Request jaringan keluar runtime server hanya diizinkan ke endpoint verifikasi Google OAuth/OIDC; font dan aset tetap lokal.
- **ADR-04 — Hostless RULES_V2 dan desain room.** `RULES_V2.md` menang atas PRD v1: tidak ada host; room memakai kode, maksimal 1 room aktif global, 3–4 pemain; match dan match berikutnya mulai otomatis setelah semua pemain siap dengan desain hitung mundur 5 detik (pemain ke-4 yang bergabung menghentikan hitung mundur sampai ia siap); tombol lanjut berlabel "Siap Lanjut"; timer turn 90 detik untuk semua pemain; timeout otomatis mengikuti RULES_V2 §3.2; kursi yang timer habis saat terputus digantikan bot; pemain kembali mengambil alih lewat overlay 4 karakter dengan teks persis "Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih"; room dibakar saat semua kursi bot; tidak ada kick, lepas/klaim kursi, pembatalan match, atau timeout lobby/hasil.
- **ADR-05 — Tafsir `lay_down` langsung.** `lay_down` (RULES_V2 §9) berangkat dari pilihan ≥3 kartu valid di Hand dan menurunkan combo ke Table sebagai final kapan saja, kecuali saat fase susun sendiri (Sheet Susun). Reel membutuhkan Seri/4A final milik sendiri di Table; 4A selalu berlaku. Status Ceki dihitung ulang setelah `lay_down`. `lay_down` tidak memicu Trap, Explosion, atau akhir match. Tidak ada auto-scan/hint. Jago diambil manual dari Hand saat Draw, bukan dicari sistem.
- **ADR-06 — Urutan deck habis.** Setelah pemain mengambil kartu terakhir Deck lalu membuang: selesaikan discard, cek Explosion, lalu Ceki win, lalu Deck habis (RULES_V2 §10). Tidak ada pengecekan di awal turn berikutnya. Finisher tidak diberikan untuk kemenangan karena Deck habis.
- **ADR-07 — Pending privat dan metadata Jago manual.** Combo Sementara (pending) bersifat privat bagi pemain sendiri sampai discard; pemain lain tidak menerimanya (RULES_V2 §11.1). `POST /api/game/action` tipe `draw_discard` membawa `jago: [cardId, cardId]` (Jago manual, RULES_V2 §11.2). Metadata privat `turn.draw = {kind:"discard", target, jago, above}` dikirim hanya ke pemain yang bersangkutan lewat views untuk pemulihan setelah reconnect/restore (RULES_V2 §11.4); server tetap memvalidasi aturan.
- **ADR-08 — Riwayat.** Riwayat Custom Room disimpan server; riwayat Lawan AI disimpan lokal di perangkat. Hanya game yang sudah selesai dengan pemenang (total ≥100) yang dicatat, berupa daftar + detail; seluruh nilai diturunkan dari event log (tidak ada total skor tersimpan), tanpa peringkat/Elo. Riwayat tamu disertakan dan diikat ke id tamu perangkat; tidak ada merge tamu ke Google.
- **ADR-09 — Lawan AI.** Latihan AI berjalan lokal di aplikasi, hanya kesulitan Easy, boleh untuk tamu, 3–4 pemain, tanpa timer dan tanpa room, dengan riwayat lokal. Normal/Hard ditunda.
- **ADR-10 — Fitur eksperimen ditunda.** Banding, Deck reveal/Discard & Deck tab, auto-sort, audio, rank/Elo, AI Normal/Hard, public Online, multi-room >1, chat/spectators, replay, configurable rules, dan guest merge ditunda (CHANGES C5); tidak masuk PRD/milestone dan tidak dibuat placeholder UI.
- **ADR-11 — Pemisahan dokumen, wewenang, gap desain.** Urutan konflik: `RULES_V2.md` > `docs/mobile/DESIGN.md`, `FLOWS.md`, `ARCHITECTURE.md` > `PRD.md` > `STYLE.md` > `AGENTS.md`. `docs/mobile/EXPERIMENTS.md` tidak dibangun; `docs/mobile/UI_GAPS.md` mencatat UI baru yang belum ada di FigCraft dan wajib mengikuti STYLE; `STACK.md` mencatat keputusan stack. `DESIGN_MOBILE.md` adalah pointer/index; arsip penuh di `design/arsip/DESIGN_MOBILE_v0.5.md`; `design/ceki-mobile.figcraft` adalah referensi desain.
- **ADR-12 — Konstanta numerik baru.** `TURN_TIMEOUT_MS = 90000` (RULES_V2 §3.1), `TAKEOVER_CODE_LENGTH = 4` (RULES_V2 §3.4), `ROOM_CODE_LENGTH = 4` (alur room mobile; belum disebut eksplisit di RULES_V2). Semua masuk `packages/engine/src/constants.ts` dan diteruskan lewat objek `rules`; tidak ada angka aturan di tempat lain.
- **ADR-13 — Resolusi UI & konsistensi (2026-12-23).** Keputusan pemilik untuk seluruh pertanyaan pending `UI_GAPS.md`: timer 90 detik tampil di top bar Meja dan header Sheet Susun dengan deadline server otoritatif, tanpa animasi loop, reduced motion memperbarui teks instan; Lawan AI lokal tanpa timer 90 detik dan tanpa timeout auto-actions; haptic termasuk v2 lewat `expo-haptics` dengan switch `Getaran` di Pengaturan (default ON) dan haptic ringan pada pemilihan kartu/aksi (audio tetap ditunda); logout tetap di Pengaturan (`Keluar Akun`), menu profil hanya status; notice room dibakar berupa layar penuh berjudul `Room berakhir`, isi `Semua kursi dijalankan bot. Room ini tidak bisa dilanjutkan.`, tombol `Kembali ke Menu`; kode ambil alih salah menampilkan `Kode salah. Coba lagi.` dengan overlay tetap dan submit aktif hanya setelah 4 karakter; `Siap Lanjut` pada Hasil 01/07 menampilkan `Menunggu pemain lain` setelah ditekan, kesiapan per pemain terlihat, Hasil 05 (juara/game selesai) tanpa `Siap Lanjut` dan hanya keluar/menu, Ruang Tunggu/Hasil tanpa timeout; `Turunkan` hanya di Meja (action area di atas Hand tray) bukan Sheet Susun, tampil saat ≥3 kartu Hand terpilih membentuk combo valid dan prasyarat terpenuhi, dilarang di fase `arrange` sendiri, di Fase Ambil pemilihan boleh >2 kartu, deklarasi Jago `draw_discard` tepat 2 kartu terpilih, tanpa auto-scan/hint dan pilihan tidak valid menyembunyikan tombol; riwayat Custom Room disimpan server untuk Google dan tamu (guest id persisten), riwayat Lawan AI lokal, UI menggabungkan keduanya untuk identitas aktif, data tamu hilang bila secure storage dihapus, tanpa merge tamu→Google; batas room **maksimal 1 room aktif global** dan `POST /api/rooms/create` gagal `room_exists` bila ada room aktif lain (serta `already_in_room` bila pemanggil sudah duduk), room berakhir setelah juara atau dibakar melepas slot aktif; edit nama profil memakai `PATCH /api/auth/me` body `{ displayName }` untuk Google/tamu dengan validasi `invalid_name`/`name_taken`, hanya `users.display_name` berubah dan snapshot nama lama di `game_players`/`room_seats` tetap; timeout cabang `3.2(c)` berarti combo pending lain dibatalkan dan kartunya kembali ke Hand, Jago+target difinalkan, tidak ada kartu hilang (invarian 52 kartu), lalu buang acak dan cek Explosion/Ceki/Deck berakhir; bot Easy latihan mengikuti `FLOWS §7` dan berbeda dari bot pengganti `RULES_V2`, tanpa timer, dengan riwayat lokal.

- 2026-11-30 — Mode development memakai middleware Vite pada server Fastify yang sama di `127.0.0.1:8787`; ini mempertahankan satu URL dan mendukung HMR. `@fastify/middie` menjembatani middleware, sedangkan `tsx` menjalankan ulang server TypeScript saat berubah; keduanya hanya dependensi development.
- 2026-11-30 — M0 mencetak URL loopback tanpa `?host=` karena pembuatan dan klaim kunci host baru menjadi perilaku produk pada milestone server; URL kredensial yang belum berfungsi akan menyesatkan.
- 2026-11-30 — Vitest dinaikkan ke 5.1.2, versi yang menutup advisory pada Vitest 3.x dan dependency `tinypool`; versi ini memerlukan Node 22.12 atau lebih baru, sehingga batas `engines` mengikuti kebutuhan itu.
- 2026-11-30 — Validasi target Discard mengembalikan error pertama sesuai urutan syarat PRD: `too_early`, `unknown_target`, `no_jago`, lalu `reel_needs_seri`, supaya hasil deterministik saat beberapa syarat gagal.
- 2026-11-30 — Test mengimpor fixture JSON langsung dengan `resolveJsonModule`, agar Fixture A/B menjadi satu sumber kasus tanpa menambah dependency.
- 2026-11-30 — Autentikasi host dan konektivitas kursi tetap divalidasi di server M3; engine murni hanya memproses event host karena identitas sesi dan konektivitas tidak ada di state/event domain.
- 2026-11-30 — Simulasi M2 memakai `targetScore` uji 10 dan deck seed dengan combo pembuka legal agar 200 game lengkap berakhir deterministik sambil tetap mereplay semua event melalui reducer.
- 2026-11-30 — Batas nama 20 dihitung dalam Unicode code point setelah trim, bukan byte atau unit UTF-16, agar emoji tunggal dihitung sebagai satu karakter.
- 2026-11-30 — Klaim host dari `/?host=` memakai redirect 303 ke `/` setelah sukses, sehingga query kredensial hilang tanpa bergantung pada JavaScript klien.
- 2026-11-30 — Koneksi SSE ke-9 ditolak dengan HTTP 429 dan kode `bad_request`; kontrak API tidak diperluas dengan kode error baru hanya untuk batas kapasitas.
- 2026-11-30 — CSP development mengizinkan `ws:` hanya untuk HMR Vite; CSP production tetap membatasi koneksi ke `'self'`.
- 2026-11-30 — UI M4 memakai krem hangat, hijau hutan, dan kuning; daftar pemain cukup padat untuk membandingkan status, sedangkan form dan aksi host dibuat renggang agar mudah ditargetkan. Seluruh token visual berada di `src/client/styles/tokens.css`.
- 2026-11-30 — Fira Sans regular dan bold dibundel bersama lisensi OFL di `src/client/assets/fonts`, sehingga tampilan tidak meminta font dari jaringan.
- 2026-11-30 — Helper urutan Hand memakai `gameKey` sebagai kunci lokal per game; integrasi ke UI ditunda sampai M5 karena view saat ini belum menyediakan identitas game.
- 2026-11-30 — Input nama tidak memakai atribut HTML `maxLength` karena menghitung unit UTF-16, sedangkan validasi server menghitung code point; server tetap menjadi sumber validasi.
- 2026-11-30 — Meja M5 memakai hijau hutan, kartu krem, dan aksen kuning; kursi/Table/Discard dipadatkan untuk dibandingkan sekilas, sementara Hand tetap besar dan aksi mudah ditargetkan. Urutan Hand memakai `sessionStorage` dengan key per sesi game yang dirotasi saat kembali ke lobby karena `GameView` tidak memuat `gameId`; refresh tetap mempertahankannya.
- 2026-12-01 — Hasil match memakai kartu per pemain dalam grid dua kolom (satu kolom di ponsel), agar Hand akhir dan rincian skor bisa dibandingkan tanpa tabel melebar; match terakhir menampilkan pemenang pada layar hasil yang sama. Kontrol host dipisahkan dan direnggangkan karena aksi seperti lepas kursi atau membatalkan game berdampak pada pemain lain.
- 2026-12-01 — Token batas komponen digelapkan agar garis `--color-line` dan `--color-line-strong` mencapai kontras minimal 3:1 terhadap latar halaman/kartu, tanpa mengubah palet utama.
- 2026-12-01 — Smoke M7 memakai deck deterministik dengan tiga Seri untuk tiap kursi, lalu memainkan match melalui HTTP/SSE sampai ambang skor standar menghasilkan pemenang; ini menguji alur normal tanpa mengubah aturan produksi.
- 2026-12-01 — Pemeriksaan offline hanya mengecualikan URL namespace standar yang terdaftar dan teks bundle React yang berawalan `https://react.dev/errors/`; sink request tetap gagal. Vite mengubah prefix diagnostik React 18 di bundle production sambil mempertahankan kode invariant dan argumennya, tanpa menambah request runtime.
- 2026-12-01 — `CEKI_BIND_HOST` mengizinkan bind production ke IP IPv4 spesifik untuk NPM Docker, default tetap `127.0.0.1`, dan alamat wildcard ditolak. Pada deployment saat ini digunakan gateway `172.21.0.1` agar NPM dapat meneruskan tanpa membuka Ceki ke seluruh interface host.
- 2026-12-01 — Domain publik v1 tidak menambah autentikasi karena login tetap non-goal; siapa pun yang mengetahui domain dapat mencoba bergabung, jadi URL dibagikan hanya kepada teman dan URL host berkunci tidak dibagikan.
- 2026-12-17 — Tooling browser global untuk agen: `@playwright/cli` dipasang global via npm, skill resminya dipasang ke `~/.agents/skills/playwright-cli`, dan browser default diarahkan ke `chromium` lewat `~/.playwright/cli.config.json` (channel Chrome tidak terpasang). Ini alat verifikasi milik pengguna, bukan dependensi proyek; `package.json` tidak berubah.
- 2026-12-17 — Verifikasi UI M4–M6 dijalankan di browser sungguhan memakai server sementara berdeck deterministik dengan direktori data sementara; direktori `data/` pemilik tidak disentuh.
- 2026-12-17 — `fixtures/` yang hilang dipulihkan dari HEAD atas izin pemilik; setelah itu `typecheck`, `lint`, 203 test, `build`, dan offline check hijau. Sisa verifikasi manual M4–M6 (reorder Hand, AFK lepas/klaim kursi, lewati giliran, satu game penuh sampai layar akhir dan kembali ke ruang tunggu) dikerjakan agen di browser.
