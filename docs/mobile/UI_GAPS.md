# UI_GAPS.md — Delta UI yang belum tergambar di FigCraft

Status: daftar kerja desain untuk delta yang diwajibkan aturan lebih tinggi dan keputusan pemilik di chat terbaru. Semua butir di bawah **belum ada / belum diperbarui** di `design/ceki-mobile.figcraft` dan wajib digambar atau diperbarui **sebelum atau saat implementasi**. Keputusan desain yang sebelumnya pending sudah ditetapkan pada 2026-12-23 (lihat §11).

Otoritas di branch `mobile`: keputusan pemilik di chat terbaru > `RULES_V2.md` > `docs/mobile/DESIGN.md` (turunan aktif `DESIGN_MOBILE.md` v0.5), `FLOWS.md`, `ARCHITECTURE.md` > `PRD.md` > `STYLE.md` > `AGENTS.md`; arsip `design/arsip/DESIGN_MOBILE_v0.5.md` dan dokumen web v1 (`web-v1`/`v1.0-web`) tidak menang atas dokumen aktif. Bila delta di sini bertentangan dengan frame/deskripsi di `DESIGN.md`, delta di sini yang menang.

| # | Gap | Otoritas | Dampak |
|---|---|---|---|
| 1 | Timer giliran 90 detik di Meja | `RULES_V2.md` §3.1–3.3 | Meja (top bar), Sheet Susun (header) |
| 2 | Overlay ambil alih bot saat reconnect | `RULES_V2.md` §3.4, §5 | Meja (overlay baru) |
| 3 | Pemberitahuan room dibakar | `RULES_V2.md` §7 | Layar/notice baru |
| 4 | Tombol `Siap Lanjut` di Hasil | `RULES_V2.md` §2 | Hasil 01/07 (05 tanpa Siap Lanjut) |
| 5 | Tombol langsung `Turunkan` | Chat pemilik terbaru | Meja (action area di atas Hand tray) |
| 6 | Layar Riwayat baru | Chat pemilik terbaru | Menu + layar baru |
| 7 | Hapus/tunda UI placeholder & fitur | Chat pemilik terbaru | Lobby, Lawan AI, Hasil, Pengaturan |
| 8 | Mode tamu di menu | Chat pemilik terbaru | Menu Lobby 04/05 |
| 9 | Pengaturan yang berlaku | Chat pemilik terbaru | Lobby 06/07, Meja 07 |
| 10 | Yang sudah ada di v0.5 | — | Tanpa gambar baru |

---

## 1. Timer giliran 90 detik di Meja

**Otoritas:** `RULES_V2.md` §3.1–3.3.

**Kondisi FigCraft:** belum ada indikator timer di `Meja v0.5` (Meja 01–10), `Meja v0.2` (Meja 04–05), maupun di dalam Sheet Susun.

**Yang wajib:**

- Tampilkan sisa waktu giliran **90 detik** di Meja: angka bulat detik dan/atau bar. Satu blok penuh untuk seluruh turn (ambil, susun, buang), bukan per fase.
- Timer 90 detik hanya untuk match Custom Room online; Lawan AI lokal tidak memakai timer atau timeout auto-actions.
- Timer mulai saat turn aktif; berlaku untuk semua pemain, terhubung maupun terputus. Putus di tengah turn tidak mempercepat timer; sisa waktu sedikit tidak memberi perpanjangan.
- Timer fungsional bersumber dari server (bukan animasi). UI hanya menampilkan sisa waktu; saat habis, langkah otomatis dijalankan server sesuai `RULES_V2.md` §3.2, bukan oleh UI.
- **Tidak ada animasi loop** (tanpa pulse/kedip/spinner); perubahan angka/bar tidak berkedip; reduced motion tetap memperbarui teks secara instan.
- Aksesibilitas: sediakan label/announcement sopan (live region) tanpa memotong setiap detik; target/kontrol tidak mengganggu target sentuh ≥44×44.
- Karena Sheet Susun modal menutup Meja dan timer tetap berjalan selama fase susun, timer harus tetap terlihat/dapat dipersepsi saat sheet terbuka. Penempatan final: **top bar Meja dan header Sheet Susun** (keduanya menampilkan sisa waktu yang sama dari deadline server).

**Status:** perlu desain baru + update frame Meja dan Sheet Susun.

---

## 2. Overlay ambil alih bot saat reconnect

**Otoritas:** `RULES_V2.md` §3.4 (lihat juga §3.3 dan §5).

**Kondisi FigCraft:** belum ada overlay.

**Yang wajib:**

- Saat pemain tersambung kembali ke kursi yang sedang dijalankan bot, UI ditutup overlay dengan teks **persis**:
  `Akun anda dimainkan bot, ketik karakter berikut untuk ambil alih`
- Overlay menampilkan **4 karakter acak: huruf kapital + angka**.
- Sediakan input 4 karakter + tombol submit; tombol submit aktif hanya setelah 4 karakter dimasukkan. Kode yang salah membuat overlay tetap dengan error **`Kode salah. Coba lagi.`**; kode benar mengembalikan kendali ke pemain dan bot berhenti; giliran berlaku normal dengan timer 90 detik.
- **Tidak ada aksi lain yang mungkin selama overlay** (semua kontrol di belakang terblokir; overlay tidak dapat ditutup/di-dismiss).
- Aksesibilitas: teks overlay diumumkan, input berlabel, error diumumkan live region, target ≥44×44.

**Status:** perlu desain overlay + copy error sudah ditetapkan (`Kode salah. Coba lagi.`); update frame Meja.

---

## 3. Pemberitahuan room dibakar (semua kursi bot)

**Otoritas:** `RULES_V2.md` §7 (lihat juga §1).

**Kondisi FigCraft:** belum ada layar/notice.

**Yang wajib:**

- Saat semua kursi dijalankan bot, room dibakar: seluruh permainan dihentikan dan room tidak bisa dilanjutkan.
- Tampilkan notice **layar penuh** dengan judul **`Room berakhir`**, isi **`Semua kursi dijalankan bot. Room ini tidak bisa dilanjutkan.`**, dan satu tombol **`Kembali ke Menu`**. Tidak ada aksi lanjut/ulang/klaim kursi.
- Bersihkan state room lokal setelah keluar; slot room aktif dilepas sehingga room baru bisa dibuat.

**Status:** perlu layar/notice baru.

---

## 4. Tombol `Siap Lanjut` di layar Hasil

**Otoritas:** `RULES_V2.md` §2.

**Kondisi FigCraft:** `Hasil 01` dan `Hasil 07` memakai label `Lanjut Match`; `Hasil 05` tidak menampilkan tombol lanjut; belum ada status kesiapan pemain.

**Yang wajib:**

- Ganti label tombol lanjut di layar hasil menjadi **`Siap Lanjut`** (menggantikan `Lanjut Match`).
- **Semua pemain manusia** harus menekan `Siap Lanjut`; tidak ada host yang memicu match berikutnya. Bot hanya ada di dalam match; di ruang tunggu dan layar hasil tidak ada bot.
- Layar hasil **tidak punya batas waktu** (tidak ada countdown/timer di UI). Pemain yang tidak menekan siap ditunggu selamanya atau sampai ia keluar.
- Jika pemain menekan siap lalu pergi sebelum match berikutnya dimulai, match tetap dimulai dan kursi itu dimainkan bot.
- Setelah ditekan, tombol menampilkan **`Menunggu pemain lain`**; kesiapan tiap pemain terlihat di layar Hasil.
- `Hasil 05` (juara/game selesai) **tidak menampilkan `Siap Lanjut`**; hanya aksi keluar/menu. Layar Hasil dan Ruang Tunggu tidak punya timeout.

**Status:** update label dan state tombol di frame Hasil 01/07; pastikan Hasil 05 tanpa `Siap Lanjut`.

---

## 5. Tombol langsung `Turunkan` (commit ke Table final)

**Otoritas:** keputusan pemilik di chat terbaru (menggantikan sebagian alur pending v0.5).

**Kondisi FigCraft:** alur v0.5 memakai Combo Sementara (pending) di Sheet Susun, hold-drag kartu terpilih ke area Combo, lalu finalisasi lewat `Selesai & buang`; belum ada tombol `Turunkan` langsung.

**Yang wajib:**

- Tombol **`Turunkan`** hanya ada di **Meja** (action area di atas Hand tray), **bukan di Sheet Susun**. Tombol terlihat saat pemain telah memilih **≥3 kartu Hand yang membentuk combo valid** dan prasyarat terpenuhi.
- Menekan tombol **langsung memasukkan combo ke Table final** (tanpa status pending / Combo Sementara).
- **Berbasis pilihan saja (selection-based):** tidak ada auto-scan, tidak ada hint/petunjuk combo. UI tidak memindai Hand dan tidak menandai combo valid sebelum pemain memilih; tombol hanya merespons pilihan pemain.
- Di Fase Ambil (`draw`), pemilihan kartu Hand di Meja boleh lebih dari 2 kartu (diperlukan untuk `lay_down` langsung); deklarasi Jago untuk `draw_discard` memakai tepat 2 kartu terpilih. Pada fase `arrange` sendiri, `Turunkan` tidak tersedia; Sheet Susun tetap memakai Combo Sementara/`Selesai & buang`.
- Guidance visual konsisten dengan `STYLE.md`: jangan mengungkap combo/Jago/Explosion lewat visual; tombol hanya tampil saat pilihan dan prasyarat sah; bila pilihan tidak sah, tombol disembunyikan tanpa error hint.
- Penempatan tombol: hanya Meja (action area di atas Hand tray). Validasi combo dan prasyarat dilakukan server; klien hanya menampilkan tombol berdasarkan pilihan.

**Status:** perlu desain tombol di Meja dan rekonsiliasi alur Sheet Susun v0.5; update frame Meja (bukan Sheet Susun untuk tombol ini).

---

## 6. Layar Riwayat (baru)

**Otoritas:** keputusan pemilik di chat terbaru.

**Kondisi FigCraft:** hanya ada kartu dummy `Riwayat skor` di `Meja 07`; belum ada menu button `Riwayat` atau layar Riwayat.

**Yang wajib:**

- Tombol menu **`Riwayat`** di Menu Utama.
- **Bagian 1 — daftar kartu:** tiap kartu menampilkan posisi akhir, nama-nama pemain, tanggal/waktu, dan sumber (`Custom Room` / `Lawan AI`).
- **Bagian 2 — detail saat kartu dibuka:** tabel dengan **baris = nomor match**, **kolom = pemain**, **sel = skor pada match tersebut** (bertanda `+`/`−`); plus tombol kembali/tutup.
- **Tamu dan pemain login** sama-sama dapat melihat riwayatnya sendiri; sediakan **empty state**.
- Sumber data: riwayat **Custom Room disimpan server untuk identitas Google maupun tamu** (tamu terikat `guestId` persisten); riwayat **Lawan AI disimpan lokal di perangkat**; UI menggabungkan keduanya untuk identitas aktif. Data tamu hilang bila secure storage perangkat dihapus; tidak ada merge tamu→Google. Sediakan loading/error state dan empty state.
- Gaya mengikuti `DESIGN.md` (kartu krem chunky, token, tanpa scroll horizontal, target ≥44×44).

**Status:** perlu layar + komponen kartu riwayat baru; tambah menu button; hapus kartu dummy di `Meja 07`.

---

## 7. Hapus / tunda UI yang tidak berlaku

**Otoritas:** keputusan pemilik di chat terbaru (dan `RULES_V2.md` untuk penghapusan host/banding yang relevan).

Yang harus **dihapus dari alur aktif dan tidak dibuat placeholder-nya**:

1. **Online placeholder:** hapus tombol `Online` + pill `SEGERA` dari Menu Utama (`Lobby 04/05`). Online tersembunyi.
2. **Lawan AI Normal/Hard:** hapus baris `Normal` dan `Hard` + pill `SEGERA` dari `Lobby 08`; hanya **Easy** yang tersedia. Panel perlu disesuaikan tingginya.
3. **Ajukan Banding:** hapus frame `Hasil 04`, tombol `Ajukan Banding` di `Hasil 01/05`, dan seluruh UI banding.
4. **Discard & Deck / Deck reveal:** hapus tab `Discard & Deck` dan frame `Hasil 03`; layar Hasil hanya memakai tab **`Ringkasan`** dan **`Rincian Kartu`**. Urutan Deck tidak dibuka lewat UI.
5. **Audio:** hapus kartu Audio (slider Musik, slider Efek suara, tombol mute) dari `Lobby 06/07` dan `Meja 07`; audio ditunda.
6. **Riwayat dummy:** hapus kartu `Riwayat skor` dummy dan baris `Match 1 +12 12` / `Match 2 +23 35` dari `Meja 07`; diganti layar Riwayat nyata dari menu (gap 6).
7. **Getaran/haptic:** haptic **termasuk di v2** lewat `expo-haptics`; pertahankan switch `Getaran` di Pengaturan (default ON) dan haptic ringan pada pemilihan kartu/aksi sesuai token desain. Tidak ada audio.
8. **Bahasa:** hapus kartu/baris `Bahasa` dengan pill `SEGERA`; UI hanya bahasa Indonesia (tanpa placeholder bahasa lain).
9. **`Selesai`** sudah dihapus sebelumnya (v0.4); pertahankan agar tidak muncul lagi di Pengaturan.

**Status:** update/arsipkan frame terkait di FigCraft (`Lobby 04/05`, `Lobby 06/07`, `Lobby 08`, `Hasil 01–07`, `Meja 07`); pastikan tidak ada sisa pill `SEGERA` atau placeholder; `Getaran` dipertahankan.

---

## 8. Mode tamu di menu

**Otoritas:** keputusan pemilik di chat terbaru (lihat juga `docs/mobile/STACK.md`: tamu hanya untuk Lawan AI dan Custom Room).

**Kondisi FigCraft:** `Lobby 04` menampilkan profil Tamu + `Masuk dengan Google`; `Lobby 05` menampilkan profil Google; tombol `Online` masih ada; `Keluar Akun` ada di Pengaturan, bukan di menu.

**Yang wajib:**

- Menu profil tamu: **`Tamu`** + tombol **`Masuk dengan Google`**.
- Tamu dapat mengakses **Lawan AI**, **Custom Room**, dan **Riwayat**; **Online disembunyikan** (bukan pill `SEGERA`).
- Pemain login: menu profil hanya menampilkan **status/profil Google**; logout tetap di **Pengaturan** (`Keluar Akun`), bukan di menu.
- Tombol menu menjadi: Lawan AI, Custom Room, Riwayat, Pengaturan (Online dihapus). Pengaturan tetap dapat diakses.

**Status:** update `Lobby 04/05` dan komponen menu/profil.

---

## 9. Pengaturan yang berlaku

**Otoritas:** keputusan pemilik di chat terbaru.

**Kondisi FigCraft:** `Lobby 06/07` memuat Audio, Getaran, Akun, Bahasa `SEGERA`, auto-save, `Keluar Game`; `Meja 07` memuat Audio, Getaran, Akun, Room + Match, Riwayat skor dummy, auto-save, `Keluar Match`.

**Yang wajib tetap ada:**

- **Akun:** edit nama (memakai `PATCH /api/auth/me`); tamu menampilkan `Tamu` + `Masuk dengan Google`; pemain login menampilkan profil Google; `Keluar Akun` tetap di Pengaturan, bukan di menu profil.
- **Room code + match number:** kartu Room (kode room + `Match ke-n`) tetap di Pengaturan in-game; tidak perlu ditambah ke Pengaturan dari menu kecuali pemilik meminta.
- **Keluar Match / Keluar Game:** tombol bahaya + confirm dialog (`Meja 08`, `Lobby 09`, `Hasil 06`) tetap berlaku.
- **Auto-save:** preferensi yang masih berlaku disimpan otomatis (debounce ≤150 ms) dengan caption `Perubahan tersimpan otomatis di perangkat ini.`; tanpa tombol `Selesai`.
- **Getaran:** switch `Getaran` (default ON) ditampilkan; haptic termasuk v2 lewat `expo-haptics`; haptic ringan pada pemilihan kartu/aksi sesuai token desain.

**Yang wajib dihapus (eksplisit):**

- Kartu Audio: slider Musik, slider Efek suara, tombol mute.
- Kartu `Riwayat skor` dummy.
- Baris `Bahasa` + pill `SEGERA` (tetap Indonesia saja).
- Tombol `Selesai` (sudah dihapus v0.4).
- Placeholder lain untuk fitur tertunda.

**Status:** tata ulang tinggi/posisi kartu setelah penghapusan di `Lobby 06/07` dan `Meja 07`; update frame.

---

## 10. Yang sudah ada di FigCraft v0.5 / tanpa perubahan visual

- **Ambil Jago manual + Sheet Susun** sudah tergambar di halaman `Meja v0.5 — Ambil Jago Manual & Sheet Susun` (Meja 01–10 + 4 anotasi; tanda JAGO/TARGET/IKUT, legenda, Combo Sementara, tombol `Selesai & buang`). Tidak perlu gambar baru untuk alur ini, kecuali penyesuaian dari gap 1, 4, 5, dan 7.
- **Combo Sementara tetap privat:** pending hanya terlihat pemiliknya; pemain lain baru melihat combo setelah final di Table. Tidak ada perubahan visual untuk aturan privasi ini (tetap seperti v0.5).
- **Host diarsipkan:** tidak ada kontrol host di layar pemain (sudah sesuai `RULES_V2.md` §1).

---

## 11. Keputusan desain yang sudah ditetapkan (2026-12-23)

Seluruh pertanyaan pending sebelumnya sudah diputuskan; daftar ini menjadi acuan implementasi dan desain:

- **Timer:** tampil di top bar Meja dan header Sheet Susun; deadline server otoritatif; tanpa animasi loop; reduced motion memperbarui teks instan. Lawan AI tidak memakai timer 90 detik dan tidak ada timeout auto-actions.
- **Haptic:** termasuk v2 lewat `expo-haptics`; Pengaturan memiliki switch `Getaran` (default ON); haptic ringan pada pemilihan kartu/aksi; audio tetap ditunda.
- **Logout:** tetap di Pengaturan (`Keluar Akun`); menu profil hanya status/profil.
- **Notice room dibakar:** layar penuh, judul `Room berakhir`, isi `Semua kursi dijalankan bot. Room ini tidak bisa dilanjutkan.`, tombol tunggal `Kembali ke Menu`.
- **Ambil alih:** kode salah menampilkan `Kode salah. Coba lagi.` dan overlay tetap; submit aktif hanya setelah 4 karakter; input 4 karakter.
- **Siap Lanjut:** label pada Hasil 01/07; setelah ditekan `Menunggu pemain lain`; kesiapan tiap pemain terlihat; Hasil 05 (juara/game selesai) tanpa `Siap Lanjut`, hanya keluar/menu; Ruang Tunggu dan Hasil tanpa timeout.
- **Turunkan:** hanya di Meja (action area di atas Hand tray), bukan Sheet Susun; tampil saat ≥3 kartu Hand terpilih membentuk combo valid dan prasyarat terpenuhi; dilarang di fase `arrange` sendiri; di Fase Ambil pemilihan boleh >2 kartu; deklarasi Jago `draw_discard` tepat 2 kartu terpilih; tanpa auto-scan/hint; pilihan tidak valid → tombol tersembunyi tanpa error hint.
- **Riwayat:** Custom Room disimpan server untuk Google dan tamu (guest id persisten); Lawan AI lokal di perangkat; UI menggabungkan keduanya untuk identitas aktif; data tamu hilang bila secure storage dihapus; tidak ada merge tamu→Google.
- **Room:** maksimal 1 room aktif global; `POST /api/rooms/create` gagal `room_exists` bila ada room aktif lain (dan `already_in_room` bila pemanggil sudah duduk); room berakhir setelah juara atau dibakar melepas slot aktif.
- **Edit nama:** `PATCH /api/auth/me` body `{ displayName }` untuk Google/tamu; validasi `invalid_name`, `name_taken`; snapshot nama lama di game/room tetap, nama baru dipakai untuk room/game berikutnya.
- **Timeout cabang c:** combo pending lain dibatalkan dan kartunya kembali ke Hand; Jago+target difinalkan; tidak ada kartu hilang (invarian 52 kartu); lalu buang acak; cek Explosion/Ceki/Deck berakhir menyusul.
- **Bot Easy latihan:** mengikuti FLOWS §7 dan berbeda dari bot pengganti RULES_V2; tanpa timer. Riwayat latihan AI lokal; riwayat Custom Room server; hanya game ber-pemenang ≥100 yang dicatat.
