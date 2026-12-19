// $("abc") artinya ambil elemen HTML yang id-nya "abc"
function $(id) {
  return document.getElementById(id);
}

// format angka gaya Indonesia, contoh 22547 menjadi 22.547
function format(angka) {
  return angka.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

// urutkan angka dari kecil ke besar
function urutkanAngka(daftar) {
  return daftar.sort(function (a, b) {
    return a - b;
  });
}

let header = [];   // judul kolom CSV
let barisCsv = []; // isi CSV tanpa judul
let rekaman = [];  // data terurut menurut jumlah penduduk
let nilai = [];    // hanya angka jumlah penduduk, urutan sama dengan rekaman

// ---------- Membaca CSV ----------

// mengubah teks CSV menjadi array baris, tiap baris berisi array sel
function parseCsv(teks) {
  teks = teks.replace(/^\uFEFF/, ""); // buang tanda BOM di awal file

  // pemisah ditentukan dari baris judul
  const barisJudul = teks.split("\n")[0];
  let pemisah = ",";
  if (barisJudul.includes(";")) {
    pemisah = ";";
  } else if (barisJudul.includes("\t")) {
    pemisah = "\t";
  }

  const hasil = [];
  let baris = [];
  let sel = "";
  let dalamKutip = false; // di dalam tanda kutip, koma bukan pemisah

  // baca teks huruf demi huruf
  for (let i = 0; i < teks.length; i++) {
    const huruf = teks[i];

    if (dalamKutip) {
      if (huruf !== '"') {
        sel += huruf;
      } else if (teks[i + 1] === '"') {
        sel += '"'; // dua kutip berurutan berarti satu kutip
        i++;
      } else {
        dalamKutip = false;
      }
    } else if (huruf === '"') {
      dalamKutip = true;
    } else if (huruf === pemisah) {
      baris.push(sel.trim());
      sel = "";
    } else if (huruf === "\n") {
      baris.push(sel.trim());
      hasil.push(baris);
      baris = [];
      sel = "";
    } else if (huruf !== "\r") {
      sel += huruf;
    }
  }

  // baris terakhir yang tidak diakhiri enter
  if (sel !== "" || baris.length > 0) {
    baris.push(sel.trim());
    hasil.push(baris);
  }

  // buang baris yang semua selnya kosong
  return hasil.filter(function (b) {
    return b.join("") !== "";
  });
}

// Menerima 1234567, 1.234.567, 1,234,567, 1234,5 dan 1.234,5
function keAngka(teks) {
  let s = String(teks || "").replace(/\s/g, ""); // buang spasi

  const titikRibuan = /^\d{1,3}(\.\d{3})+(,\d+)?$/; // 1.234.567,5
  const komaRibuan = /^\d{1,3}(,\d{3})+(\.\d+)?$/;  // 1,234,567.5

  if (titikRibuan.test(s)) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (komaRibuan.test(s)) {
    s = s.replace(/,/g, "");
  } else {
    s = s.replace(",", ".");
  }

  // selain angka dianggap tidak sah
  if (/^\d+(\.\d+)?$/.test(s)) {
    return Number(s);
  }
  return NaN;
}

// ---------- Pilihan kolom ----------

function tambahPilihan(select, nilaiPilihan, teks) {
  select.appendChild(new Option(teks, nilaiPilihan));
}

// mencari nomor kolom yang judulnya cocok; kolom "kode" dilewati
function cariKolom(pola) {
  for (let i = 0; i < header.length; i++) {
    if (pola.test(header[i]) && !/kode/i.test(header[i])) {
      return i;
    }
  }
  return -1;
}

function tebakKolomNama() {
  // judul yang mengandung "nama" diutamakan
  let i = cariKolom(/nama/i);
  if (i === -1) {
    // lalu nama wilayah, asal bukan kolom jumlah
    i = cariKolom(/^(?!.*(penduduk|jumlah|total)).*(wilayah|provinsi|kabupaten|kecamatan|desa)/i);
  }
  return i;
}

$("file").addEventListener("change", async function (event) {
  const file = event.target.files[0];
  if (!file) {
    $("namaFile").textContent = "Belum ada file dipilih";
    return;
  }
  $("namaFile").textContent = file.name;

  const semua = parseCsv(await file.text());
  if (semua.length < 2) {
    $("status").textContent = "CSV kosong atau tidak terbaca.";
    return;
  }
  header = semua[0];
  barisCsv = semua.slice(1);

  // isi ketiga pilihan kolom
  $("kolNama").innerHTML = "";
  $("kolJumlah").innerHTML = "";
  $("kolTahun").innerHTML = "";
  tambahPilihan($("kolTahun"), "-1", "(tidak ada)");

  for (let i = 0; i < header.length; i++) {
    const judul = header[i] || "Kolom " + (i + 1);
    tambahPilihan($("kolNama"), String(i), judul);
    tambahPilihan($("kolJumlah"), String(i), judul);
    tambahPilihan($("kolTahun"), String(i), judul);
  }

  const iNama = tebakKolomNama();
  const iJumlah = cariKolom(/penduduk|jumlah|total/i);
  const iTahun = header.findIndex(function (judul) {
    return /tahun/i.test(judul);
  });

  // kalau tidak dikenali: kolom pertama untuk nama, kedua untuk jumlah
  $("kolNama").value = String(iNama === -1 ? 0 : iNama);
  $("kolJumlah").value = String(iJumlah === -1 ? 1 : iJumlah);
  $("kolTahun").value = String(iTahun);
  isiTahun();

  // pilihan kolom hanya ditampilkan jika judul kolom tidak dikenali
  const dikenali = iNama !== -1 && iJumlah !== -1 && iNama !== iJumlah;
  $("kolom").hidden = dikenali && rekaman.length > 0;
});

// mengisi pilihan tahun dengan tahun yang ada di CSV
function isiTahun() {
  const kolomTahun = Number($("kolTahun").value);
  const daftarTahun = [];

  if (kolomTahun >= 0) {
    for (const baris of barisCsv) {
      const tahun = baris[kolomTahun];
      if (tahun && !daftarTahun.includes(tahun)) {
        daftarTahun.push(tahun);
      }
    }
    daftarTahun.sort();
  }

  $("tahun").innerHTML = "";
  tambahPilihan($("tahun"), "", "Semua");
  for (const tahun of daftarTahun) {
    tambahPilihan($("tahun"), tahun, tahun);
  }
  $("tahun").value = "";
  susunData();
}

// mengambil data dari CSV sesuai pilihan kolom, lalu mengurutkannya
function susunData() {
  const kolomNama = Number($("kolNama").value);
  const kolomJumlah = Number($("kolJumlah").value);
  const kolomTahun = Number($("kolTahun").value);
  const tahunDipilih = $("tahun").value;

  rekaman = [];
  for (const baris of barisCsv) {
    if (tahunDipilih !== "" && baris[kolomTahun] !== tahunDipilih) {
      continue;
    }
    const jumlah = keAngka(baris[kolomJumlah]);
    if (Number.isNaN(jumlah)) {
      continue;
    }
    rekaman.push({
      nama: baris[kolomNama],
      tahun: kolomTahun < 0 ? "-" : baris[kolomTahun],
      jumlah: jumlah,
    });
  }

  // binary search hanya bisa dipakai pada data yang terurut
  rekaman.sort(function (a, b) {
    return a.jumlah - b.jumlah;
  });
  nilai = rekaman.map(function (r) {
    return r.jumlah;
  });

  if (rekaman.length > 0) {
    $("status").textContent = format(rekaman.length) + " data, terurut dari " +
      format(nilai[0]) + " sampai " + format(nilai[nilai.length - 1]) + ".";
  } else {
    $("status").textContent = "Tidak ada angka yang terbaca. Periksa pilihan kolom.";
  }
  $("status").classList.toggle("kosong", rekaman.length === 0);
  $("cari").disabled = rekaman.length === 0;
  $("hasilCari").innerHTML = "";
}

$("kolTahun").addEventListener("change", isiTahun);
$("kolNama").addEventListener("change", susunData);
$("kolJumlah").addEventListener("change", susunData);
$("tahun").addEventListener("change", susunData);

// ---------- Pencarian ----------

function buatElemen(tag, teks, kelas) {
  const elemen = document.createElement(tag);
  elemen.textContent = teks;
  elemen.className = kelas || "";
  return elemen;
}

// menampilkan judul dan satu kartu untuk tiap data
function tampilkanRekaman(judul, daftar) {
  $("hasilCari").innerHTML = "";
  $("hasilCari").appendChild(buatElemen("p", judul, "judul-hasil"));

  for (const r of daftar) {
    const kiri = buatElemen("div", "");
    kiri.appendChild(buatElemen("strong", r.nama));
    kiri.appendChild(buatElemen("small", "Tahun " + r.tahun));

    const kanan = buatElemen("div", format(r.jumlah), "angka");
    kanan.appendChild(buatElemen("small", "jiwa"));

    const kartu = buatElemen("div", "", "hasil");
    kartu.appendChild(kiri);
    kartu.appendChild(kanan);
    $("hasilCari").appendChild(kartu);
  }
}

// posisi pertama yang nilainya >= target (lower bound), O(log n)
function posisiTerdekat(target) {
  let kiri = 0;
  let kanan = nilai.length;

  while (kiri < kanan) {
    const tengah = Math.floor((kiri + kanan) / 2);
    if (nilai[tengah] < target) {
      kiri = tengah + 1;
    } else {
      kanan = tengah;
    }
  }
  return kiri;
}

$("cari").addEventListener("click", function () {
  const target = keAngka($("target").value);
  if (Number.isNaN(target)) {
    tampilkanRekaman("Masukkan angka, misalnya 22547 atau 22.547.", []);
    return;
  }

  let indeks;
  if ($("metodeCari").value === "iteratif") {
    indeks = binarySearchIteratif(nilai, target);
  } else {
    indeks = binarySearchRekursif(nilai, target);
  }
  const langkah = hitungLangkah(nilai, target);

  if (indeks >= 0) {
    // wilayah lain dengan jumlah yang sama berada tepat di sebelahnya
    let awal = indeks;
    let akhir = indeks;
    while (nilai[awal - 1] === target) awal--;
    while (nilai[akhir + 1] === target) akhir++;
    tampilkanRekaman("Ditemukan dalam " + langkah + " langkah:", rekaman.slice(awal, akhir + 1));
  } else {
    // tampilkan satu data di bawah target dan satu di atasnya
    const p = posisiTerdekat(target);
    tampilkanRekaman("Tidak ditemukan (" + langkah + " langkah). Nilai terdekat:",
      rekaman.slice(Math.max(0, p - 1), p + 1));
  }
});

// ---------- Uji running time ----------

const PENCARIAN = 100000; // pencarian per percobaan, agar waktunya terukur
const PERCOBAAN = 7;      // diambil median
const JUMLAH_TARGET = 1024;

// n baris pertama data sintetis berbasis BPS (data/sintetis-10000.csv), diurutkan
function buatData(n) {
  return urutkanAngka(DATA_SINTETIS.slice(0, n));
}

// n angka yang diambil acak dari data CSV, lalu diurutkan kembali
function sampelData(n) {
  const acak = nilai.slice(); // salinan, agar data asli tidak teracak
  for (let i = 0; i < n; i++) {
    // tukar posisi i dengan posisi acak di belakangnya
    const j = i + Math.floor(Math.random() * (acak.length - i));
    const simpan = acak[i];
    acak[i] = acak[j];
    acak[j] = simpan;
  }
  return urutkanAngka(acak.slice(0, n));
}

// daftar ukuran disimpan terpisah untuk tiap sumber data
const daftarUkuran = { sintetis: $("ukuran").value, bps: "1, 10, 20, 50, 100, 200, 300, 400, 514" };
let sumberAktif = "sintetis";
$("sumber").value = sumberAktif;
$("sumber").addEventListener("change", function () {
  daftarUkuran[sumberAktif] = $("ukuran").value;
  sumberAktif = $("sumber").value;
  $("ukuran").value = daftarUkuran[sumberAktif];
});

// menyiapkan angka-angka yang akan dicari saat pengujian
function buatTarget(data, skenario) {
  const n = data.length;
  const target = [];

  for (let i = 0; i < JUMLAH_TARGET; i++) {
    if (skenario === "terbaik") {
      target.push(data[Math.floor((n - 1) / 2)]); // elemen tengah
    } else if (skenario === "terburuk") {
      target.push(data[n - 1] + 1); // lebih besar dari semua data
    } else {
      target.push(data[Math.floor(Math.random() * n)]);
    }
  }
  return target;
}

let penampung = 0; // mencegah browser membuang pemanggilan yang hasilnya tidak dipakai

// waktu rata-rata satu pencarian, dalam nanodetik
function ukurSekali(fungsi, data, target) {
  const mulai = performance.now(); // satuannya milidetik
  for (let i = 0; i < PENCARIAN; i++) {
    penampung += fungsi(data, target[i % JUMLAH_TARGET]);
  }
  const lama = performance.now() - mulai;
  return (lama * 1000000) / PENCARIAN; // 1 milidetik = 1.000.000 nanodetik
}

// nilai tengah setelah diurutkan
function median(daftar) {
  urutkanAngka(daftar);
  return daftar[Math.floor(daftar.length / 2)];
}

let grafik;

// satu garis pada grafik
function buatGaris(hasil, label, kunci, warna) {
  const titik = hasil.map(function (h) {
    return { x: h.n, y: h[kunci] };
  });
  return { label: label, data: titik, borderColor: warna, backgroundColor: warna };
}

function gambarGrafik(hasil) {
  if (typeof Chart === "undefined") {
    $("statusUji").textContent += " Grafik tidak tampil: Chart.js gagal dimuat (perlu internet).";
    return;
  }
  if (grafik) {
    grafik.destroy(); // hapus grafik lama
  }

  const garis = [];
  if (hasil[0].iteratif !== null) {
    garis.push(buatGaris(hasil, "Iteratif", "iteratif", "#1d4ed8"));
  }
  if (hasil[0].rekursif !== null) {
    garis.push(buatGaris(hasil, "Rekursif", "rekursif", "#ea580c"));
  }

  grafik = new Chart($("grafik"), {
    type: "line",
    data: { datasets: garis },
    options: {
      maintainAspectRatio: false,
      animation: false,
      scales: {
        x: {
          type: "logarithmic",
          min: hasil[0].n,
          max: hasil[hasil.length - 1].n,
          // tanda sumbu tepat di ukuran yang diuji
          afterBuildTicks: function (sumbu) {
            sumbu.ticks = hasil.map(function (h) {
              return { value: h.n };
            });
          },
          ticks: { callback: function (v) { return format(v); } },
          title: { display: true, text: "Ukuran masukan (n), skala logaritmik" },
        },
        y: { beginAtZero: true, title: { display: true, text: "ns per pencarian" } },
      },
    },
  });
}

// membaca kotak "ukuran masukan" menjadi array angka yang unik dan terurut
function bacaUkuran() {
  // titik pemisah ribuan dibuang dulu, agar 10.000 tidak terbaca 10
  const teks = $("ukuran").value.replace(/\.(?=\d{3}(?!\d))/g, "");
  const ukuran = [];

  for (const potongan of teks.split(/[,;\s]+/)) {
    if (potongan === "") continue;
    const n = Number(potongan);
    if (!ukuran.includes(n)) ukuran.push(n);
  }
  return urutkanAngka(ukuran);
}

// menguji satu ukuran n
function ujiUkuran(n, sumber, metode, skenario) {
  const data = sumber === "bps" ? sampelData(n) : buatData(n);
  const target = buatTarget(data, skenario);
  const waktuIteratif = [];
  const waktuRekursif = [];

  for (let t = 0; t < PERCOBAAN; t++) {
    if (metode !== "rekursif") {
      waktuIteratif.push(ukurSekali(binarySearchIteratif, data, target));
    }
    if (metode !== "iteratif") {
      waktuRekursif.push(ukurSekali(binarySearchRekursif, data, target));
    }
  }

  let totalLangkah = 0;
  for (const x of target) {
    totalLangkah += hitungLangkah(data, x);
  }

  return {
    n: n,
    iteratif: waktuIteratif.length > 0 ? median(waktuIteratif) : null,
    rekursif: waktuRekursif.length > 0 ? median(waktuRekursif) : null,
    langkah: totalLangkah / target.length,
  };
}

function tambahBarisTabel(h) {
  const baris = $("tabel").insertRow();
  for (const v of [h.n, h.iteratif, h.rekursif, h.langkah]) {
    baris.insertCell().textContent = v === null ? "-" : format(v);
  }
}

// memberi kesempatan browser memperbarui tampilan
function jeda() {
  return new Promise(function (selesai) {
    setTimeout(selesai, 0);
  });
}

$("uji").addEventListener("click", async function () {
  const ukuran = bacaUkuran();
  const sumber = $("sumber").value;

  // periksa masukan
  if (sumber === "bps" && nilai.length === 0) {
    $("statusUji").textContent = "Unggah CSV BPS di bagian 1 terlebih dahulu.";
    return;
  }
  const maks = sumber === "bps" ? nilai.length : DATA_SINTETIS.length;
  const adaYangSalah = ukuran.some(function (n) {
    return !Number.isInteger(n) || n < 1 || n > maks;
  });
  if (ukuran.length === 0 || adaYangSalah) {
    $("statusUji").textContent = "Ukuran harus bilangan bulat 1 sampai " + format(maks) + ".";
    return;
  }

  const metode = $("metodeUji").value;
  const skenario = $("skenario").value;
  $("uji").disabled = true;
  $("tabel").innerHTML = "";

  try {
    // pemanasan agar JIT sudah mengompilasi kedua fungsi
    const awal = buatData(1000);
    const targetAwal = buatTarget(awal, "acak");
    ukurSekali(binarySearchIteratif, awal, targetAwal);
    ukurSekali(binarySearchRekursif, awal, targetAwal);

    const hasil = [];
    for (const n of ukuran) {
      $("statusUji").textContent = "Mengukur n = " + format(n) + "...";
      await jeda();
      const h = ujiUkuran(n, sumber, metode, skenario);
      hasil.push(h);
      tambahBarisTabel(h);
    }

    $("statusUji").textContent = "Selesai, data " + (sumber === "bps" ? "BPS" : "sintetis") +
      ". Waktu = median " + PERCOBAAN + " percobaan, masing-masing " + format(PENCARIAN) + " pencarian.";
    gambarGrafik(hasil);
  } catch (e) {
    $("statusUji").textContent = "Uji gagal: " + e.message;
  } finally {
    $("uji").disabled = false;
  }
});
