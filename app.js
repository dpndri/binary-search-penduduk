const $ = (id) => document.getElementById(id);
const format = (x) => x.toLocaleString("id-ID", { maximumFractionDigits: 2 });

let header = [];
let barisCsv = [];
let rekaman = []; // data terurut menurut jumlah penduduk
let nilai = [];   // hanya angka jumlah penduduk, urutan sama dengan rekaman

// ---------- Membaca CSV ----------

function parseCsv(teks) {
  teks = teks.replace(/^﻿/, "");
  const awal = teks.split(/\r?\n/)[0];
  const pemisah = [";", "\t", ","].find((p) => awal.includes(p)) || ",";
  const hasil = [];
  let baris = [], sel = "", kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (kutip) {
      if (c !== '"') sel += c;
      else if (teks[i + 1] === '"') { sel += '"'; i++; }
      else kutip = false;
    } else if (c === '"') kutip = true;
    else if (c === pemisah) { baris.push(sel.trim()); sel = ""; }
    else if (c === "\n") { baris.push(sel.trim()); hasil.push(baris); baris = []; sel = ""; }
    else if (c !== "\r") sel += c;
  }
  if (sel || baris.length) { baris.push(sel.trim()); hasil.push(baris); }
  return hasil.filter((b) => b.some((s) => s !== ""));
}

// Menerima 1234567, 1.234.567, 1,234,567, 1234,5 dan 1.234,5
function keAngka(teks) {
  let s = String(teks ?? "").replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
  else s = s.replace(",", ".");
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

function isiPilihan(select, daftar, terpilih) {
  select.replaceChildren(...daftar.map(([v, t]) => new Option(t, v)));
  select.value = terpilih;
}

$("file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  $("namaFile").textContent = file ? file.name : "Belum ada file dipilih";
  if (!file) return;
  const semua = parseCsv(await file.text());
  if (semua.length < 2) {
    // data lama dibuang, agar tidak ikut dicari atau diuji
    header = [];
    barisCsv = [];
    susunData();
    $("kolom").hidden = true;
    $("pilihTahun").hidden = true;
    $("status").textContent = "CSV kosong atau tidak terbaca.";
    return;
  }
  [header, ...barisCsv] = semua;

  const opsi = header.map((h, i) => [String(i), h || `Kolom ${i + 1}`]);
  // pola dicoba berurutan; kolom "kode" tidak dipakai sebagai nama atau jumlah
  const cariKolom = (...pola) => {
    for (const p of pola) {
      const i = header.findIndex((h) => p.test(h) && !/kode/i.test(h));
      if (i >= 0) return i;
    }
    return -1;
  };
  const iNama = cariKolom(/nama.*(kab|kota|kec|desa|kelurahan)/i, /nama/i, /^(?!.*(penduduk|jumlah|total)).*(wilayah|provinsi|kabupaten|kecamatan|desa)/i);
  // judul "penduduk" diutamakan; rincian (laki-laki, kepadatan, dll.) dilewati dulu
  const bukanRincian = "^(?!.*(laki|perempuan|kepadatan|laju|pertumbuhan|persentase|rasio|distribusi|rumah tangga))";
  const iJumlah = cariKolom(
    new RegExp(`${bukanRincian}.*penduduk`, "i"),
    new RegExp(`${bukanRincian}.*(jumlah|total)`, "i"),
    /penduduk|jumlah|total/i,
  );
  const iTahun = header.findIndex((h) => /tahun/i.test(h) && !/penduduk|jumlah|total/i.test(h));
  isiPilihan($("kolNama"), opsi, String(iNama >= 0 ? iNama : 0));
  isiPilihan($("kolJumlah"), opsi, String(iJumlah >= 0 ? iJumlah : 1));
  isiPilihan($("kolTahun"), [["-1", "(tidak ada)"], ...opsi], String(iTahun));
  isiTahun();
  // pilihan kolom hanya ditampilkan jika judul kolom tidak dikenali atau calonnya lebih dari satu
  const calonJumlah = header.filter((h) => /penduduk|jumlah|total/i.test(h) && !/kode/i.test(h));
  const dikenali = iNama >= 0 && iJumlah >= 0 && iNama !== iJumlah && calonJumlah.length === 1;
  $("kolom").hidden = dikenali && rekaman.length > 0;
});

function isiTahun() {
  const k = Number($("kolTahun").value);
  const daftar = k < 0 ? [] : [...new Set(barisCsv.map((b) => b[k]).filter(Boolean))].sort();
  isiPilihan($("tahun"), [["", "Semua"], ...daftar.map((t) => [t, t])], "");
  // filter tahun tampil hanya jika data memuat lebih dari satu tahun
  $("pilihTahun").hidden = daftar.length < 2;
  susunData();
}

function susunData() {
  const kn = Number($("kolNama").value);
  const kj = Number($("kolJumlah").value);
  const kt = Number($("kolTahun").value);
  const tahun = $("tahun").value;

  rekaman = barisCsv
    .filter((b) => !tahun || b[kt] === tahun)
    .map((b) => ({ nama: b[kn], tahun: kt < 0 ? "-" : b[kt], jumlah: keAngka(b[kj]) }))
    .filter((r) => !Number.isNaN(r.jumlah))
    .sort((a, b) => a.jumlah - b.jumlah);
  nilai = rekaman.map((r) => r.jumlah);

  $("status").textContent = rekaman.length
    ? `${format(rekaman.length)} data, terurut dari ${format(nilai[0])} sampai ${format(nilai.at(-1))}.`
    : "Tidak ada angka yang terbaca. Periksa pilihan kolom.";
  $("status").classList.toggle("kosong", !rekaman.length);
  $("cari").disabled = rekaman.length === 0;
  $("hasilCari").replaceChildren();
}

$("kolTahun").addEventListener("change", isiTahun);
["kolNama", "kolJumlah", "tahun"].forEach((id) => $(id).addEventListener("change", susunData));

// ---------- Pencarian ----------

function buatElemen(tag, teks, kelas = "") {
  const el = document.createElement(tag);
  el.textContent = teks;
  el.className = kelas;
  return el;
}

function tampilkanRekaman(judul, daftar) {
  const kartu = daftar.map((r) => {
    const kiri = buatElemen("div", "");
    kiri.append(buatElemen("strong", r.nama), buatElemen("small", `Tahun ${r.tahun}`));
    const angka = buatElemen("div", format(r.jumlah), "angka");
    angka.append(buatElemen("small", "jiwa"));
    const el = buatElemen("div", "", "hasil");
    el.append(kiri, angka);
    return el;
  });
  $("hasilCari").replaceChildren(buatElemen("p", judul, "judul-hasil"), ...kartu);
}

$("cari").addEventListener("click", () => {
  const target = keAngka($("target").value);
  if (Number.isNaN(target)) {
    tampilkanRekaman("Masukkan angka, misalnya 22547 atau 22.547.", []);
    return;
  }
  const fungsi = $("metodeCari").value === "iteratif" ? binarySearchIteratif : binarySearchRekursif;
  const i = fungsi(nilai, target);
  const langkah = hitungLangkah(nilai, target);

  if (i >= 0) {
    // wilayah lain dengan jumlah yang sama berada tepat di sebelahnya
    let a = i, b = i;
    while (nilai[a - 1] === target) a--;
    while (nilai[b + 1] === target) b++;
    tampilkanRekaman(`Ditemukan dalam ${langkah} langkah:`, rekaman.slice(a, b + 1));
  } else {
    // lower bound: posisi pertama yang nilainya >= target, O(log n)
    let p = 0, akhir = nilai.length;
    while (p < akhir) {
      const tengah = (p + akhir) >> 1;
      if (nilai[tengah] < target) p = tengah + 1;
      else akhir = tengah;
    }
    tampilkanRekaman(`Tidak ditemukan (${langkah} langkah). Nilai terdekat:`,
      rekaman.slice(Math.max(0, p - 1), p + 1));
  }
});

// ---------- Uji running time ----------

const PENCARIAN = 100000; // pencarian per percobaan, agar waktunya terukur
const PERCOBAAN = 7;      // diambil median

// n baris pertama data sintetis berbasis BPS (data/sintetis-10000.csv), diurutkan
function buatData(n) {
  return DATA_SINTETIS.slice(0, n).sort((a, b) => a - b);
}

// n angka yang diambil acak dari data CSV, lalu diurutkan kembali
function sampelData(n) {
  const acak = nilai.slice();
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (acak.length - i));
    [acak[i], acak[j]] = [acak[j], acak[i]];
  }
  return acak.slice(0, n).sort((a, b) => a - b);
}

// daftar ukuran disimpan terpisah untuk tiap sumber data
const daftarUkuran = { sintetis: $("ukuran").value, bps: "1, 10, 20, 50, 100, 200, 300, 400, 514" };
let sumberAktif = "sintetis";
$("sumber").value = sumberAktif;
$("sumber").addEventListener("change", () => {
  daftarUkuran[sumberAktif] = $("ukuran").value;
  sumberAktif = $("sumber").value;
  $("ukuran").value = daftarUkuran[sumberAktif];
});

function buatTarget(data, skenario) {
  const n = data.length;
  return Array.from({ length: 1024 }, () => {
    if (skenario === "terbaik") return data[(n - 1) >> 1];
    if (skenario === "terburuk") return data[n - 1] + 1;
    return data[Math.floor(Math.random() * n)];
  });
}

let penampung = 0; // mencegah browser membuang pemanggilan yang hasilnya tidak dipakai

function ukurSekali(fungsi, data, target) {
  const mulai = performance.now();
  for (let i = 0; i < PENCARIAN; i++) penampung += fungsi(data, target[i & 1023]);
  return ((performance.now() - mulai) * 1e6) / PENCARIAN; // nanodetik per pencarian
}

const median = (a) => a.sort((x, y) => x - y)[a.length >> 1];

let grafik, grafikLangkah;

// jumlah langkah terukur (titik) dibandingkan rumus teori (garis putus-putus)
function gambarGrafikLangkah(hasil) {
  if (typeof Chart === "undefined") return;
  $("ketLangkah").hidden = false;
  const titik = (f) => hasil.map((h) => ({ x: h.n, y: f(h) }));
  const teori = (label, warna, f) => ({
    label, data: titik((h) => f(h.n)), borderColor: warna, borderDash: [6, 4], pointRadius: 0,
  });
  const terukur = (label, warna, k) => ({
    label, data: titik((h) => h[k]), borderColor: warna, backgroundColor: warna, pointRadius: 5, showLine: false,
  });
  grafikLangkah = new Chart($("grafikLangkah"), {
    type: "line",
    data: {
      datasets: [
        teori("Teori terburuk", "#dc2626", (n) => Math.floor(Math.log2(n)) + 1),
        terukur("Terukur terburuk", "#dc2626", "langkahTerburuk"),
        teori("Teori rata-rata", "#1d4ed8", (n) => ((n + 1) / n) * Math.log2(n + 1) - 1),
        terukur("Terukur rata-rata", "#1d4ed8", "langkahRata"),
      ],
    },
    options: {
      maintainAspectRatio: false,
      animation: false,
      scales: {
        x: {
          type: "logarithmic",
          min: hasil[0].n,
          max: hasil.at(-1).n,
          afterBuildTicks: (sumbu) => { sumbu.ticks = hasil.map((h) => ({ value: h.n })); },
          ticks: { callback: (v) => format(v) },
          title: { display: true, text: "Ukuran masukan (n), skala logaritmik" },
        },
        y: { beginAtZero: true, title: { display: true, text: "Jumlah langkah" } },
      },
    },
  });
}

function gambarGrafik(hasil) {
  if (typeof Chart === "undefined") {
    $("statusUji").textContent += " Grafik tidak tampil: Chart.js gagal dimuat (folder vendor tidak ditemukan).";
    return;
  }
  grafik?.destroy();
  const seri = [["Iteratif", "iteratif", "#1d4ed8"], ["Rekursif", "rekursif", "#ea580c"]]
    .filter(([, k]) => hasil[0][k] !== null)
    .map(([label, k, warna]) => ({
      label, data: hasil.map((h) => ({ x: h.n, y: h[k] })), borderColor: warna, backgroundColor: warna,
    }));
  grafik = new Chart($("grafik"), {
    type: "line",
    data: { datasets: seri },
    options: {
      maintainAspectRatio: false,
      animation: false,
      scales: {
        x: {
          type: "logarithmic",
          min: hasil[0].n,
          max: hasil.at(-1).n,
          // tanda sumbu tepat di ukuran yang diuji
          afterBuildTicks: (sumbu) => { sumbu.ticks = hasil.map((h) => ({ value: h.n })); },
          ticks: { callback: (v) => format(v) },
          title: { display: true, text: "Ukuran masukan (n), skala logaritmik" },
        },
        y: { beginAtZero: true, title: { display: true, text: "ns per pencarian" } },
      },
    },
  });
}

$("uji").addEventListener("click", async () => {
  // titik pemisah ribuan dibuang dulu, agar 10.000 tidak terbaca 10
  const teksUkuran = $("ukuran").value.replace(/\.(?=\d{3}(?!\d))/g, "");
  const ukuran = [...new Set(teksUkuran.split(/[,;\s]+/).filter(Boolean).map(Number))]
    .sort((a, b) => a - b);
  const sumber = $("sumber").value;
  // hasil uji sebelumnya dibuang, agar tidak tertukar dengan masukan yang baru
  $("tabel").replaceChildren();
  grafik?.destroy();
  grafikLangkah?.destroy();
  $("ketLangkah").hidden = true;
  if (sumber === "bps" && !nilai.length) {
    $("statusUji").textContent = "Unggah CSV BPS di bagian 1 terlebih dahulu.";
    return;
  }
  const maks = sumber === "bps" ? nilai.length : DATA_SINTETIS.length;
  if (!ukuran.length || ukuran.some((n) => !Number.isInteger(n) || n < 1 || n > maks)) {
    $("statusUji").textContent = `Ukuran harus bilangan bulat 1 sampai ${format(maks)}.`;
    return;
  }
  const pilih = $("metodeUji").value;
  const skenario = $("skenario").value;
  $("uji").disabled = true;

  try {
    // pemanasan agar JIT sudah mengompilasi kedua fungsi
    const awal = buatData(1000);
    const targetAwal = buatTarget(awal, "acak");
    ukurSekali(binarySearchIteratif, awal, targetAwal);
    ukurSekali(binarySearchRekursif, awal, targetAwal);

    const hasil = [];
    for (const n of ukuran) {
      $("statusUji").textContent = `Mengukur n = ${format(n)}...`;
      await new Promise((r) => setTimeout(r, 0));
      const data = sumber === "bps" ? sampelData(n) : buatData(n);
      const target = buatTarget(data, skenario);
      const wi = [], wr = [];
      for (let t = 0; t < PERCOBAAN; t++) {
        if (pilih !== "rekursif") wi.push(ukurSekali(binarySearchIteratif, data, target));
        if (pilih !== "iteratif") wr.push(ukurSekali(binarySearchRekursif, data, target));
      }
      const h = {
        n,
        iteratif: wi.length ? median(wi) : null,
        rekursif: wr.length ? median(wr) : null,
        langkah: target.reduce((s, x) => s + hitungLangkah(data, x), 0) / target.length,
        // tidak bergantung pada skenario: setiap elemen dicari sekali, dan satu target di luar data
        langkahRata: data.reduce((s, x) => s + hitungLangkah(data, x), 0) / n,
        langkahTerburuk: hitungLangkah(data, data[n - 1] + 1),
      };
      hasil.push(h);
      const tr = $("tabel").insertRow();
      for (const v of [h.n, h.iteratif, h.rekursif, h.langkah]) {
        tr.insertCell().textContent = v === null ? "-" : format(v);
      }
    }
    $("statusUji").textContent = `Selesai, data ${sumber === "bps" ? "BPS" : "sintetis"}. Waktu = median ${PERCOBAAN} percobaan, masing-masing ${format(PENCARIAN)} pencarian.`;
    gambarGrafik(hasil);
    gambarGrafikLangkah(hasil);
  } catch (e) {
    $("statusUji").textContent = `Uji gagal: ${e.message}`;
  } finally {
    $("uji").disabled = false;
  }
});
