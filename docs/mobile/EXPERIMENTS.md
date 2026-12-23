# EXPERIMENTS.md — Fitur ditunda mobile v2

Status: rujukan fitur yang **tidak boleh dibangun** dan **tidak boleh diberi placeholder UI** di mobile v2. Semua item di bawah bukan bagian dari PRD v2; tidak ada tombol, tab, label `SEGERA`, atau layar kosong yang mewakilinya.

Sumber desain: `DESIGN_MOBILE.md` v0.2–v0.5 (termasuk halaman arsip). Keputusan pemilik 2026-12-23 mengalahkan desain lama.

| Fitur | Status | Alasan | Sumber desain |
|---|---|---|---|
| Ajukan Banding | Ditunda | Di luar PRD v2; aturan pengelompokan Hand akhir sudah ditetapkan server dan tidak ada banding di v1 | v0.4 `Hasil 04`, `Hasil 05`, 12.12 butir 5 |
| Deck reveal / tab `Discard & Deck` setelah match | Ditunda | Urutan Deck tetap rahasia; pengecualian F13 untuk pasca-match tidak dipakai di v1 | v0.4 `Hasil 03`, 12.12 butir 4 |
| Auto-sort Hand di Sheet Susun | Ditunda | Sheet Susun memakai sort manual saja di v2 | v0.5 `SheetSusun` 13.8, 13.12 |
| Audio, musik, SFX, dan slider audio | Ditunda | Aset audio belum ada dan slider audio dikeluarkan dari pengaturan v2; haptic/getaran termasuk v2 (lihat DECISIONS ADR-13), bukan audio | v0.2 `Meja 07`, v0.4 `Lobby 06/07` 12.8 |
| Riwayat dummy | Ditunda (digantikan riwayat nyata) | Data dummy tidak boleh tampil; Riwayat nyata memakai event log/reducer | v0.2 `Meja 07` 10.6, v0.4 12.8 |
| Rank/Elo | Ditunda | Tidak ada di PRD v2; riwayat hanya menampilkan posisi akhir per game | Keputusan pemilik 2026-12-23; tidak ada di desain |
| AI Normal dan Hard | Ditunda | Lawan AI v2 hanya Easy; bot Normal/Hard belum didefinisikan | v0.4 `Lobby 08` 12.7–12.8 |
| Online publik / matchmaking | Ditunda | Di luar PRD v2; tidak ada tombol Online atau placeholder `SEGERA` | v0.3 `Lobby 04/05`, v0.4 menu |
| Multi-room lebih dari 1 room aktif | Ditunda | v2 membatasi satu room aktif global | v0.4 12.8; keputusan pemilik 2026-12-23 |
| Chat dan penonton | Ditunda | Tidak ada di PRD v2 maupun desain aktif | v0.4 12.11 |
| Replay | Ditunda | Tidak ada di PRD v2 | Keputusan pemilik 2026-12-23 |
| Aturan yang dapat dikonfigurasi | Ditunda | Aturan tetap di engine/constants; tidak ada editor aturan | Keputusan pemilik 2026-12-23 |
| Penggabungan tamu ke Google | Ditunda | v1 tidak melakukan merge; identitas tamu dan Google terpisah | Keputusan pemilik 2026-12-23 |
| Pemilih bahasa | Ditunda | UI v2 hanya bahasa Indonesia; tidak ada pill `SEGERA`/placeholder | v0.3 `Lobby 06/07`, v0.4 12.7 |

## Bukan deferred: dihapus dari v2

Fitur berikut **dihapus**, bukan ditunda, dan tidak boleh dihidupkan kembali tanpa keputusan pemilik baru:

- Host, kunci host, URL host, tombol Mulai/Match berikutnya/Kembali ke ruang tunggu oleh host.
- Kick, penjaga room, lepas kursi, klaim kursi, batalkan game, dan wewenang host saat AFK.
- Layar Akhir Game terpisah (perayaan juara dipindah ke layar Hasil).
- Tombol `Lanjut Match`/`Match berikutnya`; diganti `Siap Lanjut` yang ditekan semua pemain manusia.
- Cek Deck kosong di awal turn berikutnya (diganti aturan Deck habis setelah Discard, `RULES_V2.md` 10).

## Aturan tanpa placeholder

- Jangan merender tombol/tab/baris nonaktif, label `SEGERA`, atau layar kosong untuk item di tabel ini.
- Jangan menambah endpoint, event log, atau field state untuk item di tabel ini.
- Bila sebuah item di tabel ini memengaruhi tata letak desain lama (mis. menu `Online`, baris `Normal`/`Hard`, slider audio, tab `Discard & Deck`, tombol `Ajukan Banding`), tata letak aktif mengikuti `docs/mobile/FLOWS.md` dan `docs/mobile/UI_GAPS.md`.
