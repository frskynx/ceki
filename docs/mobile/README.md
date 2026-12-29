# docs/mobile — Indeks dan urutan baca

Folder ini memuat spesifikasi produk mobile Ceki v2 (branch `mobile`). Dokumen di sini tidak mengubah aturan main; `RULES_V2.md` tetap sumber aturan domain.

## Urutan baca sesi baru

1. `AGENTS.md` — cara kerja, kepemilikan file, command, larangan.
2. `PROGRESS.md` — status milestone terakhir.
3. `DECISIONS.md` — keputusan teknis yang sudah diambil agent.
4. `CHANGES.md` — perubahan permintaan pemilik (bila ada).
5. `RULES_V2.md` — aturan permainan dan siklus room tanpa host.
6. `docs/mobile/README.md` (file ini), lalu `ARCHITECTURE.md` dan `STACK.md`.
7. Dokumen desain/alur yang relevan: `docs/mobile/DESIGN.md`, `docs/mobile/FLOWS.md`, `docs/mobile/UI_GAPS.md`, `docs/mobile/EXPERIMENTS.md`.
8. Bagian `PRD.md` yang relevan dengan milestone/acceptance.
9. `STYLE.md` untuk batas visual mobile v2 (arah, kepadatan, token, aksesibilitas) yang melengkapi desain.
10. `DESIGN_MOBILE.md` (root) sebagai indeks/pointer desain; arsip penuh v0.1–v0.5 ada di `design/arsip/DESIGN_MOBILE_v0.5.md`.

## Peran dan wewenang dokumen

Urutan wewenang saat ada konflik isi: **keputusan chat pemilik terbaru > `RULES_V2.md` > `docs/mobile/DESIGN.md` / `docs/mobile/FLOWS.md` / `docs/mobile/ARCHITECTURE.md` > `PRD.md` > `STYLE.md` > `AGENTS.md`**.

| Dokumen | Ranah | Cara memakainya |
|---|---|---|
| `RULES_V2.md` | Aturan permainan, giliran, timeout, bot, takeover, siklus room, room burn | Menang atas semua dokumen lain untuk aturan. Jangan diedit agent. |
| `docs/mobile/DESIGN.md` | Spesifikasi visual mobile aktif, komponen, token, aksesibilitas, motion | Acuan tampilan mobile; batas umumnya di `STYLE.md`. Untuk delta yang belum tergambar, `UI_GAPS.md` menang bila bertentangan. |
| `docs/mobile/FLOWS.md` | Alur layar dan interaksi mobile | Acuan navigasi/state UI; tidak boleh melanggar `RULES_V2.md`. |
| `docs/mobile/ARCHITECTURE.md` | Arsitektur teknis: paket, server, API, SSE, SQLite, mobile, deployment, test | Acuan implementasi. Tidak boleh mengubah aturan permainan atau acceptance produk. |
| `docs/mobile/STACK.md` | Ringkasan keputusan stack | Harus konsisten dengan `ARCHITECTURE.md`; detail arsitektur menang bila berbeda. |
| `docs/mobile/EXPERIMENTS.md` | Fitur yang ditunda/eksperimental | Daftar larang bangun. Jangan membuat kode atau placeholder UI untuk isinya. |
| `docs/mobile/UI_GAPS.md` | UI baru yang belum ada di FigCraft | Implementasi wajib mengikuti desain/token yang berlaku, bukan izin menambah fitur di luar milestone; menang atas `DESIGN.md` bila delta bertentangan. |
| `PRD.md` | Produk dan acceptance criteria mobile v2 | Menang untuk acceptance yang belum diganti aturan/desain/arsitektur. PRD web v1 diarsipkan di branch `web-v1` (tag `v1.0-web`). |
| `STYLE.md` | Batas visual mobile v2 (arah, kepadatan, token, aksesibilitas) | Dokumen batas visual aktif di branch `mobile`; detail visual di `DESIGN.md`, delta di `UI_GAPS.md`. Arsip web v1 ada di branch `web-v1`/tag `v1.0-web`. |
| `AGENTS.md` | Cara kerja, kepemilikan file, command, keamanan | Selalu diikuti untuk proses; bukan sumber aturan produk. |
| `DESIGN_MOBILE.md` | Indeks/pointer desain (root) | Penghubung ke dokumen aktif dan arsip; bukan spesifikasi aktif. Arsip penuh v0.1–v0.5: `design/arsip/DESIGN_MOBILE_v0.5.md`. |
| `CHANGES.md` | Permintaan perubahan pemilik | Hanya diubah di sesi perubahan dokumen, bukan sesi implementasi. |
| `DECISIONS.md` | Keputusan teknis/kecil agent | Ditambah agent saat memilih opsi teknis; dicek sebelum mulai. |
| `PROGRESS.md` | Status milestone | Diperbarui agent di akhir milestone. |
| `WORKFLOW.md` | Panduan pemilik alur eksekusi mobile v2 (M8–M13, termasuk checklist rilis) | Acuan urutan milestone dan cek manual pemilik; status tetap dari `PROGRESS.md`. |

## Catatan wewenang

- Keputusan chat pemilik terbaru selalu menang atas dokumen mana pun; dokumentasikan perubahan turunannya lewat sesi perubahan dokumen (`CHANGES.md`) atau `DECISIONS.md` bila teknis.
- `RULES_V2.md` adalah sumber aturan tanpa host: tidak ada host/kick/lepas-klaim kursi/cancel, auto-start, `Siap Lanjut`, timer 90 detik, bot, takeover, room burn, dan amandemennya.
- `PRD.md` adalah PRD mobile v2 dan tetap sumber acceptance produk untuk hal yang tidak diganti `RULES_V2.md`, desain mobile, atau arsitektur. PRD/STYLE/AGENTS web lama diarsipkan di branch `web-v1` (tag `v1.0-web`).
- `ARCHITECTURE.md` mengatur bentuk teknis (monorepo, packages, Fastify/Node 24, SQLite `node:sqlite`, Expo, SSE, API v2, deployment) dan daftar pilihan teknis yang diserahkan ke M8–M13. Ia tidak boleh dipakai untuk mengubah aturan main atau acceptance.
- `EXPERIMENTS.md` adalah daftar fitur yang ditunda (antara lain Banding, Deck reveal/tab Discard & Deck, auto-sort, audio, rank/Elo, AI Normal/Hard, public Online, multi-room, chat/penonton, replay, merge tamu). Fitur di sana tidak dibangun dan tidak diberi placeholder.
- `UI_GAPS.md` mencatat delta UI yang belum ada di FigCraft; implementasinya tetap mengikuti token dan batas desain, bukan fitur baru.
- Status file pada checkout 2026-12-23: folder ini memuat `README.md`, `ARCHITECTURE.md`, `STACK.md`, `DESIGN.md`, `FLOWS.md`, `UI_GAPS.md`, dan `EXPERIMENTS.md`. `DESIGN_MOBILE.md` di root adalah pointer ke dokumen aktif dan arsip; arsip penuh ada di `design/arsip/DESIGN_MOBILE_v0.5.md`.

## Cabang dan arsip

- Branch aktif produk v2 adalah `mobile`. Branch `web-v1` dan tag `v1.0-web` menyimpan produk web v1 yang dibekukan; jangan dihapus, ditimpa, atau dijadikan acuan arsitektur mobile.
- `design/ceki-mobile.figcraft` adalah berkas desain aktif; `design/arsip/` menyimpan salinan v0.1 dan v0.3 serta `DESIGN_MOBILE_v0.5.md`. `design/fonts/` menyimpan font lokal dan lisensi OFL.
- Setelah M8 selesai, kode web v1 di `src/` tidak menjadi acuan arsitektur dan tidak boleh diperluas.
- Dokumen pemilik (`RULES_V2.md`, `PRD.md`, `STYLE.md`, `AGENTS.md`, `docs/mobile/*`) tidak diedit di sesi implementasi; ajukan perubahan lewat `CHANGES.md` dan persetujuan pemilik.
