# WORKFLOW.md — Ceki Mobile v2

> Panduan pemilik (bukan untuk agent) untuk branch `mobile`, dari M8 sampai rilis v2.
>
> Web v1 sudah diparkir di branch `web-v1` dan tag `v1.0-web`. Alur/workflow web v1 (M0–M7, host, NPM, desktop 1280) diarsipkan di sana dan **tidak** dipakai lagi di branch `mobile`.
>
> Branch aktif: `mobile`. Status milestone selalu ambil dari `PROGRESS.md`, bukan dari file ini.

## 1. Aturan dasar dan urutan wewenang

### 1.1 Urutan wewenang

Jika dokumen bertentangan, urutannya:

**keputusan chat pemilik terbaru > `RULES_V2.md` > `docs/mobile/DESIGN.md`, `FLOWS.md`, `ARCHITECTURE.md` > `PRD.md` > `STYLE.md` > `AGENTS.md`**

Catatan penting:

- `docs/mobile/EXPERIMENTS.md` = daftar fitur yang **tidak boleh dibangun** dan tidak boleh diberi placeholder UI.
- `docs/mobile/UI_GAPS.md` = delta UI yang belum ada di FigCraft; menang atas `DESIGN.md` bila delta bertentangan, dan implementasinya wajib mengikuti `STYLE.md` + token.
- `docs/mobile/STACK.md` = ringkasan stack; detail di `ARCHITECTURE.md` menang bila berbeda.
- `CHANGES.md` = permintaan pemilik; `DECISIONS.md` = keputusan teknis agent; `PROGRESS.md` = status milestone.
- `DESIGN_MOBILE.md` hanya pointer/indeks; arsip penuh ada di `design/arsip/DESIGN_MOBILE_v0.5.md`.

### 1.2 Pemilik file

- Hanya pemilik: `RULES_V2.md`, `PRD.md`, `STYLE.md`, `AGENTS.md`.
- `docs/mobile/*.md`: pemilik (atau agent desain dalam sesi perubahan dokumen).
- `CHANGES.md`: pemilik; agent hanya boleh mengubah di sesi perubahan dokumen.
- `DECISIONS.md` dan `PROGRESS.md`: agent (diperbarui di sesi implementasi).
- Di sesi implementasi, agent **tidak boleh** mengedit dokumen milik pemilik atau `docs/mobile/*`; usulan ditulis di laporan akhir.

### 1.3 Aturan emas

1. **Satu milestone per sesi**: M8 → M9 → M10 → M11 → M12 → M13. Jangan lompat, jangan mulai milestone berikutnya di sesi yang sama. M12 adalah gameplay/uji coba lokal (Hasil, Riwayat, Lawan AI Easy, polish, APK uji); M13 adalah hosting/online produksi, rilis APK, dan tag `v2.0.0` (CHANGES C6).
2. **Jangan percaya laporan agent begitu saja**: jalankan command sendiri dan lakukan cek manual milestone.
3. **Perubahan perilaku lewat sesi perubahan dokumen**, bukan lewat obrolan langsung.
4. **Jangan bangun fitur deferred/placeholder**: tidak ada `Online`, `SEGERA`, Banding, Deck reveal, auto-sort, audio, AI Normal/Hard, dll. (lihat `EXPERIMENTS.md`).
5. **Test tidak boleh menyentuh data asli**; selalu direktori sementara. Jangan commit data, rahasia, keystore, atau APK.
6. **Agent tidak `git push`**. Owner yang membuat/mendorong tag dan memicu rilis.

## 2. Setup sekali (sebelum atau sambil berjalan)

Jangan menunda semua setup sampai M13. Tabel ini menunjukkan kapan sesuatu benar-benar dibutuhkan.

| Kapan | Yang disiapkan | Estimasi |
|---|---|---|
| Sebelum M8 | Node 24 LTS, npm, git, repo branch `mobile`, skill `vibe-milestone` | 15–30 menit |
| Sebelum M9/M10 | Google Cloud OAuth client Android + test users | 30–60 menit |
| Sebelum M10 | Android Studio/SDK + emulator/perangkat, GitHub Actions + Secrets keystore, APK pertama | 30–60 menit (APK pertama setelah CI siap) |
| Sebelum M12 | Perangkat Android untuk sideload artifact APK uji CI; tidak perlu akun/Oracle | 5–10 menit |
| Sebelum M13 | Oracle Cloud Always Free + kartu + ARM Ubuntu VM + domain + Cloudflare Tunnel/Caddy | 1–2 jam |
| Sebelum M10–M13 | Skill `vercel-react-native-skills`; skill `figcraft`; opsional `game-ui-ux` | 5–15 menit |

### 2.1 Dasar (wajib sebelum M8)

1. Pasang **Node 24 LTS**, npm, dan git. Cek `node -v` harus `v24.x`.
2. Clone repo dan checkout branch `mobile`. Pastikan branch `web-v1` dan tag `v1.0-web` tetap ada; jangan dihapus/ditimpa.
3. Pastikan skill `vibe-milestone` tersedia untuk agent.
4. Android Studio/SDK, emulator, atau perangkat Android boleh menyusul sebelum M10. Expo CLI tersedia lewat `npx expo`/`npm run dev:mobile`; tidak perlu instal global. Opsional: Maestro untuk smoke UI; tidak wajib.

### 2.2 Google Cloud OAuth (sebelum M9/M10; 30–60 menit)

1. Buat project di Google Cloud dan atur OAuth consent screen.
2. Tambahkan **test users** (email kamu dan tester). Saat aplikasi masih mode testing, hanya test user yang bisa login.
3. Buat **OAuth client Android** dengan:
   - package name aplikasi (lihat konfigurasi Expo yang ditetapkan agent saat M10),
   - SHA-1 **debug** dan **release** (dev/prod) — SHA-1 release harus sama dengan keystore yang dipakai GitHub Actions.
4. **Jangan taruh client secret di APK.** Client Android bersifat publik; server memverifikasi ID token/JWKS Google. `GOOGLE_CLIENT_ID` masuk env build/server; `GOOGLE_CLIENT_SECRET` hanya di env server bila alur code exchange dipilih, tidak pernah di APK.
5. M9 memakai verifikasi dengan kunci lokal/test; login Google nyata di APK diuji mulai M10.

### 2.3 GitHub + APK (sebelum M10; 15–30 menit + 30–60 menit APK pertama)

1. Pastikan repo GitHub, branch `mobile`, dan GitHub Actions aktif.
2. Buat release keystore Android di luar repo, lalu simpan sebagai GitHub Secrets:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS`
   - `ANDROID_KEY_PASSWORD`
3. Workflow target: `.github/workflows/android-release.yml`, dipicu tag `v*` dan `workflow_dispatch`; build release APK, `versionCode` naik monoton, `versionName` dari tag, unggah artifact/Release. Agent membuatnya di M10 dan memperbaruinya di M13 sesuai PRD.
4. Keystore, password, dan APK **tidak pernah** dikomit. Tidak ada Play Store/iOS.
5. M10: APK adalah artifact CI. M12: APK uji dari artifact CI (build branch/`workflow_dispatch`, fallback `http://localhost:8787`) dipakai untuk uji Lawan AI di perangkat. M13: APK release ditandatangani dan dilampirkan ke GitHub Releases lewat tag `v*`.

### 2.4 Oracle Cloud (boleh sebelum M13; 1–2 jam; tidak diperlukan untuk M12)

1. Buat akun Oracle Cloud **Always Free**; verifikasi kartu tetap diperlukan meski biaya 0.
2. Buat VM **Ampere A1 ARM, Ubuntu LTS** dalam batas Always Free. Simpan SSH key.
3. Buka hanya SSH + 80/443 bila memakai Caddy; bila memakai Cloudflare Tunnel, tidak perlu inbound publik. Jangan buka port aplikasi langsung.
4. Siapkan domain yang sudah ada, lalu pilih **Cloudflare Tunnel** atau **Caddy** ke `127.0.0.1:8787`.
5. Siapkan Node 24 LTS, user sistem `ceki`, `/opt/ceki`, `/var/lib/ceki`, `/etc/ceki/ceki.env`, unit systemd `ceki.service`, dan health check `/api/health`. Bind server wajib `127.0.0.1:8787`, bukan wildcard.
6. APK tidak pernah dilayani dari VM; APK selalu dari GitHub Releases. Fallback: GCP e2-micro Always Free.

### 2.5 Skill dan desain (sebelum M10)

1. `vibe-milestone` — dipakai di **setiap** milestone.
2. `vercel-react-native-skills` — dipakai untuk **M10–M13** (opsional M8–M9, karena belum ada UI React Native).
3. `vibe-change` — sesi perubahan permintaan.
4. `vibe-audit` — audit read-only (Prompt B).
5. `figcraft` — memperbarui desain untuk gap di `UI_GAPS.md` sebelum atau paralel M10.
6. `game-ui-ux` — opsional bila butuh bantuan HUD/timer/overlay/aksesibilitas.

## 3. Loop per milestone (M8–M13)

1. **Bersihkan working tree dan baca status.** Di root: `git status` harus bersih dan `git log -1 --oneline` harus commit milestone terakhir. Baca bagian status terakhir di `PROGRESS.md`. Jika ada perubahan belum di-commit, selesaikan dulu; jangan mencampur dua milestone.
2. **Buka sesi baru** (konteks bersih). Selalu pakai skill `vibe-milestone`. Untuk M10–M13, pastikan `vercel-react-native-skills` tersedia.
3. **Tempel Prompt A** (bagian 12), ganti `<N>` dan nama milestone. Untuk M10–M13 tambahkan baris skill `vercel-react-native-skills`; M8–M9 cukup `vibe-milestone` (opsional tambah Vercel RN bila agent butuh).
4. **Baca laporan agent** dengan format AGENTS: Selesai, Diverifikasi, Keputusan baru, Usulan perubahan dokumen, Cara cek manual. Laporan tanpa command/output bukan bukti.
5. **Cek sendiri**:
   - jalankan command wajib milestone (bagian 5/6),
   - lakukan cek manual,
   - cek `git status` bersih dan `git log -1 --oneline` berpesan `M<n>: <ringkasan>`,
   - pastikan `PROGRESS.md` diperbarui dan tidak ada dokumen pemilik yang diubah di sesi implementasi.
6. **Jika gagal**: pakai **Prompt C** di sesi yang sama. Minta reproduksi lewat test gagal dulu, jangan longgarkan test. Ulangi cek. Jika 3 percobaan gagal atau akar masalah tidak jelas, berhenti dan audit.
7. **Jika lulus**: jangan mulai milestone berikutnya. Tutup sesi, lalu buka sesi baru untuk milestone berikutnya.
8. **Audit**: setelah M9 (server) dan setelah M13 (final sebelum rilis) jalankan Prompt B di sesi baru. Opsional setelah M8 atau M12 bila ada kecurigaan. Perbaiki temuan serius dengan Prompt C, lalu ulangi `typecheck`/`lint`/`test`.

**Command target** (nama pasti ditetapkan di M8; cek `package.json`/laporan agent bila berbeda):

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run dev:server
npm run dev:mobile
npm run build:apk
```

### 3.1 Eksekusi agent hemat waktu dan RAM

- Untuk pembacaan/status yang independen, kumpulkan dalam satu pemanggilan tool paralel; jangan membuat satu panggilan berurutan per file/command bila tidak ada dependensi. Jangan menunggu output panjang dari test/build di foreground.
- Jalankan validasi wajib satu kali setelah perubahan kode terakhir lewat `sh scripts/milestone-checks.sh start`. Perintah langsung kembali; lanjutkan pekerjaan independen (audit file, cek konfigurasi, atau menyiapkan laporan) selama run aktif, lalu panggil `sh scripts/milestone-checks.sh status <run-directory>` satu kali saat hasil dibutuhkan. Jangan polling berulang atau membaca log yang lulus. Status memberi durasi dan exit code; hanya buka log command yang gagal. `flock` mengunci satu run dan melepaskan lock otomatis ketika worker berhenti. Jangan mulai run kedua sebelum state `complete` atau `complete-with-failures`.
- Saat memperbaiki kegagalan, jalankan tes terkecil yang mencakup perubahan untuk diagnosis, bukan seluruh suite; setelah perbaikan selesai, jalankan satu putaran wajib final. Jangan ulangi suite tanpa perubahan relevan. `npm install` hanya jika manifest/lockfile memang berubah.
- Jangan menjalankan validasi penuh paralel dengan Gradle/APK atau memulai emulator. Sebelum kerja Android, cek `nproc`, `free -h`, `df -h /`, dan `adb devices`; gunakan emulator yang sudah hidup, maksimal satu, dan jangan membuat AVD baru. Jika RAM tersedia di bawah 6 GiB atau ruang filesystem root di bawah 10 GiB, jangan boot emulator baru atau build Gradle lokal; pilih test/API dan CI jarak jauh. Jika emulator gagal/menutup sendiri, ambil satu log dan beralih ke test tanpa perangkat; jangan mengulang boot berkali-kali.
- Batas tersebut adalah pagar konservatif, bukan jaminan kapasitas. Pada 2026-12-27 snapshot awal menunjukkan RAM 15 GiB dengan 4.4 GiB tersedia, root 7.1 GiB bebas, dan QEMU sekitar 4.8 GiB RSS; pengukuran ulang saat M10 berlanjut menunjukkan 3.6 GiB tersedia, root 7.0 GiB bebas, dan QEMU sekitar 4.3 GiB RSS. Ukur ulang sebelum setiap build karena angka berubah.
- Jika `adb` tidak ditemukan di `PATH`, jangan langsung instal ulang: di laptop pemilik binary terpasang di `/home/asus/Android/Sdk/platform-tools/adb`; untuk mesin lain gunakan `"$ANDROID_SDK_ROOT/platform-tools/adb"` bila `ANDROID_SDK_ROOT` sudah diatur.
- Runner mencegah tool call menunggu output, tidak mempercepat komputasi test. Batas hardware saat ini di bawah pagar build lokal; jangan menjalankan build APK/Gradle atau memulai AVD tambahan. Jangan tampilkan nilai secret dari environment/log ke output atau chat.

## 4. Peta milestone dan estimasi cek manual

Estimasi di bawah hanya untuk **cek manual pemilik**, bukan waktu pengerjaan agent.

| M | Fokus | Butuh setup | Bukti utama | Cek manual |
|---|---|---|---|---|
| M8 | Monorepo + engine v2 murni | Tidak ada akun eksternal | Test engine + simulasi 200 game; tanpa perangkat | ±10–15 menit |
| M9 | Server v2 + SQLite + auth + room hostless + riwayat | Google OAuth test setup | Test integrasi + server lokal/HTTP/SSE; tanpa UI mobile | ±20–30 menit |
| M10 | Mobile shell/auth/menu/room/ruang tunggu/pengaturan | Google OAuth, Android build, GitHub Actions/Secrets | APK pertama dari CI terpasang; login/room/waiting | ±20–30 menit + APK 30–60 menit |
| M11 | Meja v0.5 + Turunkan + Sheet Susun + timer/bot/reconnect | 3–4 perangkat/emulator | Match penuh; timer; Jago; overlay; reconnect | ±30–45 menit |
| M12 | Hasil + riwayat + Lawan AI + polish/a11y + APK uji | Perangkat Android + artifact APK uji CI (tanpa Oracle/akun eksternal) | Test + APK uji memainkan Lawan AI Easy penuh; Hasil/Riwayat; tanpa hosting | ±30–45 menit |
| M13 | Hosting + online produksi + rilis APK + audit final | Oracle + release setup | F1–F10; APK Release; HTTPS; 3–4 manusia main penuh; restart | ±45–60 menit + Oracle 1–2 jam |

## 5. Cek manual detail per milestone

### 5.1 M8 — Monorepo + engine v2 murni

**Waktu:** ±10–15 menit. **Perangkat:** tidak perlu. **Akun:** tidak perlu.

1. `git status` bersih; `git log -1 --oneline` harus `M8: ...`.
2. Jalankan `npm install`.
3. Jalankan `npm run typecheck`, `npm run lint`, `npm test`; semuanya harus lulus. Catat output, jangan hanya membaca klaim laporan.
4. Buka laporan agent dan pastikan test baru benar-benar ada untuk:
   - `lay_down`: Seri valid, 4A selalu boleh, Reel selain 4A butuh Seri/4A di Table final sendiri; ditolak di fase `arrange` sendiri; boleh di luar giliran dan di fase `draw` sendiri; tidak mengubah turn/fase/timer; Ceki dihitung ulang; tidak memicu Trap/Explosion/akhir match; kartu tidak bisa menjadi Jago.
   - Deck habis: pengambilan kartu terakhir Deck memicu akhir setelah Discard; urutan Explosion → Ceki win → Deck habis; tidak ada cek awal turn berikutnya; tanpa Finisher untuk Deck habis.
   - Jago manual: `draw_discard` membawa tepat 2 Jago; validasi pasangan/target; metadata privat `turn.draw`; sumber Hand setelah `lay_down`.
   - Pending privat: Combo Sementara milik sendiri tidak muncul di view pemain lain; setelah Discard menjadi Table final publik; 52 kartu tepat satu tempat.
   - Bot + takeover policy: bot tidak punya jalur menang; aksi otomatis sesuai RULES_V2 3–4; kode ambil alih 4 karakter (engine policy/konstanta).
   - Simulasi 200 game 3 dan 4 pemain lulus; skor dari log sama dengan skor bertahap.
5. Cek larangan `Math.random` di engine/server, misalnya `grep -R "Math.random" packages/engine apps/server`; hasil harus kosong atau hanya komentar yang jelas bukan pemakaian. Bila ada pemakaian, minta perbaikan.
6. Baca `DECISIONS.md` dan `PROGRESS.md`: M8 berstatus selesai, keputusan baru tercatat. Pastikan agent tidak mengubah `RULES_V2.md`, `PRD.md`, `STYLE.md`, `AGENTS.md`, atau `docs/mobile/*` di sesi implementasi.

**Tidak ada cek perangkat di M8:** belum ada aplikasi mobile. Fokus M8 adalah engine murni dan test.

### 5.2 M9 — Server v2 + SQLite + auth + room hostless + riwayat

**Waktu:** ±20–30 menit. **Perangkat:** tidak perlu; belum ada layar mobile. **Akun:** siapkan Google OAuth test setup.

1. `git status` bersih; `git log -1 --oneline` harus `M9: ...`.
2. Jalankan `npm run typecheck`, `npm run lint`, `npm test`. Pastikan test integrasi server memakai direktori data sementara.
3. Jalankan server lokal dengan data sementara, bukan `data/` asli:
   ```bash
   DATA_DIR=/tmp/ceki-m9 npm run dev:server
   ```
   Di terminal lain: `curl -s http://127.0.0.1:8787/api/health` → `{"ok":true}`.
4. Auth:
   - `POST /api/auth/guest` menghasilkan token + user tamu; `GET /api/auth/me` dengan bearer berhasil;
   - `POST /api/auth/logout` mencabut sesi; `me` setelah logout gagal (`unauthorized`/`session_expired`);
   - Google: uji verifikasi ID token/JWKS dengan kunci lokal/test; auto-register saat login pertama; tidak ada request keluar selain allowlist Google.
5. Room:
   - create → `roomCode` 4 karakter huruf besar/angka;
   - create room kedua saat room aktif ada → `room_exists`;
   - join 3–4 pemain; pemain ke-5 → `room_full`; kode salah → error jelas (`invalid_room_code`/`room_not_found`); join saat match berjalan → `game_in_progress`;
   - tidak ada endpoint/aksi host lama (`/api/host/*`, kick, lepas/klaim kursi, batal, match berikutnya oleh host).
6. Kesiapan dan hitung mundur:
   - 3 pemain siap → hitung mundur 5 detik (waktu server), match mulai otomatis tanpa tombol Mulai;
   - pemain ke-4 bergabung saat hitung mundur → hitung mundur dijeda; setelah semua 3–4 siap dan terhubung → mulai lagi 5 detik;
   - Batal Siap, keluar, atau terputus menghentikan hitung mundur; Ruang Tunggu dan Hasil tanpa timeout;
   - `Siap Lanjut` (`ready-next`) setelah match selesai: semua manusia siap → match berikutnya mulai; siap lalu pergi → kursi dimainkan bot; bot tidak ada di ruang tunggu/hasil.
7. Restart server:
   - jalankan match aktif, hentikan server (Ctrl+C), jalankan lagi dengan `DATA_DIR` yang sama;
   - state room, kursi, Hand, Table, Discard, Deck, giliran, dan skor sama; SSE tersambung ulang; timer/bot melanjutkan; tidak ada event duplikat.
8. SSE:
   - buka `curl -N -H "Authorization: Bearer <token>" http://127.0.0.1:8787/api/events` untuk 2 pemain;
   - aksi satu pemain memicu `event: state` di keduanya dengan revisi naik;
   - view tidak memuat Hand lawan, urutan Deck, pending pemain lain, pasangan Jago, token sesi, atau kode ambil alih orang lain.
9. Timer 90 detik:
   - jalankan test dengan jam palsu/fake timers untuk cabang timeout 3.2(a), (b), (c);
   - tidak perlu menunggu 90 detik secara manual, tetapi sekali percobaan manual boleh bila ingin yakin.
10. Riwayat:
    - test `GET /api/history` dan `GET /api/history/:gameId`: hanya game selesai dengan pemenang (total ≥100 setelah Overtaken), milik identitas yang meminta, tamu maupun Google;
    - game dibakar/tanpa pemenang tidak masuk; detail diturunkan dari event log; tidak ada total skor tersimpan; tanpa rank/Elo.
11. Build server lulus (`npm run build` atau script yang ditetapkan agent; cek laporan/DECISIONS). Pastikan panduan deploy Oracle/GCP + health check sudah ada.

**Kenapa tidak ada cek perangkat di M9:** M9 belum punya UI mobile/APK. Semua perilaku server diuji lewat test integrasi, HTTP, dan SSE. Cek perangkat dimulai di M10.

### 5.3 M10 — Mobile shell, auth, menu, room, ruang tunggu, pengaturan

**Waktu:** ±20–30 menit setelah APK tersedia; APK pertama 30–60 menit. **Perangkat:** Android nyata atau emulator; 2–4 perangkat/emulator untuk room.

1. `git status` bersih; `git log -1 --oneline` harus `M10: ...`; `npm run typecheck`, `npm run lint`, `npm test` lulus.
2. Ambil APK release dari artifact GitHub Actions (atau GitHub Release bila sudah tersedia). Pasang: `adb install -r <path-apk>`. Pastikan APK release bisa sideload; cek tidak ada keystore/password/APK di repo.
3. Startup: intro/`Menghubungkan`; login tamu; tutup-buka aplikasi → tamu tetap dikenali; login Google dengan test user → profil Google; `Keluar Akun` di Pengaturan → kembali ke tamu; sesi kedaluwarsa/tidak valid tidak crash.
4. Menu: hanya **Lawan AI**, **Custom Room**, **Riwayat**, **Pengaturan**, plus status profil (Tamu/Google). Tidak ada `Online`, tidak ada `SEGERA`/placeholder. Tamu bisa mengakses Lawan AI, Custom Room, Riwayat miliknya, dan Pengaturan; tidak ada menu/aksi online lain. (Isi penuh Lawan AI dan Riwayat diuji M12.)
5. Custom Room:
   - buat room → kode 4 karakter, tombol salin; create room kedua saat room aktif → toast `room_exists`;
   - gabung 3–4 perangkat; pemain ke-5 → `room_full`; kode tidak valid → error jelas; nama ganda (tanpa membedakan huruf besar/kecil) ditolak;
   - Ruang Tunggu: kode, kursi, status siap/terhubung, tanpa bot, tanpa timeout, tanpa kontrol host (Mulai/Kick/Skip/Lepas/Klaim/Batal).
6. Siap dan hitung mundur: 3 siap → 5 detik; pemain ke-4 bergabung → jeda; semua siap/terhubung → hitung mundur lagi; Batal Siap/keluar/terputus menghentikan; match mulai otomatis. (Gameplay penuh diuji M11.)
7. Pengaturan: edit nama (trim, 1–20 karakter, tanpa karakter kontrol, nama bentrok ditolak); auto-save; switch `Getaran` default ON dan tersimpan; `Keluar Akun`; tidak ada audio/bahasa/`Selesai`; dialog konfirmasi keluar aplikasi; Back/scrim menutup dialog tanpa aksi.
8. Google login: test user berhasil; package + SHA-1 debug/release cocok; client secret tidak ada di APK/repo; jika gagal cek test user/consent/SHA-1.
9. Bukti APK: workflow GitHub Actions hijau, artifact bisa diunduh, catat commit/versi. `PROGRESS.md` diperbarui; dokumen pemilik tidak diubah.

### 5.4 M11 — Meja v0.5, Turunkan, Sheet Susun, timer/bot/ambil alih, reconnect

**Waktu:** ±30–45 menit. **Perangkat:** 3–4 Android/emulator; server M9 dengan data sementara (lokal/tunnel sesuai build M11).

1. `git status` bersih; `git log -1 --oneline` harus `M11: ...`; `npm run typecheck`, `npm run lint`, `npm test` lulus.
2. Pasang APK M11 di 3–4 perangkat/emulator; buat/gabung room; siapkan; mulai otomatis. Tidak boleh ada kontrol host di dalam match.
3. Timer 90 detik:
   - tampil di top bar Meja dan header Sheet Susun; nilainya sama dari deadline server;
   - berjalan untuk seluruh turn (draw, susun, discard), tidak reset saat pindah fase;
   - tidak ada animasi loop; reduced motion (bila sudah ada) memperbarui teks instan.
4. Jago manual dan tanpa hint:
   - di fase `draw` sendiri, pilih tepat 2 kartu Jago + target Discard; valid → target dan kartu di atasnya masuk Hand, Sheet Susun terbuka;
   - jumlah/pasangan salah → toast dan state tidak berubah;
   - tidak ada penandaan target valid, auto-Jago, petunjuk combo, atau peringatan Explosion sebelum pemain memilih.
5. Sheet Susun:
   - modal; tidak ada tombol tutup; Back/gesture ditolak; kontrol Meja di belakang terblokir;
   - Combo Sementara privat: perangkat lain tidak melihat pending; setelah Discard menjadi Table final publik;
   - tanda `JAGO`/`TARGET`/`IKUT` hanya terlihat oleh pemilik; urutan manual, tanpa auto-sort;
   - `Selesai & buang <kartu>` aktif hanya saat tepat 1 kartu Hand terpilih; disabled berlabel `Pilih 1 kartu untuk dibuang`.
6. Turunkan langsung:
   - tombol `Turunkan` hanya di Meja (action area di atas Hand tray), bukan di Sheet Susun;
   - tampil setelah memilih ≥3 kartu Hand yang membentuk combo valid dan prasyarat terpenuhi;
   - 4A selalu boleh; Reel selain 4A butuh Seri/4A di Table final sendiri; di fase `arrange` sendiri tidak tersedia;
   - pilihan tidak sah → tombol tersembunyi tanpa error hint;
   - aksi tidak mengubah giliran/fase/timer; Ceki dihitung ulang; tidak memicu Trap/Explosion/akhir match; kartu tidak bisa menjadi Jago;
   - di Fase Ambil pemilihan Hand boleh >2 kartu untuk `lay_down`, tetapi deklarasi Jago tetap tepat 2.
7. Penguncian dan Discard: setelah Draw dari Discard, coba Discard tanpa Jago+target di pending → `lock_violated`, toast `Jago & target harus turun dulu`, Sheet tetap terbuka, pending/pilihan tidak berubah. Setelah valid → Discard berhasil.
8. Ceki/Trap/Explosion/Deck habis: verifikasi semuanya. Akhir match adalah Ceki win, Explosion, atau Deck habis; Trap memengaruhi skor/status sesuai aturan. Setelah Discard urutan Explosion → Ceki win → Deck habis; Deck habis tanpa Finisher. Untuk kondisi langka, pakai test/smoke deterministik yang kamu jalankan + minimal satu match manual sampai Ceki win. Layar Hasil lengkap diuji M12.
9. Timeout saat terhubung: biarkan timer 90 detik habis minimal satu kali secara manual; verifikasi aksi otomatis 3.2(a)/(b)/(c); kursi tetap manusia; turn berikutnya timer 90 detik. Semua cabang juga harus lulus test.
10. Terputus → bot:
    - putuskan koneksi satu perangkat (mode pesawat/matikan jaringan/keluar aplikasi) sampai timer habis saat terputus;
    - turn berikutnya bot berjalan (draw Deck + buang acak; tidak mengambil Discard atas inisiatif sendiri); bot tidak bisa menang;
    - sambungkan kembali → overlay dengan teks persis **`Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih`**, 4 karakter acak huruf kapital+angka;
    - submit aktif hanya setelah 4 karakter; kode salah → **`Kode salah. Coba lagi.`**, overlay tetap; kode benar → kendali kembali dan timer 90 detik; kode tidak terlihat di perangkat lain.
11. Reconnect: keluar/pindah aplikasi saat fase `arrange` → banner `Terputus, menyambung ulang` tampil, lalu reconnect memulihkan Sheet Susun, pending, dan tanda `JAGO`/`TARGET`/`IKUT`; saat di Ruang Tunggu kembali ke Ruang Tunggu; state tidak hilang. Bila semua kursi bot, room dibakar dan tidak bisa dilanjutkan (notice layar penuh wajib ada sebelum rilis; uji di M12 bila belum tampil di M11).
12. Pengaturan dan keluar: pengaturan in-game memuat `Getaran`, kode room, nomor match, `Keluar Match`; dialog konfirmasi; Batal/scrim/Back menutup tanpa aksi; konfirmasi tidak menghapus data lokal/riwayat; keluar saat match tidak melepas kursi (pemain lain melihat terputus/timer/bot).

### 5.5 M12 — Hasil, riwayat, Lawan AI, polish/a11y, APK uji

**Waktu:** ±30–45 menit. **Perangkat:** 1 Android/emulator; artifact APK uji CI. **Akun:** tidak perlu akun eksternal; Oracle/HTTPS/tag rilis tidak diperlukan (milik M13).

1. `git status` bersih; `git log -1 --oneline` harus `M12: ...`; `npm run typecheck`, `npm run lint`, `npm test` lulus.
2. Ambil APK uji dari artifact workflow GitHub Actions pada branch `mobile` (build branch/`workflow_dispatch`; `EXPO_PUBLIC_CEKI_API_URL` boleh fallback `http://localhost:8787`). Pasang: `adb install -r <path-apk>`. Pastikan tidak ada keystore/password/APK/secret di repo.
3. Layar Hasil:
   - dapat dibuka dari latihan Lawan AI (tanpa server) dan dari match Custom Room (uji dengan `npm run dev:server` lokal bila perlu; server produksi diverifikasi di M13);
   - menampilkan penyebab (Ceki win/Explosion/Deck habis), tabel skor (Combo, Finisher, Unmatched, Trap, Explosion, skor match, total), peringkat/Overtaken;
   - hanya dua tab: **Ringkasan** dan **Rincian Kartu**; tidak ada tab `Discard & Deck`, tidak ada Deck reveal, tidak ada `Ajukan Banding`;
   - Rincian Kartu menampilkan data per pemain (Combo Terbuka, Combo di Tangan, Finisher, Unmatched, Explosion); Hand semua pemain baru dibuka setelah match selesai; angka berasal dari engine/event log/server;
   - latihan AI: tombol `Siap Lanjut` untuk match berikutnya bila total tertinggi <100, atau `Main Lagi` setelah juara; Custom Room: tombol **`Siap Lanjut`** lalu **`Menunggu pemain lain`** dengan kesiapan tiap pemain terlihat; Hasil 05 (total tertinggi ≥100) tidak menampilkan `Siap Lanjut`, hanya keluar/menu; tanpa timeout.
4. Riwayat:
   - tombol `Riwayat` di menu; daftar menggabungkan Custom Room (server) + Lawan AI (lokal) untuk identitas aktif;
   - tamu dan Google terpisah; tidak ada merge tamu→Google; data tamu hilang bila secure storage dihapus;
   - hanya game ber-pemenang (total ≥100) yang masuk; game dibakar/ditinggalkan tanpa pemenang tidak masuk;
   - kartu daftar: posisi akhir, nama pemain lain, tanggal/waktu, sumber (`Custom Room`/`Lawan AI`);
   - detail: tabel baris nomor match, kolom pemain, sel skor match; loading/error/empty state; tanpa rank/Elo;
   - riwayat Lawan AI lokal tetap tampil dan bertambah tanpa koneksi server.
5. Lawan AI:
   - lokal di perangkat, Easy saja, 3 pemain (1 manusia + 2 bot) atau 4 pemain (1 manusia + 3 bot);
   - tamu boleh; tidak butuh room/kode/server; tanpa timer 90 detik dan tanpa timeout auto-actions;
   - tidak ada Normal/Hard atau placeholder; bot Easy tidak memanggil `table_set`/`lay_down` dan tidak mengambil Discard: hanya `draw_deck` lalu buang kartu acak (perilaku yang sudah ada; tidak diubah di M12);
   - meninggalkan match menghentikan match lokal; hanya game ber-pemenang yang masuk riwayat lokal; tidak menambah total online;
   - mainkan minimal satu match 3 pemain dan satu match 4 pemain di perangkat sampai layar Hasil/Riwayat.
6. Aksesibilitas:
   - target sentuh ≥44×44 dp;
   - TalkBack mengumumkan label/role/status dan aksi kustom (kartu, Deck, Discard, Table, Pengaturan, Sheet Susun, `Turunkan`, timer, overlay ambil alih, Hasil, Riwayat), urutan fokus masuk akal;
   - reduced motion: transisi 0 ms, tanpa animasi loop, timer/hitung mundur tetap berjalan secara logis;
   - teks diperbesar tidak memotong aksi; status tidak hanya dibedakan warna; toast diumumkan live region; kontras sesuai DESIGN.
7. UI gap dan larangan deferred:
   - timer di Meja + Sheet; overlay ambil alih; notice room dibakar **`Room berakhir`** / **`Semua kursi dijalankan bot. Room ini tidak bisa dilanjutkan.`** / `Kembali ke Menu`; `Siap Lanjut`; `Turunkan`; layar Hasil dan Riwayat sudah ada;
   - tidak ada fitur deferred/placeholder baru di luar deviasi yang sudah tercatat di `DECISIONS.md` (mis. auto-sort dan tile `Bermain Publik`); `EXPERIMENTS.md` tetap larangan bangun;
   - switch `Getaran` tetap ada; menu tamu/Google dan Pengaturan sesuai UI_GAPS.
8. Tidak ada fitur deferred: periksa menu, Hasil, Pengaturan, Lawan AI, Riwayat; bandingkan dengan `EXPERIMENTS.md`; jangan menambah placeholder baru.
9. Server & build: `npm run build` lulus; seluruh test engine/server/mobile lulus; tidak ada perubahan skema SQLite, event log, kontrak API, atau dependency baru tanpa catatan `DECISIONS.md`. Deploy, HTTPS, Google produksi, 3–4 manusia online, dan tag rilis **tidak** dikerjakan di M12 (pindah ke M13).
10. Bukti APK uji: workflow GitHub Actions branch hijau, artifact bisa diunduh, catat commit/versi. `PROGRESS.md` diperbarui; dokumen pemilik tidak diubah di sesi implementasi.

### 5.6 M13 — Hosting, online produksi, rilis APK, audit final

**Waktu:** ±45–60 menit setelah Oracle siap + Oracle 1–2 jam. **Perangkat:** 3–4 Android/emulator + Android untuk TalkBack; akses ke server HTTPS produksi dan GitHub Release.

1. `git status` bersih; `git log -1 --oneline` harus `M13: ...`; `npm run typecheck`, `npm run lint`, `npm test` lulus.
2. APK release:
   - workflow rilis hijau; APK release **ditandatangani** dan terlampir di GitHub Release; `versionCode` naik;
   - pasang di perangkat bersih secara sideload; login Google dengan package + SHA-1 release dan test user; client secret tidak ada di APK/repo;
   - tidak ada keystore/password/APK di repo; tidak ada Play Store/iOS.
3. Deploy server:
   - server berjalan di Oracle Always Free (atau fallback GCP) dengan HTTPS Cloudflare Tunnel/Caddy;
   - `curl -fsS https://<domain>/api/health` → `{"ok":true}`; systemd aktif (`systemctl status ceki`); bind hanya `127.0.0.1:8787` (bukan wildcard);
   - data di `/var/lib/ceki` (atau `DATA_DIR` yang dikonfigurasi), backup rutin tersedia; APK tidak dilayani dari VM;
   - satu-satunya request keluar server adalah verifikasi Google OAuth/JWKS; tidak ada telemetry/analytics.
4. Uji manusia penuh: 3–4 orang memainkan satu game Custom Room penuh lewat HTTPS dengan APK Release sampai juara. Verifikasi siklus hostless: hitung mundur 5 detik + jeda pemain ke-4, `Siap Lanjut`, timer 90 detik, aksi otomatis, bot, ambil alih 4 karakter, dan room dibakar (buktikan lewat skenario nyata bila memungkinkan, atau test server + uji UI notice).
5. Layar Hasil online & Siap Lanjut di produksi:
   - Hasil menampilkan penyebab, tabel skor, peringkat/Overtaken; hanya Ringkasan dan Rincian Kartu;
   - total tertinggi <100 → posisi 1 berlabel `memimpin`; tombol **`Siap Lanjut`** berubah menjadi **`Menunggu pemain lain`**; kesiapan tiap pemain terlihat; tidak ada timeout;
   - semua manusia siap → match berikutnya mulai; siap lalu pergi → kursi dimainkan bot; tidak ada bot yang menekan siap;
   - total tertinggi ≥100 → Hasil 05: juara dirayakan, **tidak ada** `Siap Lanjut`, hanya keluar/menu; game selesai, riwayat dicatat, slot room aktif dilepas (room baru bisa dibuat).
6. Riwayat produksi: Custom Room via HTTPS + Lawan AI (lokal) tampil per identitas, hanya game ber-pemenang; detail dari event log; tanpa rank/Elo.
7. Restart server saat match: `systemctl restart ceki` di tengah match; klien menampilkan `Terputus, menyambung ulang`, lalu reconnect; Hand/Table/Discard/Deck/giliran/skor sama; timer/bot melanjutkan; tidak ada event duplikat; riwayat tetap; tidak ada total skor tersimpan.
8. Tidak ada fitur deferred: periksa menu, Hasil, Pengaturan, Lawan AI, Riwayat, dan endpoint; bandingkan dengan `EXPERIMENTS.md`; tidak boleh ada yang terbangun atau placeholder baru di luar deviasi yang sudah tercatat di `DECISIONS.md`.
9. Biaya 0: Oracle Always Free/GCP Always Free, SQLite lokal tanpa managed DB, GitHub Actions/Releases gratis, Cloudflare Tunnel/Caddy + domain yang ada. Cek billing tidak muncul tagihan.
10. Verifikasi F1–F10 dengan bukti APK Release, HTTPS, 3–4 manusia, restart, riwayat, dan pemeriksaan offline.
11. Audit final Prompt B; perbaiki temuan serius dengan Prompt C; ulangi `typecheck`/`lint`/`test`; lalu jalankan checklist rilis bagian 11 dan Prompt E; owner membuat/mendorong tag `v2.0.0`.

## 6. Tabel cek cepat per milestone

Setiap milestone: `git status` harus bersih dan `git log -1 --oneline` harus `M<n>: ...`.

| M | Command yang dijalankan sendiri | Cek cepat |
|---|---|---|
| M8 | `npm install`; `npm run typecheck`; `npm run lint`; `npm test`; `grep -R "Math.random" packages/engine apps/server` | Test `lay_down` (Seri/4A/Reel), deck-end urutan setelah Discard, Jago manual, pending privat, simulasi 200 game, tanpa `Math.random`; tanpa perangkat |
| M9 | `npm run typecheck`; `npm run lint`; `npm test`; `DATA_DIR=/tmp/ceki-m9 npm run dev:server`; `curl -s http://127.0.0.1:8787/api/health`; `npm run build` | Health OK; guest/Google; room 4 karakter; `room_exists`; 3–4 join; ke-5 ditolak; countdown 5 detik + jeda pemain ke-4; `Siap Lanjut`; restart pulih; SSE; timer via test; riwayat; build |
| M10 | `npm run typecheck`; `npm run lint`; `npm test`; `adb install -r <apk>` | APK CI terpasang; guest/Google; menu hanya 4 tombol tanpa Online; tamu dibatasi; buat/gabung room; waiting/siap/jeda; pengaturan nama/logout/getaran; tanpa host; artifact APK |
| M11 | `npm run typecheck`; `npm run lint`; `npm test`; `adb install -r <apk>` | 3–4 perangkat main; timer di Meja+Sheet; Jago manual tanpa hint; Sheet modal/Back ditolak; pending privat; `Turunkan` (≥3, Reel butuh Seri/4A, hanya Meja); Jago tepat 2; `lock_violated`; Ceki/Trap/Explosion/Deck habis; timeout; terputus→bot; overlay teks persis + 4 karakter + kode salah; reconnect; konfirmasi keluar |
| M12 | `npm run typecheck`; `npm run lint`; `npm test`; `npm run build`; `adb install -r <apk-uji>` | APK uji artifact CI terpasang; Hasil 2 tab (lokal AI + Custom Room via dev server lokal); `Siap Lanjut`/`Menunggu pemain lain`; `Main Lagi`/Hasil 05; riwayat gabungan per identitas, lokal AI offline, hanya ber-pemenang; AI Easy 3/4 tanpa timer, bot tidak berubah; 44 dp/TalkBack/reduced motion; tanpa deferred baru; tanpa Oracle/HTTPS/tag |
| M13 | `npm run typecheck`; `npm run lint`; `npm test`; `curl -fsS https://<domain>/api/health`; `adb install -r <apk-release>`; (di VM) `systemctl status ceki` | APK Release signed di GitHub Releases; HTTPS/systemd/health; 3–4 manusia main penuh; Hasil online + Siap Lanjut; riwayat produksi; restart pulih; tanpa deferred; biaya 0; audit final & Prompt E |

## 7. Audit: kapan dan bagaimana

Audit memakai **Prompt B** di sesi baru dan **tidak mengubah kode**.

Kapan:

1. **Setelah M9** — fokus server: F1, F3, F4, F7 (server), F8, RULES_V2 hostless, tidak ada endpoint host lama, tidak ada kebocoran view, test memakai data sementara, tidak ada request keluar selain Google.
2. **Setelah M13** — audit final sebelum tag/rilis: seluruh F1–F10, UI_GAPS, EXPERIMENTS, dokumen pemilik tidak diubah, test tidak dilonggarkan, bukti APK Release/deploy/3–4 manusia/restart/riwayat, biaya 0.
3. **Opsional setelah M8 atau M12** atau kapan pun bila ada kecurigaan: agent menambah fitur, mengubah dokumen pemilik, atau klaim verifikasi meragukan.

Format temuan audit (urut dari paling serius):

- bagian PRD/RULES_V2/UI_GAPS/ARCHITECTURE yang dilanggar atau belum terpenuhi;
- bukti: file/baris atau hasil command;
- saran perbaikan satu kalimat;
- tulis **`sesuai`** bila tidak ada temuan untuk bagian itu;
- tulis **`tidak terverifikasi`** bila tidak bisa dicek, jangan menebak;
- pisahkan daftar: fitur deferred/Nanti yang terbangun, dokumen pemilik yang diubah, test yang dilonggarkan, klaim tanpa command.

Temuan serius diperbaiki dengan **Prompt C** di sesi implementasi, lalu audit ulang bila perlu.

## 8. Perbaikan (Prompt C)

- Reproduksi masalah dulu lewat **test yang gagal**, baru perbaiki.
- Jangan melonggarkan, menghapus, atau melewati test agar hijau.
- Jangan mengubah hal lain di luar perbaikan.
- Setelah perbaikan, jalankan `npm run typecheck`, `npm run lint`, `npm test` dan ulangi cek manual yang gagal.
- Jika tiga percobaan gagal, berhenti; jangan biarkan agent mengubah test/aturan. Minta laporan akar masalah dan pertimbangkan audit.

## 9. Perubahan permintaan (sesi `vibe-change`)

Perubahan perilaku, aturan, fitur, stack, atau dokumen **tidak boleh** dilakukan langsung lewat obrolan di sesi implementasi.

1. Buka **sesi baru** (bukan sesi milestone). Gunakan skill `vibe-change`; tempel **Prompt D**.
2. Agent mencatat permintaan di `CHANGES.md`, menganalisis dampak, dan **tidak menulis kode**.
3. Pemilik memutuskan. Perbarui dokumen yang disetujui:
   - `RULES_V2.md`, `PRD.md`, `STYLE.md`, `AGENTS.md` **hanya pemilik**; agent boleh mengusulkan isi.
   - `docs/mobile/*.md` diperbarui pemilik atau agent desain di sesi perubahan setelah persetujuan.
   - `CHANGES.md` mencatat permintaan; `DECISIONS.md` mencatat keputusan teknis/ADR bila perlu.
4. Commit perubahan dokumen secara terpisah.
5. Buka **sesi implementasi baru** dengan Prompt A (sebut perubahan/CHANGES terkait). Jangan minta agent mengubah perilaku langsung di chat.
6. Jika perubahan menyentuh aturan domain inti, format event log/file game, skema SQLite, atau kontrak API, agent wajib berhenti dan bertanya; siapkan rencana migrasi/backup bila diperlukan.

## 10. Skill dan desain

| Skill | Kapan | Catatan |
|---|---|---|
| `vibe-milestone` | Setiap M8–M13 | Alur milestone; tetap ikuti `AGENTS.md` dan dokumen proyek |
| `vercel-react-native-skills` | M10–M13 (opsional M8–M9) | Panduan React Native/Expo; bukan dependensi proyek |
| `vibe-change` | Sesi perubahan permintaan | Tidak menulis kode saat perubahan dokumen |
| `vibe-audit` | Prompt B | Audit read-only; jangan ubah kode |
| `figcraft` | Sebelum/paralel M10 | Memperbarui desain untuk gap `UI_GAPS.md` |
| `game-ui-ux` | Opsional bila perlu | HUD, timer, overlay, aksesibilitas; tetap ikuti `STYLE.md` dan token |

### 10.1 FigCraft sebelum M10

`design/ceki-mobile.figcraft` belum memuat semua UI baru. Sebelum atau paralel M10, perbarui desain memakai skill `figcraft` untuk gap di `docs/mobile/UI_GAPS.md`:

1. Timer 90 detik di top bar Meja dan header Sheet Susun.
2. Overlay ambil alih bot: teks persis, 4 karakter, error `Kode salah. Coba lagi.`, submit aktif setelah 4 karakter.
3. Notice room dibakar: layar penuh `Room berakhir`, isi `Semua kursi dijalankan bot. Room ini tidak bisa dilanjutkan.`, tombol `Kembali ke Menu`.
4. `Siap Lanjut` di Hasil 01/07, `Menunggu pemain lain`, kesiapan per pemain; Hasil 05 tanpa `Siap Lanjut`, hanya keluar/menu.
5. `Turunkan` hanya di Meja (action area di atas Hand tray), tampil saat pilihan ≥3 kartu valid; bukan di Sheet Susun.
6. Layar Riwayat daftar/detail + tombol menu; empty/loading/error state.
7. Hapus/tunda placeholder: Online, `SEGERA`, Normal/Hard, Banding, `Discard & Deck`, audio, riwayat dummy, bahasa, `Selesai`; pertahankan `Getaran`.
8. Menu tamu/Google dan pengaturan yang berlaku (tanpa audio/bahasa; logout di Pengaturan).

Implementasi wajib mengikuti `docs/mobile/DESIGN.md`, `UI_GAPS.md`, `STYLE.md`, dan token `apps/mobile/src/theme/tokens.ts`. FigCraft adalah referensi; bila berbeda dengan dokumen aktif, dokumen yang menang. Jangan mengedit `UI_GAPS.md` di sesi implementasi; usulkan di laporan atau sesi perubahan.

## 11. Checklist rilis final

Jangan tag/rilis sebelum semua kotak tercentang.

- [ ] Audit final Prompt B selesai; temuan serius sudah diperbaiki dan test diulang.
- [ ] Semua F1–F10 di `PRD.md` lulus.
- [ ] M8–M13 berstatus **Selesai** di `PROGRESS.md`; commit `M8: ...` sampai `M13: ...` ada.
- [ ] `npm run typecheck`, `npm run lint`, `npm test` lulus pada sesi terakhir.
- [ ] APK release ditandatangani ada di GitHub Releases dan terpasang di Android.
- [ ] Server terdeploy di Oracle Always Free (atau fallback GCP) dengan HTTPS, systemd, bind `127.0.0.1:8787`, health check OK.
- [ ] 3–4 manusia memainkan satu game Custom Room penuh sampai juara lewat HTTPS.
- [ ] Restart server di tengah match memulihkan state; riwayat tetap; tidak ada total skor tersimpan.
- [ ] Riwayat menampilkan Custom Room + Lawan AI per identitas (tamu dan Google), hanya game ber-pemenang.
- [ ] Tidak ada fitur `EXPERIMENTS.md`/Nanti yang terbangun atau placeholder UI.
- [ ] Biaya 0; tanpa managed DB; request keluar server hanya verifikasi Google.
- [ ] Tag rilis `v2.0.0` (atau tag yang ditetapkan M13) dibuat dan didorong oleh owner; catatan rilis/arsip ditulis.
- [ ] Branch `web-v1`, tag `v1.0-web`, dan arsip `design/arsip/` tetap utuh; tidak dihapus/ditimpa.

## 12. Prompt siap tempel

### Prompt A — Mengerjakan milestone

```text
Sesi baru. Gunakan skill `vibe-milestone`. Baca AGENTS.md, PROGRESS.md, DECISIONS.md, CHANGES.md, RULES_V2.md, docs/mobile/README.md, ARCHITECTURE.md, FLOWS.md, UI_GAPS.md, EXPERIMENTS.md, STACK.md, lalu bagian PRD.md yang relevan dengan milestone ini beserta definisi "selesai"-nya.

Kerjakan M<N> saja, "<nama milestone>". Jangan mulai milestone berikutnya. Jangan mengerjakan fitur dari EXPERIMENTS.md/daftar Nanti dan jangan menambah placeholder UI. Jangan mengedit dokumen milik pemilik atau docs/mobile/* di sesi implementasi; usulkan di laporan bila ada yang kurang atau berbeda.

Jalankan `npm run typecheck`, `npm run lint`, dan `npm test` sebelum menyatakan selesai. Perbarui PROGRESS.md dan akhiri dengan laporan sesuai format di AGENTS.md.

(Jika M10–M13, tambahkan baris ini)
Gunakan skill `vercel-react-native-skills`; ikuti STYLE.md, docs/mobile/DESIGN.md, dan UI_GAPS.md; jangan menambah fitur EXPERIMENTS.
```

### Prompt B — Audit

```text
Kamu auditor, bukan pembangun. Jangan mengubah kode atau dokumen. Gunakan skill `vibe-audit` bila tersedia.

Baca AGENTS.md, PROGRESS.md, DECISIONS.md, CHANGES.md, RULES_V2.md, docs/mobile/*, dan PRD.md. Periksa semua milestone yang selesai menurut PROGRESS.md terhadap F1–F10 dan kriteria selesai PRD. Jalankan typecheck, lint, dan test.

Keluarkan daftar temuan urut dari paling serius, masing-masing: bagian PRD/RULES_V2/UI_GAPS/ARCHITECTURE yang dilanggar atau belum terpenuhi, bukti (file/baris atau hasil command), dan saran perbaikan satu kalimat. Pisahkan: fitur EXPERIMENTS/Nanti yang ternyata terbangun, dokumen pemilik yang diubah, test yang dilonggarkan, dan klaim yang tidak disertai command. Jika tidak ada temuan untuk suatu bagian, tulis "sesuai". Tandai yang tidak bisa diverifikasi sebagai "tidak terverifikasi". Jangan menebak.
```

### Prompt C — Perbaikan

```text
Ada masalah pada M<N>:
<apa yang kulakukan> -> <apa yang terjadi> -> <apa yang seharusnya terjadi>
(Bagian PRD/RULES_V2/UI_GAPS terkait, jika tahu: <bagian>.)

Reproduksi dulu lewat sebuah test yang gagal, lalu perbaiki akar masalahnya, lalu pastikan `npm run typecheck`, `npm run lint`, dan `npm test` lulus. Jangan melonggarkan, menghapus, atau melewati test. Jangan mengubah hal lain di luar perbaikan ini. Laporkan akar masalah dalam dua kalimat dan command yang kamu jalankan.
```

### Prompt D — Perubahan permintaan (sesi `vibe-change`, tanpa kode)

```text
Kamu di sesi perubahan permintaan, bukan implementasi. Jangan menulis kode. Gunakan skill `vibe-change`.

Permintaan pemilik: <tulis permintaan>.

Baca AGENTS.md, PROGRESS.md, DECISIONS.md, CHANGES.md, RULES_V2.md, docs/mobile/*, dan PRD.md. Catat permintaan di CHANGES.md, analisis dampaknya ke aturan, dokumen, dan kode, serta sebutkan bagian yang perlu diubah dan konflik yang mungkin muncul. Jangan mengedit RULES_V2.md, PRD.md, STYLE.md, atau AGENTS.md; usulkan isinya. Untuk docs/mobile/*, hanya ubah setelah persetujuan pemilik di sesi ini. Jangan menulis kode. Tunggu keputusan pemilik.
```

### Prompt E — Verifikasi rilis/deploy (tanpa fitur baru)

```text
Kamu verifikator rilis, bukan penambah fitur. Jangan mengubah kode atau menambah fitur; jangan mengedit dokumen pemilik.

Baca PRD.md bagian Definisi selesai, PROGRESS.md, RULES_V2.md, docs/mobile/*, dan EXPERIMENTS.md. Jalankan `npm run typecheck`, `npm run lint`, dan `npm test`. Verifikasi daftar rilis final: M8–M13 selesai, F1–F10, APK release di GitHub Releases, server HTTPS di Oracle/GCP dengan health OK, systemd/bind loopback, 3–4 manusia main Custom Room penuh, restart server memulihkan state, riwayat per identitas, tidak ada fitur deferred, biaya 0, web v1 utuh. Laporkan lulus/gagal per item dengan bukti; tandai yang tidak bisa diverifikasi. Jika ada yang gagal, jangan sarankan tag. Jika semua lulus, sarankan tag `v2.0.0` (atau tag yang ditetapkan M13) dan langkah owner untuk membuat/mendorong tag; jangan `git push`.
```

## 13. Tanda agent mulai melenceng

Hentikan dan pakai Prompt C dengan contoh konkret bila kamu melihat:

- agent membangun fitur dari `EXPERIMENTS.md`/daftar Nanti, atau menambah placeholder/`SEGERA`/`Online`/Normal/Hard/audio/Banding/Deck reveal/auto-sort;
- agent mengedit `RULES_V2.md`, `PRD.md`, `STYLE.md`, `AGENTS.md`, `docs/mobile/*`, atau `CHANGES.md` di sesi implementasi;
- agent melonggarkan, menghapus, atau melewati test agar hijau;
- agent menyatakan “sudah dites” tanpa menyebut command dan hasilnya;
- agent mulai milestone berikutnya atau melompati urutan M8→M9→M10→M11→M12→M13;
- agent menambah dependensi tanpa alasan dan tanpa catatan di `DECISIONS.md`;
- agent memakai `Math.random` di engine/server, menyimpan total skor, atau mengirim informasi privat ke view yang salah;
- agent commit tanpa pesan `M<n>: ...`, mencampur beberapa milestone, atau mencoba `git push`;
- agent menambah keystore/secret/data asli ke repo;
- agent mengubah perilaku langsung karena obrolan, tanpa sesi perubahan dokumen.

## 14. Setelah rilis final

1. **Tag dan rilis:** owner membuat tag `v2.0.0` (atau tag yang ditetapkan M13) dan mendorongnya untuk memicu workflow rilis; pastikan APK release terlampir di GitHub Releases dan catatan rilis/arsip ditulis.
2. **Update aplikasi:** naikkan `versionCode`/rilis tag berikutnya; build APK baru lewat CI; pasang sideload di atas versi lama (`adb install -r`), lalu cek login, room, dan riwayat. Tidak ada Play Store/iOS.
3. **Minta fitur baru:** mulai lagi dari sesi `vibe-change` (Prompt D), catat di `CHANGES.md`, setujui perubahan dokumen, commit, lalu sesi implementasi baru. Jangan langsung mengubah perilaku di chat.
4. **Rollback:** untuk aplikasi, pasang APK dari GitHub Release sebelumnya. Untuk server, deploy commit/tag stabil sebelumnya dan restart systemd; restore backup SQLite bila migrasi bermasalah (hentikan service dulu). Jangan menghapus branch/tag arsip.
5. **Arsip web v1:** branch `web-v1` dan tag `v1.0-web` tetap dipertahankan; jangan dihapus, ditimpa, atau dijadikan acuan arsitektur mobile.

## 15. Jika M8 sudah selesai, langkah berikutnya

Urutan wajib: **M8 → M9 → M10 → M11 → M12 → M13**. Jangan lompat.

1. **Cek M8:** jalankan cek manual M8 (bagian 5.1), `git status`, dan `git log -1` (`M8: ...`).
2. **Audit opsional:** bila ragu, jalankan Prompt B setelah M8; perbaiki temuan serius dengan Prompt C.
3. **Sesi M9:** buka sesi baru, tempel Prompt A untuk `M9 — Server v2 + SQLite + auth + room hostless + riwayat`; setelah laporan, jalankan cek manual M9 (bagian 5.2), lalu audit Prompt B (wajib setelah M9).
4. **Sesi M10:** sesi baru, Prompt A untuk M10; siapkan APK pertama; cek manual M10 (bagian 5.3).
5. **Sesi M11:** sesi baru, Prompt A untuk M11; siapkan 3–4 perangkat/emulator; cek manual M11 (bagian 5.4).
6. **Sesi M12:** sesi baru, Prompt A untuk M12; tidak perlu Oracle/HTTPS/akun eksternal atau tag rilis; pasang artifact APK uji CI di perangkat; cek manual M12 (bagian 5.5); audit opsional bila ada kecurigaan.
7. **Sesi M13:** sesi baru, Prompt A untuk M13; siapkan Oracle/HTTPS dan release setup; cek manual M13 (bagian 5.6); audit final Prompt B; perbaiki temuan; jalankan Prompt E dan checklist rilis bagian 11; owner membuat/mendorong tag rilis `v2.0.0`.
