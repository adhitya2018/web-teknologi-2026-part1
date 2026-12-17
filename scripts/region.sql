-- ============================================================================
-- Tabel Region (Provinsi & Kabupaten/Kota Indonesia berdasarkan Kode Dagri)
-- Referensi: Permendagri tentang Kode dan Data Wilayah Administrasi Pemerintahan
-- ============================================================================

CREATE TABLE IF NOT EXISTS region (
  code VARCHAR(10) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  level VARCHAR(20) NOT NULL CHECK (level IN ('province', 'city')),
  parent_code VARCHAR(10) REFERENCES region(code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_region_level ON region(level);
CREATE INDEX IF NOT EXISTS idx_region_parent_code ON region(parent_code);

-- ============================================================================
-- INSERT DATA PROVINSI (38 Provinsi Indonesia - Kode Dagri 2 Digit)
-- ============================================================================

INSERT INTO region (code, name, level, parent_code) VALUES
  ('11', 'Aceh', 'province', NULL),
  ('12', 'Sumatera Utara', 'province', NULL),
  ('13', 'Sumatera Barat', 'province', NULL),
  ('14', 'Riau', 'province', NULL),
  ('15', 'Jambi', 'province', NULL),
  ('16', 'Sumatera Selatan', 'province', NULL),
  ('17', 'Bengkulu', 'province', NULL),
  ('18', 'Lampung', 'province', NULL),
  ('19', 'Kepulauan Bangka Belitung', 'province', NULL),
  ('21', 'Kepulauan Riau', 'province', NULL),
  ('31', 'DKI Jakarta', 'province', NULL),
  ('32', 'Jawa Barat', 'province', NULL),
  ('33', 'Jawa Tengah', 'province', NULL),
  ('34', 'DI Yogyakarta', 'province', NULL),
  ('35', 'Jawa Timur', 'province', NULL),
  ('36', 'Banten', 'province', NULL),
  ('51', 'Bali', 'province', NULL),
  ('52', 'Nusa Tenggara Barat', 'province', NULL),
  ('53', 'Nusa Tenggara Timur', 'province', NULL),
  ('61', 'Kalimantan Barat', 'province', NULL),
  ('62', 'Kalimantan Tengah', 'province', NULL),
  ('63', 'Kalimantan Selatan', 'province', NULL),
  ('64', 'Kalimantan Timur', 'province', NULL),
  ('65', 'Kalimantan Utara', 'province', NULL),
  ('71', 'Sulawesi Utara', 'province', NULL),
  ('72', 'Sulawesi Tengah', 'province', NULL),
  ('73', 'Sulawesi Selatan', 'province', NULL),
  ('74', 'Sulawesi Tenggara', 'province', NULL),
  ('75', 'Gorontalo', 'province', NULL),
  ('76', 'Sulawesi Barat', 'province', NULL),
  ('81', 'Maluku', 'province', NULL),
  ('82', 'Maluku Utara', 'province', NULL),
  ('91', 'Papua', 'province', NULL),
  ('92', 'Papua Barat', 'province', NULL),
  ('93', 'Papua Selatan', 'province', NULL),
  ('94', 'Papua Tengah', 'province', NULL),
  ('95', 'Papua Pegunungan', 'province', NULL),
  ('96', 'Papua Barat Daya', 'province', NULL)
ON CONFLICT (code) DO UPDATE
SET name = EXCLUDED.name, level = EXCLUDED.level, parent_code = EXCLUDED.parent_code;

-- ============================================================================
-- INSERT DATA KABUPATEN / KOTA (Kode Dagri XX.YY)
-- ============================================================================

INSERT INTO region (code, name, level, parent_code) VALUES
  -- 11 Aceh
  ('11.06', 'Kab. Aceh Besar', 'city', '11'),
  ('11.07', 'Kab. Pidie', 'city', '11'),
  ('11.08', 'Kab. Aceh Utara', 'city', '11'),
  ('11.71', 'Kota Banda Aceh', 'city', '11'),
  ('11.72', 'Kota Sabang', 'city', '11'),
  ('11.73', 'Kota Lhokseumawe', 'city', '11'),
  ('11.74', 'Kota Langsa', 'city', '11'),

  -- 12 Sumatera Utara
  ('12.07', 'Kab. Deli Serdang', 'city', '12'),
  ('12.08', 'Kab. Simalungun', 'city', '12'),
  ('12.71', 'Kota Medan', 'city', '12'),
  ('12.72', 'Kota Pematangsiantar', 'city', '12'),
  ('12.73', 'Kota Sibolga', 'city', '12'),
  ('12.75', 'Kota Binjai', 'city', '12'),
  ('12.76', 'Kota Tebing Tinggi', 'city', '12'),

  -- 13 Sumatera Barat
  ('13.06', 'Kab. Agam', 'city', '13'),
  ('13.71', 'Kota Padang', 'city', '13'),
  ('13.72', 'Kota Solok', 'city', '13'),
  ('13.74', 'Kota Padang Panjang', 'city', '13'),
  ('13.75', 'Kota Bukittinggi', 'city', '13'),
  ('13.76', 'Kota Payakumbuh', 'city', '13'),
  ('13.77', 'Kota Pariaman', 'city', '13'),

  -- 14 Riau
  ('14.01', 'Kab. Kampar', 'city', '14'),
  ('14.03', 'Kab. Bengkalis', 'city', '14'),
  ('14.08', 'Kab. Siak', 'city', '14'),
  ('14.71', 'Kota Pekanbaru', 'city', '14'),
  ('14.72', 'Kota Dumai', 'city', '14'),

  -- 15 Jambi
  ('15.05', 'Kab. Muaro Jambi', 'city', '15'),
  ('15.08', 'Kab. Bungo', 'city', '15'),
  ('15.71', 'Kota Jambi', 'city', '15'),
  ('15.72', 'Kota Sungai Penuh', 'city', '15'),

  -- 16 Sumatera Selatan
  ('16.03', 'Kab. Muara Enim', 'city', '16'),
  ('16.07', 'Kab. Banyuasin', 'city', '16'),
  ('16.71', 'Kota Palembang', 'city', '16'),
  ('16.72', 'Kota Pagar Alam', 'city', '16'),
  ('16.73', 'Kota Lubuk Linggau', 'city', '16'),
  ('16.74', 'Kota Prabumulih', 'city', '16'),

  -- 17 Bengkulu
  ('17.02', 'Kab. Rejang Lebong', 'city', '17'),
  ('17.03', 'Kab. Bengkulu Utara', 'city', '17'),
  ('17.71', 'Kota Bengkulu', 'city', '17'),

  -- 18 Lampung
  ('18.01', 'Kab. Lampung Selatan', 'city', '18'),
  ('18.02', 'Kab. Lampung Tengah', 'city', '18'),
  ('18.71', 'Kota Bandar Lampung', 'city', '18'),
  ('18.72', 'Kota Metro', 'city', '18'),

  -- 19 Kepulauan Bangka Belitung
  ('19.01', 'Kab. Bangka', 'city', '19'),
  ('19.02', 'Kab. Belitung', 'city', '19'),
  ('19.71', 'Kota Pangkalpinang', 'city', '19'),

  -- 21 Kepulauan Riau
  ('21.01', 'Kab. Bintan', 'city', '21'),
  ('21.02', 'Kab. Karimun', 'city', '21'),
  ('21.71', 'Kota Batam', 'city', '21'),
  ('21.72', 'Kota Tanjung Pinang', 'city', '21'),

  -- 31 DKI Jakarta (Lengkap)
  ('31.01', 'Kab. Kepulauan Seribu', 'city', '31'),
  ('31.71', 'Kota Jakarta Pusat', 'city', '31'),
  ('31.72', 'Kota Jakarta Utara', 'city', '31'),
  ('31.73', 'Kota Jakarta Barat', 'city', '31'),
  ('31.74', 'Kota Jakarta Selatan', 'city', '31'),
  ('31.75', 'Kota Jakarta Timur', 'city', '31'),

  -- 32 Jawa Barat (Lengkap 27 Kab/Kota)
  ('32.01', 'Kab. Bogor', 'city', '32'),
  ('32.02', 'Kab. Sukabumi', 'city', '32'),
  ('32.03', 'Kab. Cianjur', 'city', '32'),
  ('32.04', 'Kab. Bandung', 'city', '32'),
  ('32.05', 'Kab. Garut', 'city', '32'),
  ('32.06', 'Kab. Tasikmalaya', 'city', '32'),
  ('32.07', 'Kab. Ciamis', 'city', '32'),
  ('32.08', 'Kab. Kuningan', 'city', '32'),
  ('32.09', 'Kab. Cirebon', 'city', '32'),
  ('32.10', 'Kab. Majalengka', 'city', '32'),
  ('32.11', 'Kab. Sumedang', 'city', '32'),
  ('32.12', 'Kab. Indramayu', 'city', '32'),
  ('32.13', 'Kab. Subang', 'city', '32'),
  ('32.14', 'Kab. Purwakarta', 'city', '32'),
  ('32.15', 'Kab. Karawang', 'city', '32'),
  ('32.16', 'Kab. Bekasi', 'city', '32'),
  ('32.17', 'Kab. Bandung Barat', 'city', '32'),
  ('32.18', 'Kab. Pangandaran', 'city', '32'),
  ('32.71', 'Kota Bogor', 'city', '32'),
  ('32.72', 'Kota Sukabumi', 'city', '32'),
  ('32.73', 'Kota Bandung', 'city', '32'),
  ('32.74', 'Kota Cirebon', 'city', '32'),
  ('32.75', 'Kota Bekasi', 'city', '32'),
  ('32.76', 'Kota Depok', 'city', '32'),
  ('32.77', 'Kota Cimahi', 'city', '32'),
  ('32.78', 'Kota Tasikmalaya', 'city', '32'),
  ('32.79', 'Kota Banjar', 'city', '32'),

  -- 33 Jawa Tengah
  ('33.01', 'Kab. Cilacap', 'city', '33'),
  ('33.02', 'Kab. Banyumas', 'city', '33'),
  ('33.08', 'Kab. Magelang', 'city', '33'),
  ('33.10', 'Kab. Klaten', 'city', '33'),
  ('33.19', 'Kab. Kudus', 'city', '33'),
  ('33.22', 'Kab. Semarang', 'city', '33'),
  ('33.71', 'Kota Magelang', 'city', '33'),
  ('33.72', 'Kota Surakarta', 'city', '33'),
  ('33.73', 'Kota Salatiga', 'city', '33'),
  ('33.74', 'Kota Semarang', 'city', '33'),
  ('33.75', 'Kota Pekalongan', 'city', '33'),
  ('33.76', 'Kota Tegal', 'city', '33'),

  -- 34 DI Yogyakarta (Lengkap 5 Kab/Kota)
  ('34.01', 'Kab. Kulon Progo', 'city', '34'),
  ('34.02', 'Kab. Bantul', 'city', '34'),
  ('34.03', 'Kab. Gunungkidul', 'city', '34'),
  ('34.04', 'Kab. Sleman', 'city', '34'),
  ('34.71', 'Kota Yogyakarta', 'city', '34'),

  -- 35 Jawa Timur
  ('35.07', 'Kab. Malang', 'city', '35'),
  ('35.09', 'Kab. Jember', 'city', '35'),
  ('35.10', 'Kab. Banyuwangi', 'city', '35'),
  ('35.15', 'Kab. Sidoarjo', 'city', '35'),
  ('35.25', 'Kab. Gresik', 'city', '35'),
  ('35.71', 'Kota Kediri', 'city', '35'),
  ('35.72', 'Kota Blitar', 'city', '35'),
  ('35.73', 'Kota Malang', 'city', '35'),
  ('35.74', 'Kota Probolinggo', 'city', '35'),
  ('35.75', 'Kota Pasuruan', 'city', '35'),
  ('35.76', 'Kota Mojokerto', 'city', '35'),
  ('35.77', 'Kota Madiun', 'city', '35'),
  ('35.78', 'Kota Surabaya', 'city', '35'),
  ('35.79', 'Kota Batu', 'city', '35'),

  -- 36 Banten (Lengkap 8 Kab/Kota)
  ('36.01', 'Kab. Pandeglang', 'city', '36'),
  ('36.02', 'Kab. Lebak', 'city', '36'),
  ('36.03', 'Kab. Tangerang', 'city', '36'),
  ('36.04', 'Kab. Serang', 'city', '36'),
  ('36.71', 'Kota Tangerang', 'city', '36'),
  ('36.72', 'Kota Cilegon', 'city', '36'),
  ('36.73', 'Kota Serang', 'city', '36'),
  ('36.74', 'Kota Tangerang Selatan', 'city', '36'),

  -- 51 Bali (Lengkap 9 Kab/Kota)
  ('51.01', 'Kab. Jembrana', 'city', '51'),
  ('51.02', 'Kab. Tabanan', 'city', '51'),
  ('51.03', 'Kab. Badung', 'city', '51'),
  ('51.04', 'Kab. Gianyar', 'city', '51'),
  ('51.05', 'Kab. Klungkung', 'city', '51'),
  ('51.06', 'Kab. Bangli', 'city', '51'),
  ('51.07', 'Kab. Karangasem', 'city', '51'),
  ('51.08', 'Kab. Buleleng', 'city', '51'),
  ('51.71', 'Kota Denpasar', 'city', '51'),

  -- 52 Nusa Tenggara Barat
  ('52.01', 'Kab. Lombok Barat', 'city', '52'),
  ('52.02', 'Kab. Lombok Tengah', 'city', '52'),
  ('52.03', 'Kab. Lombok Timur', 'city', '52'),
  ('52.71', 'Kota Mataram', 'city', '52'),
  ('52.72', 'Kota Bima', 'city', '52'),

  -- 53 Nusa Tenggara Timur
  ('53.01', 'Kab. Kupang', 'city', '53'),
  ('53.15', 'Kab. Manggarai Barat', 'city', '53'),
  ('53.71', 'Kota Kupang', 'city', '53'),

  -- 61 Kalimantan Barat
  ('61.12', 'Kab. Kubu Raya', 'city', '61'),
  ('61.71', 'Kota Pontianak', 'city', '61'),
  ('61.72', 'Kota Singkawang', 'city', '61'),

  -- 62 Kalimantan Tengah
  ('62.01', 'Kab. Kotawaringin Barat', 'city', '62'),
  ('62.02', 'Kab. Kotawaringin Timur', 'city', '62'),
  ('62.71', 'Kota Palangka Raya', 'city', '62'),

  -- 63 Kalimantan Selatan
  ('63.03', 'Kab. Banjar', 'city', '63'),
  ('63.71', 'Kota Banjarmasin', 'city', '63'),
  ('63.72', 'Kota Banjarbaru', 'city', '63'),

  -- 64 Kalimantan Timur
  ('64.02', 'Kab. Kutai Kartanegara', 'city', '64'),
  ('64.09', 'Kab. Penajam Paser Utara', 'city', '64'),
  ('64.71', 'Kota Balikpapan', 'city', '64'),
  ('64.72', 'Kota Samarinda', 'city', '64'),
  ('64.74', 'Kota Bontang', 'city', '64'),

  -- 65 Kalimantan Utara
  ('65.01', 'Kab. Bulungan', 'city', '65'),
  ('65.03', 'Kab. Nunukan', 'city', '65'),
  ('65.71', 'Kota Tarakan', 'city', '65'),

  -- 71 Sulawesi Utara
  ('71.02', 'Kab. Minahasa', 'city', '71'),
  ('71.71', 'Kota Manado', 'city', '71'),
  ('71.72', 'Kota Bitung', 'city', '71'),
  ('71.73', 'Kota Tomohon', 'city', '71'),
  ('71.74', 'Kota Kotamobagu', 'city', '71'),

  -- 72 Sulawesi Tengah
  ('72.03', 'Kab. Donggala', 'city', '72'),
  ('72.06', 'Kab. Morowali', 'city', '72'),
  ('72.71', 'Kota Palu', 'city', '72'),

  -- 73 Sulawesi Selatan
  ('73.06', 'Kab. Gowa', 'city', '73'),
  ('73.09', 'Kab. Maros', 'city', '73'),
  ('73.71', 'Kota Makassar', 'city', '73'),
  ('73.72', 'Kota Parepare', 'city', '73'),
  ('73.73', 'Kota Palopo', 'city', '73'),

  -- 74 Sulawesi Tenggara
  ('74.02', 'Kab. Konawe', 'city', '74'),
  ('74.71', 'Kota Kendari', 'city', '74'),
  ('74.72', 'Kota Baubau', 'city', '74'),

  -- 75 Gorontalo
  ('75.01', 'Kab. Gorontalo', 'city', '75'),
  ('75.03', 'Kab. Bone Bolango', 'city', '75'),
  ('75.71', 'Kota Gorontalo', 'city', '75'),

  -- 76 Sulawesi Barat
  ('76.02', 'Kab. Mamuju', 'city', '76'),
  ('76.04', 'Kab. Polewali Mandar', 'city', '76'),
  ('76.05', 'Kab. Majene', 'city', '76'),

  -- 81 Maluku
  ('81.01', 'Kab. Maluku Tengah', 'city', '81'),
  ('81.71', 'Kota Ambon', 'city', '81'),
  ('81.72', 'Kota Tual', 'city', '81'),

  -- 82 Maluku Utara
  ('82.01', 'Kab. Halmahera Barat', 'city', '82'),
  ('82.71', 'Kota Ternate', 'city', '82'),
  ('82.72', 'Kota Tidore Kepulauan', 'city', '82'),

  -- 91 Papua
  ('91.03', 'Kab. Jayapura', 'city', '91'),
  ('91.06', 'Kab. Biak Numfor', 'city', '91'),
  ('91.71', 'Kota Jayapura', 'city', '91'),

  -- 92 Papua Barat
  ('92.02', 'Kab. Manokwari', 'city', '92'),
  ('92.03', 'Kab. Fakfak', 'city', '92'),
  ('92.08', 'Kab. Kaimana', 'city', '92'),

  -- 93 Papua Selatan
  ('93.01', 'Kab. Merauke', 'city', '93'),
  ('93.02', 'Kab. Boven Digoel', 'city', '93'),
  ('93.03', 'Kab. Mappi', 'city', '93'),
  ('93.04', 'Kab. Asmat', 'city', '93'),

  -- 94 Papua Tengah
  ('94.01', 'Kab. Nabire', 'city', '94'),
  ('94.04', 'Kab. Mimika', 'city', '94'),
  ('94.03', 'Kab. Paniai', 'city', '94'),

  -- 95 Papua Pegunungan
  ('95.01', 'Kab. Jayawijaya', 'city', '95'),
  ('95.03', 'Kab. Yahukimo', 'city', '95'),
  ('95.04', 'Kab. Tolikara', 'city', '95'),

  -- 96 Papua Barat Daya
  ('96.01', 'Kab. Sorong', 'city', '96'),
  ('96.03', 'Kab. Raja Ampat', 'city', '96'),
  ('96.71', 'Kota Sorong', 'city', '96')
ON CONFLICT (code) DO UPDATE
SET name = EXCLUDED.name, level = EXCLUDED.level, parent_code = EXCLUDED.parent_code;
