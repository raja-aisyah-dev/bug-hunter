// levels.js
// Data 5 level awal untuk game "Bug Hunter: Detektif Kode"

const BUG_HUNTER_LEVELS = [
  {
    id: 1,
    title: "Level 1: Penghitung Paket Gudang",
    briefing: "Mesin penghitung paket tidak menjumlahkan barang masuk dengan benar.",
    lines: [
      "let totalPaket = 10;",
      "let paketMasuk = 5;",
      "totalPaket = totalPaket - paketMasuk;",
      "tampilkan(totalPaket);"
    ],
    bugLineIndex: 2,
    fixes: [
      {
        id: "fix-1a",
        label: "Ganti '-' menjadi '+' agar paket masuk ditambahkan",
        isCorrect: true,
        replacementLine: "totalPaket = totalPaket + paketMasuk;",
        feedback: "Perbaikan tepat. Paket masuk kini ditambahkan ke total paket."
      },
      {
        id: "fix-1b",
        label: "Ubah totalPaket menjadi 0",
        isCorrect: false,
        replacementLine: "totalPaket = 0;",
        feedback: "Belum tepat. Nilai total justru direset menjadi nol."
      },
      {
        id: "fix-1c",
        label: "Hapus baris tampilkan(totalPaket)",
        isCorrect: false,
        replacementLine: "// tampilkan disembunyikan",
        feedback: "Belum tepat. Hasil perhitungan perlu tetap ditampilkan."
      }
    ],
    successMessage: "Level 1 selesai. Mesin penghitung paket berjalan normal."
  },
  {
    id: 2,
    title: "Level 2: Sensor Suhu Ruang Server",
    briefing: "Alarm pendingin seharusnya menyala saat suhu lebih dari 30 derajat.",
    lines: [
      "let suhu = 35;",
      "let batasAman = 30;",
      "if (suhu < batasAman) {",
      "  nyalakanPendingin();",
      "}"
    ],
    bugLineIndex: 2,
    fixes: [
      {
        id: "fix-2a",
        label: "Ubah 'suhu < batasAman' menjadi 'suhu > batasAman'",
        isCorrect: true,
        replacementLine: "if (suhu > batasAman) {",
        feedback: "Perbaikan tepat. Pendingin aktif saat suhu melampaui batas aman."
      },
      {
        id: "fix-2b",
        label: "Ubah batasAman menjadi 100",
        isCorrect: false,
        replacementLine: "let batasAman = 100;",
        feedback: "Belum tepat. Batas aman terlalu tinggi untuk ruang server."
      },
      {
        id: "fix-2c",
        label: "Hapus pemanggilan nyalakanPendingin()",
        isCorrect: false,
        replacementLine: "  // pendingin tidak dinyalakan",
        feedback: "Belum tepat. Ruang server akan tetap panas tanpa pendingin."
      }
    ],
    successMessage: "Level 2 selesai. Sensor suhu dan pendingin berfungsi normal."
  },
  {
    id: 3,
    title: "Level 3: Gerbang Akses Lift",
    briefing: "Lift harus terbuka hanya jika kartuValid bernilai benar (true).",
    lines: [
      "let kartuValid = false;",
      "if (kartuValid == true) {",
      "  bukaPintuLift();",
      "} else {",
      "  tolakAkses();"
    ],
    bugLineIndex: 0,
    fixes: [
      {
        id: "fix-3a",
        label: "Ubah nilai awal kartuValid menjadi true",
        isCorrect: true,
        replacementLine: "let kartuValid = true;",
        feedback: "Perbaikan tepat. Kartu kini terbaca valid sehingga pintu lift terbuka."
      },
      {
        id: "fix-3b",
        label: "Ubah tolakAkses() menjadi bukaPintuLift()",
        isCorrect: false,
        replacementLine: "  bukaPintuLift();",
        feedback: "Belum tepat. Akses tetap harus ditolak bila kartu tidak valid."
      },
      {
        id: "fix-3c",
        label: "Hapus blok else",
        isCorrect: false,
        replacementLine: "// blok else dihapus",
        feedback: "Belum tepat. Penanganan saat akses ditolak tetap diperlukan."
      }
    ],
    successMessage: "Level 3 selesai. Sistem akses lift sudah bekerja sesuai aturan."
  },
  {
    id: 4,
    title: "Level 4: Mesin Cetak Tiket Antrean",
    briefing: "Mesin harus mencetak 3 tiket, tetapi mencetak tanpa henti.",
    lines: [
      "let tiket = 1;",
      "while (tiket <= 3) {",
      "  cetakTiket(tiket);",
      "}"
    ],
    bugLineIndex: 2,
    fixes: [
      {
        id: "fix-4a",
        label: "Tambahkan 'tiket = tiket + 1;' setelah cetakTiket(tiket)",
        isCorrect: true,
        replacementLine: "  cetakTiket(tiket); tiket = tiket + 1;",
        feedback: "Perbaikan tepat. Nilai tiket bertambah sehingga perulangan berhenti setelah 3."
      },
      {
        id: "fix-4b",
        label: "Ubah kondisi menjadi while (true)",
        isCorrect: false,
        replacementLine: "while (true) {",
        feedback: "Belum tepat. Kondisi tersebut justru membuat perulangan tidak pernah berhenti."
      },
      {
        id: "fix-4c",
        label: "Ubah nilai awal tiket menjadi 10",
        isCorrect: false,
        replacementLine: "let tiket = 10;",
        feedback: "Belum tepat. Tiket tidak akan tercetak dari awal."
      }
    ],
    successMessage: "Level 4 selesai. Mesin cetak tiket berhenti rapi setelah 3 lembar."
  },
  {
    id: 5,
    title: "Level 5: Pembaca Antrean Barang Pertama",
    briefing: "Sistem ingin mengambil barang pertama dari daftar antrean.",
    lines: [
      "let antrean = ['Baterai', 'Kabel', 'Sensor'];",
      "let barangPertama = antrean[3];",
      "kirimBarang(barangPertama);"
    ],
    bugLineIndex: 1,
    fixes: [
      {
        id: "fix-5a",
        label: "Ubah indeks menjadi antrean[0] untuk elemen pertama",
        isCorrect: true,
        replacementLine: "let barangPertama = antrean[0];",
        feedback: "Perbaikan tepat. Indeks 0 mengambil elemen pertama yaitu Baterai."
      },
      {
        id: "fix-5b",
        label: "Ubah indeks menjadi antrean[2]",
        isCorrect: false,
        replacementLine: "let barangPertama = antrean[2];",
        feedback: "Belum tepat. Indeks 2 menunjuk ke elemen ketiga (Sensor)."
      },
      {
        id: "fix-5c",
        label: "Kosongkan array antrean menjadi []",
        isCorrect: false,
        replacementLine: "let antrean = [];",
        feedback: "Belum tepat. Mengosongkan antrean menghilangkan semua barang."
      }
    ],
    successMessage: "Level 5 selesai. Barang pertama berhasil diambil dan dikirim."
  }
];

export { BUG_HUNTER_LEVELS };