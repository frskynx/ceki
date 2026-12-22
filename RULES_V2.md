# RULES_V2.md — Ceki tanpa Host

Versi 2.0 • 2026-12-22 • Keputusan pemilik

Dokumen ini mengatur aturan permainan dan siklus room untuk Ceki tanpa host. Untuk hal yang tidak disebut di sini, PRD tetap berlaku. Jika bertentangan, dokumen ini yang menang. Detail teknis (event log, API, format state, kode error) diserahkan ke agent teknis.

## 1. Host dihapus

Tidak ada host. Semua wewenang host digantikan sistem:

| Wewenang host lama | Pengganti |
|---|---|
| Menekan Mulai | Sistem memulai match setelah semua pemain siap |
| Menekan Match berikutnya | Sistem memulai match berikutnya setelah semua pemain siap |
| Melewati giliran pemain | Hakim giliran 90 detik dan bot (bagian 3 dan 4) |
| Melepas / mengklaim kursi | Dihapus; sesi dan kode ambil alih (bagian 5) |
| Membatalkan / mengembalikan ke ruang tunggu | Tidak ada; room dibakar saat semua kursi bot (bagian 7) |

## 2. Siklus match dan kesiapan

- Match pertama dimulai sistem setelah semua pemain siap.
- Match berikutnya dimulai sistem setelah semua pemain siap.
- Tombol di layar hasil match untuk melanjutkan berlabel **"Siap Lanjut"** (bukan "Lanjut").
- Next match tidak dimulai sebelum semua pemain menekan "Siap Lanjut".
- Bot hanya ada di dalam match. Di ruang tunggu dan layar hasil tidak ada bot; tombol siap hanya ditekan manusia.
- Jika pemain menekan siap lalu pergi sebelum match berikutnya dimulai, match tetap dimulai dan kursi itu dimainkan bot sesuai aturan giliran.
- Ruang tunggu dan layar hasil tidak punya batas waktu. Pemain yang tidak menekan siap ditunggu selamanya atau sampai ia keluar.

## 3. Hakim giliran

### 3.1 Timer

- Setiap turn punya timer 90 detik. Satu blok penuh untuk seluruh turn (ambil, susun, buang), bukan per fase.
- Timer mulai saat turn menjadi aktif.
- Timer berlaku untuk semua pemain, terhubung maupun terputus.
- Putus di tengah turn tidak mempercepat timer: waktu tetap berjalan sampai 90 detik habis.
- Sisa waktu sedikit tidak memberi perpanjangan; pemain yang mengambil di detik terakhir memang hanya punya sisa waktu itu untuk menyusun.

### 3.2 Saat timer habis

a. Belum mengambil apa pun:
   - otomatis ambil dari Deck;
   - lalu otomatis buang 1 kartu Hand acak.

b. Sudah mengambil dari Deck:
   - otomatis buang 1 kartu Hand acak.

c. Sudah mengambil dari Discard (fase susun):
   - otomatis membuka Jago dan kartu target;
   - semua combo pending lain dibuang (hilang), tidak diturunkan;
   - Jago dan target tidak dianggap combo pending;
   - sisa kartu Hand dibiarkan apa adanya;
   - lalu otomatis buang 1 kartu Hand acak.

Hanya Jago dan target yang dibuka. Combo valid lain hilang. Explosion dicek oleh algoritma pengecekan Explosion yang berlaku setelah langkah otomatis.

### 3.3 Kondisi terputus

- Jika timer habis saat pemain terputus: turn berikutnya untuk kursi itu tidak punya timer, dan bot berjalan otomatis.
- Bot terus memainkan kursi itu sampai pemain tersambung kembali dan berhasil mengambil alih (bagian 3.4).
- Jika timer habis saat pemain terhubung: timer 90 detik tetap berlaku seperti biasa.

### 3.4 Ambil alih saat bot bermain

- Saat pemain tersambung kembali ke kursi yang sedang dijalankan bot, UI ditutup overlay:
  **"Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih"**
- Overlay menampilkan 4 karakter acak: huruf kapital + angka.
- Jika karakter diketik benar, kendali kembali ke pemain dan bot berhenti; giliran berlaku normal dengan timer 90 detik.

## 4. Bot

Bot adalah pengganti kendali untuk kursi pemain yang timernya habis saat terputus. Bot tidak memilih strategi.

### 4.1 Giliran bot

- Bot otomatis mengambil dari Deck, lalu membuang 1 kartu Hand acak.
- Bot tidak pernah mengambil dari Discard atas inisiatif sendiri. Kalau pemain terputus saat fase susun (punya kartu dari Discard), langkah otomatis cabang c (3.2) yang berlaku sekali itu.
- Buang acak boleh kartu mana saja di Hand, termasuk kartu yang baru diambil.
- Finisher, discard, dan pengacakan tidak diubah.

### 4.2 Ceki, Trap, Explosion

- Status Ceki diumumkan otomatis oleh sistem. Bot dan pemain tidak punya andil dalam pengumuman Ceki.
- Trap tetap berlaku. Pembuangan acak bot dapat memicu kondisi Trap untuk kursi itu; konsekuensi diterima.
- Bot dapat memicu Explosion; konsekuensi diterima. Explosion memakai aturan dan algoritma yang berlaku.
- Bot tidak bisa menang. Tidak ada jalur kemenangan otomatis untuk bot; edge case yang mustahil dibiarkan.

## 5. Identitas dan kursi

- Pintu kepercayaan identitas dihapus sepenuhnya: tidak ada host yang melepas atau mengesahkan klaim kursi.
- Pemain kembali ke kursinya lewat sesi yang sama.
- Jika sesi/cookie hilang atau pemain ganti perangkat, tidak ada cara mengklaim kursi itu; kursi dimainkan bot sampai akhir match.
- Mengambil alih kursi bot dilakukan lewat overlay kode di bagian 3.4.

## 6. Polisi ruang

- Polisi ruang dihapus. Tidak ada kick dan tidak ada penjaga ruang.

## 7. Akhir room

- Jika semua kursi dijalankan bot, room dibakar: seluruh permainan dihentikan dan room tidak bisa dilanjutkan.

## 8. Konsekuensi yang diterima pemilik

- Bot bisa membuat pemain kena Explosion, Trap, atau perubahan status Ceki tanpa pemain itu hadir.
- Bot bisa berputar tanpa pernah menang.
- Pemain yang kehilangan sesi tidak bisa kembali ke kursinya.
- Room bisa berakhir dibakar saat semua pemain terputus.
