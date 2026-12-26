# Binary Search Data Penduduk

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)

Aplikasi web untuk membandingkan Binary Search versi iteratif dan rekursif pada data jumlah penduduk kabupaten/kota di Indonesia. Dibuat untuk Tugas Besar Analisis Kompleksitas Algoritma.

![Hasil uji running time](docs/tampilan.png)

## Fitur

- Cari wilayah berdasarkan jumlah penduduk dari file CSV.
- Bandingkan running time kedua versi pada berbagai ukuran data.
- Pilih skenario rata-rata, terbaik, atau terburuk.
- Bandingkan jumlah langkah program dengan rumus teori.

## Cara Menjalankan

```bash
git clone https://github.com/dpndri/binary-search-penduduk.git
```

Buka `index.html` di browser. Tidak perlu instalasi atau koneksi internet.

- **Mencari wilayah:** unggah `data/penduduk-kabkota-sp2020.csv`, isi jumlah penduduk, lalu klik **Cari**.
- **Menguji running time:** atur ukuran data dan skenario, lalu klik **Jalankan**.

## Kompleksitas

| | Iteratif | Rekursif |
|---|---|---|
| Waktu, terbaik | O(1) | O(1) |
| Waktu, rata-rata dan terburuk | O(log n) | O(log n) |
| Ruang | O(1) | O(log n) |

Versi rekursif memakai ruang tambahan untuk call stack.

## Data

| File | Isi |
|---|---|
| `penduduk-kabkota-sp2020.csv` | 514 kabupaten/kota dari [Sensus Penduduk 2020 BPS](https://sensus.bps.go.id/topik/tabular/sp2020/1) |
| `sintetis-10000.csv` | 514 data BPS ditambah 9.486 baris buatan untuk menguji ukuran data yang lebih besar |

CSV lain, misalnya dari [BPS](https://bps.go.id) atau [data.go.id](https://data.go.id), bisa dipakai selama punya baris judul serta kolom nama wilayah dan jumlah penduduk.

## Struktur File

```text
├── index.html        halaman aplikasi
├── style.css         tampilan
├── algoritma.js      Binary Search iteratif dan rekursif
├── app.js            baca CSV, pencarian, uji waktu, dan grafik
├── data/             data BPS dan data sintetis
├── docs/             gambar README
└── vendor/           Chart.js 4.6.3
```

## Tim

Kelompok "Tabah Sampai Akhir!", IF-49-08:

- Muhammad Irgie Dapiandri ([@dpndri](https://github.com/dpndri))
- Adrian Hermawan
- Hairul Hakim
