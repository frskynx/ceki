# ARCHITECTURE.md — Ceki v2

Status: berlaku untuk branch `mobile` (2026-12-23). Dokumen ini teknis; tidak mengubah aturan main.
Wewenang saat konflik: keputusan chat pemilik terbaru > `RULES_V2.md` > `docs/mobile/{DESIGN,FLOWS,ARCHITECTURE}.md` > `PRD.md` > `STYLE.md` > `AGENTS.md`.
`RULES_V2.md` menang untuk aturan permainan dan siklus room; `PRD.md` menang untuk acceptance produk yang belum diganti aturan/desain baru.

## 1. Keputusan arsitektur

### 1.1 Produk dan aturan
- Ceki v2 adalah game kartu 3–4 pemain Android. Aturan hostless sepenuhnya mengikuti `RULES_V2.md`: tidak ada host; room dibuat/digabung dengan kode 4 karakter; match mulai otomatis setelah semua pemain siap (minimal 3 pemain, hitung mundur 5 detik dipertahankan dari desain); tombol hasil berlabel **Siap Lanjut**; timer giliran 90 detik; aksi otomatis saat timeout; bot menggantikan kursi setelah timeout saat terputus; overlay ambil alih 4 karakter; room dibakar saat semua kursi bot; tidak ada kick, lepas/klaim kursi, cancel, atau timeout ruang tunggu/hasil.
- Amandemen aturan yang berlaku: action `lay_down` membawa satu `group` kartu (minimal 3, Seri/Reel valid; 4 Ace selalu boleh; Reel lain butuh Seri aktif) dari Hand ke Table final kapan pun selama match aktif kecuali saat pemain itu di fase `arrange` miliknya sendiri; event `laid_down`; turn/fase/timer tidak berubah; Ceki dihitung ulang; tanpa Trap/Explosion; tidak memicu Ceki win otomatis atau akhir match; kartu yang diturunkan tidak bisa menjadi Jago. Pemicu Deck habis adalah `draw_deck` kartu terakhir dan match berakhir setelah Discard turn itu dengan urutan Explosion → Ceki win → Deck habis (tanpa cek di awal turn berikutnya). `draw_discard` membawa `{target, jago:[2]}` dengan sumber Hand saat Draw setelah `lay_down`, dan metadata privat `turn.draw`; Combo Sementara (pending) hanya milik sendiri sampai Discard; riwayat berasal dari event log, bukan total tersimpan.
- Mode latihan Lawan AI berjalan lokal di perangkat memakai engine murni: hanya Easy, boleh tamu, tanpa timer 90 detik dan tanpa timeout auto-actions/room, riwayat lokal. Bot Easy latihan mengikuti `FLOWS §7` dan terpisah dari bot pengganti kursi di server (`RULES_V2 §4`).
- Riwayat: custom room disimpan server untuk identitas Google maupun tamu (tamu terikat guest id persisten); Lawan AI disimpan lokal; UI menggabungkan keduanya untuk identitas aktif; tidak ada merge tamu→Google; data tamu hilang bila secure storage dihapus; hanya game dengan pemenang sampai total ≥100; daftar menampilkan posisi akhir, co-players, tanggal, sumber; detail berisi skor per match; semuanya diturunkan dari event log; tanpa rank/Elo.
- Ditunda/eksperimental dan tidak boleh dibangun (daftar lengkap di `docs/mobile/EXPERIMENTS.md`): Banding, Deck reveal / tab Discard & Deck, auto-sort, audio, rank/Elo, AI Normal/Hard, public Online, multi-room >1, chat/penonton, replay, aturan dapat dikonfigurasi, pemilih bahasa, riwayat dummy, merge tamu ke Google.

### 1.2 Repo, stack, dan distribusi
- Monorepo di branch `mobile`: `packages/engine`, `packages/shared`, `apps/server`, `apps/mobile`, `docs/mobile`, `design`, `fixtures`, `scripts`. Web v1 dipertahankan di branch `web-v1` dan tag `v1.0-web`; kode web lama di `src/` tidak diperluas.
- Klien: React Native + Expo (SDK stabil terbaru, SDK 59 per 2026-12-16), Expo Router, TypeScript strict, CNG tanpa `android/`/`ios/` yang dikomit; React Native StyleSheet + modul token `apps/mobile/src/theme/tokens.ts`; font Lilita One, Nunito, JetBrains Mono dibundel lokal; `react-native-gesture-handler`, `react-native-reanimated`, `expo-haptics`, `expo-font`, `expo-secure-store`, `react-native-sse`; test Jest + React Native Testing Library; tanpa Tailwind/NativeWind, tanpa WebView.
- Distribusi: APK release Android dibangun GitHub Actions, dilampirkan ke GitHub Release, dipasang sideload; keystore hanya di GitHub Secrets; `versionCode` selalu naik; tanpa Play Store/iOS.
- Server: Fastify 5 + TypeScript di Node 24 LTS; `node:sqlite` (stabil sejak Node 24.2) dengan file lokal, WAL, transaksi; tanpa managed DB; SSE server→klien + POST JSON klien→server; maksimal satu room aktif global (membuat room saat ada room aktif gagal `room_exists`); bind `127.0.0.1:8787`.
- Hosting: Oracle Cloud Always Free ARM VM (Ampere A1: 1.500 OCPU-hours + 9.000 GB-hours/bulan ≈ 2 OCPU/12 GB kontinu untuk 1–2 VM; 200 GB block storage total; 10 TB egress/bulan; verifikasi kartu; batas kapasitas), Ubuntu LTS, systemd, HTTPS lewat Cloudflare Tunnel atau Caddy + domain yang sudah ada. Fallback Google Cloud e2-micro Always Free (region US, 1 GB RAM, egress ketat). Biaya bulanan nol; APK tidak pernah dilayani dari VM, selalu dari GitHub Releases.
- Aturan jaringan keluar diperbarui: server hanya boleh menghubungi endpoint verifikasi Google OAuth/OIDC; klien hanya ke API Ceki dan alur login Google; tanpa analytics/telemetry; font dan aset lokal.

### 1.3 Identitas
- Tabel `users` mendukung `google` dan `guest`; ada `sessions`; tamu punya identitas persisten. Login Google melakukan auto-register saat pertama masuk.
- Google boleh Custom Room + riwayat (Online publik ditunda); tamu hanya Lawan AI + Custom Room dan melihat riwayat identitas tamunya sendiri. Tidak ada merge tamu→Google di v1.
- Sesi memakai bearer token di `expo-secure-store`; server menyimpan hash token. Verifikasi Google ID token/JWKS dilakukan di server.

## 2. Riset dan referensi

- Oracle Cloud Free Tier — https://www.oracle.com/cloud/free/ (dan halaman Always Free Resources) untuk batas A1, storage, egress, verifikasi kartu, dan kapasitas.
- Expo SDK 59 docs — https://docs.expo.dev/versions/v59.0.0/ (SDK stabil per 2026-12-16) untuk Expo Router, CNG/prebuild, expo-secure-store, expo-font, dan konfigurasi Android.
- Node.js 24 `node:sqlite` — https://nodejs.org/api/sqlite.html (stabil sejak 24.2) untuk API `DatabaseSync`, WAL, transaksi, dan pragma.
- `react-native-sse` — https://www.npmjs.com/package/react-native-sse untuk klien SSE dengan header kustom di React Native.
- skills.sh — `vercel-labs/agent-skills@vercel-react-native-skills` dan `expo/skills` (`building-native-ui`, `native-data-fetching`) ditinjau sebagai panduan saja, bukan dependensi proyek.
- Fastify 5 — https://fastify.dev/docs/latest/ untuk `inject`, hook, validasi, dan streaming SSE.
- SQLite WAL — https://sqlite.org/wal.html untuk konkurensi baca/tulis dan pemulihan transaksi.

## 3. Struktur repo dan batas paket

```text
packages/
  engine/src/   constants.ts types.ts cards.ts combos.ts jago.ts ceki.ts grouping.ts
                scoring.ts match.ts game.ts reducer.ts views.ts bot-policy.ts
  shared/src/   api.ts errors.ts view-transport.ts
apps/
  server/src/   main.ts app.ts auth.ts rooms.ts lobby.ts timer.ts bot.ts takeover.ts
                store.ts history.ts views.ts sse.ts
  mobile/       app/ (Expo Router), src/{api,sse,state,storage,game,features,components,theme,i18n}
                assets/fonts/
docs/mobile/    README.md ARCHITECTURE.md STACK.md DESIGN.md FLOWS.md EXPERIMENTS.md UI_GAPS.md
design/         ceki-mobile.figcraft, arsip/, fonts/
fixtures/       fixture deterministik
scripts/        check-offline, smoke, helper build/deploy
```

- `packages/engine` murni: tanpa dependensi UI/IO, tanpa impor server, React Native, `node:fs`, `node:http`, `node:sqlite`, atau `node:crypto`. Semua angka aturan hanya di `constants.ts` (termasuk `TURN_TIMEOUT_MS`, `TAKEOVER_CODE_LENGTH`, `ROOM_CODE_LENGTH`) dan masuk lewat objek `rules`. State/skor/Ceki/Trap/Overtaken/akhir match diturunkan dari event log lewat reducer murni. `views.ts` adalah satu-satunya fungsi pembentuk view; `bot-policy.ts` menyediakan helper kebijakan murni yang menerima state + RNG.
- `packages/shared` berisi DTO API, kode error, dan tipe transport view; boleh mengimpor tipe dari engine (`import type`) tanpa runtime Node/RN. Tidak menyimpan aturan atau angka domain.
- `apps/server` mengimpor engine + shared + Fastify/Node. Tidak mengimpor React Native. Semua akses jaringan keluar lewat modul auth (Google) dengan allowlist.
- `apps/mobile` mengimpor engine + shared + Expo/RN. Tidak mengimpor server atau modul Node. Latihan AI lokal memakai reducer/engine langsung, bukan modul bot server.
- Larangan lint: `Math.random` di engine/server/latihan lokal; impor terlarang engine; impor dalam lintas paket hanya lewat export paket. RNG selalu diinjeksi agar test deterministik; server memakai `crypto.randomInt` untuk shuffle/buang acak/kode.
- `fixtures/` dipakai bersama test; `design/` sumber FigCraft dan font; `docs/mobile` spesifikasi aktif.

## 4. Server

### 4.1 Modul dan tanggung jawab

| Modul | Tanggung jawab |
|---|---|
| `main.ts` | Baca env, buka SQLite, jalankan migrasi, pulihkan room/game aktif, mulai scheduler, listen `CEKI_BIND_HOST` (default `127.0.0.1`) port 8787, graceful shutdown. |
| `app.ts` | Instance Fastify, plugin, hook auth bearer, validasi body, batas ukuran, error envelope `{error:{code}}`, registrasi route API dan SSE. Tidak menyajikan klien web. |
| `auth.ts` | Verifikasi Google ID token (signature, issuer, audience, expiry) via JWKS ter-cache; auto-register; pembuatan tamu; issue/revoke sesi; hash token; `me`; edit nama profil (`PATCH /api/auth/me`). |
| `rooms.ts` | Room aktif tunggal, kode 4 karakter huruf kapital/angka (CSPRNG), membership/kursi, `ready`, keluar room, validasi nama/kode. |
| `lobby.ts` | State machine `waiting → countdown → playing → results`; hitung mundur 5 detik berbasis deadline server; jeda saat pemain ke-4 masuk; `Siap Lanjut`; room burn saat semua kursi bot. |
| `timer.ts` | Scheduler timer giliran 90 detik; deadline absolut; eksekusi aksi timeout otomatis; serialisasi per room; pemulihan setelah restart. |
| `bot.ts` | Orkestrasi bot pengganti kursi: hanya `draw_deck` + buang acak; tidak pernah memilih dari Discard atas inisiatif sendiri; tidak punya jalur kemenangan otomatis; memakai helper murni engine. |
| `takeover.ts` | Tantangan 4 karakter (huruf kapital + angka) per kursi yang dikendalikan bot; verifikasi; serah kendali ke manusia; timer normal kembali. |
| `store.ts` | Koneksi `node:sqlite`, WAL, pragma, migrasi, transaksi, repository users/sessions/rooms/games/events, hook backup. |
| `history.ts` | Query game selesai milik user; replay event log + reducer untuk daftar/detail; tanpa total/winner tersimpan; tanpa rank/Elo. |
| `views.ts` | Adaptor server yang memanggil `buildView` engine dengan konteks viewer: koneksi, controller, deadline, takeover challenge, countdown. |
| `sse.ts` | Registry koneksi SSE per sesi/user, heartbeat, kirim snapshot view penuh, backpressure, batas koneksi, cleanup. |

### 4.2 Alur request

1. **Auth:** klien memperoleh ID token Google dari alur login sistem, mengirim `POST /api/auth/google`; server memverifikasi, upsert user, membuat bearer token, mengembalikan token + profil. Tamu memanggil `POST /api/auth/guest`; token disimpan di SecureStore. Saat cold start, `GET /api/auth/me` memulihkan sesi. Edit nama profil memakai `PATCH /api/auth/me`; hanya `users.display_name` yang diperbarui, snapshot nama di `game_players`/`room_seats` yang sudah ada tidak diubah, nama baru dipakai untuk room/game berikutnya.
2. **Buat/gabung room:** `POST /api/rooms/create` membuat room dan kursi pembuat; gagal `room_exists` bila ada room aktif global lain dan `already_in_room` bila pemanggil sudah duduk; room hanya bisa dibuat setelah room sebelumnya berakhir. `POST /api/rooms/join` mengisi kursi; keduanya langsung membuka SSE. `POST /api/rooms/ready` mengubah kesiapan; `POST /api/rooms/leave` mengeluarkan dari room saat menunggu/hasil.
3. **Mulai otomatis:** bila ≥3 kursi dan semua siap, server menetapkan deadline hitung mundur +5 detik. Pemain ke-4 yang masuk, `Batal Siap`, pemain terputus, atau pemain keluar menjeda/menghentikan hitung mundur; hitung mundur dimulai lagi dari 5 detik setelah semua kursi terisi 3–4, siap, dan terhubung. Saat deadline tiba, server membuat `match_started` dan menjadwalkan timer giliran pertama; countdown tidak memakai timer klien.
4. **Aksi giliran:** `POST /api/game/action` melewati auth sesi → cek kursi/turn/fase (kecuali `lay_down` yang boleh di luar giliran, tetapi ditolak saat pemain di fase `arrange` sendiri) → engine memvalidasi dan menghasilkan event (`drew_from_deck`, `drew_from_discard`, `table_set`, `discarded`, `laid_down`) → event + perubahan status room ditulis dalam satu transaksi → scheduler diperbarui → view baru dikirim ke semua koneksi SSE.
5. **Timeout:** scheduler memicu aksi otomatis sesuai `RULES_V2` 3.2: fase draw tanpa ambil → ambil Deck lalu buang kartu acak; sudah ambil Deck → buang kartu acak; sudah ambil Discard (fase arrange) → buka Jago + target dari `turn.draw` sebagai combo final, batalkan pending lain (kartu kembali ke Hand), biarkan sisa Hand, lalu buang kartu acak. Setelah langkah otomatis, pengecekan match memakai urutan Explosion → Ceki win → Deck habis. Setelah timeout saat terputus, kursi menjadi bot untuk giliran berikutnya tanpa timer sampai takeover.
6. **Reconnect/takeover:** koneksi SSE baru menerima view penuh. Bila kursi sedang dikendalikan bot, view privat menampilkan tantangan; `POST /api/game/takeover` memverifikasi kode 4 karakter, mengembalikan kendali, dan memberi timer 90 detik pada giliran aktif bila giliran kursi itu sedang berjalan.
7. **Akhir match / hasil:** match berakhir Ceki win, Explosion, atau Deck habis. Layar hasil menampilkan `Siap Lanjut` (`POST /api/game/ready-next`); bila semua manusia siap, server memulai match berikutnya. Jika pemain sudah menekan siap lalu terputus sebelum match mulai, match tetap dimulai dan kursinya mengikuti aturan timer/bot. Bila total pemenang ≥100 setelah Overtaken, game selesai dan masuk katalog riwayat; tidak ada `Siap Lanjut`; room berakhir dan slot room aktif dilepas.
8. **Keluar/burn:** saat match aktif, keluar hanya menutup kehadiran (kursi tidak dilepas; aturan timer/bot berlaku); keluar saat menunggu menghapus kursi dan room kosong berakhir. Bila semua kursi bot, room dibakar: game dihentikan, room tidak dapat dilanjutkan, slot room aktif dilepas, dan tidak masuk riwayat pemenang.
9. **Riwayat:** `GET /api/history` dan `GET /api/history/:gameId` memfilter game `finished` milik user lalu menurunkan ringkasan dari event log. Latihan AI tidak memanggil endpoint ini; riwayatnya lokal.

### 4.3 Pemulihan setelah restart

- On startup, `store` membuka SQLite WAL dan menerapkan migrasi; room/game aktif dimuat. Event log game diputar ulang lewat reducer murni untuk membangun state; status room, kursi, `ready`/`readyNext`, dan controller bot dibaca dari database.
- Deadline timer diturunkan dari timestamp event giliran aktif + 90 detik. Jika sudah lewat saat downtime, server menjalankan resolusi timeout tepat satu kali secara idempoten (guard urutan event/transaksi). Tidak ada event duplikat.
- Semua koneksi SSE hilang saat restart; pemain dianggap terputus sampai reconnect. Kursi yang sudah ditandai bot tetap bot; kursi manusia yang terputus mengikuti timer 90 detik lalu bot.
- Hitung mundur lobby memakai deadline tersimpan; bila sudah lewat saat restart, match dimulai. Transaksi SQLite yang terputus di-rollback; WAL memulihkan commit yang selesai.
- Jika replay menemukan log tidak valid/rusak, server menolak memuat room/game tersebut, mencatat error, dan tidak menimpa event log; room bermasalah ditutup tanpa menghentikan data lain.
- Sesi tersimpan di database sehingga bearer token lama tetap valid setelah restart. Riwayat tidak perlu dibangun ulang saat startup; dihitung saat diminta.

## 5. API v2

Semua endpoint di bawah `/api`, JSON, body dibatasi `BODY_LIMIT_BYTES`. Respons sukses `200 { ok: true, ... }`; error `4xx { error: { code } }`. Auth memakai `Authorization: Bearer <token>`; SSE juga memakai header yang sama. Nama field DTO boleh dirapikan saat M8 dengan catatan di `DECISIONS.md`.

### 5.1 Endpoint

| Metode dan path | Auth | Body | Respons / efek |
|---|---|---|---|
| `POST /api/auth/google` | publik | `{ idToken }` | `{ ok:true, token, user }`; verifikasi Google, auto-register, sesi baru. |
| `POST /api/auth/guest` | publik | `{ name? }` | `{ ok:true, token, user:{ kind:"guest", guestId, ... } }`; tamu persisten. |
| `GET /api/auth/me` | bearer | - | `{ ok:true, user }`; sesi masih valid. |
| `PATCH /api/auth/me` | bearer (Google/tamu) | `{ displayName }` | `{ ok:true, user }`; validasi nama sama (`invalid_name`, `name_taken`); hanya `users.display_name`; snapshot `game_players`/`room_seats` lama tetap. |
| `POST /api/auth/logout` | bearer | - | `{ ok:true }`; revoke sesi. |
| `POST /api/rooms/create` | bearer (Google/tamu) | `{ name? }` | `{ ok:true, roomCode }`; maksimal 1 room aktif global; gagal `room_exists` bila ada room aktif lain dan `already_in_room` bila sudah duduk. |
| `POST /api/rooms/join` | bearer (Google/tamu) | `{ code, name? }` | `{ ok:true, roomCode }`; kode 4 karakter uppercase; gagal `room_not_found`, `invalid_room_code`, `room_full`, `game_in_progress`, `name_taken`. |
| `POST /api/rooms/leave` | bearer | - | `{ ok:true }`; keluar room saat menunggu/hasil (room kosong berakhir); saat match aktif hanya menutup kehadiran. |
| `POST /api/rooms/ready` | bearer kursi | `{ ready: boolean }` | `{ ok:true }`; hanya saat menunggu; memicu/menjeda hitung mundur. |
| `POST /api/game/action` | bearer kursi | action (tabel 5.2) | `{ ok:true }`; validasi engine, append event, update view via SSE. |
| `POST /api/game/takeover` | bearer kursi bot | `{ code }` | `{ ok:true }`; kode 4 karakter; kendali kembali ke manusia. |
| `POST /api/game/ready-next` | bearer kursi hasil | `{ ready: true }` | `{ ok:true }`; idempoten; match berikutnya mulai saat semua manusia siap. |
| `GET /api/history` | bearer | query `cursor?`, `limit?` | `{ ok:true, items }`; hanya game selesai dengan pemenang ≥100; milik user; item memuat posisi akhir, co-players, tanggal, sumber. |
| `GET /api/history/:gameId` | bearer | - | `{ ok:true, game }`; hanya peserta; detail berisi skor per match, diturunkan dari event log. |
| `GET /api/events` | bearer | - | SSE `text/event-stream`; snapshot view penuh saat connect dan setiap perubahan. |
| `GET /api/health` | publik | - | `{ ok:true }`; liveness/DB check untuk systemd/proxy/CI. |

Contoh error: `403 {"error":{"code":"not_your_turn"}}`. Contoh sukses: `200 {"ok":true}`. SSE mengirim `id: <revisi>`, `event: state`, lalu JSON view; heartbeat berupa komentar `: ping`.

### 5.2 Action `POST /api/game/action`

| `type` | Body | Event engine | Catatan |
|---|---|---|---|
| `draw_deck` | `{ type:"draw_deck" }` | `drew_from_deck` | Fase `draw`; Deck tidak kosong. |
| `draw_discard` | `{ type:"draw_discard", target, jago:[CardId, CardId] }` | `drew_from_discard` (menyimpan `jago`) | Fase `draw`; server memvalidasi Jago manual terhadap Hand saat Draw (setelah `lay_down`); metadata `turn.draw = {kind:"discard", target, jago, above}` privat untuk pemilik. |
| `table_set` | `{ type:"table_set", groups: CardId[][] }` | `table_set` | Fase `arrange`; pending hanya milik sendiri sampai Discard. |
| `discard` | `{ type:"discard", card: CardId }` | `discarded` | Fase `arrange`; cek lock 6.5; finalisasi pending; urutan Explosion → Ceki win → Deck habis; Deck habis dipicu jika `draw_deck` turn itu mengambil kartu terakhir. |
| `lay_down` | `{ type:"lay_down", group: CardId[] }` | `laid_down` | Satu group minimal 3 kartu dari Hand sendiri yang membentuk Seri/Reel valid; boleh kapan pun selama match aktif termasuk di luar giliran sendiri dan fase `draw` sendiri, kecuali fase `arrange` sendiri; Reel butuh Seri aktif (4 Ace selalu); pindah ke Table final; turn/fase/timer tidak berubah; Ceki dihitung ulang; tanpa Trap/Explosion; tidak memicu Ceki win otomatis atau akhir match; kartu tidak bisa menjadi Jago. |

### 5.3 Kode error

- **Baru:** `unauthorized`, `session_expired`, `google_auth_failed`, `guest_not_allowed`, `rate_limited`, `invalid_room_code`, `room_not_found`, `already_in_room`, `room_exists`, `not_in_room`, `room_burned`, `ready_next_not_available`, `jago_required`, `jago_invalid`, `takeover_not_available`, `takeover_code_invalid`, `history_not_found`.
- **Dipertahankan (relevan v2):** `invalid_name`, `name_taken`, `room_full`, `game_in_progress`, `bad_request`, `not_your_turn`, `wrong_phase`, `deck_empty`, `too_early`, `no_jago`, `reel_needs_seri`, `unknown_target`, `invalid_card`, `invalid_combo`, `card_not_available`, `lock_violated`, `card_not_in_hand`, `no_card_to_discard`.
- **Dihapus dari API:** `not_host`, `bad_host_key`, `not_all_ready`, `not_in_lobby`, `skip_wrong_phase`, `seat_connected`, `seat_not_released`, `already_seated`, `bad_player_count`. Kode `banding_*` dan `countdown_cancelled` tidak pernah masuk v1 karena fiturnya ditunda.
- `jago_required` = field Jago kosong/kurang dari 2; `jago_invalid` = pasangan yang dipilih tidak melengkapi target; `no_jago` tetap untuk kasus tidak ada pasangan Jago yang valid di Hand saat Draw. `invalid_name` dan `name_taken` juga berlaku untuk `PATCH /api/auth/me`; `room_exists` untuk create saat room aktif global sudah ada.

### 5.4 Endpoint dihapus

`POST /api/host/claim`, `/api/host/skip`, `/api/host/release-seat`, `/api/host/cancel`, `/api/lobby/kick`, `/api/lobby/join`, `/api/lobby/leave`, `/api/lobby/ready`, `/api/game/start`, `/api/game/next-match`, `/api/game/back-to-lobby`, `/api/game/claim-seat`. Tanggung jawabnya digantikan sistem: auto-start, `Siap Lanjut`, timer/bot, takeover, dan `POST /api/rooms/*`.

## 6. Model SSE, view, dan privasi

- Satu room aktif, 3–4 kursi. Setiap perubahan menghasilkan view baru per penonton; SSE mengirim event `state` dengan `id` revisi monoton dan `data` berisi snapshot view penuh. Tidak ada patch delta; reconnect selalu mendapat snapshot lengkap. Heartbeat berupa komentar SSE; tanpa kompresi, `Cache-Control: no-cache, no-transform`, `X-Accel-Buffering: no`.
- View memuat: fase room (`waiting/countdown/playing/results/burned`), kode room untuk anggota, kursi publik (nama, kursi, siap, terhubung, controller `human|bot`), giliran dan fase, `turnDeadlineAt` absolut + `serverTime` untuk koreksi selisih jam klien, Discard publik, jumlah Deck, Table final publik, Hand sendiri, status Ceki/Trap/Overtaken, hasil match setelah selesai, dan countdown deadline untuk lobby.
- **Privasi wajib:** Hand pemain lain sebelum match selesai; urutan Deck (tidak dikirim selama v1; reveal pasca-match ditunda menurut `EXPERIMENTS.md`, hanya jumlah Deck yang tampil); Combo Sementara pemain lain sampai Discard; pasangan Jago; himpunan kartu yang dicari Ceki; `sessionId`; token/hash sesi; kunci host (sudah tidak ada). Metadata `turn.draw` dan tantangan takeover 4 karakter hanya dikirim ke pemilik kursi. Setelah match selesai, Hand semua pemain dibuka di layar Hasil; tab Discard & Deck tetap ditunda.
- `packages/engine/src/views.ts` adalah satu-satunya pembentuk view. Test serialisasi 200+ state acak memastikan tidak ada field rahasia bocor. Server `views.ts` hanya menambahkan konteks runtime yang memang milik viewer.
- Timer bersifat otoritatif di server; klien hanya menampilkan sisa waktu dari deadline. Reconnect setelah jeda memperbarui deadline dari view, bukan menghitung mundur lokal.

## 7. Penyimpanan SQLite

File: `DATA_DIR/ceki.sqlite3` (default produksi `/var/lib/ceki`). Mode WAL, `foreign_keys=ON`, `busy_timeout`, `synchronous=FULL` untuk durability tanpa biaya tambahan.

- `schema_migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)`.
- `users(id TEXT PK, kind TEXT CHECK(kind IN ('google','guest')), google_sub TEXT UNIQUE, guest_id TEXT UNIQUE, display_name TEXT NOT NULL, email TEXT, avatar_url TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`; constraint identitas sesuai `kind`.
- `sessions(token_hash TEXT PK, user_id TEXT REFERENCES users(id) ON DELETE CASCADE, created_at TEXT, expires_at TEXT, last_seen_at TEXT, revoked_at TEXT)`.
- `rooms(code TEXT PK, status TEXT CHECK(status IN ('waiting','countdown','playing','results','burned','closed')), active_game_id TEXT, countdown_ends_at TEXT, created_at TEXT, updated_at TEXT)`; partial unique index memastikan hanya satu room aktif (`waiting/countdown/playing/results`).
- `room_seats(room_code TEXT, seat INTEGER 0..3, user_id TEXT, display_name TEXT, ready INTEGER, ready_next INTEGER, controller TEXT CHECK(controller IN ('human','bot')), bot_since TEXT, PRIMARY KEY(room_code, seat), UNIQUE(room_code, user_id))`.
- `games(id TEXT PK, room_code TEXT, status TEXT CHECK(status IN ('active','finished','burned')), schema_version INTEGER, created_at TEXT, ended_at TEXT, event_count INTEGER)`.
- `game_players(game_id TEXT, seat INTEGER, user_id TEXT, display_name TEXT, PRIMARY KEY(game_id, seat))`; snapshot identitas, bukan skor; edit nama profil hanya mengubah `users.display_name` dan tidak mengubah snapshot `game_players`/`room_seats` yang sudah ada.
- `game_events(game_id TEXT, seq INTEGER, at TEXT, type TEXT, event_json TEXT, PRIMARY KEY(game_id, seq))`; sumber kebenaran domain, termasuk `laid_down`, `drew_from_discard` dengan `jago`, dan event akhir match.
- Tidak ada kolom/tabel total skor, peringkat, winner, atau Elo. Riwayat mengambil game `finished` milik user, memutar `game_events` lewat reducer, lalu membentuk daftar/detail. `ended_at`/`created_at` hanya metadata operasional. Game `burned` tidak masuk riwayat pemenang.
- Migrasi: nomor versi di `schema_migrations`, dijalankan dalam transaksi saat startup; backup otomatis sebelum migrasi. Backup rutin memakai `VACUUM INTO` ke direktori backup terpisah dengan retensi terbatas; restore dilakukan manual dengan menghentikan service.
- Setiap aksi menulis event + status room/game + bookkeeping dalam satu transaksi SQLite; kegagalan me-rollback semuanya. Tidak ada penulisan file JSON permainan terpisah.

## 8. Arsitektur mobile

### 8.1 Peta layar Expo Router

```text
app/_layout.tsx            Provider font, SafeArea, GestureHandler, auth restore, SSE lifecycle
app/index.tsx              Intro/Menghubungkan (Lobby 01–03) -> /menu
app/menu.tsx               Menu Utama (Lobby 04–05)
app/auth.tsx               Login Google (browser sistem + PKCE) / profil tamu
app/settings.tsx           Pengaturan (Lobby 06–07), auto-save
app/ai.tsx                 Lawan AI (Lobby 08), pilih 3p/4p + Easy
app/room.tsx               Buat/Gabung Room (Room 01)
app/room/[code]/waiting.tsx Ruang Tunggu 01–03, kode room + Salin, Siap/Batal Siap
app/game/[gameId].tsx      Meja online (Meja v0.5), Sheet Susun, takeover overlay
app/practice/game.tsx      Meja latihan AI lokal (engine murni, tanpa SSE/room/timer)
app/result/[gameId].tsx    Hasil Match (Hasil 01–07), Siap Lanjut
app/history/index.tsx      Riwayat daftar (server + lokal AI)
app/history/[gameId].tsx   Riwayat detail dari event log
components/modals/         TakeoverOverlay, ConfirmDialog, SettingsSheet
```

- Alur: splash → menu → auth (opsional) → room → waiting → game → result; riwayat, pengaturan, latihan AI sebagai cabang. Takeover bukan route terpisah: overlay modal di layar game saat view privat meminta; tidak bisa ditutup sebelum kode benar. Sheet Susun juga modal wajib selesai di layar game, dipulihkan dari `turn.draw` setelah reconnect/restore. Tombol `Turunkan` hanya di Meja (action area di atas Hand tray), bukan Sheet Susun; tampil setelah pemain memilih ≥3 kartu yang membentuk group sah (tanpa pemindaian/petunjuk combo); di Fase Ambil pemilihan boleh >2 kartu; deklarasi Jago `draw_discard` tepat 2 kartu; state `burned` menampilkan notice layar penuh `Room berakhir` lalu kembali ke Menu.
- `apps/mobile/src/api/`: klien HTTP bertipe dari `packages/shared`, header bearer, timeout, pemetaan error ke `id.ts`. POST aksi tidak di-retry buta; reconnect SSE mengirim snapshot. Sesi kedaluwarsa/tidak valid kembali ke keadaan tamu/login tanpa crash dan mempertahankan riwayat lokal. `src/sse/`: `react-native-sse` dengan header Authorization, backoff eksponensial + jitter, reconnect saat AppState active, banner "Terputus, menyambung ulang"; tidak ada permainan online offline.
- Penyimpanan lokal: `expo-secure-store` hanya untuk token sesi server dan token OAuth; AsyncStorage untuk preferensi (getaran/haptic, nama lokal, urutan Hand per game), dan catatan latihan AI lokal berupa event log/derived snapshot berversi. Tidak ada slider audio/musik/SFX, pemilih bahasa, atau riwayat dummy (`EXPERIMENTS.md`). Token tidak pernah masuk AsyncStorage, log, URL, atau view.
- `apps/mobile/src/theme/tokens.ts` memuat warna, spasi, radius, tipografi, bayangan/bevel, durasi gerak dari `docs/mobile/DESIGN.md`; komponen hanya memakai token + StyleSheet. Font Lilita One, Nunito, JetBrains Mono dibundel di `assets/fonts` (lisensi OFL disertakan) dan dimuat `expo-font` sebelum UI tampil. Tidak ada Tailwind/NativeWind.
- `src/i18n/id.ts` memuat semua teks UI dan pemetaan kode error; tidak ada string Indonesia tersebar di komponen. `src/features/` dipecah per layar (lobby, room, game, result, history, settings, ai); `src/components/` berisi atom/komposit kecil (CardFace, CardBack, ActionButton, Badge, SeatTile, DiscardRail, HandTray, SheetSusun, ComboArea, ScoreTable, ConfirmDialog).
- Gestur: `react-native-gesture-handler` + `react-native-reanimated` untuk hold-pilih, drag combo ke Combo Sementara, reorder Hand, drag tile kembali; `expo-haptics` untuk umpan balik ringan mengikuti preferensi. Reduced motion mematikan durasi; tidak ada animasi loop. Aksesibilitas: target ≥44 dp, label/role/state TalkBack, aksi alternatif untuk drag, urutan fokus, kontras AA, status tidak hanya warna, kartu terkecil 42×56 tetap terbaca. Haptic termasuk v2 lewat `expo-haptics`: switch `Getaran` di Pengaturan (default ON) dan haptic ringan pada pemilihan kartu/aksi sesuai token desain; audio ditunda.
- Latihan AI lokal: memakai reducer/engine murni, konfigurasi 3–4 pemain, hanya Easy. Bot lokal adalah kebijakan Easy terpisah dari bot server: hanya `draw_deck` lalu membuang 1 kartu Hand acak; tidak mengambil Discard; tidak pernah `table_set` atau `lay_down`. Tanpa timer, tanpa room, tanpa jaringan; riwayat lokal; RNG diinjeksi (test) dan bukan `Math.random`.

## 9. Deployment

Deploy produksi, rilis APK bertanda tangan di GitHub Releases, dan verifikasi online 3–4 pemain dijalankan pada milestone M13 (CHANGES C6). M12 hanya memakai artifact APK uji dari CI (build branch/`workflow_dispatch`, fallback `http://localhost:8787`) untuk menguji gameplay Lawan AI Easy di perangkat tanpa hosting.

### 9.1 Android release (GitHub Actions)

- Workflow `.github/workflows/android-release.yml` dipicu tag rilis (`v*`) dan `workflow_dispatch`. Langkah: checkout → setup Node 24 → setup Java sesuai SDK 59 → `npm ci` → typecheck/lint/test → `npx expo prebuild --platform android --clean` (CNG, `android/` tidak dikomit) → decode keystore dari secret ke file sementara → Gradle `assembleRelease` dengan `versionCode` naik monoton dan `versionName` dari tag → unggah APK ke GitHub Release → hapus file sementara.
- GitHub Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`; konfigurasi publik aplikasi (mis. ID klien Google) lewat env build, bukan rahasia. Keystore, password, dan APK tidak pernah dikomit. Tidak ada Play Store/iOS.

### 9.2 Server Oracle VM (dan fallback)

1. Buat VM Ampere A1 Always Free dengan Ubuntu LTS; buka hanya SSH + 80/443 (bila Caddy) atau tanpa inbound publik (bila Cloudflare Tunnel); verifikasi kartu tetap diperlukan Oracle meski resource Always Free.
2. Pasang Node 24 LTS, buat user sistem `ceki`, direktori `/opt/ceki` dan `/var/lib/ceki` (pemilik `ceki`), serta file env `/etc/ceki/ceki.env` dengan `NODE_ENV=production`, `PORT=8787`, `CEKI_BIND_HOST=127.0.0.1`, `DATA_DIR=/var/lib/ceki`, `GOOGLE_CLIENT_ID`, dan `GOOGLE_CLIENT_SECRET` hanya bila alur code exchange dipilih (verifikasi ID token/JWKS tidak membutuhkannya).
3. Deploy dari branch `mobile`: `npm ci`, `npm run build`, lalu pasang unit systemd `ceki.service` (`User=ceki`, `WorkingDirectory=/opt/ceki`, `EnvironmentFile=/etc/ceki/ceki.env`, `ExecStart=/usr/bin/node apps/server/dist/main.js`, `Restart=always`). Service bind loopback `127.0.0.1:8787`, bukan wildcard.
4. HTTPS: Caddy reverse proxy `domain -> 127.0.0.1:8787` dengan sertifikat otomatis, atau `cloudflared` tunnel ke `http://127.0.0.1:8787`. Domain yang sudah ada; tidak ada port aplikasi yang diekspos langsung.
5. Backup: systemd timer harian menjalankan `VACUUM INTO` ke direktori backup terpisah dengan retensi; cek ruang disk. Update: `git pull` (branch `mobile`), `npm ci`, `npm run build`, `systemctl restart ceki`, verifikasi health lewat log/SSE.
6. Fallback Google Cloud e2-micro Always Free (US region, 1 GB RAM): langkah systemd/env sama; jaga memori, andalkan Cloudflare Tunnel, dan jangan pernah menyajikan APK dari VM. APK tetap di GitHub Releases.

### 9.3 Tabel biaya

| Komponen | Batas gratis | Biaya/bulan |
|---|---|---|
| Oracle A1 compute | 1.500 OCPU-hours + 9.000 GB-hours (≈2 OCPU/12 GB kontinu) | $0 |
| Block storage | 200 GB total | $0 |
| Egress | 10 TB/bulan | $0 |
| Cloudflare Tunnel / Caddy + domain | Tunnel gratis; domain sudah ada | $0 |
| GitHub Actions + GitHub Releases | Kuota gratis repo/publik | $0 |
| Database | `node:sqlite` lokal, tanpa managed DB | $0 |
| Fallback GCP e2-micro | Always Free (1 GB RAM, egress ketat) | $0 |
| **Total** | | **$0/bulan** |

## 10. Strategi testing

- **Engine (Vitest):** semua aturan `RULES_V2` dan amandemen (`lay_down`, urutan akhir Deck, Jago manual, pending privat, timeout tidak di engine), fixture A–C, simulasi 200+ game 3/4 pemain dengan seed tetap + fake timer/injeksi RNG; invarian 52 kartu, game berakhir, skor dari log sama dengan skor bertahap, view tidak membocorkan.
- **Server (Vitest):** `fastify.inject` untuk auth, room, ready/countdown, action, timeout 90 detik, bot, takeover, ready-next, burn, restart recovery, dan history; semua memakai direktori data sementara dan jam palsu/fake timers. Test SSE membuka koneksi nyata; test recovery mematikan/menyalakan instance dengan DB sementara; test history membandingkan derivasi dengan reducer. Tidak ada test yang menyentuh `data/` asli.
- **Mobile (Jest + RNTL):** unit helper murni (pemetaan error→i18n, model view→UI, urutan Hand, kebijakan AI Easy, serialisasi riwayat lokal, backoff SSE); test komponen RNTL untuk SheetSusun, Hasil Match, TakeoverOverlay, Settings, dan Room; mock fetch/SSE/font. Tidak ada test yang memanggil server sungguhan.
- **Smoke end-to-end:** skrip menjalankan server pada port acak dan direktori data sementara, membuka 3–4 klien HTTP/SSE, memainkan game hingga pemenang dengan deck tersuntik, lalu memeriksa hasil/riwayat.
- **Simulasi & fake timers:** RNG diinjeksi (seeded), waktu dipalsukan; test timer memajukan deadline absolut, bukan `sleep` nyata. Skenario batas: 34 kartu/11 combo, timeout tiap fase, disconnect, reconnect, takeover, pemain ke-4 masuk saat countdown, semua kursi bot.
- **Offline/outbound:** skrip memeriksa bundle mobile tidak memuat URL eksternal selain API terkonfigurasi dan alur login Google; test server memastikan `fetch` hanya ke allowlist Google dan tidak ada egress lain; font/aset lokal.
- **Manual:** APK sideload di perangkat Android portrait (safe area, font, TalkBack, gestur, haptic, background/resume SSE, update APK); opsional alur Maestro untuk smoke UI. Verifikasi tampilan perangkat nyata tetap wajib sebelum rilis.

## 11. Performa, keamanan, dan batas

- Skala: satu room aktif, 3–4 pemain, satu proses server; maksimal 8 koneksi SSE per room (4 pemain + reconnect/duplikat terkendali). Target <500 ms dari POST diterima ke view baru terkirim (target internal <200 ms); replay 10.000 event <1 detik; grouping 9 kartu <50 ms. SSE: satu koneksi per klien dengan batas per sesi/room dan reconnect grace; heartbeat berkala; backpressure dengan menutup koneksi lambat.
- Timer: deadline absolut disimpan/diturunkan dari event; scheduler single-process dengan toleransi eksekusi kecil; klien memakai `serverTime`/`turnDeadlineAt`. Tidak ada timer klien yang mengubah state.
- Kriptografi: shuffle dan pilihan acak server memakai `crypto.randomInt`; token/guest/room/takeover memakai `crypto.randomBytes`/`crypto.randomInt`; `Math.random` dilarang di engine, server, dan latihan lokal. Token sesi di-hash SHA-256 sebelum disimpan dan dibandingkan timing-safe; token mentah hanya di klien SecureStore dan header. Aplikasi lokal memakai adapter CSPRNG platform yang diinjeksi (pilihan teknis M8–M12).
- Validasi: Fastify JSON schema/shape check untuk semua body; `parseCard` untuk semua kartu; nama 1–20 code point tanpa karakter kontrol dan unik tanpa membedakan huruf besar/kecil dalam room; kode room uppercase; batas body; error envelope seragam; tolak aksi/field tak dikenal.
- Tanpa HTML mentah: aplikasi native merender teks lewat `Text`; server hanya JSON/SSE; tidak ada WebView, `dangerouslySetInnerHTML`, atau aset eksternal. CSP tidak relevan untuk native; server tetap mengirim `Cache-Control: no-store` untuk respons API dan SSE.
- Rate limit ringan: endpoint auth/guest per IP, create/join per sesi, action per sesi, SSE per sesi/IP; respons `429 rate_limited`. Tidak ada telemetri/analytics.
- Data: izin file ketat untuk `DATA_DIR` dan backup; WAL + transaksi; backup rutin; rahasia hanya env/GitHub Secrets. Batas engine tetap wasit untuk Hand/Explosion; UI menangani kapasitas 34 kartu/11 combo tanpa mengubah aturan. Riwayat dipaginasi.

## 12. Pilihan teknis yang diserahkan ke M8–M13

Versi patch/range npm (Expo SDK 59, React Native, Expo Router, Fastify, Vitest, Jest, RNTL), library Google Sign-In/JWKS dan TTL cache, nama kolom/index SQLite yang persis, mekanisme migrasi/backup dan retensi, implementasi scheduler/interval/heartbeat/backoff/rate limit, adapter CSPRNG lokal dan kunci/versi AsyncStorage, runner/Java/Gradle/versionCode GitHub Actions, region/image Oracle, pilihan akhir Caddy vs Cloudflare Tunnel, nama unit systemd, serta bentuk DTO riwayat dan paginasi. Pilihan hosting/deploy (region/image Oracle, Caddy vs Cloudflare Tunnel, nama unit systemd) dikonfirmasi pada M13. Semua dicatat di `DECISIONS.md` saat dipilih. Tidak ada pertanyaan produk terbuka: aturan main, timer, bot, takeover, privasi, dan daftar deferred sudah ditetapkan.
