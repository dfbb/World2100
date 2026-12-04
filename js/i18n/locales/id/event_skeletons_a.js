/**
 * Culture choice event skeletons A (60 keys, id).
 * Short appositive openings place a distinctive culture slot inside the first 12 chars.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: 'Tanggul Banjir Tertekan Luapan Air',
    text: 'Tepi {metroHub}, tanggul merembes saat {climateStress} menerjang {country}. Kabinet menimbang beli lahan taman resapan atau naikkan dinding beton.',
    media: { state: 'Komando banjir pantau tinggi muka air sepanjang hari', market: 'Semen hidrolik dan kontraktor lahan basah raih tender baru', tabloid: 'Bebek liar resmi menetapkan bangku tepi sungai jadi pangkalan air' },
    options: {
      opt_a: { label: 'Beli lahan rendah untuk taman spons', outcome: 'Lahan basah menelan puncak banjir saat pengembang meratapi cetak biru basah.', originTitle: 'Taman resapan dekat {metroHub}' },
      opt_b: { label: 'Cor cepat dinding tanggul lebih tinggi', outcome: 'Toko kering bersorak; rawa alang-alang di seberang lenyap semalam.', originTitle: 'Tanggul beton dekat {metroHub}' },
    },
  },
  dis_fire_brush: {
    title: 'Asap Kemarau Selimuti Pinggiran Kota',
    text: 'Saat {climateStress}, lereng kering menyala di {country} dekat {metroHub}. Pemadam ajukan bakar terkendali lawan sewa pesawat pengebom air berat.',
    media: { state: 'Dinas kehutanan tegakkan waspada asap musim kemarau', market: 'Sewa pesawat tanker air dan premi asuransi kayu melonjak', tabloid: 'Jemuran balkon kini mendapat bonus aroma panggang berasap gratis' },
    options: {
      opt_a: { label: 'Wajibkan pembakaran semak terkendali rutin', outcome: 'Bahan bakar tanah turun tajam, meski tetua menggerutu lawan api dengan api.', originTitle: 'Mandat bakar semak terkendali' },
      opt_b: { label: 'Sewa armada pesawat tanker air berat', outcome: 'Guyuran rendah memukau kamera; menkeu diam-diam menelan obat maag.' },
    },
  },
  dis_other_mudslide: {
    title: 'Longsor Lereng Putus Akses Dataran Tinggi',
    text: 'Pada {transitCorridor}, lereng basah ambrol memutus kota bukit {country}. Insinyur berdebat pindah kampung lawan pasang jaring baja di atas.',
    media: { state: 'Kru jalan bersihkan longsoran demi buka lagi jalur vital', market: 'Pesanan baja baut batu dan survei lereng cenderung naik', tabloid: 'Kambing lokal melompati longsor meninjau antrean truk lima kilometer' },
    options: {
      opt_a: { label: 'Danai relokasi desa ke lembah aman', outcome: 'Risiko longsor hilang selamanya; pensiunan tetap bawa penggiling batu turun.', originTitle: 'Geser lembah di {transitCorridor}' },
      opt_b: { label: 'Pasang jaring penahan baja di lereng', outcome: 'Gang leluhur bertahan utuh, membuat inspektur menghitung baut tiap badai.' },
    },
  },
  dis_quake_code: {
    title: 'Audit Gempa Tandai Menara Rapuh',
    text: 'Di {civicLandmark}, cek gempa menandai blok tua {country} lewat {bureaucracyProp} tebal: wajibkan perkuatan atau bagikan kupon asuransi.',
    media: { state: 'Kementerian perumahan tinjau ketahanan struktur blok lama', market: 'Insinyur perkuatan menguat saat asuransi properti waspada', tabloid: 'Staf kantor menata rapi helm proyek tepat di samping {civicDrink}' },
    options: {
      opt_a: { label: 'Tegakkan perkuatan struktur dengan hibah', outcome: 'Perancah berdentang setahun sampai lantai berhenti menggoyang cangkir teh.', originTitle: 'Aturan perkuatan di {civicLandmark}' },
      opt_b: { label: 'Bagikan kupon subsidi asuransi gempa', outcome: 'Pengembang lega dan pemasukan lancar; penyewa melirik langit-langit.' },
    },
  },
  dis_heatwave_siesta: {
    title: 'Rekor Kubah Panas Lunakkan Aspal',
    text: 'Area {marketHub}, aspal siang melunak saat {climateStress} menekan jaringan {country}. Kabinet menimbang istirahat siang wajib atau geber pembangkit.',
    media: { state: 'Lembaga cuaca imbau warga hindari terik puncak siang hari', market: 'Beli BBM pembangkit naik saat belanja pindah lepas senja', tabloid: 'Pedagang usul masukkan {civicDrink} gratis sebagai alat keselamatan resmi' },
    options: {
      opt_a: { label: 'Wajibkan jam istirahat siang bergeser', outcome: 'Warga tidur siang tanpa rasa bersalah; bos makan siang mengerutkan dahi.' },
      opt_b: { label: 'Jalankan pembangkit cadangan daya penuh', outcome: 'Mal sedingin kutub dan pabrik jalan terus; asap serta tagihan melonjak.' },
    },
  },
  dis_volcano_ash: {
    title: 'Abu Vulkanik Kandangkan Kargo Udara',
    text: 'Kargo {exportGood} menumpuk di landasan saat abu kawasan menutup langit {country}. Eksportir minta alih rute rel atau bonus bahaya maskapai.',
    media: { state: 'Regulator aviasi pantau sebaran abu ketinggian secara ketat', market: 'Tarif kargo darat melonjak saat maskapai jeda penerbangan', tabloid: 'Penumpang terlantar bentuk serikat camilan berbasis {foodRitual}' },
    options: {
      opt_a: { label: 'Alihkan kargo lewat {transitCorridor}', outcome: 'Gerbong dan truk menyelamatkan pesanan sambil memangkas sedikit emisi.' },
      opt_b: { label: 'Bayar bonus rute memutar dan bahaya maskapai', outcome: 'Peti darurat tiba tepat waktu, disusul tagihan cuci mesin menyakitkan.' },
    },
  },
  dis_blizzard_salt: {
    title: 'Beku Ekstrem Hentikan Konvoi Dingin',
    text: 'Titik {infraBottleneck}, salju selutut mencekik kargo musim dingin {country}. Kabinet harus pilih bakar stok pemanas darurat atau libur pekan salju.',
    media: { state: 'Tim bajak kota dan depot BBM aktifkan protokol musim dingin', market: 'Harga bahan bakar pemanas spot menguat ikuti ramalan beku', tabloid: 'Warga menyeruput {civicDrink} hangat sambil menilai manuver truk salju' },
    options: {
      opt_a: { label: 'Bakar cadangan BBM strategis agar terbuka', outcome: 'Jalur utama tetap lancar dan hasil terjaga; ahli eko melototi garam jalan.' },
      opt_b: { label: 'Tetapkan pekan istirahat salju berbayar', outcome: 'Trotoar penuh manusia salju miring sementara kargo triwulan membeku.' },
    },
  },
  dis_gridout_battery: {
    title: 'Pemadaman Bergilir Landa Distrik Luar',
    text: 'Saat {energySource} meredup pada puncak senja, blok luar {country} gelap. Perencana menimbang mikrogrid baterai distrik lawan sif malam pabrik.',
    media: { state: 'Pengatur jaringan seimbangkan beban puncak lintas gardu', market: 'Integrator baterai dan unit cadangan banjir pertanyaan', tabloid: 'Lilin {foodRitual} kembali jadi tren dan tak ada yang menatap layar' },
    options: {
      opt_a: { label: 'Pasang mikrogrid baterai tingkat distrik', outcome: 'Kedipan tinggal catatan kaki saat insinyur memuji gardu bak karya seni.', originTitle: 'Simpanan mikrogrid distrik' },
      opt_b: { label: 'Geser pabrik berat ke jam malam sepi', outcome: 'Kas tetap tebal sementara mandor menghabiskan dua teko {civicDrink}.' },
    },
  },
  dis_smog_plate: {
    title: 'Inversi Dingin Perangkap Kabut Asap Pekat',
    text: 'Rute {transitMode}, kabut tebal musim dingin memangkas jarak pandang {country}. Kabinet berdebat ganjil-genap pelat lawan bagi filter udara gratis.',
    media: { state: 'Biro lingkungan rilis imbauan tenang inversi musim dingin', market: 'Penjualan pembersih udara rumah dan saringan berlipat dua', tabloid: 'Penyiar cuaca menunjuk jendela abu-abu dan mengukur pandang sejengkal' },
    options: {
      opt_a: { label: 'Tegakkan pembatasan pelat ganjil-genap', outcome: 'Langit biru kembali dalam tiga hari; grup sopir ribut tiga pekan.' },
      opt_b: { label: 'Bagikan filter udara gratis ke rumah warga', outcome: 'Kebiasaan menyetir tak berubah saat bantalan filter menghitam bak tinta.' },
    },
  },
  dis_sinkhole_plaza: {
    title: 'Lubang Ambles Telan Halte Pusat Kota',
    text: 'Dekat peron {transitMode}, lubang ambles tiba-tiba membelah aspal {country} semalam. Survei salahkan pompa dalam: bekukan air tanah atau cor cepat.',
    media: { state: 'Kru darurat pasangi garis aman amblesan tanpa korban jiwa', market: 'Sonar bawah tanah dan pesanan beton cepat kering meningkat', tabloid: 'Pejalan kaki menamai lubang itu dan antre sopan demi swafoto kenangan' },
    options: {
      opt_a: { label: 'Bekukan penyedotan air tanah dalam', outcome: 'Batuan dasar tenang perlahan saat pabrik haus air hitung ulang tagihan.', originTitle: 'Beku pompa air tanah' },
      opt_b: { label: 'Timbun kawah dengan beton cepat kering', outcome: 'Jam sibuk Senin melaju mulus tepat jadwal; geolog tulis catatan kaki.' },
    },
  },
  dis_acidrain_stack: {
    title: 'Hujan Asam Gerogoti Patung Warisan',
    text: 'Dari {heritageGuild}, penjaga marah membawa serpih batu keropos ke parlemen {country}. Menteri menimbang wajib scrubber smelter atau lapis resin patung.',
    media: { state: 'Pelestari warisan temui regulator industri soal emisi', market: 'Pemasok penyaring cerobong naik saat smelter lama turun', tabloid: 'Resin baru bikin patung berabad-abad berkilau bak mainan koleksi' },
    options: {
      opt_a: { label: 'Wajibkan penyaring gas di cerobong berat', outcome: 'Hujan kembali ramah; pemahat tersenyum saat margin pabrik meringis.' },
      opt_b: { label: 'Lapisi monumen publik dengan resin bening', outcome: 'Tanur tak pernah jeda satu sif; pemugar menguas pernis sambil mendesah.' },
    },
  },
  dis_asteroid_drill: {
    title: 'Batu Dekat Bumi Picu Debat Siaga',
    text: 'Jauh sebelum {sciFiTwist}, observatorium mencatat peluang lintasan tipis di atas {country}. Ilmuwan usul radar penepis; pragmatis minta lumbung biji.',
    media: { state: 'Pelacak antariksa tegaskan peluang tabrak tetap amat kecil', market: 'Pembangun parabola ruang dalam dan saham lumbung bergerak', tabloid: 'Pembawa {mediaTrope} bertaruh batu nyasar bakal mengincar berkas pajak' },
    options: {
      opt_a: { label: 'Patungan danai radar penepis asteroid global', outcome: 'Prestise sains melesat; pemilih tetap tanya apakah sinyal ponsel membaik.' },
      opt_b: { label: 'Isi penuh lumbung pangan bawah tanah kota', outcome: 'Saraf dapur tenang semalam saat astronom merapikan salindia cantik.' },
    },
  },
  econ_crash_bailout: {
    title: 'Bank Kawasan Goyah Diterpa Rumor',
    text: 'Dalam {flagshipIndustry}, likuiditas membeku dan antrean tarik dana mengular di {country}. Bank sentral tanya: lindungi penabung ritel atau meja obligasi juga.',
    media: { state: 'Pengawas keuangan pastikan bantalan perbankan inti kokoh', market: 'Selisih obligasi bank melebar saat aset aman diburu', tabloid: 'Pengantre setia membawa kursi lipat, {civicDrink}, dan tips saham nekat' },
    options: {
      opt_a: { label: 'Jamin tabungan ritel; lepas pemegang obligasi', outcome: 'Pedagang pasar bersorak keras; meja obligasi batalkan jamuan musim semi.' },
      opt_b: { label: 'Rekapitalisasi penuh lewat utang negara', outcome: 'Panik antarbank lenyap siang hari saat buku utang diam-diam meninggi.' },
    },
  },
  econ_inflation_basket: {
    title: 'Keranjang Pangan Pokok Naik Tiap Bulan',
    text: 'Bahan {foodRitual} harian melonjak harganya di seluruh {country}. Kemenkeu usulkan batas harga roti sementara saat bank sentral lirik suku bunga.',
    media: { state: 'Badan statistik rilis pembaruan keranjang rumah tangga', market: 'Peritel pangan dan imbal hasil obligasi bergetar ringan', tabloid: 'Bahkan {satireTitle} tepergok membuka roti lapis dingin bekal rumah' },
    options: {
      opt_a: { label: 'Patok harga pokok dengan rabat negara', outcome: 'Meja makan lega seketika, meski rak kosong mendahului truk pasok.', originTitle: 'Batas harga pangan pokok' },
      opt_b: { label: 'Naikkan suku bunga acuan bank sentral', outcome: 'Lonjakan harga mendingin tepat sasaran; pemilik KPR terpaku menatap notifikasi.', originTitle: 'Kenaikan bunga bank sentral' },
    },
  },
  econ_boom_windfall: {
    title: 'Rezeki Ekspor Tebalkan Kas Negara',
    text: 'Larisnya {exportGood} menuangkan surplus tak terduga ke kas {country}. Legislator berdebat apakah melunasi utang negara atau mengirim cek dividen warga.',
    media: { state: 'Neraca dagang tahunan dan penerimaan lampaui target', market: 'Prospek peringkat negara cerah; peritel incar tunai warga', tabloid: 'Warga sudah membelanjakan cek khayalan itu tiga kali saat makan siang' },
    options: {
      opt_a: { label: 'Lunasi utang negara berbunga mahal', outcome: 'Analis pemeringkat mengangguk hangat; rumah tangga merasa bajik itu abstrak.' },
      opt_b: { label: 'Kirim cek dividen warga satu kali', outcome: 'Kerumunan memadati {marketHub} saat senja sementara ekonom bergumam.' },
    },
  },
  econ_other_guild: {
    title: 'Koperasi Sudut Hadapi Mal Raksasa',
    text: 'Anggota {heritageGuild} mengadu ke {country} saat toko raksasa mengincar blok warga. Dinas dagang menimbang potong iuran lawan undang hipermarket.',
    media: { state: 'Kementerian dagang kaji imbang toko kecil dan jaringan', market: 'Rencana ekspansi ritel raksasa tunggu kejelasan zonasi', tabloid: 'Tukang roti ancam kepungan sampel gratis jika hipermarket buka dekat' },
    options: {
      opt_a: { label: 'Pangkas iuran bagi toko sudut perajin', outcome: 'Hangatnya gang bertahan utuh; pemburu diskon curah mendesah halus.' },
      opt_b: { label: 'Sambut gerai hipermarket unggulan', outcome: 'Pajak dan lowongan sif melonjak; papan nama lawas masuk museum.' },
    },
  },
  econ_debt_bond: {
    title: 'Imbal Hasil Naik Menekan Meja Kas',
    text: 'Layar {metroHub} menampilkan bunga pinjaman kian tinggi bagi {country}. Keuangan ajukan obligasi ritel diaspora patriotik lawan sewa konsesi tol.',
    media: { state: 'Kemenkeu paparkan rencana tenor beragam untuk proyek modal', market: 'Konsesi jalan tol pikat minat dana infrastruktur global', tabloid: 'Pengemudi hafal jalan tikus sebelum gerbang tol sempat ganti cat' },
    options: {
      opt_a: { label: 'Terbitkan obligasi ritel diaspora kecil', outcome: 'Pembeli patriotik penuhi buku hangat, disertai pengingat kupon nanti.' },
      opt_b: { label: 'Sewakan konsesi jalan tol milik negara', outcome: 'Tunai langsung membanjiri buku kas; komuter pelototi papan tarif baru.' },
    },
  },
  econ_tradewar_quota: {
    title: 'Pabean Asing Perlambat Kiriman Lokal',
    text: 'Peti {exportGood} tersendat inspeksi dadakan di luar negeri, mengguncang pabrik {country}. Perunding menimbang kuota tarif cermin lawan pameran pembeli kilat.',
    media: { state: 'Utusan dagang sampaikan nota resmi soal tunda batas', market: 'Pabrik ekspor jajaki buku pesanan tujuan lebih beragam', tabloid: 'Peti sampel terlantar nyaris diadopsi jadi ranjang kucing gudang pelabuhan' },
    options: {
      opt_a: { label: 'Kenakan kuota balasan yang setimpal', outcome: 'Massa lokal tepuk tangan atas bea masuk saat kedua dermaga sepi aneh.' },
      opt_b: { label: 'Gelar pameran pembeli alternatif cepat', outcome: 'Kontrak uji baru redam pukulan; garis keras mencapnya kelewat sopan.' },
    },
  },
  econ_chips_fab: {
    title: 'Tawaran Kemas Cip Mendarat di Meja',
    text: 'Didukung {flagshipIndustry}, konsorsium semikonduktor mengundang {country} menawar: subsidi ruang bersih lokal atau gabung kolam desain lintas batas.',
    media: { state: 'Dewan industri evaluasi proposal mikroelektronika bernilai', market: 'Utilitas kawasan industri dan pemasok silikon menguat', tabloid: 'Brosur memuji air keran lokal seolah siap langsung membilas wafer' },
    options: {
      opt_a: { label: 'Subsidi ruang bersih pengemasan domestik', outcome: 'Bilik bebas debu berdiri cepat saat kas dan jaringan listrik menipis.', originTitle: 'Ruang bersih cip domestik' },
      opt_b: { label: 'Gabung kolam desain terbuka lintas batas', outcome: 'Insinyur langsung terhubung lab top; penggemar pabrik rindu atap baja.' },
    },
  },
  econ_housing_zoning: {
    title: 'Komuter Tersingkir dari Blok Inti',
    text: 'Sekitar {youthTrend}, sewa rumah menyalip gaji pemula di {country}. Perencana tawarkan naikkan zonasi jalur transit atau patok bunga KPR pertama.',
    media: { state: 'Dinas kota tinjau usulan keterjangkauan pekerja muda', market: 'Pengembang koridor transit dan bank pantau voting zonasi', tabloid: 'Iklan kamar kini kenakan tarif ekstra demi mengintip satu genting {civicLandmark}' },
    options: {
      opt_a: { label: 'Naikkan zonasi lahan rute {transitMode}', outcome: 'Apartemen baru tumbuh cepat; tetangga lama debat bayangan sepanjang musim.', originTitle: 'Naik zonasi koridor transit' },
      opt_b: { label: 'Patok bunga KPR bagi pembeli pertama', outcome: 'Pembeli perdana bersulang kunci saat staf kas dan bank sama meringis.' },
    },
  },
  econ_tax_digital: {
    title: 'Aplikasi Global Catat Laba di Luar Negeri',
    text: 'Layanan {youthTrend} populer meraup biaya deras di {country} namun lapor pajak setipis silet. Pajak tanya: pungut bea jual digital atau beri kredit R&D.',
    media: { state: 'Otoritas pajak perbarui panduan niaga digital lintas batas', market: 'Vendor peranti lunak dunia pantau draf pungutan lokal', tabloid: 'Akuntan takjub peladen tinggal di awan namun kuitansi pilih pulau cerah' },
    options: {
      opt_a: { label: 'Berlakukan pajak penjualan digital lokal', outcome: 'Brankas pajak terisi cepat saat tagihan langganan naik dua koin diam-diam.' },
      opt_b: { label: 'Tukar kredit gaji R&D dengan kantor lokal', outcome: 'Pusat teknik dibuka dan rekrut lulusan, memangkas pajak jangka pendek.' },
    },
  },
  econ_crypto_sandbox: {
    title: 'Kios Token Penuhi Sudut Pertokoan',
    text: 'Depan {marketHub}, kios koin berkedip menjamur di {country}. Regulator harus memutuskan antara ruang uji berizin atau melarang dompet tanpa jaminan.',
    media: { state: 'Bank sentral ingatkan penabung soal bilik token tak dijamin', market: 'Saham tekfin bayar berizin terbelah atas isu lisensi', tabloid: 'Penjaga toko tersenyum pada logo token lalu tetap beri kembalian kertas' },
    options: {
      opt_a: { label: 'Buka ruang uji regulasi berlisensi', outcome: 'Pendiri memuji langkah berani; staf kepatuhan pantau alarm lewat pukul tiga.' },
      opt_b: { label: 'Larang dompet token ritel tanpa jaminan', outcome: 'Penabung lolos ambruk mendadak; forum kode rilis album sindiran.' },
    },
  },
  econ_strike_rail: {
    title: 'Sopir Transit Tuntut Jadwal Empat Hari',
    text: 'Luar depot {transitMode}, spanduk aksi rapi menghentikan komuter {country} saat serikat minta jadwal pendek: kenaikan bertahap atau izin angkutan swasta.',
    media: { state: 'Mediator buruh gelar perundingan jadwal sif angkutan', market: 'Layanan tebengan dan bengkel sepeda catat lonjakan ramai', tabloid: 'Komuter riang salahkan telat demi tambah dua cangkir {civicDrink}' },
    options: {
      opt_a: { label: 'Beri kenaikan bertahap dan sif luwes', outcome: 'Roda berputar mulus bersama kru tersenyum, plus subsidi transit lebih gemuk.' },
      opt_b: { label: 'Terbitkan izin operator angkutan swasta', outcome: 'Van unik mengisi sebagian besar rute saat megafon serikat menggema senja.' },
    },
  },
  econ_tariff_wto: {
    title: 'Pemangkasan Tarif Uji Pabrik Lama',
    text: 'Pelaku {flagshipIndustry} menengah penuhi tangga kementerian saat pangkas tarif membuka rak {country}: patuhi jadwal atau ajukan jeda pengaman sementara.',
    media: { state: 'Kantor dagang tinjau tonggak pangkas tarif multilateral', market: 'Barang konsumsi impor turun saat lini lokal lama tertinggal', tabloid: 'Pagi biskuit rival lebih murah, kaleng warisan memperbesar logonya' },
    options: {
      opt_a: { label: 'Jalankan jadwal pangkas tarif multilateral', outcome: 'Pembeli dapat pilihan dan niat baik dunia; pabrik tua rombak sambil haru.' },
      opt_b: { label: 'Ajukan jeda pengaman tarif sementara', outcome: 'Pabrik lama menarik napas saat para utusan benahi kacamata dalam diam.' },
    },
  },
  econ_pension_cliff: {
    title: 'Generasi Senior Tekan Dana Pensiun',
    text: 'Setiap {festival}, barisan pawai pensiunan kian panjang di {country}. Aktuaris peringatkan: kaitkan usia pensiun ke harapan hidup, atau alirkan obligasi hijau.',
    media: { state: 'Laporan aktuaria pensiun picu debat antargenerasi', market: 'Surat utang hijau tenor panjang tarik permintaan mantap', tabloid: 'Anak magang berseloroh baru pensiun pas tepat naik {sciFiTwist}' },
    options: {
      opt_a: { label: 'Indeks usia pensiun ke rata-rata usia', outcome: 'Baris buku kas menghijau; gerutuan ruang rehat bisa didihkan tiga ceret.', originTitle: 'Rumus pensiun terindeks' },
      opt_b: { label: 'Alokasikan hasil obligasi hijau untuk pensiun', outcome: 'Orang tua dan pemuda bertepuk tangan saat kas cari dana jalan baru.' },
    },
  },
  pol_parliament_filibuster: {
    title: 'RUU Anggaran Macet di Debat Tanpa Ujung',
    text: 'Dalam {civicLandmark}, pembicara oposisi masuk jam tiga puluh membacakan resep ke risalah anggaran {country}: batasi waktu atau serap usulan lawan.',
    media: { state: 'Legislator lanjutkan telaah panjang RUU anggaran tahunan', market: 'Kontraktor publik tahan belanja menanti ketok palu', tabloid: 'Perut notulis keroncongan nyaring tepat saat bab {foodRitual}' },
    options: {
      opt_a: {
        label: 'Gunakan modal politik batasi waktu debat',
        outcome: 'Palu jatuh sebelum tengah malam saat lawan membanting tutup meja keras.',
        fallbackOutcome: 'Kurang suara penutup debat, rapat molor lewat fajar jadi kompromi malu-malu.',
      },
      opt_b: { label: 'Masukkan usulan lokal lawan ke dalam RUU', outcome: 'Semua faksi tersenyum di foto; dua belas jembatan mungil masuk halaman 90.' },
    },
  },
  pol_protest_plaza: {
    title: 'Mahasiswa Dirikan Tenda Protes Tarif',
    text: 'Muka {civicLandmark}, deretan tenda mahasiswa menggugat tarif {transitMode} di {country}. Menteri menimbang forum warga langsung lawan zona taman luar.',
    media: { state: 'Tokoh sipil dorong dialog konstruktif soal tarif komuter', market: 'Arus pejalan kaki pusat kota sedikit memutar blok inti', tabloid: 'Peserta aksi buka termos {civicDrink} gratis samping meja belajar ujian' },
    options: {
      opt_a: { label: 'Gelar forum warga yang disiarkan langsung', outcome: 'Klip tajam viral, tarif sedikit turun, dan kelompok sipil bertepuk tangan.' },
      opt_b: { label: 'Arahkan unjuk rasa ke taman yang ditetapkan', outcome: 'Ubin pusat berkilau saat fajar; koran kampus cetak kartun berani.' },
    },
  },
  pol_scandal_invoice: {
    title: 'Nota Katering Gala Picu Banjir Meme',
    text: 'Dari {bureaucracyProp} terselip nota gala bernoda saus, menjadikan biaya lauk {country} lelucon nasional: buka semua buku atau bereskan senyap via perantara.',
    media: { state: 'Badan audit pastikan pemeriksaan kuitansi jamuan resmi', market: 'Pesanan jamuan mewah turun tajam di deretan kementerian', tabloid: 'Pengamat {mediaTrope} beri garpu emas untuk {foodRitual} termahal' },
    options: {
      opt_a: { label: 'Publikasikan semua faktur untuk audit terbuka', outcome: 'Dua staf mundur; wajah merah singkat berganti kepercayaan publik naik.' },
      opt_b: {
        label: 'Lunasi dan redam klaim lewat perantara',
        outcome: 'Kasak-kusuk reda pada Jumat, menyisakan satu auditor mengangkat alis.',
        fallbackOutcome: 'Dana senyap kurang; koran Minggu mencetak tiap nota secara berwarna.',
      },
    },
  },
  pol_other_holiday: {
    title: 'Parlemen Timbang Hari Warisan Baru',
    text: 'Usai {festival}, anggota dewan mengusulkan hari sipil baru di kalender {country}: libur santai berbayar atau hari bakti relawan nasional.',
    media: { state: 'Legislatif buka konsultasi publik soal tambahan kalender', market: 'Operator wisata bersorak saat manajer pabrik minta hati-hati', tabloid: 'Survei tunjukkan pemilih rela hormati bata mana pun demi tidur lebih lama' },
    options: {
      opt_a: { label: 'Tetapkan festival sipil libur berbayar penuh', outcome: 'Tiket rel dan daging piknik ludes cepat; penyusun jadwal tersenyum tabah.' },
      opt_b: { label: 'Tetapkan sebagai hari bakti relawan warga', outcome: 'Taman dapat bibit baru dan bangku bersih; penikmat tidur mendesah halus.' },
    },
  },
  pol_election_audit: {
    title: 'Hitung Ulang Tipis Belah Distrik Lokal',
    text: 'Tumpuk {bureaucracyProp} memenuhi balai distrik {country} usai suara amat tipis. Komisi menimbang terbitkan bukti kertas atau beli bilik elektronik.',
    media: { state: 'Komisi pemilu ikuti prosedur hukum hitung ulang distrik', market: 'Vendor TI sipil dan percetakan sekuriti dilirik investor', tabloid: 'Penghitung habiskan tiga termos {civicDrink} lalu hitung domba saat tidur' },
    options: {
      opt_a: { label: 'Terbitkan penuh jejak audit bukti kertas', outcome: 'Hasil turun dua hari terlambat, namun kubu kalah pun tak punya keluhan.' },
      opt_b: { label: 'Percepat bilik suara elektronik antiubah', outcome: 'Hitungan tiba bak paket kilat; para tetua tetap merasa kertas lebih mantap.' },
    },
  },
  pol_coup_rumor: {
    title: 'Latihan Barak Tengah Malam Picu Bisikan',
    text: 'Utas {mediaTrope} liar berspekulasi soal barak terang di luar kota {country}. Penasihat usul rotasi dini perwira tinggi atau naikkan tunjangan rumah.',
    media: { state: 'Kemenhan jelaskan latihan kesiapan malam bersifat rutin', market: 'Mata uang sempat turun tipis sebelum pulih mantap sorenya', tabloid: 'Ternyata kompor dapur baru, tapi forum telanjur tulis delapan babak thriller' },
    options: {
      opt_a: {
        label: 'Rotasi dini komandan senior garnisun',
        outcome: 'Pengawasan sipil kokoh saat jenderal lama memberi hormat setajam silet.',
        fallbackOutcome: 'Perintah tersendat dingin, membuat rumor menganggur dua pekan ekstra.',
      },
      opt_b: { label: 'Naikkan perumahan barak dan gaji keluarga', outcome: 'Moral kamp melonjak semalam; anggota sipil melirik tagihannya.' },
    },
  },
  pol_referendum_clock: {
    title: 'Petisi Hapus Geser Jam Penuhi Kuota',
    text: 'Sambil {civicDrink}, warga bangun pagi mengumpulkan tanda tangan hapus geser jam di {country}. Kabinet menimbang referendum mengikat lawan panel sains.',
    media: { state: 'Petisi kebijakan waktu standar lolos verifikasi tanda tangan', market: 'Jadwal kereta dan pengatur beban listrik hitung jam tetap', tabloid: 'Hanya jam microwave tua yang menang, otomatis tepat tiap enam bulan' },
    options: {
      opt_a: { label: 'Gelar referendum nasional yang mengikat', outcome: 'Partisipasi kalahkan pilkada; tak ada pemersatu sekuat satu jam ekstra.' },
      opt_b: { label: 'Serahkan pilihan zona ke panel teknis', outcome: 'Meja listrik dan dagang dapat grafik rapi; warga ragu pakar naik bus subuh.' },
    },
  },
  pol_census_paper: {
    title: 'Sensus Sepuluh Tahunan Tertinggal Target',
    text: 'Separuh lembar {bureaucracyProp} belum dikembalikan di seluruh {country}. Ahli statistik tanya: rekrut pencacah pintu ke pintu atau gabung data pajak.',
    media: { state: 'Biro sensus imbau rumah tangga segera kirim isian', market: 'Staf lapangan sementara dan alat data sipil naik anggaran', tabloid: 'Pencacah mencatat dua belas teh gratis dan tiga tawaran jodoh dadakan' },
    options: {
      opt_a: { label: 'Rekrut pencacah lapangan warga sekitar', outcome: 'Data hangat mengalir beserta kerja lokal, plus nota sol sepatu mengesankan.' },
      opt_b: { label: 'Gabungkan catatan pajak dan registrasi sipil', outcome: 'Cepat dan hemat; pengacara privasi parkir di luar membawa kitab lusuh.' },
    },
  },
  pol_constitution_term: {
    title: 'Panel Piagam Tinjau Imbang Eksekutif',
    text: 'Ahli hukum {civicLandmark} serahkan buku biru imbang konstitusi pada {country}: perluas tinjauan majelis tinggi atau ringkas kuasa dekret kabinet.',
    media: { state: 'Panel konstitusi serahkan laporan kajian tak mengikat', market: 'Meja asing telaah kepastian kebijakan jangka panjang', tabloid: 'Debat meja bergeser dari pemisahan kuasa ke hak veto remot TV' },
    options: {
      opt_a: { label: 'Perkuat pengawasan majelis tinggi', outcome: 'Peringkat hukum berkilau; RUU mendesak mulai merayap dengan sangat santun.' },
      opt_b: { label: 'Ringkas kewenangan dekret kabinet', outcome: 'Izin melesat di lampu hijau; dosen hukum menulis esai muram sepuluh halaman.' },
    },
  },
  pol_bureaucracy_portal: {
    title: 'Cap Izin Habiskan Separuh Hari Kerja',
    text: 'Selembar {bureaucracyProp} butuh tujuh cap meja di {country}, melelahkan pedagang. Reformis tawarkan portal satu pintu atau loket malam berpetugas.',
    media: { state: 'Badan layanan publik tinjau waktu tunggu izin usaha', market: 'Kontraktor portal gov-tech siapkan proposal pengadaan', tabloid: 'Penghuni ruang tunggu bercanda memilih {satireTitle} kehormatan sendiri' },
    options: {
      opt_a: { label: 'Bangun portal digital satu akun terpadu', outcome: 'Izin tercetak tiga menit; pensiunan kerani mengilapkan bantalan tinta lama.' },
      opt_b: { label: 'Buka loket malam dan akhir pekan berpetugas', outcome: 'Tetua luring memuji layanan ramah saat pesanan tinta merah pecah rekor.' },
    },
  },
  pol_lobby_register: {
    title: 'Kelompok Dagang Susun Contoh Draf RUU',
    text: 'Serikat {flagshipIndustry} besar serahkan klausul draf ke dewan {country} yang dikutip sampai komanya. Parlemen menimbang log lobi wajib atau dewan bersama.',
    media: { state: 'Komite etik timbang kerangka transparansi pemangku', market: 'Tim kepatuhan korporat pantau draf aturan keterbukaan', tabloid: 'Wartawan catat satu-satunya kalimat asli RUU itu cuma tanggal sampul' },
    options: {
      opt_a: { label: 'Wajibkan catatan pertemuan lobi publik', outcome: 'Sinar transparansi banjiri lorong; jam teh industri langsung lengang.' },
      opt_b: { label: 'Bentuk dewan penasihat bersama resmi', outcome: 'Draf praktis pacu investasi sementara pengawas poles kaca pembesar.' },
    },
  },
  pol_media_broadcaster: {
    title: 'TV Publik Kehilangan Penonton Muda',
    text: 'Umpan {mediaTrope} gesit menyedot pemuda dari saluran negara {country}. Pejabat budaya menimbang danai redaksi lokal indie atau izinkan iklan di TV publik.',
    media: { state: 'Lembaga penyiaran tinjau strategi program multiplatform', market: 'Pengiklan ukur ulang nilai slot berita petang lawas', tabloid: 'Penyiar senior pakai jaket tudung promo dengan wibawa siaran badai' },
    options: {
      opt_a: { label: 'Beri hibah untuk ruang berita lokal indie', outcome: 'Liputan warga tumbuh subur—sesekali bikin kabinet sendiri tersipu.' },
      opt_b: { label: 'Izinkan iklan komersial di TV publik', outcome: 'Defisit cepat lenyap; berita khidmat kini langsung banting ke jingle sabun.' },
    },
  },
  pol_court_backlog: {
    title: 'Perkara Niaga Mengular Tiga Tahun',
    text: 'Bundel {bureaucracyProp} meluap memenuhi ruang sidang {country} saat sengketa kontrak molor tiga tahun. Kehakiman ajukan panel mediasi atau gugatan digital.',
    media: { state: 'Peradilan perkenalkan usulan pangkas tunggakan jalur ganda', market: 'Prospek sengketa lebih cepat hibur pemberi pinjaman kecil', tabloid: 'Dua rival sengketa papan lama antre sampai tukar kado tiap {festival}' },
    options: {
      opt_a: { label: 'Perluas panel mediasi serikat dan warga', outcome: 'Mayoritas sengketa beres sebelum {civicDrink} dingin, jalan tetap rukun.' },
      opt_b: { label: 'Luncurkan pengadilan gugatan kecil digital', outcome: 'Tunggakan mencair cepat disorak pebisnis; pencinta drama sidang kecewa.' },
    },
  },
  pol_union_gig: {
    title: 'Kurir Antar Bentuk Serikat Jalanan',
    text: 'Luar {marketHub}, pengemudi kurir {country} berserikat menuntut aturan lebih mantap. Tenaga kerja menimbang perundingan kolektif atau akun tabungan portabel.',
    media: { state: 'Kemnaker konsultasi platform dan kurir soal perlindungan', market: 'Margin antar instan bereaksi atas usulan aturan manfaat', tabloid: 'Utusan kurir tetap sempat antar dua paket {foodRitual} hangat saat skors' },
    options: {
      opt_a: { label: 'Berikan hak perundingan kolektif resmi', outcome: 'Upah pokok dan bonus hujan lolos; aplikasi menaikkan biaya sedikit.' },
      opt_b: { label: 'Danai akun tabungan manfaat portabel', outcome: 'Sif luwes tetap gesit rapi; suara serikat meminta gigi lebih kuat.' },
    },
  },
  pol_decentral_mayor: {
    title: 'Wali Kota Tuntut Porsi Pajak Lebih Besar',
    text: 'Wali kota {metroHub} yang mekar meminta kas {country} biarkan provinsi simpan lebih banyak PPN. Menteri menimbang devolusi lokal lawan dana pemerataan.',
    media: { state: 'KTT antarpemerintah bahas rumus bagi pajak nasional', market: 'Kurva obligasi daerah terpisah antara kota kaya dan desa', tabloid: 'Wali kota kaya dan desa pencet kalkulator saku di tiap rehat kopi' },
    options: {
      opt_a: { label: 'Serahkan porsi PPN kota lebih besar', outcome: 'Kota unggulan ngebut bangun proyek saat daerah jauh kirim telegram ketus.' },
      opt_b: { label: 'Kumpulkan ke dalam dana pemerataan nasional', outcome: 'Kawasan luar aspal klinik baru; wali kota metro menghela napas panjang.' },
    },
  },
  pol_amnesty_fines: {
    title: 'Tilang Parkir Lama Menumpuk Berdebu',
    text: 'Denda {transitMode} dan trotoar tak terbayar menumpuk di {country} hingga ongkos pos kalahkan nilainya. Kabinet menimbang amnesti atau kerja bersih taman.',
    media: { state: 'Kas daerah tinjau penghapusan denda ringan lawas', market: 'Kontraktor surat tagih pangkas estimasi usai bersih buku', tabloid: 'Tilang tertua terbit sebelum cucu si sopir belajar mengayuh sepeda' },
    options: {
      opt_a: { label: 'Terbitkan amnesti denda ringan satu kali', outcome: 'Berkas lenyap semalam disorak warga; pembayar tepat waktu bersedekap.' },
      opt_b: { label: 'Tukar denda macet dengan jam relawan taman', outcome: 'Taman bunga bersih bak halaman istana; pekerja kantor usap punggung.' },
    },
  },
  pol_surveillance_cam: {
    title: 'Vendor Lalin Tawarkan Pencocokan Wajah',
    text: 'Gerbang {infraBottleneck}, vendor kamera menawari {country} peranti lunak cocok wajah opsional. Dalam negeri menimbang tolak biometrik atau batasi di hub.',
    media: { state: 'Panel privasi dan keamanan tinjau spek kamera publik', market: 'Pemasok analitik visual pantau aturan pengadaan kota', tabloid: 'Komuter iseng cek apakah topeng {festival} melanggar aturan zebra cross' },
    options: {
      opt_a: { label: 'Tolak mentah tambahan biometrik wajah', outcome: 'Pegiat hak bersorak dalam dan luar negeri; detektif pakai patroli klasik.' },
      opt_b: { label: 'Batasi pencocokan hanya di hub transit besar', outcome: 'Copet kabur cepat dari peron saat kolumnis tulis tiga esai tajam.' },
    },
  },
  pol_monarchy_heritage: {
    title: 'Sayap Istana Bersejarah Butuh Perbaikan Atap',
    text: 'Sisi {civicLandmark}, sayap seremonial berabad-abad bocor di {country}. Budaya terbelah antara pemugaran seremonial penuh atau museum sejarah publik.',
    media: { state: 'Konsultasi publik dibuka untuk renovasi sayap istana', market: 'Pemasok kriya warisan dan tiket wisata lokal menggeliat', tabloid: 'Kedua kubu sepakat kucing oranye halaman tetap menjabat seumur hidup' },
    options: {
      opt_a: { label: 'Pugar rumah negara seremonial secara penuh', outcome: 'Utusan tamu kagumi ubin berkilau saat {heritageGuild} tersenyum bangga.' },
      opt_b: { label: 'Ubah sayap gedung menjadi museum publik', outcome: 'Rombongan sekolah padati aula dan toko suvenir; tradisi rindu hening.' },
    },
  },
  pol_coalition_cabinet: {
    title: 'Mitra Koalisi Junior Ancam Hengkang',
    text: 'Lorong {civicLandmark}, mitra junior ancam tinggalkan kabinet {country} soal ekologi: serahkan kursi lingkungan atau jalankan anggaran ramping sendiri.',
    media: { state: 'Pimpinan koalisi gelar rapat tertutup soal kursi kabinet', market: 'Obligasi lokal bergerak hati-hati di tengah lobi dewan', tabloid: 'Ketua fraksi teguk empat {civicDrink}, samakan rapat dengan menggiring kucing' },
    options: {
      opt_a: { label: 'Serahkan portofolio kementerian lingkungan', outcome: 'Pakta bertahan dan aturan hijau ngebut; lobi industri geser tempat duduk.' },
      opt_b: { label: 'Jalankan anggaran minoritas ramping sendiri', outcome: 'Meja bisnis puji disiplin; tiap absen Jumat berubah jadi drama tinggi.' },
    },
  },
  pol_whistle_shield: {
    title: 'Staf Bocorkan Daftar Harga Kursi Kantor',
    text: 'Tabel {bureaucracyProp} internal bocor daring memuat harga kursi kantor absurd di {country}. Kabinet menimbang lindungi pelapor atau perketat rahasia.',
    media: { state: 'Pengawas pengadaan periksa tabel harga bocor kementerian', market: 'Standar transparansi vendor pemerintah kembali disorot', tabloid: 'Warganet bertanya apakah kursi putar mewah itu bisa menyeduh {civicDrink}' },
    options: {
      opt_a: { label: 'Sahkan undang-undang pelindung pelapor kuat', outcome: 'Penawaran gembung lenyap semalam dan direktur bicara sopan di lorong.' },
      opt_b: { label: 'Perketat aturan klasifikasi dokumen resmi', outcome: 'Lorong mendadak sunyi rapi saat redaktur Minggu membingkai kartun sindiran.' },
    },
  },
  war_skirmish_outpost: {
    title: 'Baku Tembak Pos Batas Kejutkan Kota',
    text: 'Lewat patok {transitCorridor}, tembakan singkat mengejutkan kota batas {country}. Utusan dorong penyelidikan hotline; petinggi usul perkuat pos.',
    media: { state: 'Pertahanan dan luar negeri serukan tenang di pos batas', market: 'Asuransi kargo lintas batas sempat naik tipis sejenak', tabloid: 'Tiga domba nyasar abaikan sirene dan jadi saksi paling tenang di lokasi' },
    options: {
      opt_a: { label: 'Buka penyelidikan hotline bilateral segera', outcome: 'Kios pasar buka tenang dalam tiga hari; garis keras gerutu tampak lemah.' },
      opt_b: { label: 'Perkuat pos pengamatan garis depan', outcome: 'Daya gentar mengeras dan batas tenang; mediator kirim surat prihatin.' },
    },
  },
  war_worldwar_mobilize: {
    title: 'Rivalitas Blok Besar Tekan Keberpihakan',
    text: 'Tayangan {mediaTrope} petang memutar latihan blok jauh, memaksa {country} menimbang netralitas bersenjata di rumah lawan janji kawal konvoi seberang.',
    media: { state: 'Dewan keamanan nasional tinjau dinamika blok global', market: 'Asuransi pelayaran dan logam aman naik beriringan', tabloid: 'Pembeli serbu {marketHub} borong dua kaleng teh ekstra demi nonton tenang' },
    options: {
      opt_a: { label: 'Nyatakan netralitas bersenjata yang disiplin', outcome: 'Jalan dan harga tetap dingin saat sekutu asing pangkas pujian hangat.' },
      opt_b: { label: 'Janji kirim unit kawal konvoi sekutu', outcome: 'Pengaruh aliansi dan kesiapan melonjak; keluarga lingkari tanggal kalender.' },
    },
  },
  war_nuke_doctrine: {
    title: 'Panduan Pertahanan Sipil Lawas Jadi Viral',
    text: 'Di kanal {youthTrend}, pamflet radiasi berdebu mendadak viral di {country}, hidupkan debat: perbarui sirene bungker atau dukung pakta bebas nuklir.',
    media: { state: 'Kantor pertahanan sipil sebut panduan siaga tetap rutin', market: 'Radio darurat dan cek perawatan bungker naik perlahan', tabloid: 'Pemuda ubah tas siaga jadi {foodRitual} kaleng dan pengisi daya cadangan' },
    options: {
      opt_a: { label: 'Perbarui sirene dan selter bawah tanah', outcome: 'Uji bunyi buktikan alat bekerja—menumpahkan puluhan teh sore tenang.' },
      opt_b: { label: 'Teken ikrar zona bebas nuklir kawasan', outcome: 'Tepuk tangan penuhi sidang saat perencana simpan peta cadangan diam-diam.' },
    },
  },
  war_other_reserve: {
    title: 'Depot Cadangan Akhir Pekan Tunggu Pembaruan',
    text: 'Sela musim {sportObsession}, relawan minta perbarui depot cadangan tua {country}: ubah menjadi korps penyelamat atau beli truk lapis baja.',
    media: { state: 'Perencana pertahanan kaji modernisasi guna ganda cadangan', market: 'Tender alat penyelamat dan truk utilitas masuk telaah', tabloid: 'Kru temukan biskuit ransum dua puluh tahun cukup keras buat ganjal pintu' },
    options: {
      opt_a: { label: 'Ubah menjadi batalion tanggap bencana', outcome: 'Perahu dan gergaji raih medali saat banjir berikut disambut sorak hangat.' },
      opt_b: { label: 'Beli truk utilitas lapis baja modern', outcome: 'Barisan parade tampak tajam lincah; kelompok hijau lirik catatan BBM.' },
    },
  },
  war_blockade_stockpile: {
    title: 'Kabar Jalur Laut Jauh Lonjakkan Ongkos',
    text: 'Meski ada {energySource}, tegang di titik sempit dunia melonjakkan tarif kargo {country}. Kabinet menimbang bangun stok BBM atau perluas jalur rel.',
    media: { state: 'Energi dan perhubungan tinjau penyangga rute luar', market: 'Indeks kargo melonjak; tangki simpan dan rel diuntungkan', tabloid: 'Penjual lemon di {marketHub} kini ceramahi pembeli soal geografi selat' },
    options: {
      opt_a: { label: 'Perluas depot cadangan BBM strategis', outcome: 'Cemas pasokan mereda mantap beserta biaya rawat tangki dan karbon tinggi.' },
      opt_b: { label: 'Danai ragam jalur {transitCorridor}', outcome: 'Cadangan darat sebar risiko cerdas dan tuai anggukan hangat tetangga.' },
    },
  },
  war_cyberwar_grid: {
    title: 'Konsol Jaringan Deteksi Pindaian Asing',
    text: 'Semalam, relai {energySource} mencatat pindaian asing mencurigakan di {country}. Tim siber minta isolasi sakelar luring atau bentuk komando siber aktif.',
    media: { state: 'Pembela utilitas pastikan layanan normal usai alarm pindai', market: 'Keamanan siber industri dan dioda perangkat keras naik', tabloid: 'Teknisi senior nyengir: cabut colokan masih tak terkalahkan berdekade' },
    options: {
      opt_a: { label: 'Pasang sakelar relai manual lepas jaringan', outcome: 'Penyusup memantul dari kabel terputus saat staf naik dua tangga ekstra.' },
      opt_b: { label: 'Dirikan komando pertahanan siber aktif', outcome: 'Talenta dan daya gentar melonjak; pegiat sipil soroti batas alat.' },
    },
  },
  war_drone_swarm: {
    title: 'Drone Murah Ubah Doktrin Pengintaian',
    text: 'Komponen {flagshipIndustry} siap pakai tulis ulang manual taktis {country}. Komandan menimbang beli pengacak drone atau latih massal pilot lokal.',
    media: { state: 'Lab pertahanan evaluasi protokol pesawat nirawak rendah', market: 'Elektronik pengacak radio dan sekolah terbang raih pesanan', tabloid: 'Layangan raksasa pensiunan sempat kecoh pengintai atap kelewat semangat' },
    options: {
      opt_a: { label: 'Beli perangkat pengacak drone berlapis', outcome: 'Langit sensitif terkunci rapat—sekalian redam kamera liar {sportObsession}.' },
      opt_b: { label: 'Latih massal pilot quadcopter domestik', outcome: 'Kemampuan lincah melesat; pengurus klub hobi mendadak jadi staf buruan.' },
    },
  },
  war_mercenary_ban: {
    title: 'Firma Keamanan Swasta Rayu Veteran',
    text: 'Lintas {transitCorridor}, kontraktor swasta merekrut purnawirawan {country} untuk kawal bersenjata. Parlemen menimbang izin ketat atau sewa pengawal konvoi.',
    media: { state: 'Dewan susun aturan lisensi bagi firma keamanan swasta', market: 'Premi kawal konvoi lintas batas picu debat pengirim', tabloid: 'Brosur rekrut mirip resor, kecuali catatan kecil suruh bawa helm sendiri' },
    options: {
      opt_a: { label: 'Batasi dan beri izin ketat kontraktor', outcome: 'Monopoli negara jelas tuai pujian dunia; kepala kafilah keluhkan biaya.' },
      opt_b: { label: 'Kontrak tim berizin untuk kawal konvoi', outcome: 'Susut muatan langsung turun saat utusan jawab pertanyaan tajam.' },
    },
  },
  war_peacekeep_blue: {
    title: 'PBB Minta Unit Zeni dan Medis',
    text: 'Tiba di {civicLandmark}, kawat berlogo biru meminta {country} bantu misi damai luar negeri: kirim batalion medis-zeni atau hibah tunai logistik.',
    media: { state: 'Kemenlu telaah permintaan PBB untuk dukungan teknik', market: 'Tender rumah sakit lapangan dan jembatan modular dilirik', tabloid: 'Pasukan selipkan kaleng {civicDrink} ekstra di peti demi pikat sekutu' },
    options: {
      opt_a: { label: 'Kerahkan batalion zeni dan medis', outcome: 'Helm biru raih hormat mendalam; pelepasan stasiun diwarnai mata berkaca.' },
      opt_b: { label: 'Sumbangkan hibah tunai logistik besar', outcome: 'Kewajiban tertunaikan santun dengan pasukan di rumah; kas sedikit susut.' },
    },
  },
  war_armsrace_budget: {
    title: 'Tetangga Perkenalkan Radar Jarak Jauh',
    text: 'Nonstop {mediaTrope} memutar klip radar pertahanan baru tetangga. Di {country}, garis keras dorong belanja tandingan saat merpati ajukan pakta terbuka.',
    media: { state: 'Juru bicara pertahanan tekankan stabilitas kawasan seimbang', market: 'Elektronik radar naik saat meja fiskal hitung ruang kas', tabloid: 'Penelepon cuma penasaran apakah parabola raksasa bisa panggang camar' },
    options: {
      opt_a: { label: 'Imbangi belanja radar udara generasi baru', outcome: 'Peta udara sejernih kristal; menteri sosial diam-diam sembunyikan proposal.' },
      opt_b: { label: 'Pelopori traktat transparansi kawasan', outcome: 'Miliaran hemat disambut tepuk tangan; analis tekankan inspeksi ketat.' },
    },
  },
  war_navy_patrol: {
    title: 'Asuransi Bajak Jalur Air Naik',
    text: 'Angkutan {exportGood} lewat jalur air bersama dan laut mitra makin mahal bagi {country}. Pengirim menimbang perbarui kapal patroli atau pelacak satelit.',
    media: { state: 'Mitra maritim koordinasikan lintasan aman jalur dagang', market: 'Asuransi risiko lambung dan pelacak kapal orbital menguat', tabloid: 'Nakhoda berseloroh teropong kini lihat satu kapal untuk dua aktuaris' },
    options: {
      opt_a: { label: 'Perbarui kapal patroli kawal jalur', outcome: 'Pengawalan nyata tekan pembajakan tajam; las galangan menyala larut.' },
      opt_b: { label: 'Patungan sistem pelacak satelit kawasan', outcome: 'Mata bersama petakan jalur luas murah; pelaut tua rindu klakson kuningan.' },
    },
  },
  war_airstrike_shelter: {
    title: 'Audit Serangan Presisi Uji Atap Sipil',
    text: 'Pusat {metroHub}, insinyur pertahanan tandai atap tipis rumah sakit dan stasiun {country}: perkuat ruang bawah medis dulu atau perluas pencegat radar.',
    media: { state: 'Tim kesehatan dan pertahanan tinjau sarana sipil kritis', market: 'Beton bertulang dan sensor pertahanan udara raih kontrak', tabloid: 'Basemen klinik diperkuat langsung akhiri bocor berkas dua puluh tahun' },
    options: {
      opt_a: { label: 'Perkuat atap rumah sakit dan ruang aman', outcome: 'Perawat dan keluarga tidur tenang—plus bonus lindung saat {climateStress}.' },
      opt_b: { label: 'Perluas jaring radar pencegat jarak jauh', outcome: 'Payung pertahanan merapat jelas sementara draf anggaran menggigil.' },
    },
  },
  war_insurgency_roads: {
    title: 'Penyelundup Lembah Terpencil Sergap Van',
    text: 'Balik {infraBottleneck}, penyelundup menyergap van pabean di lembah jauh {country}. Kabinet menimbang danai klinik-jalan desa atau kirim patroli keliling.',
    media: { state: 'Aparat pulihkan ketenangan di ruas ngarai terpencil', market: 'Aspal jalan desa dan kendaraan patroli masuk anggaran', tabloid: 'Warga catat surat butuh berminggu, tapi tiga konvoi seragam tiba siang' },
    options: {
      opt_a: { label: 'Danai klinik, sekolah, dan jalan lembah', outcome: 'Niaga legal cekik penyelundupan—pelan-pelan menguji kesabaran kas.', originTitle: 'Klinik dan jalan lembah jauh' },
      opt_b: { label: 'Kirim patroli penjaga keliling ke bukit', outcome: 'Gudang jalan belakang cepat lenyap; pos periksa lambatkan gerobak buah.' },
    },
  },
  war_siege_granary: {
    title: 'Simulasi Pasok Temukan Stok Empat Hari',
    text: 'Walau {marketHub} melimpah, simulasi peringatkan kota {country} cuma punya pangan empat hari jika terputus: bangun silo kota atau subsidi tani pinggiran.',
    media: { state: 'Meja ketahanan pangan petakan cadangan darurat kota', market: 'Pembangun silo dan petani sabuk hijau dapat dukungan', tabloid: 'Dua rak bumbu {foodRitual} ludes sejam usai tajuk simulasi terbit' },
    options: {
      opt_a: { label: 'Bangun silo pangan bawah tanah metropolitan', outcome: 'Cadangan menumpuk tinggi bagi hari paceklik, beserta biaya rotasi rutin.' },
      opt_b: { label: 'Subsidi sabuk pertanian pinggiran kota', outcome: 'Sayur lebih segar isi meja harian sambil topang separuh lumbung krisis.' },
    },
  },
  war_spy_cipher: {
    title: 'Kurir Temukan Penyadap di Teko Kedutaan',
    text: 'Menyeduh {civicDrink}, kurir {country} menemukan alat sadap mungil di bawah teko. Keamanan menimbang hotline terenkripsi atau usir atase asing.',
    media: { state: 'Kemenlu tegaskan keamanan komunikasi diplomatik ketat', market: 'Teleponi terenkripsi dan jasa sapu audit kebanjiran order', tabloid: 'Tabloid bertaruh penyadap cuma merekam debat sengit soal takaran gula' },
    options: {
      opt_a: {
        label: 'Perbarui kedutaan ke hotline terenkripsi',
        outcome: 'Saluran beralih mulus dalam diam, menyuguhi penguping desis statis murni.',
        fallbackOutcome: 'Kendala teknis memaksa perangkat sandi darurat yang menutup bocor canggung.',
      },
      opt_b: { label: 'Usir para atase asing yang terlibat', outcome: 'Tajuk memuji nyali tegas saat visa dagang bilateral membeku semalam.' },
    },
  },
};

export default EVENT_SKELETONS_A;
