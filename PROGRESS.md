# Progress milestone

## Web v1 (arsip)

M0–M7 selesai dan dibekukan di branch `web-v1` (tag `v1.0-web`). Tidak dikerjakan lagi di branch `mobile`.

| Milestone | Status | Catatan |
|---|---|---|
| M0–M7 — Web v1 | Selesai (arsip) | Scaffold, logika inti, engine, server/ruang tunggu/host/SSE, UI meja, hasil, dan smoke end-to-end lulus di `web-v1`. |

## Mobile v2 (branch `mobile`)

Status: M9 selesai. Monorepo aktif memakai `apps/server`, `packages/shared`, dan `packages/engine`; server Fastify 5 dengan SQLite WAL, Google/tamu, room hostless, timer/bot/takeover, SSE, riwayat, pemulihan restart, dan panduan deploy telah diverifikasi. M10 tahap 2 sedang berjalan; M11–M12 belum dimulai. Pemecahan dokumen desain ke `docs/mobile/*` dan `PRD.md` v2 tetap menjadi acuan.

| Milestone | Status | Catatan |
|---|---|---|
| M8 — Monorepo + engine v2 murni | Selesai | Workspace `apps/server`/`packages/engine`; Jago manual, pending privat, `lay_down`, deck-end, kebijakan bot; typecheck/lint/build lulus, 153 test lulus termasuk simulasi 200 game 3/4 pemain. |
| M9 — Server v2 + SQLite + auth + room hostless + riwayat | Selesai | Fastify 5/Node 24, SQLite WAL, Google/JWKS + tamu/sesi, room hostless + `Siap Lanjut`, timer/bot/takeover, SSE, riwayat, restart recovery, deploy Oracle/GCP; typecheck/lint/build lulus, 179 test lulus, health check loopback 200. |
| M10 — Mobile shell/auth/menu/room/ruang tunggu/pengaturan | Dalam proses (tahap 2) | Runner serial terakhir lulus `typecheck`, `lint`, `test`: 179 test engine/server + 20 test mobile; test room yang pernah timeout lulus saat dijalankan sendiri dan suite penuh berikutnya lulus. Validasi terbaru 2026-12-27 lewat `scripts/milestone-checks.sh`: `typecheck` 11 dtk, `lint` 6 dtk, `test` 74 dtk; semuanya lulus. Tes terarah OAuth/menu lulus 8/8 dan typecheck mobile lulus. Arahan pemilik 2026-12-27: Lawan AI kini dapat diakses lewat layar pemilihan 3/4 pemain; gameplay Easy tetap M12. Tile Bermain Publik statis/nonaktif sesuai arahan pemilik, tanpa matchmaking. APK debug x86_64 pernah dipasang (`com.ceki.mobile`, SHA-1 debug `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`); manifest CNG lokal memuat package/callback Google dan countdown API 3 sesi independen pernah diuji. ADB kini menemukan `emulator-5554` dan `com.ceki.mobile`, tetapi frame live menampilkan `Unable to load script`; Metro `/status` hidup, sementara permintaan bundle 40 detik tidak selesai. Setelah ukur ulang (RAM available ~3.3 GiB, root free 7.0 GiB), tidak mengulang bundling, memulai AVD tambahan, atau menjalankan Gradle. Login Google nyata, UI room terbaru, cek manual perangkat, APK release, dan artifact CI belum terverifikasi. Workflow `Android APK` sudah di remote pada commit `4e429fe`; cache Gradle sebelum CNG gagal pada run `52102864154` dan dihapus pada commit `3a10c21`. CI run `52103045910` berhasil setup Java/signing, `npm ci`, typecheck, lint, dan test, lalu berhenti di validasi karena `EXPO_PUBLIC_CEKI_API_URL` belum ada; APK belum dibuat. Fingerprint release SHA-1 terverifikasi di CI: `01:41:E1:EA:CA:BD:68:40:3F:9F:80:D2:BB:11:89:25:E1:A6:AB:42`. Pemilik melaporkan Android OAuth client rilis sudah dibuat; ikatan fingerprint dan login nyata belum terverifikasi. Artifact CI sebelumnya run `52117861223` berhasil dan APK versionCode 3 terpasang di Samsung; API uji pada perangkat + dua sesi tamu independen menunjukkan countdown 3 pemain lalu auto-start. Perubahan baru pada HEAD masih memerlukan CI/APK baru dan uji login/logout/sesi invalid Google serta jeda/jalan ulang countdown pemain keempat; M10 tetap dalam proses. |
| M11 — Meja v0.5 + Turunkan langsung + Sheet Susun + timer/bot/reconnect | Belum mulai | Meja v0.5, Jago manual, Sheet Susun, `lay_down`, timeout, bot, overlay ambil alih, reconnect. |
| M12 — Hasil + riwayat + Lawan AI + polish/a11y + rilis APK + deploy | Belum mulai | Hasil dua tab, riwayat ber-pemenang, AI Easy lokal, polish aksesibilitas, APK GitHub Release, verifikasi deploy. |
