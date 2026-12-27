# Progress milestone

## Web v1 (arsip)

M0–M7 selesai dan dibekukan di branch `web-v1` (tag `v1.0-web`). Tidak dikerjakan lagi di branch `mobile`.

| Milestone | Status | Catatan |
|---|---|---|
| M0–M7 — Web v1 | Selesai (arsip) | Scaffold, logika inti, engine, server/ruang tunggu/host/SSE, UI meja, hasil, dan smoke end-to-end lulus di `web-v1`. |

## Mobile v2 (branch `mobile`)

Status: M10 selesai. Monorepo aktif memakai `apps/server`, `packages/shared`, `packages/engine`, dan `apps/mobile`; server Fastify 5 dengan SQLite WAL, Google/tamu, room hostless, timer/bot/takeover, SSE, riwayat, pemulihan restart, dan panduan deploy telah diverifikasi. Aplikasi mobile Expo Router (CNG tanpa `android/`/`ios/` ter-commit) mencakup startup, tamu persisten, Google OAuth, menu, pengaturan, Custom Room, dan Ruang Tunggu; M11–M12 belum dimulai. Pemecahan dokumen desain ke `docs/mobile/*` dan `PRD.md` v2 tetap menjadi acuan.

| Milestone | Status | Catatan |
|---|---|---|
| M8 — Monorepo + engine v2 murni | Selesai | Workspace `apps/server`/`packages/engine`; Jago manual, pending privat, `lay_down`, deck-end, kebijakan bot; typecheck/lint/build lulus, 153 test lulus termasuk simulasi 200 game 3/4 pemain. |
| M9 — Server v2 + SQLite + auth + room hostless + riwayat | Selesai | Fastify 5/Node 24, SQLite WAL, Google/JWKS + tamu/sesi, room hostless + `Siap Lanjut`, timer/bot/takeover, SSE, riwayat, restart recovery, deploy Oracle/GCP; typecheck/lint/build lulus, 179 test lulus, health check loopback 200. |
| M10 — Mobile shell/auth/menu/room/ruang tunggu/pengaturan | Selesai | Expo SDK 59 + Expo Router CNG, intro/`Menghubungkan`, tamu persisten, Google OAuth + PKCE, menu (Lawan AI seleksi 3/4 pemain, Bermain Publik statis, Custom Room, Riwayat, Pengaturan), Ruang Tunggu, Siap/Batal Siap, hitung mundur 5 detik/jeda/mulai ulang, pengaturan auto-save. Verifikasi 2026-12-28: `npm run typecheck` (12 dtk), `lint` (4 dtk), `test` (50 dtk) lulus lewat `scripts/milestone-checks.sh`; CI run `52151662431` hijau, artifact `ceki-0.1.0-ci.5-5` (APK `0.1.0-ci.5`, package `com.ceki.mobile`, SHA-1 release `01:41:E1:EA:CA:BD:68:40:3F:9F:80:D2:BB:11:89:25:E1:A6:AB:42`) terpasang di Samsung SM_A566B. Login Google test user berhasil (`POST /api/auth/google` 200), logout kembali ke tamu, sesi invalid (401 → tamu baru) tanpa crash, tamu/Google persisten setelah cold start, edit nama auto-save, switch Getaran tersimpan setelah restart, dialog keluar ditutup Back tanpa aksi, room create/join, `room_exists`, nama ganda, kode salah, ruang tunggu, `room_full`, Siap/Batal Siap, hitung mundur 3 pemain, jeda saat Batal Siap dan pemain ke-4 bergabung, mulai ulang, auto-start. Sesi uji 3–4 pemain memakai 1 perangkat + sesi tamu/SSE independen karena emulator tidak dapat dipakai di mesin ini; gameplay Meja tetap M11. Tile `Bermain Publik` statis dipertahankan sesuai arahan chat pemilik terbaru (tercatat di `DECISIONS.md`). |
| M11 — Meja v0.5 + Turunkan langsung + Sheet Susun + timer/bot/reconnect | Belum mulai | Meja v0.5, Jago manual, Sheet Susun, `lay_down`, timeout, bot, overlay ambil alih, reconnect. |
| M12 — Hasil + riwayat + Lawan AI + polish/a11y + rilis APK + deploy | Belum mulai | Hasil dua tab, riwayat ber-pemenang, AI Easy lokal, polish aksesibilitas, APK GitHub Release, verifikasi deploy. |
