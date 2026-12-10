// Binary Search pada array angka yang terurut menaik.
// Keduanya mengembalikan indeks target, atau -1 jika tidak ada.

function binarySearchIteratif(data, target) {
  let kiri = 0;
  let kanan = data.length - 1;
  while (kiri <= kanan) {
    const tengah = (kiri + kanan) >> 1;
    if (data[tengah] === target) return tengah;
    if (data[tengah] < target) kiri = tengah + 1;
    else kanan = tengah - 1;
  }
  return -1;
}

function binarySearchRekursif(data, target, kiri = 0, kanan = data.length - 1) {
  if (kiri > kanan) return -1;
  const tengah = (kiri + kanan) >> 1;
  if (data[tengah] === target) return tengah;
  if (data[tengah] < target) return binarySearchRekursif(data, target, tengah + 1, kanan);
  return binarySearchRekursif(data, target, kiri, tengah - 1);
}

// Jumlah elemen tengah yang diperiksa. Sama untuk kedua versi.
function hitungLangkah(data, target) {
  let kiri = 0;
  let kanan = data.length - 1;
  let langkah = 0;
  while (kiri <= kanan) {
    const tengah = (kiri + kanan) >> 1;
    langkah++;
    if (data[tengah] === target) break;
    if (data[tengah] < target) kiri = tengah + 1;
    else kanan = tengah - 1;
  }
  return langkah;
}

if (typeof module !== "undefined") {
  module.exports = { binarySearchIteratif, binarySearchRekursif, hitungLangkah };
}
