# DESIGN_MOBILE.md — Indeks spesifikasi desain Ceki Mobile

Dokumen ini hanya indeks rujukan. Spesifikasi visual aktif dipecah ke `docs/mobile/`; isi penuh versi v0.1–v0.5 diarsipkan di `design/arsip/DESIGN_MOBILE_v0.5.md`.

## Dokumen aktif

- `docs/mobile/DESIGN.md` — spesifikasi visual aktif: arah visual, frame aktif, token master, komponen, gestur, kepatuhan & aksesibilitas.
- `docs/mobile/FLOWS.md` — alur layar dan perpindahan state.
- `docs/mobile/UI_GAPS.md` — tambahan/perubahan UI dari aturan lebih tinggi dan keputusan chat terbaru yang belum tergambar di FigCraft.
- `docs/mobile/EXPERIMENTS.md` — catatan eksperimen desain/teknis.
- `docs/mobile/ARCHITECTURE.md` — arsitektur mobile v2.
- `docs/mobile/STACK.md` — keputusan stack mobile.

## Arsip

- `design/arsip/DESIGN_MOBILE_v0.5.md` — salinan penuh `DESIGN_MOBILE.md` v0.1–v0.5 (sebelum pemecahan dokumen). Rujukan historis, bukan spesifikasi aktif.
- `design/arsip/ceki-mobile-v0.1.figcraft`, `design/arsip/ceki-mobile-v0.3.figcraft` — salinan berkas desain lama.

## Berkas desain aktif

- `design/ceki-mobile.figcraft` — 5 halaman, 9.699 node, 33 variable koleksi `Ceki Mobile`, `missingFonts: []`, `notes: []`.
- Acuan viewport: Android portrait 390 × 844 dp.

## Otoritas

Urutan berlaku di branch `mobile`: keputusan pemilik di chat terbaru > `RULES_V2.md` > `docs/mobile/DESIGN.md` (turunan aktif `DESIGN_MOBILE.md` v0.5) > PRD/STYLE/AGENTS lama.

Delta UI aktif yang belum tergambar di FigCraft ada di `docs/mobile/UI_GAPS.md`. Bila bertentangan dengan gambar atau arsip, aturan yang lebih tinggi dan `UI_GAPS.md` yang menang.
