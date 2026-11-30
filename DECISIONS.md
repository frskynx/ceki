# Keputusan

- 2026-11-30 — Mode development memakai middleware Vite pada server Fastify yang sama di `127.0.0.1:8787`; ini mempertahankan satu URL dan mendukung HMR. `@fastify/middie` menjembatani middleware, sedangkan `tsx` menjalankan ulang server TypeScript saat berubah; keduanya hanya dependensi development.
- 2026-11-30 — M0 mencetak URL loopback tanpa `?host=` karena pembuatan dan klaim kunci host baru menjadi perilaku produk pada milestone server; URL kredensial yang belum berfungsi akan menyesatkan.
- 2026-11-30 — Vitest dinaikkan ke 5.1.2, versi yang menutup advisory pada Vitest 3.x dan dependency `tinypool`; versi ini memerlukan Node 22.12 atau lebih baru, sehingga batas `engines` mengikuti kebutuhan itu.
- 2026-11-30 — Validasi target Discard mengembalikan error pertama sesuai urutan syarat PRD: `too_early`, `unknown_target`, `no_jago`, lalu `reel_needs_seri`, supaya hasil deterministik saat beberapa syarat gagal.
- 2026-11-30 — Test mengimpor fixture JSON langsung dengan `resolveJsonModule`, agar Fixture A/B menjadi satu sumber kasus tanpa menambah dependency.
