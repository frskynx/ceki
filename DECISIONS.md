# Keputusan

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
