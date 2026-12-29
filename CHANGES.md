# Changes

## C1 — Mobile native Android online budget 0 (2026-12-23)

- **Sumber:** pemilik (sesi obrolan).
- **Permintaan (verbatim):** "gw pengen project ini jadi game mobile, online, budget 0"
- **Status:** disetujui.
- **Klasifikasi:** besar.
- **Dampak:** arah produk berpindah dari web lokal ke aplikasi Android native online; stack klien, hosting, database, distribusi, dan dokumentasi berubah. Web v1 dibekukan di branch `web-v1` / tag `v1.0-web`.
- **Keputusan pemilik:** Android sideload APK via GitHub Releases; client React Native + Expo; server Fastify 5 + Node 24 LTS di Oracle Cloud Always Free ARM VM; SQLite lokal `node:sqlite` WAL; budget 0.
- **Tindak lanjut:** dokumen diperbarui; implementasi ditargetkan milestone M8–M12.

## C2 — Login Google OAuth + guest restrictions (2026-12-23)

- **Sumber:** pemilik (sesi obrolan).
- **Permintaan (verbatim):** "3. login google oauth. guest cuma bisa vs AI dan custom room."
- **Status:** disetujui.
- **Klasifikasi:** besar.
- **Dampak:** identitas pemain berubah: login Google OAuth/OIDC hanya untuk online, auto-register saat login pertama, token sesi di `expo-secure-store`; tamu dibatasi ke Lawan AI dan Custom Room. Riwayat tamu disertakan; tidak ada merge tamu ke akun Google. Server mendapat pengecualian jaringan keluar hanya untuk verifikasi Google OAuth.
- **Keputusan pemilik:** auth Google OAuth/OIDC only; sesi di secure store; guest hanya Lawan AI + Custom Room; riwayat tamu ikut; tanpa merge guest→Google.
- **Tindak lanjut:** tercermin di `docs/mobile/ARCHITECTURE.md`, `FLOWS.md`, `PRD.md`, dan milestone M8–M12.

## C3 — Hapus host + RULES_V2 (timer/bot/takeover/Siap Lanjut/room burn) (2026-12-23)

- **Sumber:** pemilik (sesi obrolan).
- **Permintaan (verbatim):** "4. gw hilangkan sistem host."
- **Status:** disetujui.
- **Klasifikasi:** besar.
- **Dampak:** seluruh wewenang host diganti sistem; `RULES_V2.md` menjadi aturan domain yang menang. Room memakai kode, maksimal 1 room aktif, 3–4 pemain; mulai otomatis saat semua siap dengan desain hitung mundur 5 detik; tombol lanjut berlabel "Siap Lanjut"; timer turn 90 detik dengan timeout otomatis; kursi terputus yang timeout diganti bot; ambil alih lewat overlay 4 karakter dengan teks persis "Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih"; room dibakar saat semua kursi bot. Tidak ada kick, lepas/klaim kursi, pembatalan match, atau timeout lobby/hasil.
- **Keputusan pemilik:** host dihapus; aturan hostless mengikuti `RULES_V2.md`.
- **Tindak lanjut:** `RULES_V2.md` dibuat; PRD/FLOWS/DESIGN/ARCHITECTURE disesuaikan pada milestone M8–M12.

## C4 — Amendemen aturan & fitur (lay_down langsung, deck habis setelah discard terakhir, history) (2026-12-23)

- **Sumber:** pemilik (sesi obrolan).
- **Permintaan (verbatim):**
  - "tombol turunkan ... bisa dilakukan kapan saja tidak harus ketika turn"
  - "permainan berakhir setelah salah satu pemain ambil satu kartu deck terakhir lalu membuang kartu"
  - "history ... card list ... detail: table ..."
- **Status:** disetujui.
- **Klasifikasi:** besar.
- **Dampak:** engine dan API berubah di beberapa titik inti:
  - `lay_down` langsung: pilihan ≥3 kartu valid dari Hand diturunkan ke Table sebagai final kapan saja, kecuali saat fase susun sendiri; Reel butuh Seri/4A final milik sendiri di Table; 4A selalu boleh; status Ceki dihitung ulang; `lay_down` tidak memicu Trap/Explosion; tanpa auto-scan/hint; Jago diambil manual dari Hand saat Draw.
  - Deck habis: permainan berakhir setelah pemain mengambil kartu terakhir Deck lalu membuang; urutan cek Explosion → Ceki win → Deck habis; tidak ada pengecekan di awal turn berikutnya; tidak ada Finisher untuk akhir karena Deck habis.
  - Jago manual: `draw_discard` membawa `jago`; metadata privat `turn.draw` untuk pemulihan.
  - Combo Sementara tetap pending privat sampai Discard.
  - History: Custom Room di server, Lawan AI lokal; hanya game yang selesai dengan pemenang (total ≥100); daftar + detail; diturunkan dari event log tanpa total tersimpan; tanpa rank/Elo.
- **Keputusan pemilik:** amendemen aturan dan fitur di atas.
- **Tindak lanjut:** engine, views, event log, kontrak API, dan dokumen diperbarui di milestone M8–M12; `DECISIONS.md` 2026-12-23 mencatat tafsir teknisnya.

## C5 — Fitur eksperimen ditunda (2026-12-23)

- **Sumber:** pemilik (sesi obrolan).
- **Permintaan (verbatim):** "5. fitur eksperimen jangan masuk PRD dulu? setuju"
- **Status:** ditunda.
- **Klasifikasi:** besar (penundaan lingkup).
- **Dampak:** fitur berikut tidak masuk PRD/milestone dan tidak dibuat UI maupun placeholder: Banding, Deck reveal/Discard & Deck tab, auto-sort, audio, rank/Elo, AI Normal/Hard, public Online, multi-room >1, chat/spectators, replay, configurable rules, guest merge.
- **Keputusan pemilik:** fitur eksperimen ditunda.
- **Tindak lanjut:** dicatat di `docs/mobile/EXPERIMENTS.md`; dievaluasi ulang setelah v2 berjalan.

## C6 — Pindahkan hosting/online ke M13, M12 fokus gameplay Lawan AI Easy (2026-12-29)

- **Sumber:** pemilik (sesi `vibe-change`).
- **Permintaan (verbatim):** "baca "WORKFLOW.md" dan baca dokumen yang dia mention sebagai konteks biar anda bisa tau apa yang harus di rubah. kepentingan saya sekarang adalah pindahkan pekerjaan hosting ke m13. saya ingin hingga m12 fokus dulu ke bisa uji coba dengan memanfaatkan lawan AI mode easy. rombak rancangan jalur eksekusi supaya saya bisa segera eksekusi m12 yang berkaitan dengan gameplay alih alih mengurus hosting dan online."
- **Status:** disetujui (2026-12-29)
- **Klasifikasi awal:** besar (jadwal infra/hosting, batas milestone, kriteria selesai v2, release gate)
- **Dampak perkiraan:** dokumen (`PRD.md` milestone M12/M13 + definisi selesai, `AGENTS.md` rentang milestone, `WORKFLOW.md` urutan/checklist rilis, `PROGRESS.md`, `docs/mobile/README.md`, `ARCHITECTURE.md`/`FLOWS.md`, `DECISIONS.md` ADR). Tidak ada perubahan kode, aturan domain, event log, skema SQLite, atau kontrak API. Biaya tetap 0. Reversi mudah (hanya penjadwalan dokumen).
- **Keputusan pemilik:** opsi 1 — M12 gameplay yang dapat diuji lokal dengan Lawan AI Easy (Layar Hasil lengkap, Riwayat daftar+detail gabungan Custom Room + AI lokal, riwayat lokal AI, polish a11y, APK uji dari artifact CI; tanpa Oracle/HTTPS/Google produksi/tag rilis); M13 hosting + online produksi + rilis (deploy Oracle/GCP + HTTPS, APK Release GitHub Releases, 3–4 pemain Custom Room via HTTPS, restart server, audit final, tag v2.0.0). Untuk bot Easy: sudah dibuat dan dipertahankan apa adanya (hanya ambil Deck + buang acak, tanpa mencoba Discard); tidak ada pekerjaan bot di M12, dokumen diselaraskan.
- **Tindak lanjut:** dokumen diperbarui 2026-12-29 (`CHANGES.md`, `DECISIONS.md`, `PROGRESS.md`, `WORKFLOW.md`, `docs/mobile/ARCHITECTURE.md`, `docs/mobile/FLOWS.md`, `docs/mobile/README.md`); `PRD.md` dan `AGENTS.md` diusulkan di laporan untuk diedit pemilik. Target eksekusi: M12 lalu M13.
