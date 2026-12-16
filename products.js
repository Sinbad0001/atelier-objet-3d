export const SHIPPING_ZONES = [
  { id: "jawa", label: "Pulau Jawa & Jabodetabek — Gratis Ongkir", costIDR: 0 },
  { id: "kalimantan", label: "Kalimantan & Sumatera — Kargo Ekspres", costIDR: 35000 },
  { id: "timur", label: "Bali, Sulawesi & Indonesia Timur", costIDR: 55000 }
];

export const PRODUCTS = [
  {
    id: "aero-sneaker",
    category: "footwear",
    categoryLabel: "Alas Kaki & Gerak",
    badge: "Edisi Utama",
    glbUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/MaterialsVariantsShoe/glTF-Binary/MaterialsVariantsShoe.glb",
    rotationY: -0.45,
    ignoreMaterials: ["sole", "bottom", "rubber", "lace", "insole"],
    stockNote: "Tersedia · Pengiriman hari ini",
    rating: "4.9 · 312 ulasan terverifikasi",
    reviewQuote: "“Struktur rajutan dan bantalan solnya terasa sangat presisi, persis seperti detail tekstur yang terlihat pada tampilan 3D.” — Raka, Jakarta",
    name: "AeroStride Knit Runner",
    tagline: "Siluet sepatu lari berbahan rajutan sirkulasi udara ringan dengan bantalan responsif untuk mobilitas harian.",
    basePriceIDR: 749000,
    sizes: [
      { key: "40", label: "EU 40 / US 7.5", dimLabel: "Insole 25.0 cm · EU 40", desc: "Panjang kaki 25.0 cm", addIDR: 0 },
      { key: "41", label: "EU 41 / US 8", dimLabel: "Insole 25.8 cm · EU 41", desc: "Panjang kaki 25.8 cm · Paling diminati", addIDR: 0 },
      { key: "42", label: "EU 42 / US 9", dimLabel: "Insole 26.5 cm · EU 42", desc: "Panjang kaki 26.5 cm", addIDR: 0 },
      { key: "43", label: "EU 43 / US 10", dimLabel: "Insole 27.3 cm · EU 43", desc: "Panjang kaki 27.3 cm", addIDR: 25000 }
    ],
    finishes: [
      { key: "street", name: "Urban Stone", swatch: "#cfc9be", nativeVariant: "street", tintHex: null, addIDR: 0 },
      { key: "midnight", name: "Espresso Noir", swatch: "#26221f", nativeVariant: "midnight", tintHex: "#334155", addIDR: 0 },
      { key: "beach", name: "Warm Sand", swatch: "#d6c4a8", nativeVariant: "beach", tintHex: "#e7d5b8", addIDR: 20000 },
      { key: "crimson", name: "Terracotta Clay", swatch: "#9e4737", nativeVariant: null, tintHex: "#b84a39", addIDR: 35000 }
    ],
    bundles: [
      { key: "single", label: "Satuan", qty: 1, discount: 0, note: "Termasuk kaus kaki" },
      { key: "couple", label: "Pasangan", qty: 2, discount: 0.10, note: "Hemat 10%" },
      { key: "club", label: "Kolektif", qty: 5, discount: 0.18, note: "Hemat 18%" }
    ],
    highlights: [
      "Rajutan upper 3D dengan sirkulasi udara menyeluruh",
      "Outsole karet berdaya cengkeram tinggi dengan alur fleksibel",
      "Insole busa memori ergonomis untuk kenyamanan sepanjang hari",
      "Garansi penukaran ukuran dalam 7 hari kerja"
    ]
  },
  {
    id: "velvet-chair",
    category: "furniture",
    categoryLabel: "Ruang & Furnitur",
    badge: "Pilihan Kurator",
    glbUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/SheenChair/glTF-Binary/SheenChair.glb",
    rotationY: 0.35,
    ignoreMaterials: ["wood", "leg", "frame", "base", "oak", "walnut"],
    stockNote: "Tersisa 6 unit · Siap kirim minggu ini",
    rating: "5.0 · 128 ulasan terverifikasi",
    reviewQuote: "“Permukaan beludrunya lembut dengan kilau hangat, berpadu serasi dengan kaki kayu solid yang kokoh.” — Tania, Penata Interior",
    name: "Nordic Velvet Lounge Chair",
    tagline: "Kursi aksen berlapis kain beludru halus dengan struktur kaki kayu solid alami untuk ruang kontemporer.",
    basePriceIDR: 2450000,
    sizes: [
      { key: "std", label: "Standard Lounge", dimLabel: "74 × 76 × 82 cm", desc: "Tinggi dudukan 44 cm", addIDR: 0 },
      { key: "wide", label: "Wide Executive", dimLabel: "82 × 80 × 85 cm", desc: "Proporsi dudukan ekstra lebar", addIDR: 350000 },
      { key: "tall", label: "Tall Back Edition", dimLabel: "84 × 82 × 92 cm", desc: "Sandaran punggung tinggi", addIDR: 520000 }
    ],
    finishes: [
      { key: "orig", name: "Sienna Rust", swatch: "#9a5226", tintHex: null, addIDR: 0 },
      { key: "emerald", name: "Sage Moss", swatch: "#3d5a45", tintHex: "#3b6e4c", addIDR: 100000 },
      { key: "navy", name: "Deep Slate", swatch: "#2c3e50", tintHex: "#2e4a62", addIDR: 100000 },
      { key: "charcoal", name: "Umber Charcoal", swatch: "#3b3632", tintHex: "#4a443f", addIDR: 0 }
    ],
    bundles: [
      { key: "single", label: "1 Unit", qty: 1, discount: 0, note: "Peti kayu pelindung" },
      { key: "pair", label: "Sepasang", qty: 2, discount: 0.12, note: "Hemat 12%" },
      { key: "cafe", label: "Set Ruang", qty: 4, discount: 0.20, note: "Hemat 20%" }
    ],
    highlights: [
      "Kain beludru tenun rapat dengan kilau lembut dan tahan noda",
      "Bantalan busa kepadatan tinggi yang menjaga bentuk bertahun-tahun",
      "Rangka kaki kayu solid dengan bantalan pelindung lantai",
      "Perakitan ringkas dalam 10 menit lengkap dengan peralatan"
    ]
  },
  {
    id: "hydro-bottle",
    category: "lifestyle",
    categoryLabel: "Objek Harian",
    badge: "Insulasi 24 Jam",
    glbUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/WaterBottle/glTF-Binary/WaterBottle.glb",
    rotationY: 0.2,
    ignoreMaterials: ["cap", "lid", "strap", "ring", "top"],
    stockNote: "Tersedia · Opsi ukir inisial",
    rating: "4.9 · 415 ulasan terverifikasi",
    reviewQuote: "“Suhu dingin bertahan hingga keesokan harinya tanpa embun di permukaan luar, sangat nyaman dibawa bepergian.” — Farhan, Samarinda",
    name: "HydroSteel Thermal Vessel",
    tagline: "Bejana minum baja nirkarat berdinding ganda dengan isolasi vakum untuk menjaga kemurnian suhu minuman.",
    basePriceIDR: 265000,
    sizes: [
      { key: "500", label: "500 ml Compact", dimLabel: "Ø 7.2 × 22 cm · 500 ml", desc: "Proporsi ringkas harian", addIDR: -30000 },
      { key: "750", label: "750 ml Classic", dimLabel: "Ø 7.8 × 26 cm · 750 ml", desc: "Kapasitas standar seimbang", addIDR: 0 },
      { key: "1000", label: "1000 ml Studio", dimLabel: "Ø 8.8 × 29 cm · 1000 ml", desc: "Kapasitas penuh aktivitas luar", addIDR: 45000 }
    ],
    finishes: [
      { key: "orig", name: "Obsidian Matte", swatch: "#23211f", tintHex: null, addIDR: 0 },
      { key: "silver", name: "Brushed Steel", swatch: "#cbc6bd", tintHex: "#dcd7ce", addIDR: 0 },
      { key: "olive", name: "Olive Earth", swatch: "#555d42", tintHex: "#647049", addIDR: 15000 },
      { key: "amber", name: "Burnished Bronze", swatch: "#9c6635", tintHex: "#b87a3d", addIDR: 25000 }
    ],
    bundles: [
      { key: "single", label: "Satuan", qty: 1, discount: 0, note: "Termasuk sikat pembersih" },
      { key: "family", label: "Set Keluarga", qty: 3, discount: 0.12, note: "Hemat 12%" },
      { key: "office", label: "Korporat", qty: 10, discount: 0.22, note: "Hemat 22%" }
    ],
    highlights: [
      "Baja nirkarat 304 food-grade bebas BPA dan tahan korosi",
      "Menjaga suhu dingin hingga 24 jam dan hangat hingga 12 jam",
      "Tutup ulir presisi kedap udara anti bocor",
      "Lapisan powder-coating matte tahan goresan halus"
    ]
  },
  {
    id: "collector-helmet",
    category: "collectible",
    categoryLabel: "Arsip & Koleksi",
    badge: "Edisi Bernomor",
    glbUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb",
    rotationY: 0,
    ignoreMaterials: ["glass", "visor", "lens", "screen"],
    stockNote: "Tersisa 4 unit · Bernomor seri",
    rating: "5.0 · 89 ulasan terverifikasi",
    reviewQuote: "“Detail patina logam dan pantulan visor-nya sangat memukau, menjadi titik fokus utama di ruang kerja.” — Kevin, Kolektor",
    name: "Apex Mk-IV Sculpture Helmet",
    tagline: "Replika helm skala penuh dengan penyelesaian patina logam autentik dan visor reflektif untuk ruang pamer.",
    basePriceIDR: 3850000,
    sizes: [
      { key: "desk", label: "Skala 1:2 Desk", dimLabel: "Tinggi 21 cm · Skala 1:2", desc: "Proporsi meja kerja & rak buku", addIDR: -1400000 },
      { key: "full", label: "Skala 1:1 Standard", dimLabel: "Tinggi 34 cm · Skala 1:1", desc: "Proporsi penuh ruang pamer", addIDR: 0 },
      { key: "sig", label: "Skala 1:1 Signature", dimLabel: "Tinggi 36 cm · Pelat Ukir", desc: "Dilengkapi pelat nomor seri laser", addIDR: 450000 }
    ],
    finishes: [
      { key: "orig", name: "Patina Brass", swatch: "#9e6b38", tintHex: null, addIDR: 0 },
      { key: "titanium", name: "Raw Titanium", swatch: "#575551", tintHex: "#6b6863", addIDR: 0 },
      { key: "crimson", name: "Oxide Crimson", swatch: "#8a332d", tintHex: "#a83b32", addIDR: 150000 },
      { key: "cobalt", name: "Prussian Indigo", swatch: "#2c3e55", tintHex: "#365070", addIDR: 150000 }
    ],
    bundles: [
      { key: "single", label: "Unit Tunggal", qty: 1, discount: 0, note: "Sertifikat keaslian" },
      { key: "duo", label: "Sepasang", qty: 2, discount: 0.10, note: "Hemat 10%" },
      { key: "gallery", label: "Set Galeri", qty: 3, discount: 0.15, note: "Hemat 15%" }
    ],
    highlights: [
      "Pengecatan berlapis tangan dengan efek patina logam alami",
      "Visor polikarbonat reflektif dengan pendar cahaya halus",
      "Keseimbangan bobot presisi untuk penempatan meja display",
      "Disertai sertifikat arsip bernomor seri pada setiap unit"
    ]
  }
];

export function formatMoney(amountIDR, currency) {
  if (currency === "USD") {
    const usd = amountIDR / 16000;
    return "$" + usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return "Rp " + Math.round(amountIDR).toLocaleString("id-ID");
}
