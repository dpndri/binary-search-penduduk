# Binary Search Data Penduduk

Tugas Besar Analisis Kompleksitas Algoritma: membandingkan Binary Search iteratif
dan rekursif pada data jumlah penduduk per wilayah.

Kelompok "Tabah Sampai Akhir!" (IF-49-08):
- 103012500187 Muhammad Irgie Dapiandri
- 103012500098 Adrian Hermawan
- 103012500073 Hairul Hakim

## Cara menjalankan

Buka `index.html` di browser. Grafik memerlukan internet (Chart.js dari CDN).

## Data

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
