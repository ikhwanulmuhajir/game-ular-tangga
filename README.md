# GeoTangga — SMAN 2 Seulimeum

**GeoTangga** adalah game ular tangga edukatif berbasis web untuk pembelajaran Geografi di **SMA Negeri 2 Seulimeum**. Aplikasi ini dirancang agar kegiatan belajar di kelas menjadi lebih interaktif, kompetitif secara sehat, dan mudah dimainkan bersama melalui satu layar.

## Fitur Utama

- **Mode 1–4 Pemain**: Mendukung permainan solo maupun beregu/berkelompok dengan pilihan nama, avatar, dan warna pion untuk setiap pemain.
- **Papan Interaktif Berilustrasi Minimalis**: Tersedia pilihan papan **100 petak** (standar) atau **50 petak** (sesi cepat) dengan ikon dan label geografi yang ringan.
- **Soal Geografi 2 Pilihan (A & B)**: Setiap pertanyaan memiliki dua opsi jawaban yang urutannya diacak secara dinamis (50:50) agar kunci jawaban tidak mudah ditebak.
- **Sistem Kesulitan Adaptif**: Tingkat soal dapat menyesuaikan performa siswa secara dinamis antara level **Mudah** dan **Sedang**, lengkap dengan bonus poin dan penjelasan edukasi singkat.
- **Mekanisme Tangga & Ular**:
  - **Tangga**: Jawab soal dengan benar untuk naik ke puncak tangga dan meraih bonus poin.
  - **Ular**: Jawab soal dengan benar agar terhindar dari tergelincir ke bawah.
- **Aturan Tepat Finish**: Untuk mencapai petak akhir (misalnya petak 100), pemain harus memperoleh angka dadu yang tepat sesuai sisa langkah. Jika melebihi, pion tidak bergerak; khusus angka **6**, pemain tetap memperoleh giliran kocok tambahan. Saat pemenang telah tercapai, seluruh tombol kocok dadu otomatis terkunci.
- **Tata Letak Responsif**:
  - **Desktop (`≥ 1024px`)**: Tombol kocok dadu berada di sisi kiri (P1 & P2) dan kanan (P3 & P4; untuk 2 pemain: P1 kiri, P2 kanan).
  - **Tablet & Ponsel (`< 1024px`)**: Tombol kocok dadu berpindah ke bagian bawah papan agar papan tetap lebar dan proporsional.
- **Audio Permainan**: Dilengkapi musik latar belakang (BGM) dan efek suara (SFX) berbasis Web Audio API yang dapat dinyalakan atau dimatikan kapan saja.
- **Mode Guru & Papan Peringkat**: Guru dapat mengatur permainan serta mengelola bank soal, dan hasil pertandingan tersimpan di papan peringkat lokal (`localStorage`).
- **Halaman Lisensi Terintegrasi**: Informasi lisensi dapat diakses langsung melalui tautan **Lisensi GNU GPL v3** di footer halaman utama (`#lisensi`).

## Cara Bermain

1. Pilih jumlah pemain (1–4), isi nama kelas serta nama dan avatar masing-masing pemain.
2. Tekan **Mulai Petualangan Geografi!** untuk masuk ke arena permainan.
3. Kocok dadu secara bergiliran menggunakan tombol dadu milik pemain yang sedang mendapat giliran.
4. Jawab soal geografi yang muncul saat mendarat di petak soal, tangga, atau kepala ular.
5. Pemain pertama yang berhasil mendarat tepat di petak akhir (finish) keluar sebagai pemenang.

## Teknologi yang Digunakan

- **React 19** & **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Lucide React**
- **Web Audio API** (musik latar & efek suara)
- **canvas-confetti** (efek selebrasi kemenangan)

## Menjalankan Proyek Secara Lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Pemeriksaan tipe TypeScript
npm run lint

# 4. Build untuk produksi
npm run build
```

## Pembuat

Dibuat oleh **[Ikhwanul Muhajir](https://github.com/ikhwanulmuhajir/)** untuk pembelajaran Geografi di SMA Negeri 2 Seulimeum.

## Lisensi

Proyek ini dirilis sebagai perangkat lunak bebas di bawah lisensi **GNU General Public License v3.0 (GPL-3.0)**.

Ringkasan ketentuan utama:
- Bebas digunakan untuk keperluan pendidikan, belajar mandiri, maupun kebutuhan lainnya.
- Kode sumber terbuka untuk dipelajari dan dimodifikasi.
- Versi asli maupun modifikasi boleh dibagikan kembali dengan ketentuan *copyleft*: karya turunan yang didistribusikan wajib tetap menggunakan lisensi **GNU GPL v3**, menyertakan kode sumber, serta mempertahankan pemberitahuan hak cipta asli.
- Perangkat lunak disediakan sebagaimana adanya tanpa jaminan apa pun.

Naskah resmi lengkap lisensi dapat dibaca di situs GNU:
- [GNU General Public License v3.0 (HTML)](https://www.gnu.org/licenses/gpl-3.0.html)
- [GNU General Public License v3.0 (Plain Text)](https://www.gnu.org/licenses/gpl-3.0.txt)

Ringkasan lisensi dalam bahasa Indonesia juga tersedia langsung di dalam aplikasi melalui tautan **Lisensi GNU GPL v3** pada footer halaman utama.
