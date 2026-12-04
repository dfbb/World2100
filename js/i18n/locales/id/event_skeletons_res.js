/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, id).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: 'Siklon Musiman Ancam Simpul Kargo',
    text: 'Di {chokePoint}, angin kencang memicu {crisisTrigger} pada rute {country} menuju {exportPartner}: bangun tanggul atau isi gudang darat.',
    media: { state: 'Komando angkut aktifkan siaga badai di simpul kargo', market: 'Sewa gudang penyangga darat dan beton tanggul naik', tabloid: 'Seperti kata warga, “{folkSaying}”—staf pakai jas hujan di kantor' },
    options: {
      opt_a: { label: 'Bangun tanggul banjir dan gelombang kokoh', outcome: 'Dinding beton menepis badai beruntun; {localLobby} tidur nyenyak.' },
      opt_b: { label: 'Siagakan kargo penting di gudang pedalaman', outcome: 'Rak toko tetap penuh secara hemat saat truk pindah jalan nonstop.' },
    },
  },
  res_dis_drought_basin: {
    title: 'Cekungan Kering Tekan Ekspor dan Keran',
    text: 'Di seluruh {geoFeature}, tinggi waduk {country} turun berbulan-bulan. Kabinet menimbang jatah meteran irigasi atau pusat olah air surya.',
    media: { state: 'Dewan air terapkan jadwal hemat dan rencana cadangan', market: 'Meteran pintar dan daur ulang air surya diminati pasar', tabloid: 'Warga gembira menaikkan pangkat air bilas sayur jadi penyiram bunga' },
    options: {
      opt_a: { label: 'Jatah irigasi dan pasang meteran air', outcome: 'Habitat inti tetap lembap sementara {localLobby} meringis melihat kuota.' },
      opt_b: { label: 'Danai pabrik daur ulang dan desalinasi surya', outcome: 'Keran kembali bernyanyi dan tek melonjak bersama faktur negara jumbo.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: 'Getaran Kawasan Picu Pantauan Bersama',
    text: 'Dekat jalur {exportPartner}, gempa tajam mengguncang pantauan bersama {country} dan {geoFeature}: pasang pelampung sensor atau perluas taman bukit.',
    media: { state: 'Tim seismik dan hidro bertukar telemetri peringatan langsung', market: 'Sensor pelampung peringatan dan taman evakuasi raih dana', tabloid: 'Saat latihan, pedagang penenteng sangkar parkit kalahkan pelari ke bukit' },
    options: {
      opt_a: { label: 'Pasang pelampung sensor air dan basin bersama', outcome: 'Menit peringatan tambahan menuai pujian dunia dan bangga sains.' },
      opt_b: { label: 'Perluas taman hijau titik kumpul perbukitan', outcome: 'Jalur santai saat cerah, teras pengungsian siap pakai saat darurat.' },
    },
  },
  res_dis_locust_belt: {
    title: 'Angin Hangat Dorong Belalang ke Lembah',
    text: 'Atas {geoFeature}, pemantau melacak kawanan padat mendekati panen {country} dan depot {asset}: semprot hayati udara atau beri kupon petani.',
    media: { state: 'Unit lindung pangan koordinasikan cegatan kawanan kawasan', market: 'Stok semprot hayati dan harga gandum spot sedikit bergerak', tabloid: 'Orang-orangan sawah menatap sejuta belalang bak pegawai kurang gaji' },
    options: {
      opt_a: { label: 'Gelarkan penyemprotan hayati udara terarah', outcome: 'Panen utama masuk silo utuh saat serangga pagar sembunyi sejenak.' },
      opt_b: { label: 'Jamin kupon petani dan perangkap ramah alam', outcome: 'Petani tetap aman dan tanah bersih; panen triwulan sedikit turun.' },
    },
  },
  res_dis_oilspill_slick: {
    title: 'Pengangkut BBM Bocor di Jalur Utama',
    text: 'Sisi {chokePoint}, pengangkut BBM terserempet membocorkan minyak yang ancam perairan {country} dan mitra: wajibkan dana bersih atau buka cepat.',
    media: { state: 'Tim darurat pasang pelampung pembatas di zona kebocoran', market: 'Asuransi lambung transit dan pemasok penyekat minyak naik', tabloid: 'Baik {localLobby} maupun relawan hijau kompak mondar-mandir cemas' },
    options: {
      opt_a: { label: 'Wajibkan eskro pembersihan ketat dan jeda', outcome: 'Air jernih dan burung selamat tuai hormat; pengirim bayar denda tunda.' },
      opt_b: { label: 'Serok cepat dan segera buka jalur utama', outcome: 'Tol dagang nyaris tak berkedip saat ahli ekologi catat sampel suram.' },
    },
  },
  res_dis_dam_silt: {
    title: 'Lumpur Waduk Pangkas Daya Hidro',
    text: 'Dalam {geoFeature}, lumpur hulu bertahun-tahun menumpulkan turbin {country}: keruk dalam bagi turbin besar atau pasang bendung aliran modular.',
    media: { state: 'Insinyur energi timbang pengerukan lawan bendung modular', market: 'Kapal keruk berat dan pembuat turbin mini berebut tender', tabloid: 'Pasir kerukan saking halusnya sampai diminta buat lapangan voli' },
    options: {
      opt_a: { label: 'Keruk waduk dan perbarui turbin besar', outcome: 'Daya beban dasar menderu lagi saat lumpur sempat kagetkan ikan.' },
      opt_b: { label: 'Tambah bendung cabang aliran modular', outcome: 'Tangga ikan lancar dan listrik merata, tanpa drama bendungan besar.' },
    },
  },
  res_dis_glacier_melt: {
    title: 'Salju Menyusut Buka Danau Moraine',
    text: 'Tinggi di {geoFeature}, lelehan cepat membentuk danau moraine rapuh di atas aliran {country}: pasang pipa pelimpah sifon atau bentuk cagar riset iklim.',
    media: { state: 'Ahli hidrologi gunung pantau tanggul danau gletser musiman', market: 'Pesanan pipa sifon dingin dan suar cuaca bergerak naik', tabloid: 'Juru ukur bersumpah angin puncak butuh dua batu penahan tutup mi' },
    options: {
      opt_a: { label: 'Pasang pipa pelimpah sifon terkendali', outcome: 'Lembah hilir bernapas lega di bawah saluran rekayasa yang rapi.' },
      opt_b: { label: 'Tetapkan cagar riset iklim internasional', outcome: 'Data iklim kelas dunia dan prestise hijau melonjak; proyek menjauh.' },
    },
  },
  res_dis_coral_bleach: {
    title: 'Lonjakan Air Hangat Uji Terumbu Bersama',
    text: 'Lewat paparan {exportPartner}, arus hangat memutihkan suaka perairan bersama {country}: hentikan sewa kapal wisata atau danai kebun polip tahan panas.',
    media: { state: 'Pemantau perairan kawasan rilis peringatan suhu hangat', market: 'Operator kapal wisata dan lab biologi air bergerak kontras', tabloid: 'Pemandu selam mengajar foto darat, berseloroh ikan juga butuh cuti' },
    options: {
      opt_a: { label: 'Jeda kapal wisata demi istirahatkan terumbu', outcome: 'Koloni alami perlahan pulih warnanya saat {localLobby} menatap buku kas.' },
      opt_b: { label: 'Danai pemulihan kebun bibit tahan panas', outcome: 'Bibit lab tangguh menjaga wisata sekaligus terumbu dengan biaya lebih.' },
    },
  },
  res_econ_energy_grid: {
    title: 'Gejolak Harga Sumber Daya Guncang Listrik',
    text: 'Tengah {crisisTrigger}, pasar bahan bakar liar menggoyang tarif pabrik {country}: kunci kontrak pasok multitahun atau percepat baterai jaringan.',
    media: { state: 'Regulator energi timbang penyangga lawan gejolak bahan bakar', market: 'Pemasok jangka panjang dan integrator baterai berbagi tender', tabloid: 'Pemilik pabrik kini cek harga BBM sebelum sempat menengok jendela' },
    options: {
      opt_a: { label: 'Kunci kontrak pasok tetap multitahun', outcome: 'Tagihan listrik membeku tenang dan kas tumbuh, meski karbon mandek.' },
      opt_b: { label: 'Percepat penyimpanan baterai skala jaringan', outcome: 'Pasokan bersih meratakan puncak beban saat kas mengencangkan ikat pinggang.' },
    },
  },
  res_econ_infra_corridor: {
    title: 'Sumbatan Kargo Perlambat Konvoi Ekspor',
    text: 'Sepanjang {chokePoint}, antrean truk berkilo-kilometer menahan kiriman {country} ke {exportPartner}: lebarkan jalan truk berat atau elektrifikasi rel kargo.',
    media: { state: 'Dinas angkut kaji peningkatan kapasitas rute ekspor utama', market: 'Kontraktor aspal tol dan elektrifikasi rel kian diminati', tabloid: 'Sopir antre mahir merebus panci mi gourmet tepat sepuluh menit' },
    options: {
      opt_a: { label: 'Lebarkan cepat lajur jalan truk berat', outcome: 'Konvoi melaju kencang dongkrak hasil—beserta debu dan asap ekstra.' },
      opt_b: { label: 'Elektrifikasi jalur cabang rel kargo khusus', outcome: 'Satu kereta senyap menggantikan seratus truk usai belanja awal besar.' },
    },
  },
  res_econ_port_automation: {
    title: 'Lapangan Peti Kemas Dekati Batas Penuh',
    text: 'Sekitar {asset}, derek jangkung bekerja penuh mendekati kapasitas di {country}: terapkan derek malam otomatis atau rekrut sif malam serikat kedua.',
    media: { state: 'Otoritas hub kaji arus terminal dan rencana tenaga kerja', market: 'Peranti derek otomatis dan saham operator naik kencang', tabloid: 'Operator senior berargumen robot tak bisa mendengar kabel yang lelah' },
    options: {
      opt_a: { label: 'Otomatiskan derek malam berkecepatan tinggi', outcome: 'Rekor bongkar muat tumbang semalam saat spanduk serikat bermunculan.' },
      opt_b: { label: 'Rekrut dan latih sif malam serikat kedua', outcome: 'Gaji mantap menghangatkan distrik lokal dengan tempo sedikit santai.' },
    },
  },
  res_econ_fund_reserve: {
    title: 'Dana Komoditas Negara Tembus Tonggak',
    text: 'Dipasok {asset}, cadangan tabungan negara {country} melewati angka tajuk utama: tanam di indeks global luar negeri atau tingkatkan sekolah negeri.',
    media: { state: 'Dewan cadangan laporkan imbal disiplin dan aset seimbang', market: 'Manajer aset dunia puji aturan tabungan antisiklus rapi', tabloid: 'Warga kutip “{folkSaying},” tapi orang tua tetap minta kelas sejuk dulu' },
    options: {
      opt_a: { label: 'Investasikan ke dana indeks global terdiversifikasi', outcome: 'Bunga berbunga mulus dipuji pemeringkat, terasa agak jauh di dalam negeri.' },
      opt_b: { label: 'Salurkan hasil ke sekolah dan lab negeri', outcome: 'Sayap sains cerah menggembirakan keluarga saat manajer rindu bunga ekstra.' },
    },
  },
  res_econ_mining_royalty: {
    title: 'Juru Ukur Temukan Urat Bijih Kritis Dalam',
    text: 'Bawah {geoFeature}, bor inti menyentuh urat mineral kritis kaya di {country}: lelang konsesi cepat sekarang atau wajibkan pabrik pemurnian lokal.',
    media: { state: 'Biro geologi verifikasi kadar inti dan aturan lingkungan', market: 'Penambang dunia dan pemurni aloi baterai siapkan draf lelang', tabloid: 'Sejam usai bor inti, tarif motel di ujung jalan melonjak sepuluh persen' },
    options: {
      opt_a: { label: 'Lelang cepat hak konsesi penambangan', outcome: 'Bonus teken jumbo menebalkan kas cepat; idealis sesali ekspor mentah.' },
      opt_b: { label: 'Wajibkan pembangunan pabrik pemurnian lokal', outcome: 'Kerja aloi terampil mengakar sabar usai komitmen modal lebih besar.', originTitle: 'Pemurnian lokal di {geoFeature}' },
    },
  },
  res_econ_harvest_silo: {
    title: 'Panen Raya Meluapi Silo Kawasan',
    text: 'Dari {geoFeature}, hujan bersahabat menghadirkan panen raksasa yang memadati gudang {country}: izinkan ekspor spot segera atau perluas silo dingin.',
    media: { state: 'Meja tani dan dagang atur rekor arus panen musiman', market: 'Izin ekspor spot dan pembangun gudang dingin dilirik pasar', tabloid: 'Petani tersenyum lebar hingga bak traktor penuh karung keemasan' },
    options: {
      opt_a: { label: 'Izinkan pengiriman ekspor spot cepat', outcome: 'Devisa keras mengalir deras ke kas saat harga sayur lokal sedikit kokoh.' },
      opt_b: { label: 'Perluas rantai dingin dan silo penyangga', outcome: 'Rak musim paceklik tetap stabil terjangkau usai belanja silo wajar.' },
    },
  },
  res_econ_tourism_cap: {
    title: 'Kerumunan Musim Ramai Padati Jalur Wisata',
    text: 'Menuju {geoFeature}, sorotan viral membanjiri jalur {country} saat {localLobby} bentrok dengan kelompok hijau: batasi kuota eko atau buka terminal butik.',
    media: { state: 'Dinas wisata kaji batas pengunjung di rute alam rapuh', market: 'Pondok butik dan pemandu berlisensi pantau isu kuota', tabloid: 'Pendaki antre dua jam di puncak demi lima belas detik swafoto panik' },
    options: {
      opt_a: { label: 'Terapkan kuota izin eko harian ketat', outcome: 'Kicau burung dan prestise kembali cepat; mesin kasir suvenir lebih tenang.' },
      opt_b: { label: 'Buka terminal pengunjung butik diperluas', outcome: 'Omzet dan pajak melonjak cepat saat penyapu jalur lembur ganda.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: 'Tetangga Tawarkan Rel Batas Terpadu',
    text: 'Tiap alih {chokePoint} memakan setengah hari, maka tetangga menawari {country} rel langsung satu lebar: danai bareng trek terpadu atau jaga depot manual.',
    media: { state: 'Panel angkut bersama kaji penyelarasan lebar rel batas', market: 'Pemasok baja rel dan ekspedisi kargo kawasan menguat', tabloid: 'Penjual teh peron bertanya santun apakah kereta nonstop matikan jajanan' },
    options: {
      opt_a: { label: 'Danai bersama rel listrik langsung terpadu', outcome: 'Kargo melesat lurus ke {exportPartner}; garis keras rindu palang gerbang.' },
      opt_b: { label: 'Pertahankan pelataran alih muat batas manual', outcome: 'Sif buruh bongkar dan keamanan terjaga saat pengirim melirik jam.' },
    },
  },
  res_dip_maritime_eez: {
    title: 'Paparan Ikan Bersama Pikat Armada Rival',
    text: 'Pada perairan {exportPartner} terkait hak tangkap {country}, kapal pukat jauh mendekati batas: teken pakta kuota bersama atau perluas suar patroli.',
    media: { state: 'Luar negeri dan perikanan serukan patuh aturan kawasan', market: 'Kuota tangkap dan suar pelacak perairan tarik minat', tabloid: 'Nakhoda mengeluh ikan tak baca peta—cuma manusia ributkan garis putus' },
    options: {
      opt_a: { label: 'Teken traktat kuota tangkap multilateral', outcome: 'Stok ikan pulih bersih dipuji hangat; garis keras rindu sikap tegas.' },
      opt_b: { label: 'Perluas kapal patroli dan suar bersama', outcome: 'Pencurian surut cepat disorak warga saat utusan bertukar nota singkat.' },
    },
  },
  res_dip_canal_toll: {
    title: 'Air Surut Hambat Jalur Pintu Air Bersama',
    text: 'Pintu {chokePoint} surut, menumpuk konvoi melewati {country} menuju {exportPartner}: lelang slot ekspres prioritas atau jaga antrean traktat rata.',
    media: { state: 'Otoritas jalur air sesuaikan jendela pintu saat debit turun', market: 'Tarif slot ekspres dan acuan kargo kawasan sedikit naik', tabloid: 'Kapten urutan delapan puluh berseloroh sempat mengecat ulang lambung' },
    options: {
      opt_a: { label: 'Lelang slot ekspres prioritas terbatas', outcome: 'Kas mencetak rezeki tol saat mitra kecil mengirim surat dingin.' },
      opt_b: { label: 'Jamin antrean traktat rata siapa cepat datang', outcome: 'Kepercayaan diplomatik berkilau bersih saat staf kas menatap sendu.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'Dek Apung Modular Tarik Tawaran Benih',
    text: 'Menapak {era3Dream}, pemodal mengajak {country} menguji dek apung di perairan {geoFeature} atau teluk mitra: pusat riset atau enklave bebas.',
    media: { state: 'Panel teknik tinjau proposal anjungan apung modular', market: 'Pembuat ponton komposit dan dana zona khusus bergerak', tabloid: 'Pembaca cuma penasaran apakah kuah mi panas bergoyang tiap Selasa' },
    options: {
      opt_a: { label: 'Bangun dek riset kelautan dan kelp terbuka', outcome: 'Terobosan terbit dan pujian hijau mengalir dari lab sedunia.' },
      opt_b: { label: 'Resmikan enklave dagang bebas yang lincah', outcome: 'Modal dan kontrak membanjir saat kota daratan lirik persaingan pajak.' },
    },
  },
  res_wrd_cable_shark: {
    title: 'Serat Bawah Laut Tergores Jangkar dan Ikan',
    text: 'Penghubung {exportPartner} dan {country}, kabel serat luar sempat tersendat usai terserempet jangkar dan ikan penasaran: lingkar ganda lapis baja atau suar.',
    media: { state: 'Operator alihkan mulus ke cadangan dengan gangguan minim', market: 'Kapal kabel lapis baja dan suar akustik raih pesanan', tabloid: 'Pemain gim bersumpah ikan itu menggigit tepat pembaruan besar Jumat' },
    options: {
      opt_a: { label: 'Bentang lingkar cadangan ganda lapis baja', outcome: 'Sambungan tetap kokoh dari gesekan, perkuat trafik {globalNiche}.' },
      opt_b: { label: 'Sebar pelampung sensor radio peringatan dini', outcome: 'Jangkar hanyut langsung memicu alarm sebelum menggores satu serat.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: 'Relawan Bersihkan Sekat Bakar Koridor',
    text: 'Melewati {chokePoint}, relawan akhir pekan membersihkan sekat bakar semak kering saat kru kargo {country} membunyikan klakson terima kasih.',
    media: { state: 'Pembersihan semak koridor musiman rampung tepat target', market: 'Jalur rel sumber daya utama catat keamanan musim baik', tabloid: 'Nasi kotak relawan saking lezatnya sampai kabupaten sebelah tawarkan diri' },
  },
  rlog_war_arms_depot: {
    title: 'Audit Koridor Tambah Tiang Radar Modern',
    text: 'Menyusuri {megaproject}, inspektur meresmikan tiang radar cuaca dan logistik ramping demi tajamkan rute {country} sepanjang hari.',
    media: { state: 'Koridor transit strategis tuntaskan pembaruan sensor rutin', market: 'Pantauan rute lebih baik tenangkan penjamin kargo jauh', tabloid: 'Ujung tiang merah berkedip jadi patokan kafe favorit sopir truk' },
  },
  rlog_dip_treaty_water: {
    title: 'Pakta Bagi Sumber Daya Lolos Tinjau Tenang',
    text: 'Bersama utusan {exportPartner}, staf {country} menuntaskan tinjauan tahunan bagi sumber daya dalam satu sore tenang tanpa suara tinggi.',
    media: { state: 'Protokol sumber daya kawasan lolos pemeriksaan tahunan', market: 'Aturan bilateral terukur tenangkan pengirim lintas batas', tabloid: 'Sesi teh penutup resmi dua puluh menit lebih lama dari rapatnya' },
  },
  rlog_dip_expo_craft: {
    title: 'Paviliun Dagang Tonjolkan Geografi Lokal',
    text: 'Menampilkan {globalNiche}, paviliun {country} memikat pengunjung lewat inti mineral, jajanan daerah, serta diorama {geoFeature}.',
    media: { state: 'Pameran dagang soroti geografi dan komoditas unggulan', market: 'Pembeli asing jadwalkan kunjungan lokasi usai pameran', tabloid: 'Miniatur kereta kargo menyandera anak-anak dan orang tua setengah jam' },
  },
  rlog_tech_bio_algae: {
    title: 'Kolam Hayati Ubah Air Garam Jadi Pupuk',
    text: 'Sebelah {asset}, kolam uji hijau berkilau memakai alga tangguh mengubah air garam mineral {country} menjadi pupuk tani bersih.',
    media: { state: 'Kolam hayati percontohan buktikan daur ulang air garam', market: 'Pupuk hijau khusus tarik pesanan koperasi tani mantap', tabloid: 'Mirip es matcha raksasa, tangki dipasangi tanda keras dilarang diseruput' },
  },
  rlog_tech_solar_micro: {
    title: 'Kamp Terpencil Ganti Diesel ke Panel Surya',
    text: 'Jauh di {geoFeature}, kamp survei terpencil {country} mengganti genset diesel bising dengan pelacak surya senyap, memulangkan suara jangkrik.',
    media: { state: 'Mikrogrid surya lepas jaringan pangkas angkut BBM kamp', market: 'Operasi lapangan tekan karbon serta ongkos truk bahan bakar', tabloid: 'Koki kamp berseloroh desis wajan kini terdengar dramatis saat senja' },
  },
  rlog_dis_oilspill_drill: {
    title: 'Kru Penyekat Lulus Latihan Mendadak',
    text: 'Dekat {chokePoint} saat fajar, latihan mendadak membuktikan tim tanggap {country} merangkai pelampung pembatas rapat dalam delapan belas menit.',
    media: { state: 'Tim pembatas tanggap cepat lulus audit mendadak mulus', market: 'Kesiapan tumpahan tangguh jaga cadangan risiko tetap tenang', tabloid: 'Pelampung oranye membentuk lengkung senyum yang sempat tipu pelari' },
  },
  rlog_dis_dam_gauge: {
    title: 'Lelehan Salju Sentuh Garis Ideal Turbin',
    text: 'Aliran lembut {geoFeature} mengisi waduk {country} tepat di garis buku teks yang diimpikan para insinyur sepanjang musim dingin.',
    media: { state: 'Pasokan musim semi seimbang topang daya hidro andal', market: 'Keluaran hidro bersih redam tarif grosir puncak panas', tabloid: 'Jarum meteran ruang kontrol diam rapi hingga staf cek tak dilem' },
  },
  rlog_wrd_cable_ping: {
    title: 'Latensi Turun 14ms Usai Mulai Ulang Penguat',
    text: 'Peladen {globalNiche} di {country} bersorak atas penurunan ping 14 milidetik setelah kru menyalakan ulang penguat arah {exportPartner}.',
    media: { state: 'Perawatan rutin jalur induk pertajam waktu respons data', market: 'Kolaborasi awan dan arus kliring sedikit lebih cepat', tabloid: 'Tim esports mengaku kehilangan alasan terakhir salahkan hiu lapar' },
  },
  rlog_dis_locust_watch: {
    title: 'Pesawat Pantau Pastikan Angin Selamatkan Tani',
    text: 'Lintas punggung {geoFeature}, pesawat pemantau memastikan pergeseran angin semalam membelokkan belalang menjauh dari ladang {country}.',
    media: { state: 'Pemantau hama kawasan pastikan lahan utama tetap aman', market: 'Proyeksi panen mantap tenangkan berjangka gandum dekat', tabloid: 'Petani tertawa karena “{folkSaying}” akhirnya berpihak pada mereka' },
  },
  rlog_dis_coral_spawn: {
    title: 'Penyelam Malam Rekam Pemijahan Karang',
    text: 'Dari suaka {exportPartner}, penyelam malam {country} memancarkan rekaman jernih pemijahan karang merah muda serempak bak salju.',
    media: { state: 'Pemantau perairan bersama catat reproduksi karang sehat', market: 'Hak siar dokumenter alam tarik minat banyak stasiun', tabloid: 'Penyelam menyeringai lebar di masker hingga nyaris tiup gelembung musik' },
  },
  rlog_dip_canal_pilot: {
    title: 'Pandu Pintu Air Cetak Rekor Tanpa Macet',
    text: 'Pandu sigap {chokePoint} memandu trafik {country} dan transit melewati tiga puluh hari mulus tanpa antrean dan tanpa cat tergores.',
    media: { state: 'Penjadwalan presisi angkat efisiensi koridor kargo utama', market: 'Pemasukan transit stabil perkuat neraca operasi triwulan', tabloid: 'Hadiah kru berupa satu panji bangga plus sepeti besar kue mentega' },
  },
  rlog_tech_ocean_buoy: {
    title: 'Tongkang Tenaga Arus Buka Kunjungan Umum',
    text: 'Pratinjau {era3Dream}, tongkang uji tenaga arus-ombak ramping membuka dek di {country} agar pelajar melihat turbin menyala.',
    media: { state: 'Purwarupa tongkang energi air tarik siswa akhir pekan', market: 'Riset arus air skala kecil raih kolaborasi universitas', tabloid: 'Murid kelas empat minta versi seukuran bak mandi buat isi senter' },
  },
  rlog_dis_typhoon_kite: {
    title: 'Angin Kencang Jeda Ulang-Alik; Stok Aman',
    text: 'Jelang {crisisTrigger}, angin kencang menjeda angkutan {chokePoint} setengah hari, namun toko {country} sudah menumpuk stok sejak dini.',
    media: { state: 'Penyangga stok awal jaga pasokan pokok lewati badai', market: 'Rantai dingin siap sedia redam lonjakan singkat harga', tabloid: 'Pembeli panik mendapati rak lebih penuh dari biasa lalu beli dua bawang' },
  },
  rlog_dis_drought_cistern: {
    title: 'Rabat Tangki Hujan Penuhi Tandon Atap',
    text: 'Didukung {localLobby} dan dewan kota, rabat tandon membuat satu hujan deras mengisi ribuan tangki air rumah tangga {country}.',
    media: { state: 'Rabat tadah hujan rumah tangga hasilkan hemat kota stabil', market: 'Tong air hujan rumah dan katup saring laris teratur', tabloid: 'Tomat balkon mencicipi air hujan gratis dan langsung tampak sombong' },
  },
  rlog_dis_tsunami_siren: {
    title: 'Uji Sirene Tahunan Tembus Tiga Menit',
    text: 'Mengelilingi {geoFeature}, latihan sirene tahunan mencatat warga {country} berkumpul tenang di dataran tinggi tepat tiga menit.',
    media: { state: 'Latihan evakuasi warga rutin raih waktu tanggap cepat', market: 'Metrik kesiapsiagaan kuat topang peringkat sipil stabil', tabloid: 'Begitu tanda aman berbunyi, bukit kumpul jadi arisan teh dadakan' },
  },
  rlog_dis_glacier_sensor: {
    title: 'Sensor Es Puncak Tuntaskan Musim Dingin',
    text: 'Di atas {megaproject}, satu sensor gunung otomatis menembus badai salju untuk mengirim data albedo mulus ke lab {country}.',
    media: { state: 'Alat ukur puncak otonom pertajam prakiraan pasokan air', market: 'Unit telemetri tahan dingin buktikan keandalan lapangan', tabloid: 'Grup obrolan periset hadiahi kotak mungil itu empat puluh emoji tepuk' },
  },
  rlog_dip_maritime_chart: {
    title: 'Survei Bersama Perbarui Peta Lintasan Aman',
    text: 'Dengan hidrografer {exportPartner}, kapal survei {country} rampungkan ukur kedalaman terbaru, menyerahkan peta tajam bagi nakhoda.',
    media: { state: 'Peta hidrografi bersama dukung lintasan kawasan aman', market: 'Data kedalaman akurat bantu redam risiko insiden transit', tabloid: 'Kru juga memetakan jangkar hilang lima puluh tahun bagi pencinta sejarah' },
  },
  rlog_econ_mining_assay: {
    title: 'Lelang Data Inti Batuan Raih Bonus Rapi',
    text: 'Arsip {asset} melelang katalog data uji inti batuan historis dan menyumbangkan surplus kejutan ceria bagi kas {country}.',
    media: { state: 'Arsip geologi tertata buka nilai tambah publik produktif', market: 'Penjelajah senang menawar data uji demi hemat bor ulang', tabloid: 'Saat palu terakhir, arsiparis berambut perak tersenyum bak bintang rock' },
  },
  rlog_econ_tourism_guide: {
    title: 'Majalah Wisata Pilih Jalur Tersembunyi',
    text: 'Berkelok lewat {geoFeature}, jalan setapak batu sunyi masuk daftar wisata musim gugur, membuat warung teh {country} menyetok buah.',
    media: { state: 'Jalur alam berdampak rendah raih pengakuan wisata dunia', market: 'Penginapan desa dan pemandu lokal laporkan pesanan ramai', tabloid: 'Warga bertanya sopan apakah surga tersembunyi viral masih tersembunyi' },
  },
};

export default EVENT_SKELETONS_RES;
