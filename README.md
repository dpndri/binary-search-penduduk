# Binary Search Data Penduduk

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)

Tugas Besar Analisis Kompleksitas Algoritma: aplikasi web yang membandingkan Binary Search iteratif dan rekursif pada data jumlah penduduk per wilayah.

## Fitur

- Cari wilayah menurut jumlah penduduk dari CSV yang diunggah, dengan metode iteratif atau rekursif.
- Uji running time kedua metode pada berbagai ukuran data.
- Skenario rata-rata, terbaik, dan terburuk.
- Hasil berupa tabel, grafik running time, dan grafik jumlah langkah (teori dan terukur).

## Struktur File

```text
├── index.html        halaman aplikasi
├── style.css         tampilan
├── algoritma.js      Binary Search iteratif dan rekursif
├── app.js            baca CSV, pencarian, uji waktu, grafik
├── data/             data BPS dan data sintetis
└── vendor/           Chart.js 4.6.3
```

## Cara Menjalankan

```bash
git clone https://github.com/dpndri/binary-search-penduduk.git
```

Buka `index.html` di browser. Grafik tetap tampil tanpa internet (Chart.js disimpan di `vendor/`).

<details>
<summary><b>Data yang dipakai</b></summary>
<br>

- Pencarian: unggah CSV dari https://bps.go.id atau https://data.go.id.
  File harus memiliki kolom nama wilayah dan jumlah penduduk (kolom tahun opsional),
  dengan satu baris judul di paling atas.
- Data siap unggah: `data/penduduk-kabkota-sp2020.csv`, 514 kabupaten/kota,
  Sensus Penduduk 2020 BPS (https://sensus.bps.go.id/topik/tabular/sp2020/1),
  diunduh 10 Desember 2026.
- Data sintetis berbasis BPS: `data/sintetis-10000.csv` (514 baris asli dan 9.486 baris
  buatan, kolom `Keterangan` membedakannya). Aplikasi memakai `data/sintetis-10000.js`
  dengan isi yang sama; ukuran n memakai n baris pertama, lalu diurutkan.
- Uji running time: pilih data sintetis (sampai 10.000) atau BPS (sampel acak dari
  CSV yang diunggah, ukuran maksimal sebanyak barisnya).

</details>

## Tim

Kelompok "Tabah Sampai Akhir!" (IF-49-08):

- Muhammad Irgie Dapiandri ([@dpndri](https://github.com/dpndri))
- Adrian Hermawan
- Hairul Hakim
