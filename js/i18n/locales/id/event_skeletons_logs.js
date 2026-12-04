/**
 * Culture ambient log event skeletons (95 keys, id).
 * Short appositive openings place a distinctive culture slot inside the first 12 chars.
 * Era-[1,2,3] entries avoid anachronistic buzzwords; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: 'Toko Bangunan Kehabisan Lakban Badai',
    text: 'Di lapak {marketHub}, lakban badai ludes sejak fajar saat pedagang {country} menyilang kaca toko jelang badai lewat.',
    media: { state: 'Biro cuaca imbau amankan daun jendela dan pot balkon', market: 'Lakban bangunan dan baterai senter laris manis pagi ini', tabloid: 'Satu kafe sudut menempelkan mural geometris rumit di kaca depannya' },
  },
  clog_dis_drought_lawn: {
    title: 'Taman Ganti Rumput Boros ke Taman Batu',
    text: 'Pasca-{climateStress}, kru kota {country} mengganti rumput haus air dengan hamparan kerikil asli dan semak rendah tangguh.',
    media: { state: 'Penataan taman hemat air melaju tenang sesuai jadwal', market: 'Pesanan bibit tahan kering dan kerikil taman merangkak naik', tabloid: 'Anjing lingkungan meratapi pensiun dininya penyiram rumput berputar' },
  },
  clog_dis_tsunami_sign: {
    title: 'Panah Menanjak Menyala Dicat Ulang',
    text: 'Lewat {civicLandmark}, panah rute menanjak bercahaya dicat segar, memandu pelari malam dan pejalan tepi air {country}.',
    media: { state: 'Tim darurat segarkan rambu evakuasi dataran tinggi menyala', market: 'Perawatan cat reflektif kota tuntas sesuai anggaran', tabloid: 'Turis tersesat ikuti panah menanjak langsung ke spot senja terbaik' },
  },
  clog_dis_locust_net: {
    title: 'Petani Bentangkan Jaring di Atas Rempah',
    text: 'Herbal {foodRitual} memikat serangga musim panas berisik, sehingga pekebun {country} memasang kelambu putih halus bak kanopi.',
    media: { state: 'Panduan agronomi dorong jaring halus daripada semprot kimia', market: 'Rempah segar sedikit naik saat kain jaring laris cepat', tabloid: 'Tonggeret bernyanyi amat nyaring hingga pedagang dapat gema alami' },
  },
  clog_dis_oilspill_bird: {
    title: 'Kelas Cuci Burung Penuhi Aula Warga',
    text: 'Relawan {youthTrend} akhir pekan memadati klinik daerah aliran {country} berlatih mencuci lembut bulu tiruan terkena minyak.',
    media: { state: 'Latihan konservasi muda perkuat kesiapan perairan lokal', market: 'Merek sabun nabati lembut raih perhatian hangat warga', tabloid: 'Bebek karet latihan pulang dari seminar lebih berkilau dari porselen' },
  },
  clog_dis_dam_tour: {
    title: 'Jembatan Pelimpah Buka untuk Jalan Santai',
    text: 'Dekat basin {energySource}, insinyur membuka jembatan pejalan pelimpah agar keluarga {country} meninjau pintu banjir musiman.',
    media: { state: 'Stasiun waduk utama gelar kunjungan keselamatan terbuka', market: 'Penginapan desa dan tiket ulang-alik catat kenaikan tipis', tabloid: 'Pertanyaan terpopuler pengunjung tetap soal adakah ikan raksasa di bawah' },
  },
  clog_dis_glacier_post: {
    title: 'Foto Garis Salju Seabad Hiasi Dinding',
    text: 'Bersama {heritageGuild}, galeri {country} memajang foto garis salju seabad di samping potret fajar tajam, tarik pengunjung hening.',
    media: { state: 'Arsip foto iklim soroti pergeseran pegunungan jangka panjang', market: 'Pamflet wisata eko dan buku sains makin ramai dipinjam', tabloid: 'Seorang pensiunan kenali bagal kakeknya terselip di sudut foto 1920' },
  },
  clog_dis_coral_glass: {
    title: 'Tabir Surya Ramah Karang Ludes di Kios',
    text: 'Sebelum libur {festival}, tabir surya mineral aman perairan ludes dari kios wisata {country} mendahului truk isi ulang.',
    media: { state: 'Panduan wisata hijau pacu jual perawatan alam tersertifikasi', market: 'Produk ramah lingkungan dan perlengkapan wisata tumbuh mantap', tabloid: 'Kasir bercanda losion seng tebal bikin tamu berkilau bak kue berlapis' },
  },
  clog_econ_energy_meter: {
    title: 'Papan Meter Pintar Picu Lomba Hemat',
    text: 'Pada jalur {energySource}, papan hemat listrik blok anonim mengubah tetangga {country} jadi rival sengit pemati sakelar.',
    media: { state: 'Penghematan puncak sukarela bantu stabilkan jaringan petang', market: 'Meteran rumah pintar dan alat hemat daya bergerak naik', tabloid: 'Gedung Tiga seruput {civicDrink} di bawah bulan demi jaga juara satu' },
  },
  clog_econ_infra_bridge: {
    title: 'Cat Baru Ceriakan Jembatan Layang Pagi',
    text: 'Bentang {infraBottleneck} bangun berbalut cat antikarat biru batu, ceriakan macet pagi {country} tanpa menutup satu lajur.',
    media: { state: 'Pelapisan preventif jembatan rampung lebih cepat jadwal', market: 'Cat pelindung dan kru rawat jalan catat kinerja stabil', tabloid: 'Pengendara ajukan petisi mengecat satu pilar jadi kode batang raksasa' },
  },
  clog_econ_port_ferry: {
    title: 'Pabean Pangkas Empat Puluh Menit Paket',
    text: 'Kotak {exportGood} melesat keluar depot {country} usai lajur pemindai ringkas memangkas rata-rata waktu urus empat puluh menit.',
    media: { state: 'Digitalisasi pabean pangkas hambatan eksportir kecil', market: 'Perputaran paket kawasan membaik di seluruh meja dagang', tabloid: 'Kerani stempel senior rayakan pergelangan tangan dapat istirahat awal' },
  },
  clog_econ_fund_audit: {
    title: 'Laporan Cadangan Raih Emas Desain',
    text: 'Lahir dari {bureaucracyProp}, buklet cadangan tahunan {country} yang rapi tak disangka menyapu penghargaan desain grafis nasional.',
    media: { state: 'Buklet fiskal mudah dibaca tuai pujian luas dari warga', market: 'Laporan cadangan jernih tenangkan meja obligasi panjang', tabloid: 'Juri mengaku lewati grafik garis namun jatuh cinta palet warnanya' },
  },
  clog_econ_mining_museum: {
    title: 'Bekas Tambang Gelar Konser Akustik',
    text: 'Tambang {flagshipIndustry} purnatugas menggelar gesek dawai di bawah lampu hangat, memukau penonton {country} lewat gema alami.',
    media: { state: 'Bekas situs industri berkembang jadi ruang budaya kreatif', market: 'Konser warisan petang angkat omzet rumah makan sekitar', tabloid: 'Saat hormat penutup, konduktor santun mengangguk ke gemanya sendiri' },
  },
  clog_econ_harvest_fair: {
    title: 'Labu Juara Butuh Forklift Gudang',
    text: 'Di timbangan {marketHub}, labu raksasa juara {country} sampai harus meminjam forklift gudang sekadar membaca beratnya.',
    media: { state: 'Pekan tani musiman pamerkan ketangguhan pertanian daerah', market: 'Kios hasil bumi khas dan kereta wisata harian tetap ramai', tabloid: 'Petani pemenang mengaku rutin bersenandung lagu daerah saat fajar' },
  },
  clog_econ_tourism_stamp: {
    title: 'Cap Tinta Stasiun Picu Wisata Akhir Pekan',
    text: 'Halte kecil {transitMode} merilis cap tinta ukir koleksi, mengirim komuter {country} berkeliling kota pinggiran sunyi hari Minggu.',
    media: { state: 'Cap mikrowisata tarik kunjungan ceria ke halte samping', market: 'Tiket luar jam sibuk dan buku cap saku laku keras', tabloid: 'Seorang kolektor tuntaskan seri dan tak sengaja cicipi enam kedai mi' },
  },
  clog_dip_rail_dining: {
    title: 'Kereta Batas Tambah Gerbong Dapur Ganda',
    text: 'Naik ekspres {transitCorridor}, gerbong sarapan dua masakan memadukan roti {country} dengan selai kebun negara tetangga.',
    media: { state: 'Layanan rel lintas batas pererat hubungan harian tetangga', market: 'Okupansi kereta internasional dan restoran sedikit naik', tabloid: 'Penumpang ciptakan tren mencelup biskuit tetangga ke {civicDrink}' },
  },
  clog_dip_maritime_regatta: {
    title: 'Flotila Layar Persahabatan Pikat Warga',
    text: 'Selepas {festival}, model kapal tinggi dan pelaut pelabuhan mitra membuka pameran tepi air bagi kerumunan ceria {country}.',
    media: { state: 'Pertukaran warisan bahari pupuk niat baik hangat kawasan', market: 'Kedai tepi air dan kios suvenir bukukan angka cerah', tabloid: 'Anak-anak tanya kapten apakah kompas kuningan bisa lacak camilan' },
  },
  clog_dip_canal_lantern: {
    title: 'Pintu Air Tua Rayakan Tongkang Sejuta',
    text: 'Pengurus {heritageGuild} memasang lentera kertas hangat di sisi pintu air lama {country} menandai sejuta lintasan tongkang aman.',
    media: { state: 'Warisan jalur air darat catat tonggak kargo modern aman', market: 'Angkutan tongkang rendah emisi jaga biaya satuan tetap rapi', tabloid: 'Nakhoda nomor sejuta terima mawar plus sepeti besar {civicDrink}' },
  },
  clog_tech_ocean_kelp: {
    title: 'Kafe Ponton Sajikan Roti Pipih Kelp',
    text: 'Penjelajah {youthTrend} padati kafe ponton semilir di {country} yang menyajikan roti panggang selada laut renyah tak terduga.',
    media: { state: 'Pangan perairan alternatif ilhami kuliner kota kreatif', market: 'Camilan alga berkelanjutan raih momentum ritel ringan', tabloid: 'Kartu meja ingatkan tamu pegang topi matahari sekaligus potongan terakhir' },
  },
  clog_wrd_cable_map: {
    title: 'Poster Kabel Serat Retro Ludes Terjual',
    text: 'Toko sains {metroHub} kehabisan sebelum siang poster antik peta kabel data laut dalam yang menyentuh jaringan {country}.',
    media: { state: 'Pameran telekom soroti urat nadi digital global tak tampak', market: 'Edisi cetak museum bukukan margin musiman cukup cerah', tabloid: 'Pembeli sadar tiap foto kucing mengantuk berenang separuh planet' },
  },
  clog_dis_quake_drill: {
    title: 'Murid Lulus Latihan Gempa Berhelm Mini',
    text: 'Sisi {civicLandmark}, murid sekolah dasar {country} berlindung di bawah meja dua puluh detik memakai helm proyek kuning mungil.',
    media: { state: 'Latihan keselamatan sekolah rutin jaga kebiasaan darurat', market: 'Paket aman ukuran anak pertahankan pesanan kota stabil', tabloid: 'Murid kelas satu telat dua detik demi selamatkan boneka beruangnya' },
  },
  clog_dis_volcano_spa: {
    title: 'Juru Ukur Nyatakan Pemandian Makin Hangat',
    text: 'Usai cek {energySource}, geolog melaporkan kawah tenang di {country}—dengan memo ceria bahwa kolam air panas terasa ideal.',
    media: { state: 'Pemantau panas bumi pastikan kondisi gunung api tenang', market: 'Penginapan pemandian lembah catat kamar akhir pekan penuh', tabloid: 'PDF resmi itu cuma kurang satu kalimat: jangan lupa bawa sandal' },
  },
  clog_dis_blizzard_plow: {
    title: 'Lomba Pelesetan Namai Truk Bajak Salju',
    text: 'Penumpang {transitMode} ramai memilih pelesetan salju pemenang untuk dilukis pada bilah bajak utama jalanan {country}.',
    media: { state: 'Penamaan bajak salju jenaka angkat keterlibatan warga', market: 'Survei kepuasan layanan kota merangkak naik perlahan', tabloid: 'Anak-anak berjajar di jendela bersorak bak paparazi saat bilah lewat' },
  },
  clog_dis_gridout_candle: {
    title: 'Padam Singkat Picu Lagu Gitar Balkon',
    text: 'Satu blok {metroHub} gelap lima belas menit saat tetangga {country} menyalakan lentera dan bernyanyi iringi gitar lantai tiga.',
    media: { state: 'Kru perbaikan utilitas pulihkan gangguan lokal cepat', market: 'Gangguan permukiman terisolasi tak sentuh beban industri', tabloid: 'Saat lampu jalan menyala lagi, separuh halaman berteriak minta tambah' },
  },
  clog_dis_smog_breeze: {
    title: 'Angin Dingin Segar Buka Puncak Jauh',
    text: 'Di atas {civicLandmark}, front dingin menyapu langit bersih, menampakkan punggung gunung jauh bagi komuter {country} sebelum sarapan.',
    media: { state: 'Angin musim bersahabat angkat indeks udara nasional', market: 'Alat daki harian dan kafe atap catat kenaikan ringan', tabloid: 'Linimasa penuh seribu foto nyaris identik dari langit biru yang sama' },
  },
  clog_dis_sinkhole_cone: {
    title: 'Kru Tambal Cekungan Bandel Sebelum Fajar',
    text: 'Di tepi {infraBottleneck}, kru jalan meratakan mulus cekungan terkenal sebelum subuh, akhiri manuver zig-zag di {country}.',
    media: { state: 'Tim tambal cepat bereskan cacat permukaan ringan sigap', market: 'Perawatan aspal rutin berjalan nyaman dalam anggaran', tabloid: 'Warga ucapkan salam perpisahan haru ke kerucut oranye dua pekan' },
  },
  clog_dis_acidrain_ph: {
    title: 'Lab Sekolah Catat Hujan Terbersih Sedekade',
    text: 'Antar-{climateStress}, pelajar kimia SMA {country} mencatat pembacaan pH air hujan paling bersih dan seimbang dalam sepuluh tahun.',
    media: { state: 'Standar udara konsisten hasilkan perbaikan hujan terukur', market: 'Kepatuhan industri rendah emisi raih tepuk tangan publik', tabloid: 'Guru kimia merayakan dengan memberi dua halaman soal titrasi ekstra' },
  },
  clog_dis_asteroid_star: {
    title: 'Hujan Meteor Penuhi Bukit dengan Selimut',
    text: 'Saingi {festival}, hujan meteor aman memadati rumput bukit {country} dengan kursi lipat, piyama, dan termos {civicDrink}.',
    media: { state: 'Siaran observatorium tarik keluarga ke puncak meteor tahunan', market: 'Selimut piknik, termos, dan teropong kecil laris cepat', tabloid: 'Setiap garis terang memicu sepuluh doa serempak minta Senin pendek' },
  },
  clog_econ_tradewar_label: {
    title: 'Pembeli Bandingkan Stiker Asal Sambil Teh',
    text: 'Menyeruput {civicDrink}, pembeli pagi {country} ceria bertukar catatan membandingkan cetak asal mungil di bawah toples selai.',
    media: { state: 'Pembeli harian tunjukkan minat tinggi pada label kriya lokal', market: 'Produk dapur domestik dan impor bersaing tenang di rak', tabloid: 'Satu pabrik cetak “dikemas ujung jalan” lebih besar dari nama buahnya' },
  },
  clog_econ_chips_wafer: {
    title: 'Politeknik Buka Ruang Litografi Mahasiswa',
    text: 'Didanai {flagshipIndustry}, politeknik {country} meresmikan ruang ajar cip berkilau yang langsung penuh dipesan mahasiswa baru.',
    media: { state: 'Kampus teknik perluas pelatihan praktik mikroelektronika', market: 'Vendor alat lab dan tautan riset kampus kian meluas', tabloid: 'Foto bareng baju ruang bersih mirip rombongan astronaut ceria' },
  },
  clog_econ_housing_balcony: {
    title: 'Rusun Koperasi Menang Hadiah Teduh Alami',
    text: 'Kawasan {metroHub}, blok koperasi sederhana raih penghargaan desain {country} berkat halaman sulur teduh penarik angin silang.',
    media: { state: 'Desain pendinginan pasif beri nyaman praktis hunian baru', market: 'Kisi peneduh rendah karbon dan bata diminati pengembang', tabloid: 'Penghuni pamer cuma sentuh tombol AC dua kali sepanjang Juli' },
  },
  clog_econ_strike_coffee: {
    title: 'Aksi Jam Siang Usai di Atas Pastri Hangat',
    text: 'Dermaga muat {marketHub}, aksi siang santun berakhir mulus saat manajer {country} bawa pastri hangat dan teken ubah sif.',
    media: { state: 'Dialog lokal konstruktif tuntaskan sengketa jadwal gudang', market: 'Jeda satu jam hampir tak ganggu pengiriman harian', tabloid: 'Penonton memilihnya sebagai pakta buruh terrenyah dan terharum tahun ini' },
  },
  clog_econ_tariff_cheese: {
    title: 'Revisi Baris Tarif Turunkan Harga Jeruk',
    text: 'Di isi {bureaucracyProp}, satu ubah kode sunyi menurunkan label jeruk liburan dua koin di toko sudut seluruh {country}.',
    media: { state: 'Pembaruan teknis tarif rutin berlaku tanpa gangguan', market: 'Impor buah musiman seimbang apik di samping kebun lokal', tabloid: 'Hanya pemrogram kasir yang sadar, menambal desimal lewat tengah malam' },
  },
  clog_econ_pension_chess: {
    title: 'Balai Lansia Perluas Klub Catur Senja',
    text: 'Bawah pohon {civicLandmark}, dua belas meja batu baru ubah liga catur dan jalan senja pensiunan {country} jadi pusat ramai.',
    media: { state: 'Taman warga senior aktif perluas rekreasi petang hari', market: 'Sepatu jalan santai dan klub hobi lokal stabil diminati', tabloid: 'Aturan kuno penonton harus diam jarang bertahan lewat langkah ketiga' },
  },
  clog_pol_coup_rumor_cat: {
    title: 'Konvoi Viral Ternyata Mobil Makan Siang',
    text: 'Heboh {mediaTrope} singkat soal sepuluh van gelap melintas {country} berakhir tawa: kru film mengantar kotak {foodRitual} pagi.',
    media: { state: 'Polisi pastikan konvoi pagi milik kru film berizin resmi', market: 'Rumor singkat padam tanpa riak di meja perdagangan', tabloid: 'Produser berterima kasih lalu langsung promosikan tanggal tayang perdana' },
  },
  clog_pol_census_surname: {
    title: 'Biro Sensus Rilis Daftar Nama Bayi Naik',
    text: 'Lebih seru dari {bureaucracyProp}, daftar nama bayi tahunan {country} menjadi terbitan pemerintah paling banyak dibaca setahun.',
    media: { state: 'Badan statistik bagikan catatan budaya tren nama tahunan', market: 'Cenderamata ukir nama dan buku cerita cepat ikut tren', tabloid: 'Nama juara saking populernya satu panggilan kelas bikin lima menoleh' },
  },
  clog_pol_const_pocket: {
    title: 'Buku Saku Piagam Ngetren di Kampus',
    text: 'Dalam tas {youthTrend}, edisi saku bersampul kain piagam nasional {country} tembus cetakan kedua secara mengejutkan.',
    media: { state: 'Buklet pendidikan sipil ringkas digemari pembaca muda', market: 'Percetakan universitas laporkan cetak ulang yang ramai', tabloid: 'Mahasiswa baru catat buklet itu juga pas jadi ganjal meja goyang' },
  },
  clog_pol_amnesty_book: {
    title: 'Atlas Kembali Telat Empat Puluh Tahun',
    text: 'Gang {heritageGuild}, paket kertas cokelat mengembalikan atlas perpustakaan {country} telat empat puluh tahun beserta surat manis.',
    media: { state: 'Pekan kembali bebas denda selamatkan puluhan koleksi lama', market: 'Keanggotaan perpustakaan dan kunjungan akhir pekan naik', tabloid: 'Pustakawan hapuskan denda raksasa, menerima sekaleng permen min saja' },
  },
  clog_pol_monarchy_guard: {
    title: 'Korps Musik Mainkan Medley Pop Kejutan',
    text: 'Halaman {civicLandmark}, pengawal trompet seremonial ganti mars kaku dengan medley pop {country} berwajah datar disambut sorak.',
    media: { state: 'Upacara pengawal warisan pikat warga lewat medley ceria', market: 'Kedai kopi plaza dan tur jalan berpemandu menggeliat', tabloid: 'Penabuh snare tetap berwajah batu kecuali satu kedipan alis usil' },
  },
  clog_pol_coalition_tea: {
    title: 'Ketua Fraksi Rival Berbagi Termos di Hujan',
    text: 'Hangat {civicDrink} lumerkan rivalitas saat hujan mendadak menjebak dua ketua fraksi {country} mengobrol olahraga di teras.',
    media: { state: 'Santun parlemen hangat terlihat saat jeda sidang hujan', market: 'Nada lintas partai tenang jangkarkan pasar obligasi', tabloid: 'Saksi sebut debat tunggal mereka cuma seduh tiga menit lawan lima menit' },
  },
  clog_war_skirmish_whistle: {
    title: 'Penjaga Batas Lempar Balik Bola Nyasar',
    text: 'Pagar {transitCorridor}, bola voli nyasar memantul lintas garis hingga penjaga tetangga dan {country} tersenyum mengumpannya balik.',
    media: { state: 'Staf perbatasan jaga koordinasi harian penuh kesantunan', market: 'Jalur kargo lintas batas beroperasi tenang tepat jadwal', tabloid: 'Warganet tanya kenapa tak sekalian pasang net resmi tiap Minggu sore' },
  },
  clog_war_worldwar_archive: {
    title: 'Museum Digitalkan Surat Damai Seabad',
    text: 'Ikut relawan {heritageGuild}, arsiparis {country} memindai surat gencatan rapuh berusia seabad secara gratis bagi pembaca dunia.',
    media: { state: 'Koleksi surat perdamaian bersejarah resmi tayang daring', market: 'Hibah pelestarian digital raih dukungan lintas kampus', tabloid: 'Puluhan surat pudar ditutup kalimat sama: sisakan tempat {foodRitual}' },
  },
  clog_war_blockade_cargo: {
    title: 'Penjamin Sesuaikan Peta Rute Memutar Jauh',
    text: 'Ekspedisi {exportGood} menerima memo rute dua halaman saat asuransi kargo {country} perbarui peta sekitar latihan laut jauh.',
    media: { state: 'Kantor dagang bagikan imbauan pelayaran luar rutin', market: 'Tarif kargo jarak jauh catat penyesuaian musiman ringan', tabloid: 'Manajer logistik ratapi satu spidol stabilo lagi kering di atas peta' },
  },
  clog_war_cyberwar_patch: {
    title: 'Tambalan Malam Gagalkan Spanduk Usil',
    text: 'Admin {metroHub} mengantuk menambal laman cuaca {country} pukul 3 pagi, gagalkan orang iseng yang hendak pasang emoji raksasa.',
    media: { state: 'Kebersihan TI sepanjang waktu jaga portal sipil mulus', market: 'Tambalan keamanan dasar jaga anggaran vendor tetap stabil', tabloid: 'Dua kotak misterius berisi pastri hangat muncul di samping kibornya' },
  },
  clog_war_drone_race: {
    title: 'Drone Penyelamat Kampus Sapu Piala',
    text: 'Piala {sportObsession} ditemani emas baru saat pilot mahasiswa {country} terbangkan drone ringan lewat lingkaran asap.',
    media: { state: 'Tim teknik kampus bersinar di piala pencarian dan selamat', market: 'Startup baterai ringan dan avionik pantau lulusan erat', tabloid: 'Kapten sebut keluwesan jempolnya berkat sering kejar capung halaman' },
  },
  clog_war_mercenary_audit: {
    title: 'Dewan Satpam Perketat Transparansi Lencana',
    text: 'Aturan {bureaucracyProp} baru mewajibkan tiap penjaga komersial berizin di {country} memakai lencana nomor seri mudah dicek.',
    media: { state: 'Lisensi keamanan swasta tambah pengawasan publik jelas', market: 'Agensi penjaga terakreditasi raih percaya klien mantap', tabloid: 'Satpam mal setuju, catat lencana mengilap terang di parkiran gelap' },
  },
  clog_war_peacekeep_band: {
    title: 'Tim Medis Pulang Disambut Korps Musik',
    text: 'Sehangat {festival}, alunan trompet landasan dan pelukan keluarga sambut medis helm biru {country} usai tugas luar negeri.',
    media: { state: 'Medis kemanusiaan yang pulang dihormati atas pengabdian', market: 'Citra internasional positif dukung jangkauan mitra luar', tabloid: 'Sopir gerobak bagasi pun mengedipkan lampu depan tepat sesuai ketukan' },
  },
  clog_war_airstrike_radar: {
    title: 'Siswa Radar Lacak Balon Cuaca Kabur',
    text: 'Atas {infraBottleneck}, balon cuaca putus tali berubah jadi kuis langsung yang dilibas mulus peserta lalin udara {country}.',
    media: { state: 'Siswa aviasi tunjukkan pelacakan langit rutin yang tajam', market: 'Metrik keselamatan udara lokal jaga reputasi kawasan kuat', tabloid: 'Balon kabur mendarat lembut tepat di atas kebun labu yang terkejut' },
  },
  clog_war_insurgency_radio: {
    title: 'Radio Pegunungan Tambah Penguat Surya',
    text: 'Memakai kit {energySource}, kru memasang penguat radio surya di bukit terpencil {country} agar cuaca dan lagu rakyat jernih.',
    media: { state: 'Ketahanan siaran publik desa meluas di lembah tinggi', market: 'Perangkat telekom surya lepas jaringan stabil diminati', tabloid: 'Permintaan lagu perdana sekalian membantu temukan seekor kambing hilang' },
  },
  clog_war_siege_biscuit: {
    title: 'Toko Roti Pertahanan Buat Biskuit Lezat',
    text: 'Pinjam rempah {foodRitual}, pabrik roti sipil {country} merilis biskuit darurat renyah yang kini diburu para pendaki gunung.',
    media: { state: 'Rotasi stok perbarui gizi dan kelezatan ransum simpan', market: 'Ko-merek camilan daki bantu tutup biaya perawatan depot', tabloid: 'Inspektur bercanda ancaman terbesar rak ialah staf ngemil saat rehat' },
  },
  clog_war_spy_pigeon: {
    title: 'Gelang Kaki Curiga Milik Klub Balap',
    text: 'Puncak {civicLandmark}, merpati gemuk bergelang logam berkode bingungkan penjaga {country} hingga klub balap klaim juara tiga.',
    media: { state: 'Cek cincin burung rutin berakhir gembira dengan reuni klub', market: 'Komunitas merpati pos kawasan nikmati sorotan singkat', tabloid: 'Selama diperiksa, si terduga santai habiskan sepiring penuh biji' },
  },
  clog_war_proxy_brief: {
    title: 'Buku Putih Serukan Reda Tegang Tenang',
    text: 'Dijilid bak {bureaucracyProp}, ringkasan diplomatik tahunan {country} serukan dialog dalam prosa lentur dikutip utusan sepekan.',
    media: { state: 'Buku putih luar negeri tegaskan tujuan damai kawasan', market: 'Nada diplomatik terprediksi tenangkan meja dagang batas', tabloid: 'Ahli bahasa beri bab tiga nilai A-plus soal sindiran paling santun' },
  },
  clog_war_mutiny_chef: {
    title: 'Semur Baru Dapur Barak Angkat Moral',
    text: 'Resep {foodRitual} rumahan masuk kuali garnisun {country}, bikin antrean makan malam lebih sigap dari bunyi trompet pagi.',
    media: { state: 'Katering barak lokal lebih baik dongkrak semangat unit', market: 'Kontrak langsung tani-kantin sokong pekebun sekitar', tabloid: 'Kapten akui hadiah prestasi puncak kini sendok kuah kaldu pertama' },
  },
  clog_war_draft_boots: {
    title: 'Logistik Rilis Sepatu Bot Lebih Sejuk',
    text: 'Saran {heritageGuild} melahirkan sepatu parade lebih ringan dan berpori bagi prajurit baru {country}, pangkas plester lecet.',
    media: { state: 'Pembaruan alas kaki ergonomis tingkatkan nyaman pasukan', market: 'Penyamak kulit lokal dan pembuat sol teknis raih order', tabloid: 'Veteran meremas sol empuk itu lalu bergumam telat lima tahun' },
  },
  clog_war_ceasefire_bell: {
    title: 'Lonceng Tenang Tandai Peringatan Gencatan',
    text: 'Sekitar {civicLandmark}, tiga dentang lonceng siang tenang tandai ulang tahun gencatan saat {country} mengheningkan sejenak.',
    media: { state: 'Upacara sipil sederhana hormati tonggak damai kawasan', market: 'Dividen damai abadi topang lalu lintas batas stabil', tabloid: 'Tepat di dentang ketiga, merpati plaza terbang dalam formasi rapi' },
  },
  clog_war_spacewar_laser: {
    title: 'Pelacak Petakan Kunci Pas Nyasar di Orbit',
    text: 'Meja {sciFiTwist}, analis {country} menyempurnakan orbit kunci pas sepuluh tahun yang melayang agar satelit menghindar lega.',
    media: { state: 'Tim katalog orbit jaga aman wahana komunikasi aktif', market: 'Peringatan puing antariksa presisi tarik pelanggan niaga', tabloid: 'Staf menjuluki perkakas supersonik itu “penghuni liar langit bandel”' },
  },
  clog_dip_other_stamp: {
    title: 'Prangko Bersama Hormati Burung Bangau',
    text: 'Digambar {heritageGuild}, prangko bangau migrasi bersama terbit di loket {country} dan mitra disambut antrean kolektor subuh.',
    media: { state: 'Edisi kenangan bersama rayakan satwa liar lintas batas', market: 'Lembar suvenir filateli catat permintaan awal ceria', tabloid: 'Karena jarang ada kirim surat, sebagian besar langsung masuk bingkai' },
  },
  clog_dip_aid_blanket: {
    title: 'Truk Bantuan Relawan Tuai Pujian Tetangga',
    text: 'Menyusuri {transitCorridor}, truk relawan penuh selimut dari {country} melaju, menuai ucapan terima kasih hangat di halaman depan.',
    media: { state: 'Konvoi kemanusiaan warga teguhkan ikatan hangat tetangga', market: 'Logistik kargo amal berjalan mulus tanpa penundaan', tabloid: 'Sopir pulang bak kosong namun terkubur apel kebun hadiah warga' },
  },
  clog_dip_embassy_garden: {
    title: 'Taman Mawar Kedutaan Buka Hari Budaya',
    text: 'Harum {civicDrink} mengalir lewat gerbang besi saat konsulat di {country} membuka taman mawar mekar bagi tamu akhir pekan.',
    media: { state: 'Taman terbuka diplomatik pupuk pertukaran budaya santai', market: 'Pembibitan lokal dan tur jalan dapat dorongan ringan', tabloid: 'Kepala tukang kebun kalahkan duta soal swafoto sambil bagi tips kutu' },
  },
  clog_dip_extradition_desk: {
    title: 'Kerani Hukum Pangkas Separuh Berkas Notaris',
    text: 'Bobot {bureaucracyProp} menyusut separuh usai staf hukum {country} dan negara mitra menyepakati daftar apostille bersama.',
    media: { state: 'Aturan notaris lintas batas ringkas mudahkan urusan warga', market: 'Biaya legalisasi kontrak internasional turun terukur', tabloid: 'Timbangan pos catat amplop konsulat mendadak turun dua ratus gram' },
  },
  clog_dip_bloc_plug: {
    title: 'Pelancong Soraki Steker Pengisi Seragam',
    text: 'Sepanjang {transitCorridor}, pelancong bersorak saat {country} dan tetangga menyepakati standar colokan universal selamanya.',
    media: { state: 'Konektor listrik seragam mudahkan perjalanan kawasan', market: 'Pembuat aksesori elektronik pakai satu cetakan regional', tabloid: 'Laci kabel kusut misterius di tiap rumah resmi masuk cerita rakyat' },
  },
  clog_dip_sports_cheer: {
    title: 'Tim Futsal Muda Lolos Lewat Gol Akhir',
    text: 'Fanatik {sportObsession} meledak gembira saat tim futsal muda {country} mencetak gol injury time dan lolos fase grup.',
    media: { state: 'Tim muda raih pujian hangat atas perjuangan bersemangat', market: 'Kedai makan larut dan jersi tim melonjak sesaat', tabloid: 'Kiper sebut tepisan terakhir berkat refleks murni dan sarapan besar' },
  },
  clog_dip_debtswap_tree: {
    title: 'Pemantau Verifikasi Pohon Sejuta Hulu',
    text: 'Lereng {climateStress} yang dulu kering menghijau saat auditor mencatat bibit hidup kesejuta dalam pakta obligasi hijau {country}.',
    media: { state: 'Tonggak reboisasi terverifikasi kuatkan percaya dana hijau', market: 'Obligasi lingkungan negara tarik investor setia jangka panjang', tabloid: 'Bibit nomor sejuta mendapat pita lebih tinggi daripada batangnya' },
  },
  clog_dip_refugee_bakery: {
    title: 'Toko Roti Fusi Pendatang Tarik Antre Subuh',
    text: 'Sudut {marketHub}, toko roti pendatang memadukan rempah jauh ke adonan klasik {country}, ciptakan antrean ceria saat fajar.',
    media: { state: 'Lingkungan ramah bantu warga baru buka usaha berkembang', market: 'Kios pangan kriya sekitar tunjukkan daya tahan ceria', tabloid: 'Roti pilin kapulaga-garam selalu ludes tepat pukul 08.05 tiap pagi' },
  },
  clog_dip_patent_open: {
    title: 'Kampus Buka Paten Saringan Air Keramik',
    text: 'Padukan {heritageGuild} dengan pori lab, universitas {country} rilis cetak biru filter air bersih bebas royalti ke seluruh dunia.',
    media: { state: 'Riset publik bagikan desain filtrasi murah nan praktis', market: 'Rekayasa terbuka raih niat baik hibah akademik global', tabloid: 'Baris satu makalah berterima kasih ke perajin lantai bawah soal lempung' },
  },
  clog_dip_spyswap_chess: {
    title: 'Jabat Tangan Tenang Akhiri Koper Tertukar',
    text: 'Di terminal {metroHub}, jabat tangan singkat mengakhiri salah tukar koper kurir berbulan-bulan antara {country} dan pos rival.',
    media: { state: 'Tim konsuler profesional bereskan insiden bagasi rutin', market: 'Perjalanan dan niaga bilateral normal lanjut tanpa hambatan', tabloid: 'Kabarnya peti tertukar berisi jas resmi plus dua toples saus kesayangan' },
  },
  clog_tech_bci_music: {
    title: 'Uji Rumah Sakit Bantu Komponis Lumpuh',
    text: 'Klinik dekat {civicLandmark}, komponis lumpuh {country} pentaskan akor synth hangat dipandu ikat kepala saraf noninvasif.',
    media: { state: 'Teknologi medis bantu buka cakrawala seni baru', market: 'Ikat kepala rehab noninvasif tarik dana filantropi lab', tabloid: 'Lima menit tepuk tangan bikin kepala dokter tegas ikut seka mata' },
  },
  clog_tech_battery_bus: {
    title: 'Bus Listrik Senyap Pensiunkan Jalur Berasap',
    text: 'Armada baru {transitMode} luncurkan bus listrik senyap di bulevar teduh {country} hingga obrolan trotoar cukup berbisik.',
    media: { state: 'Transit bersih tekan kebisingan jalan dan asap knalpot', market: 'Pengisi daya depot dan servis bus listrik tetap sibuk', tabloid: 'Satu-satunya adaptasi pejalan kaki: pasang telinga demi bus ninja' },
  },
  clog_tech_agri_bee: {
    title: 'Mikrofon Sarang Peringatkan Peternak Lebah',
    text: 'Dekat bunga {exportGood}, mikrofon sarang mungil deteksi geser dengung guna ingatkan peternak {country} dua pekan lebih awal.',
    media: { state: 'Sensor tani hemat daya bantu lindungi penyerbuk vital', market: 'Kit sensor akustik koperasi desa kian luas dipakai', tabloid: 'Peternak terkekeh kini gelar “cek vokal” harian bagi lebah madu' },
  },
  clog_tech_print3d_bench: {
    title: 'Bangku Cetak Daur Ulang Menang Uji Teduh',
    text: 'Desainer {youthTrend} mencetak bangku bergelombang dari tutup botol bekas, kalahkan bilah besi klasik di uji plaza {country}.',
    media: { state: 'Perabot polimer daur ulang beri nyawa baru sampah kota', market: 'Tender perabot jalan sirkular tarik anggaran baru ringan', tabloid: 'Kriteria utama juri: tak membakar di Juli, tak membeku di Januari' },
  },
  clog_tech_clone_orchid: {
    title: 'Lab Kembalikan Anggrek Tebing Langka',
    text: 'Gandeng {heritageGuild}, lab {country} mengembalikan ratusan anggrek tebing yang dulu langka ke batuan asli pegunungan.',
    media: { state: 'Pemulihan tanaman perkuat keanekaragaman hayati asli', market: 'Tiket kebun raya dan wisata eko merangkak naik halus', tabloid: 'Polhut merahasiakan koordinat tebing bahkan dari sepupu penasaran' },
  },
  clog_tech_nano_window: {
    title: 'Kaca Bersih Sendiri Hemat Pendingin Panas',
    text: 'Dua gedung {metroHub} uji kaca warna surya bersih sendiri, menjaga meteran AC Agustus {country} tetap tenang terkendali.',
    media: { state: 'Kaca fasad pintar beri hemat pendinginan tanpa repot', market: 'Kontraktor retrofit kaca komersial catat banyak tanya', tabloid: 'Pembersih jendela soraki sif ringan plus bonus waktu nikmati pemandangan' },
  },
  clog_wrd_meme_sign: {
    title: 'Papan Tol Pikat Warga Lewat Candaan Bapak',
    text: 'Atas ruas {transitCorridor}, papan digital bercanda “tak usah ngebut, {foodRitual} menunggu di rumah,” memikat sopir {country}.',
    media: { state: 'Slogan aman ringan tingkatkan daya ingat pengemudi', market: 'Klaim senggolan ringan liburan sedikit turun di rute', tabloid: 'Pembaca mohon penulis yang sama juga menyusun surat pengingat pajak' },
  },
  clog_wrd_timezone_watch: {
    title: 'Menara Jam Berdentang Dua Kali',
    text: 'Menara {civicLandmark}, pasak kalibrasi terlupa membunyikan siang dua kali di {country}, hadiahi semua bonus enam puluh detik rehat.',
    media: { state: 'Kru jam mekanis tuntaskan penyetelan presisi dengan cepat', market: 'Stempel waktu kliring elektronik tetap tak terpengaruh', tabloid: 'Merpati kaget terbang tengah dentang, memutar sekali, mendarat malu' },
  },
  clog_wrd_ghost_skate: {
    title: 'Pesepatu Roda Ubah Atrium Sepi Jadi Arena',
    text: 'Penggemar {youthTrend} menyewa aula mal marmer sunyi di {country} untuk malam disko sepatu roda, menghidupkan kios sekitar.',
    media: { state: 'Sewa kreatif singkat hangatkan kembali atrium yang sepi', market: 'Sepatu roda empat dan kios minuman sebelah naik tajam', tabloid: 'Usai tiga sif menonton, satpam malam beli pelindung lutut sendiri' },
  },
  clog_wrd_bird_crow: {
    title: 'Gagak Taman Tukar Sampah dengan Kacang',
    text: 'Rumput {marketHub}, alat pakan melatih gagak taman {country} dalam dua hari menukar sobekan kertas dengan dua kacang panggang.',
    media: { state: 'Alat satwa jenaka picu obrolan ceria lawan buang sampah', market: 'Peraga sains interaktif dongkrak kunjungan taman pekan', tabloid: 'Petugas ubah celah usai satu gagak merobek satu tiket jadi sepuluh' },
  },
  clog_wrd_ufo_lantern: {
    title: 'Segitiga Langit Menyala Ternyata Layangan',
    text: 'Hampir saja {mediaTrope} siarkan berita piring terbang sebelum sadar klub layangan {country} berlatih formasi lentera rapi.',
    media: { state: 'Dinas udara ingatkan klub layangan malam lapor jadwal', market: 'Layangan akrobat LED dan tali menyala laris di daring', tabloid: 'Ketua klub minta maaf santun—lalu undang semua hadir Sabtu pukul delapan' },
  },
  clog_wrd_aicult_poem: {
    title: 'Kios Ramal Sudut Tulis Haiku Lembut',
    text: 'Gapura {marketHub}, kios unik berhenti mencetak nasihat kaku dan mulai bagikan puisi tiga baris tentang rehat di {country}.',
    media: { state: 'Seni jalanan digital jenaka beri hangat tenang di kota', market: 'Pemasukan koin kecil kios interaktif merangkak mantap', tabloid: 'Staf lelah tarik tiga kertas berima lalu beli bunga segar pulang' },
  },
  clog_wrd_sleeptax_owl: {
    title: 'Tudung Langit Gelap Pulangkan Bimasakti',
    text: 'Lampu luar {metroHub} dipasangi tudung arah bawah, membiarkan anak-anak {country} menunjuk pita Bimasakti dari halaman rumah.',
    media: { state: 'Lampu bertudung seimbangkan aman dengan ekologi malam', market: 'Lampu LED minim silau terarah terpasang dengan mulus', tabloid: 'Burung berkicau malam yang bingung akhirnya kembali ke jam tidur benar' },
  },
  clog_wrd_emoji_plaque: {
    title: 'Peta Transit Tambah Ikon Kucing Gerbong Sepi',
    text: 'Peta baru {transitMode} pasang kucing tidur mendesis di gerbong tenang, pangkas bising kabin {country} delapan desibel santun.',
    media: { state: 'Rambu komuter ramah menuai ulasan hangat penumpang', market: 'Pin enamel kucing gerbong sepi laris manis di loket', tabloid: 'Kalahkan sepuluh denda—tak ada yang tega membangunkan gambar kucing' },
  },
  clog_wrd_heist_key: {
    title: 'Lukisan Hilang Ditemukan di Balik Mantel',
    text: 'Panik {heritageGuild} singkat buyar saat lukisan kecil {country} ternyata bersandar tenang di balik rak mantel musim dingin kurator.',
    media: { state: 'Galeri perbarui catatan inventaris ruang bingkai internal', market: 'Alarm palsu kocak sedikit angkat kunjungan akhir pekan', tabloid: 'Direktur tersipu mentraktir penjaga malam {civicDrink} gratis sepekan' },
  },
  clog_wrd_weather_rainbow: {
    title: 'Pelangi Ganda Jedakan Derbi Semenit',
    text: 'Tengah laga {sportObsession}, gerimis terik melengkungkan pelangi ganda cerah saat suporter rival {country} kompak memotret.',
    media: { state: 'Derbi akhir pekan tuntas bersih dalam semangat sportif', market: 'Tayangan ulang dan suvenir laga nikmati dorongan ceria', tabloid: 'Wasit tambah satu menit dengan alasan “jeda meteorologi estetik”' },
  },
  clog_wrd_botstrike_roomba: {
    title: 'Robot Penyapu Kelilingi Pengamen Usai Lagu',
    text: 'Lantai {civicLandmark}, robot penyapu plaza terkepung penonton sopan mengorbit pemain akordeon {country} sampai akor terakhir.',
    media: { state: 'Sensor penyapu jalan pintar lalui kerumunan padat aman', market: 'Topi tip pengamen dan kafe plaza nikmati bonus ramai', tabloid: 'Penonton berdebat apakah ia hindari sepatu atau memang suka waltz' },
  },
  clog_wrd_moon_cake: {
    title: 'Pastri Kawah Jadi Hits Ekuinoks',
    text: 'Pembuat {foodRitual} mencetak pastri lapis ekuinoks bermotif kawah bulan, ludes terjual dari konter {country} sebelum siang.',
    media: { state: 'Kue bertema antariksa segarkan toko roti tradisional', market: 'Kaleng kado musiman angkat penjualan pastri sekitar', tabloid: 'Pencinta kuliner debat serius menggigit mare utara atau bibir selatan' },
  },
  clog_wrd_vintage_tram: {
    title: 'Trem Kayu Pugar Ludes Tiket Keliling',
    text: 'Pencinta {transitMode} klasik bersorak saat trem mahoni hasil pugar berdentang di {country} mengangkut tiga generasi tersenyum.',
    media: { state: 'Perjalanan trem warisan perkaya wisata keluarga pekan', market: 'Tiket nostalgia Minggu ludes tiga pekan sebelumnya', tabloid: 'Kondektur menjepit karcis karton dengan bunyi kuningan amat sinematik' },
  },
  clog_wrd_bunker_cheese: {
    title: 'Terowongan Tua Matangkan Keju Juara',
    text: 'Peternak {heritageGuild} cerdik menyewa terowongan bukit dingin nonaktif di {country}, raih emas internasional di roda pertama.',
    media: { state: 'Ruang bawah tanah nganggur raih guna kuliner produktif', market: 'Keju kriya matang dan cicip gua penuh dipesan warga', tabloid: 'Satu-satunya efek samping: angin aroma cheddar menggoda di ventilasi utara' },
  },
  clog_dis_other_rainbow: {
    title: 'Relawan Bersihkan Saluran Jelang Hujan',
    text: 'Peringatan {climateStress} naik, tetangga {country} menyapu daun gugur dari jeruji parit, menahan hujan deras keluar dari toko.',
    media: { state: 'Tim blok warga perkuat ketahanan badai lingkungan lokal', market: 'Pedagang lantai dasar terhindar klaim kerusakan air mahal', tabloid: 'Para penyapu bersulang kaus kaki kering di atas sepanci {foodRitual}' },
  },
  clog_pol_election_dog: {
    title: 'Anjing di TPS Rajai Linimasa',
    text: 'Pintu TPS {civicLandmark}, anjing bertali sabar mengubah hari pemilu {country} jadi parade nasional kibasan ekor yang meriah.',
    media: { state: 'TPS laporkan partisipasi tenang dan santun sepanjang hari', market: 'Dasi kupu hewan dan kopi bawa pulang catat lonjakan ceria', tabloid: 'Seekor corgi bertopi mini raih gelar tak resmi “pengawas TPS tertenang”' },
  },
  clog_pol_lobby_badge: {
    title: 'Log Tamu Terbuka Tenangkan Kafe Dewan',
    text: 'Pesanan {civicDrink} harian anjlok tajam pekan saat parlemen {country} mulai menerbitkan kalender tamu lorong secara langsung.',
    media: { state: 'Keterbukaan log tamu rutin berjalan mulus sesuai rencana', market: 'Firma urusan publik cepat beradaptasi dengan aturan lapor', tabloid: 'Barista mendesah kini tinggal wartawan berteduh hujan yang setia nongkrong' },
  },
  clog_pol_surv_lens: {
    title: 'Kantor Privasi Hapus Rekaman Jalan Usang',
    text: 'Meneken {bureaucracyProp}, ombudsman privasi {country} awasi penghapusan rutin rekaman transit tiga tahun disambut anggukan hangat.',
    media: { state: 'Audit simpan data tegakkan jadwal privasi undang-undang', market: 'Ruang peladen kota raih kembali kapasitas arsip lega', tabloid: 'Warga lega rekaman beli sarapan rambut acakan akhirnya aman terhapus' },
  },
  clog_pol_whistle_box: {
    title: 'Kotak Saran Pangkas Delapan Puluh Faks',
    text: 'Bahkan {satireTitle} berkedip saat kotak saran anonim menghemat sewa bulanan {country} atas delapan puluh saluran faks berdebu.',
    media: { state: 'Usulan hemat internal pangkas biaya tetap lembaga lama', market: 'Penghematan kecil administrasi bebaskan dana operasi sipil', tabloid: 'Mesin tertua terakhir mencetak kertas demi konfirmasi pesanan kalender' },
  },
  clog_war_navy_beacon: {
    title: 'Suar Bersejarah Beralih ke LED Surya',
    text: 'Dengan sel {energySource}, suar navigasi batu berusia seabad di {country} berganti lampu LED surya tajam berpendar lebih jauh.',
    media: { state: 'Pembaruan hijau jaga tugu bersejarah dan tajamkan jarak', market: 'Optik surya laut tahan lama tarik minat pelabuhan', tabloid: 'Mantan penjaga tersenyum: cahaya lebih terang, asap minyak tanah sirna' },
  },
  clog_tech_gene_vault: {
    title: 'Pustaka Benih Arsipkan Varietas ke-100.000',
    text: 'Tetua {heritageGuild} bersorak saat brankas dingin {country} menyegel kultivar tanaman lokal keseratus ribu untuk dijaga aman.',
    media: { state: 'Tonggak brankas benih nasional perkuat fondasi pangan', market: 'Warisan tanaman tangguh dukung riset agronomi mendatang', tabloid: 'Entri ke-100.000 adalah sebungkus kacang ungu manis kesayangan nenek' },
  },
  clog_wrd_collapse_zine: {
    title: 'Zine Datar Peringkatkan Bangku Melamun',
    text: 'Lahir dari {mediaTrope}, buklet satire berstaples serius menilai tiga puluh bangku taman {country} soal sudut surya dan minim gosip.',
    media: { state: 'Zine cetak warga jenaka tangkap humor sipil yang santai', market: 'Toko buku indie dan gerobak kopi taman raih tambahan omzet', tabloid: 'Bangku tenang nomor satu langsung antre dua puluh orang Minggu siang' },
  },
  clog_wrd_cat_station: {
    title: 'Kucing Kepala Stasiun Tidur di Gerbang Tiket',
    text: 'Komuter {transitMode} sibuk berjinjit santun melewati jam padat {country} agar tak membangunkan kucing belang di gerbang dua.',
    media: { state: 'Maskot stasiun tercinta tambah keceriaan perjalanan pagi', market: 'Kartu transit edisi jejak kaki ludes tiga puluh menit', tabloid: 'Petugas jelaskan gajinya ketat berupa dua kaleng camilan ikan sebulan' },
  },
};

export default EVENT_SKELETONS_LOGS;
