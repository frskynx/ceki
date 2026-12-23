# AGENTS.md

Aturan kerja untuk agent yang membangun Ceki v2. Baca file ini di awal setiap sesi.

## Proyek

Ceki v2 adalah game kartu 3–4 pemain untuk Android: aplikasi React Native + Expo (APK sideload lewat GitHub Releases), server Fastify 5 + Node 24 LTS di Oracle Cloud Always Free ARM VM (fallback GCP e2-micro), SQLite lokal `node:sqlite` mode WAL, realtime SSE, budget 0. Online memakai Google OAuth/OIDC; tamu hanya untuk Lawan AI dan Custom Room. Aturan permainan tanpa host ada di `RULES_V2.md`. Branch `mobile` adalah produk v2 yang aktif; web v1 dipertahankan di branch `web-v1` dan tag `v1.0-web`.

## Dokumen, urutan wewenang, dan kepemilikan

Awal sesi: baca `AGENTS.md`, `PROGRESS.md`, `DECISIONS.md`, `CHANGES.md`, lalu `RULES_V2.md` dan bagian `docs/mobile/` serta `PRD.md` yang relevan dengan milestone. Jangan mengandalkan ingatan sesi lain.

Jika ada konflik, urutan wewenang: **`RULES_V2.md` > `docs/mobile/DESIGN.md`, `FLOWS.md`, `ARCHITECTURE.md` > `PRD.md` > `STYLE.md` > `AGENTS.md`**. `docs/mobile/EXPERIMENTS.md` mencatat fitur yang ditunda dan tidak boleh dibangun. `docs/mobile/UI_GAPS.md` mencatat UI baru yang belum ada di FigCraft; UI tersebut wajib mengikuti `STYLE.md` dan token. `DESIGN_MOBILE.md` adalah pointer ke dokumen aktif dan arsip penuh `design/arsip/DESIGN_MOBILE_v0.5.md`, bukan sumber utama. `WORKFLOW.md` adalah panduan pemilik warisan web v1.

| File | Isi | Siapa yang boleh mengubah |
|---|---|---|
| `RULES_V2.md` | Aturan domain tanpa host | Hanya pemilik |
| `PRD.md` | Produk dan milestone v2 | Hanya pemilik |
| `STYLE.md` | Batas visual mobile | Hanya pemilik |
| `AGENTS.md` | Cara kerja (file ini) | Hanya pemilik |
| `docs/mobile/*.md` | DESIGN, FLOWS, ARCHITECTURE, STACK, UI_GAPS, EXPERIMENTS | Pemilik (atau agent desain dalam sesi perubahan) |
| `CHANGES.md` | Perubahan permintaan pemilik | Pemilik; agent hanya di sesi perubahan |
| `DECISIONS.md` | Keputusan teknis/kecil agent | Agent |
| `PROGRESS.md` | Status milestone | Agent |
| `DESIGN_MOBILE.md` | Indeks/pointer desain (arsip penuh ada di `design/arsip/DESIGN_MOBILE_v0.5.md`) | Baca saja |

- Jangan mengedit file milik pemilik atau `docs/mobile/` di sesi implementasi. Jika ada yang salah atau kurang, tulis usulan di laporan akhir.
- Sesi perubahan dokumen tidak menulis kode. Perubahan masuk lewat `CHANGES.md` dan persetujuan pemilik.

## Struktur repo (target v2)

- `packages/engine` — aturan inti murni tanpa dependensi UI/IO, reducer, view, RNG.
- `packages/shared` — tipe dan kontrak yang dipakai bersama engine, server, dan mobile.
- `apps/server` — Fastify 5, SQLite, SSE, auth Google, riwayat online.
- `apps/mobile` — React Native + Expo Router, token, i18n, layar, AI lokal.
- `docs/mobile` — spesifikasi mobile (DESIGN, FLOWS, ARCHITECTURE, STACK, UI_GAPS, EXPERIMENTS).
- `design` — `ceki-mobile.figcraft`, font, dan arsip desain.
- `fixtures` — fixture deterministik untuk test.

Struktur ini adalah target. Sampai M8 selesai, sisa kode web v1 di repo bukan acuan arsitektur dan tidak boleh diperluas.

## Command

Jalankan dari root repo. Script pasti ditetapkan di M8; targetnya:

- `npm install` — pasang dependensi workspace.
- `npm run dev:server` — server Fastify + SSE di `http://127.0.0.1:8787` dengan hot reload.
- `npm run dev:mobile` — Expo dev server untuk aplikasi Android.
- `npm test` — semua test (unit, integrasi, simulasi, smoke, pemeriksaan offline).
- `npm run typecheck` — `tsc --noEmit` untuk semua workspace.
- `npm run lint` — ESLint.
- `npm run build:apk` — build APK release; CI GitHub Actions mengunggahnya ke GitHub Releases.

Sebuah milestone tidak boleh dilaporkan selesai sebelum `typecheck`, `lint`, dan `test` lulus dan kamu benar-benar menjalankannya pada sesi itu. Jangan melonggarkan, menghapus, atau melewati test agar hijau; test yang salah diperbaiki dengan penjelasan di laporan.

## Cara kerja

1. **Satu milestone per sesi** (M8–M12 sesuai PRD). Jangan mulai milestone berikutnya; berhenti dan lapor di akhir.
2. Kerjakan hanya yang tertulis. Non-goals, fitur yang ditunda (`CHANGES.md` C5, `EXPERIMENTS.md`), dan "Nanti" jangan dibangun, jangan ditambah bonus, dan jangan diberi placeholder UI.
3. Jika dokumen diam soal sesuatu: pilih opsi paling sederhana yang tidak melanggar dokumen, lalu tulis satu baris di `DECISIONS.md` (tanggal, keputusan, alasan singkat).
4. **Berhenti dan tanya** (jangan memutuskan sendiri) jika:
   - dua bagian dokumen saling bertentangan;
   - keputusanmu mengubah format file game/event log/SQLite, skema event log, aturan domain inti, atau kontrak API;
   - kriteria selesai milestone tidak bisa dipenuhi dengan stack yang ditetapkan.
5. Jangan menambah dependensi tanpa alasan kuat. Jika menambah, catat di `DECISIONS.md` apa dan kenapa.
6. Keputusan besar (stack, hosting, auth, perubahan aturan) dicatat sebagai ADR bertanggal di `DECISIONS.md`.

## Konvensi kode

- TypeScript strict, tanpa `any`.
- Nama kode, komentar, dan commit dalam bahasa Inggris. Semua teks UI berbahasa Indonesia dan dikumpulkan di `apps/mobile/src/i18n/id.ts`, bukan tersebar di komponen.
- Logika inti hidup di `packages/engine` sebagai modul murni tanpa dependensi UI/IO dan harus punya test sebelum UI memakainya.
- Semua angka aturan (target skor, batas Hand, tabel poin, penalti, timeout, panjang kode) hanya ada di `packages/engine/src/constants.ts` dan masuk ke engine lewat objek `rules`. Tidak ada angka aturan di tempat lain.
- State game, skor, status Ceki, Trap, Overtaken, akhir match, dan riwayat selalu diturunkan dari event log lewat reducer murni. Skor tidak pernah disimpan sebagai total.
- Kartu selalu berupa id kanonik (`10h`, `Kd`) dan masuk lewat `parseCard`. Tidak ada perbandingan string kartu mentah.
- Informasi tersembunyi (Hand pemain lain sebelum match berakhir, urutan Deck, himpunan kartu dicari pemain Ceki, pasangan Jago, Combo Sementara, token sesi, kunci host, kode takeover) tidak pernah dikirim ke klien yang salah. Semua view dibuat lewat satu fungsi di `packages/engine/src/views.ts`; metadata privat hanya untuk pemiliknya.
- Pengocokan deck memakai `crypto.randomInt`. `Math.random` dilarang di `packages/engine` dan `apps/server`.
- SQLite memakai WAL dan transaksi; penulisan file harus atomik (tulis sementara lalu rename).
- Tidak ada request jaringan keluar saat runtime kecuali verifikasi Google OAuth/OIDC di server dan alur login Google di aplikasi. Font dan aset dibundel lokal.
- Visual mengikuti `STYLE.md`. Warna, spasi, radius, ukuran teks, dan durasi hanya lewat `apps/mobile/src/theme/tokens.ts`, bukan nilai mentah di komponen.
- Komponen dan file dijaga kecil. Pecah jika satu file memuat lebih dari satu tanggung jawab.

## Keamanan dan data

- **Test tidak boleh menyentuh direktori data asli.** Test memakai direktori sementara.
- Jangan menghapus, menimpa, atau memigrasi isi direktori data di luar fitur yang diminta PRD.
- Jangan commit isi direktori data, file rahasia, atau keystore. Rahasia hanya di environment/GitHub Secrets; APK release ada di GitHub Releases.
- Server bind ke `127.0.0.1:8787`. HTTPS publik lewat Cloudflare Tunnel atau Caddy di luar aplikasi; jangan bind wildcard.
- Sesi disimpan di `expo-secure-store`; verifikasi Google ID token/JWKS dilakukan di server.
- Jangan menjalankan perintah destruktif (`rm -rf` di luar direktori build/temp, `git reset --hard`, `git push --force`, mengubah history). Jangan `git push`.

## Git

- Branch `web-v1` dan tag `v1.0-web` dipertahankan; branch `mobile` adalah produk v2 yang aktif.
- Satu commit di akhir milestone yang lulus dengan pesan `M<n>: <ringkasan>`. Commit tambahan di tengah milestone boleh selama build tidak rusak.
- Jangan commit isi direktori data kecuali fixture di `fixtures/`.

## Laporan akhir milestone

Tulis singkat dengan urutan ini:

1. **Selesai:** apa yang kini berfungsi, mengacu ke kriteria selesai milestone di PRD.
2. **Diverifikasi:** command yang kamu jalankan dan hasilnya. Sebutkan jelas bagian yang **tidak** sempat atau tidak bisa diverifikasi (misalnya tampilan di perangkat Android). Jangan menyatakan "sudah dites" jika tidak dijalankan.
3. **Keputusan baru:** isi tambahan `DECISIONS.md` pada sesi ini.
4. **Usulan perubahan dokumen:** jika ada.
5. **Cara cek manual:** 3 sampai 5 langkah singkat agar pemilik bisa memastikan sendiri.

Perbarui `PROGRESS.md` (status milestone dan catatan satu-dua baris) sebelum menulis laporan.
