# Progress milestone

## Web v1 (arsip)

M0–M7 selesai dan dibekukan di branch `web-v1` (tag `v1.0-web`). Tidak dikerjakan lagi di branch `mobile`.

| Milestone | Status | Catatan |
|---|---|---|
| M0–M7 — Web v1 | Selesai (arsip) | Scaffold, logika inti, engine, server/ruang tunggu/host/SSE, UI meja, hasil, dan smoke end-to-end lulus di `web-v1`. |

## Mobile v2 (branch `mobile`)

Status: M9 selesai. Monorepo aktif memakai `apps/server`, `packages/shared`, dan `packages/engine`; server Fastify 5 dengan SQLite WAL, Google/tamu, room hostless, timer/bot/takeover, SSE, riwayat, pemulihan restart, dan panduan deploy telah diverifikasi. M10–M12 belum dimulai. Pemecahan dokumen desain ke `docs/mobile/*` dan `PRD.md` v2 tetap menjadi acuan.

| Milestone | Status | Catatan |
|---|---|---|
| M8 — Monorepo + engine v2 murni | Selesai | Workspace `apps/server`/`packages/engine`; Jago manual, pending privat, `lay_down`, deck-end, kebijakan bot; typecheck/lint/build lulus, 153 test lulus termasuk simulasi 200 game 3/4 pemain. |
| M9 — Server v2 + SQLite + auth + room hostless + riwayat | Selesai | Fastify 5/Node 24, SQLite WAL, Google/JWKS + tamu/sesi, room hostless + `Siap Lanjut`, timer/bot/takeover, SSE, riwayat, restart recovery, deploy Oracle/GCP; typecheck/lint/build lulus, 179 test lulus, health check loopback 200. |
| M10 — Mobile shell/auth/menu/room/ruang tunggu/pengaturan | Belum mulai | Expo, auth Google/tamu, menu, Custom Room, ruang tunggu, pengaturan, APK pertama lewat CI. |
| M11 — Meja v0.5 + Turunkan langsung + Sheet Susun + timer/bot/reconnect | Belum mulai | Meja v0.5, Jago manual, Sheet Susun, `lay_down`, timeout, bot, overlay ambil alih, reconnect. |
| M12 — Hasil + riwayat + Lawan AI + polish/a11y + rilis APK + deploy | Belum mulai | Hasil dua tab, riwayat ber-pemenang, AI Easy lokal, polish aksesibilitas, APK GitHub Release, verifikasi deploy. |
