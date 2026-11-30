# STYLE.md

Dokumen ini hanya memberi batas dan arah. Di dalam batas ini, agent bebas berkreasi (termasuk lewat skill desain yang dipakai). Jika ada konflik dengan `PRD.md`, PRD menang.

## 1. Arah

- **Tema:** penuh warna dan menyenangkan, dengan nuansa permainan kartu dan mainan ala Mattel: warna jenuh, bentuk membulat dan tebal, tombol besar yang terasa bisa ditekan, aksen ceria. Meja permainan harus terasa seperti meja main, bukan dashboard.
- **Kepadatan:** mengikuti fungsi komponen, bukan satu kepadatan untuk seluruh aplikasi. Ukurannya ditentukan dengan pertanyaan ini: apakah pemain perlu membandingkan banyak hal sekaligus, atau perlu melakukan satu aksi dengan tepat?
  - **Padat** untuk hal yang dibandingkan sekilas: Discard (bisa puluhan kartu berurutan), Table semua pemain, daftar kursi (nama, jumlah kartu, giliran, Ceki, koneksi, total skor), tabel rincian skor di layar hasil.
  - **Renggang** untuk hal yang dipilih atau ditekan dengan cermat: Hand sendiri (kartu besar, mudah dibidik, jarak cukup untuk drag), tombol aksi giliran, kontrol host (Lewati giliran, Lepas kursi, Batalkan game, karena salah tekan merugikan orang lain), form nama dan ruang tunggu, layar akhir game.
  - Jangan memadatkan komponen yang disentuh berulang hanya demi muat di layar, dan jangan merenggangkan komponen pembanding sampai butuh scroll.
- **Tanpa referensi visual** selain yang di atas. Agent memilih palet, bentuk, dan ikon sendiri.

## 2. Batas yang tidak boleh dilanggar

1. **Status tidak bergantung pada warna saja.** Giliran, Ceki, terhubung atau terputus, Siap, host, kursi dilepas, dan pesan kesalahan selalu punya penanda kedua (teks, ikon, atau bentuk). Suit kartu (♠ ♥ ♦ ♣) selalu ditampilkan dengan simbolnya, walaupun kartu juga diberi warna per suit.
2. **Kartu harus terbaca.** Rank dan suit di sudut kartu terbaca jelas pada ukuran terkecil yang dipakai di Discard dan Table. Dekorasi tidak boleh menutupi atau mengurangi kontras rank dan suit.
3. **Tidak ada petunjuk permainan lewat visual.** Tidak ada sorotan, warna, animasi, atau urutan yang mengungkapkan kartu Discard yang bisa diambil, Jago, combo, K(pemain), atau Explosion (PRD F15 butir 4). Hand tidak diurutkan atau dikelompokkan oleh tampilan.
4. **Kesalahan dan status bukan blokir.** Pesan error server tampil satu baris dekat aksi yang gagal, tanpa modal yang menutup layar. Badge Ceki dan banner koneksi putus tampil sebagai informasi, bukan sebagai error yang menghalangi.
5. **Font monospace** untuk teks teknis: URL, kunci host, kode error. **Semua font dibundel lokal**, tanpa permintaan ke luar (PRD bagian 9).
6. **Fokus keyboard selalu terlihat** pada setiap elemen interaktif, termasuk kartu di Hand. Reorder Hand dan semua aksi giliran bisa dilakukan dengan keyboard.
7. **Elemen utama muat di lebar 1280 px** tanpa scroll horizontal: Hand, Table semua pemain, Discard, Deck, daftar kursi, dan tombol aksi (PRD F15 butir 6).
8. **Gerak minimal dan hormati `prefers-reduced-motion`.** Animasi hanya untuk memperjelas perubahan (kartu pindah, giliran berganti), pendek, dan menjadi nol atau pergantian instan saat reduced motion aktif. Tidak ada animasi yang berulang terus di meja.
9. **Bahasa UI Indonesia**, semua teks dari modul i18n (PRD F14 butir 6).
10. **Kontras warna** teks dan label di atas latar memenuhi WCAG AA (4.5:1 untuk teks biasa, 3:1 untuk teks besar dan batas komponen). Warna jenuh yang cerah tidak boleh membuat label sulit dibaca.
11. **Tidak meniru merek.** Jangan memakai logo, nama, karakter, font, atau tata kartu milik Mattel, Uno, atau merek lain. Nuansanya boleh terinspirasi, bentuknya harus orisinal.

## 3. Yang diserahkan ke agent

- Palet aksen dan pemetaan warna ke suit, giliran, dan status.
- Tipografi non-monospace (dibundel lokal).
- Bentuk komponen: kartu, tombol, badge, kursi, panel.
- Ikon dan ilustrasi dekoratif.
- Layout panel meja dan tata letak layar lain.
- Mikro-interaksi di dalam batas butir 8.
- Kewajiban: semua warna, spasi, radius, ukuran teks, dan durasi gerak lewat satu set token di satu tempat (`src/client/styles/tokens.css`), bukan nilai mentah di komponen. Keputusan visual besar dicatat di `DECISIONS.md`, termasuk alasan kepadatan yang dipilih untuk tiap komponen utama.
