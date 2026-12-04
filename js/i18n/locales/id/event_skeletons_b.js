/**
 * Culture choice event skeletons B (60 keys, id).
 * Short appositive openings place a distinctive culture slot inside the first 12 chars.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: 'Konflik Tetangga Tarik Lobi Rival',
    text: 'Luar {civicLandmark}, lobi rival mendesak {country} soal gejolak lintas batas. Kabinet menimbang kirim paket medis netral atau latih milisi perbatasan.',
    media: { state: 'Kemenlu tekankan diplomasi tenang dan bantuan medis', market: 'Pemasok balutan lapangan dan keamanan batas raih tawaran', tabloid: 'Tetua kedai teh bentangkan peta kertas dan tandai panah pakai sendok sup' },
    options: {
      opt_a: { label: 'Kirim paket medis dan tenaga dokter netral', outcome: 'Prestise kemanusiaan melonjak dunia; garis keras gerutu soal pengaruh.' },
      opt_b: { label: 'Danai dan latih milisi perbatasan sahabat', outcome: 'Penyangga batas mengeras cepat saat utusan menyeka dahi di jumpa pers.' },
    },
  },
  war_mutiny_rations: {
    title: 'Garnisun Protes Ransum Basi dan Gaji',
    text: 'Aroma {foodRitual} penuhi kota saat kamp jauh {country} gelar aksi duduk atas roti berjamur dan gaji telat: audit pemasok atau pindah komandan senyap.',
    media: { state: 'Logistik pertahanan buka tinjauan menyeluruh ransum kamp', market: 'Kontrak katering militer hadapi cek kepatuhan lebih ketat', tabloid: 'Satu biskuit ransum yang diacungkan berbunyi keras bak palu kayu jati' },
    options: {
      opt_a: { label: 'Bayar tunggakan dan audit kontraktor ransum', outcome: 'Semur hangat dan hormat sigap kembali; dua vendor kenalan cepat lenyap.' },
      opt_b: { label: 'Pindahkan komandan satuan secara diam-diam', outcome: 'Kas hemat biaya audit dan rumor reda, meski kuah sup tetap encer.' },
    },
  },
  war_draft_lottery: {
    title: 'Korps Zeni Hadapi Krisis Rekrutmen',
    text: 'Saat {youthTrend} meledak, sedikit lulusan melamar ke unit zeni {country}. Pertahanan menimbang jalur layanan tek sipil atau naikkan gaji spesialis.',
    media: { state: 'Dewan personel bahas jalur rekrut spesialis modern', market: 'Insinyur baru timbang tawaran negara dan sektor swasta', tabloid: 'Poster rekrutmen cetak kecepatan internet barak lebih besar dari baris' },
    options: {
      opt_a: { label: 'Tawarkan jalur layanan sipil dan teknologi', outcome: 'Lulusan sains tutup celah mulus; kaum libertarian cemberut atas wajib.' },
      opt_b: { label: 'Naikkan tajam gaji sukarelawan spesialis', outcome: 'Calon mumpuni mengantre sukarela mengitari blok; kas negara meringis.' },
    },
  },
  war_ceasefire_monitor: {
    title: 'Gencatan Kawasan Cari Pemantau Netral',
    text: 'Samping {civicDrink} tergeletak permintaan gencatan rapuh mengundang {country} memantau damai: jadi tuan rumah dialog atau kirim tim radar netral.',
    media: { state: 'Utusan kawasan sambut tawaran pantau gencatan konstruktif', market: 'Hotel konferensi dan sewa radar darat tarik minat ramai', tabloid: 'Staf protokol paling pusing memastikan jarak dua kursi rival persis sama' },
    options: {
      opt_a: { label: 'Gelar perundingan mediasi puncak di tanah air', outcome: 'Prestise juru damai berkilau cerah; jam macet mengalah empat hari.' },
      opt_b: { label: 'Kirim tim pemantau radar yang netral', outcome: 'Log sensor tajam puaskan kedua pihak dan asah keahlian kru lapangan.' },
    },
  },
  war_spacewar_debris: {
    title: 'Uji Antisatelit Picu Cemas Puing Orbit',
    text: 'Dekat lajur {sciFiTwist}, uji asing menyebar serpihan orbit di atas {country}. Kepala antariksa menimbang dorong traktat larangan atau lindungi satelit.',
    media: { state: 'Kubah pelacak pantau serpihan orbit rendah yang baru tercatat', market: 'Asuransi satelit naik seiring pemasok aloi pelindung', tabloid: 'Pengamat bintang berseloroh doa malam harus saring baut titanium nyasar' },
    options: {
      opt_a: { label: 'Pimpin dorongan traktat larangan uji orbit', outcome: 'Lab dunia beri tepuk tangan berdiri; jenderal catat traktat tak tahan baut.' },
      opt_b: { label: 'Perkuat dan olah gerak satelit nasional', outcome: 'Tautan data tetap kokoh saat anggaran antariksa capai kecepatan lepas.' },
    },
  },
  dip_summit_hosting: {
    title: 'Giliran Tuan Rumah KTT Kawasan Tiba',
    text: 'Jalanan {metroHub} dipenuhi bendera saat giliran tuan rumah KTT jatuh ke {country}: tampilkan trem hijau baru atau gelar forum telekonferensi hemat.',
    media: { state: 'Kemenlu rampungkan persiapan KTT tahunan tingkat kawasan', market: 'Hotel dan pembangun transit rendah karbon incar kontrak', tabloid: 'Warga berdoa iring-iringan melewatkan gang sarapan fajar favorit mereka' },
    options: {
      opt_a: { label: 'Pamerkan trem hijau baru dan aula modern', outcome: 'Pers tamu puji transit ramping—dan komuter menikmati gerbong mengilap.' },
      opt_b: { label: 'Gelar KTT telekonferensi secara hemat', outcome: 'Jutaan hemat dari karpet merah, meski dua utusan lupa nyalakan mikrofon.' },
    },
  },
  dip_sanction_waiver: {
    title: 'Sanksi Pihak Ketiga Tahan Suku Cadang',
    text: 'Lini {flagshipIndustry} berhenti saat sanksi pihak ketiga menahan peti katup tujuan {country}: ajukan pengecualian kemanusiaan atau ganti pemasok lokal.',
    media: { state: 'Pejabat dagang bahas dampak rambatan ke negara penyanksi', market: 'Pembuat katup presisi lokal naik atas taruhan substitusi', tabloid: 'Masinis bengkel bergumam bisa bubut kuningan sendiri saat rehat siang' },
    options: {
      opt_a: { label: 'Ajukan izin pengecualian dagang resmi', outcome: 'Peti lolos cepat menjaga sif berdengung; nasionalis geram lantang.' },
      opt_b: { label: 'Danai peralihan ke pemasok dalam negeri', outcome: 'Katup lokal pas saat musim dingin—lebih mahal dulu, lebih aman nanti.' },
    },
  },
  dip_banter_mascot: {
    title: 'Iklan Tetangga Klaim Hidangan Khas',
    text: 'Sajian {foodRitual} klasik muncul di iklan wisata tetangga sebagai ciptaan eksklusif, mengejutkan {country}: ajak lomba masak jenaka atau kirim nota kaku.',
    media: { state: 'Dinas wisata sambut tamu cicipi hidangan lokal autentik', market: 'Eksportir rempah dan rumah makan ikut nikmati sorotan ceria', tabloid: 'Pejabat {satireTitle} gelar sidang cicip dan pulang naik dua ukuran baju' },
    options: {
      opt_a: { label: 'Usulkan lomba masak bersama penuh tawa', outcome: 'Kedua massa tertawa dan pesanan melejit; bumbu rahasia tetap misteri.' },
      opt_b: { label: 'Kirim nota protes protokol yang dingin', outcome: 'Kaum puris soraki harga diri; tetangga balas panduan saus cocol sopan.' },
    },
  },
  dip_other_sistercity: {
    title: 'Wali Kota Ajukan Dua Puluh Kota Kembar',
    text: 'Selepas {festival}, para wali kota mengajukan dua puluh usulan kota kembar di {country}. Diplomat menimbang danai hibah pelajar atau fokus kamar dagang.',
    media: { state: 'Pertukaran kota perluas tautan budaya serta komersial', market: 'Biro perjalanan pelajar dan kamar ekspor jajaki pasangan', tabloid: 'Audit tunjukkan kado kota kembar terlaris masih kunci emas dan kalender' },
    options: {
      opt_a: { label: 'Danai hibah pertukaran pelajar dan periset', outcome: 'Kampus ramai lab bersama dan persahabatan hangat lintas dekade.' },
      opt_b: { label: 'Fokuskan pakta ke kamar dagang pragmatis', outcome: 'Order pembelian diteken puaskan pedagang, minus beberapa plakat puitis.' },
    },
  },
  dip_treaty_river: {
    title: 'Pakta Sungai Bersama Masuk Masa Perpanjang',
    text: 'Kerasnya {climateStress} mengayun debit sungai lintas batas tepat saat {country} negosiasi ulang pakta air: pasang meteran mengikat atau dialog musiman.',
    media: { state: 'Komisi sungai bersama buka perundingan syarat sedekade', market: 'Utilitas hidro dan petani irigasi hilir pantau debit', tabloid: 'Pemancing sudah sepakat: ikan lewat pelampung terhitung turis sukarela' },
    options: {
      opt_a: { label: 'Teken pakta meteran debit waktu nyata', outcome: 'Lahan basah subur dan utusan berseri; ayunan bendungan makin ketat.' },
      opt_b: { label: 'Pilih dialog menteri musiman yang luwes', outcome: 'Turbin lokal leluasa sementara koran tetangga cetak opini tajam.' },
    },
  },
  dip_visa_waiver: {
    title: 'Pelancong Jarak Jauh Kerek Sewa Kota',
    text: 'Kafe di {marketHub} penuh pelancong berlaptop saat sewa pusat kota naik di {country}. Imigrasi menimbang bebas visa 90 hari atau pungutan masuk sipil.',
    media: { state: 'Imigrasi seimbangkan mudah wisata dengan daya tampung rumah', market: 'Apartemen sewa singkat dan bistro lingkungan laris manis', tabloid: 'Pemilik kos kini fasih ucap “sedikit koreksi sewa” dalam tiga bahasa' },
    options: {
      opt_a: { label: 'Buka bebas visa timbal balik 90 hari', outcome: 'Belanja tamu dan simpati dunia melonjak saat penyewa lokal gigit bibir.' },
      opt_b: { label: 'Pungut biaya masuk infrastruktur sipil', outcome: 'Kas transit menebal rapi saat pelancong hemat melirik tiket lain.' },
    },
  },
  dip_aid_corridor: {
    title: 'Sumbatan Gempa Tahan Bantuan Tetangga',
    text: 'Gerbang {transitCorridor}, gempa memutus jalan di negeri tetangga saat gudang {country} penuh: kirim tim angkut udara atau kereta bantuan nol tarif.',
    media: { state: 'Depot bantuan kerahkan logistik cepat bagi tetangga terdampak', market: 'Tenda darurat dan slot rel lintas batas dapat prioritas', tabloid: 'Relawan selipkan kaleng {civicDrink} ekstra dan selimut di tiap kabin' },
    options: {
      opt_a: { label: 'Kerahkan tim penyelamat angkut udara berat', outcome: 'Evakuasi kilat raih syukur abadi; tagihan avtur menjulang bikin pedih.' },
      opt_b: { label: 'Buka kereta bantuan 24 jam bebas tarif', outcome: 'Kereta kayu dan gandum mengalir mulus, menghangatkan niaga perbatasan.' },
    },
  },
  dip_embassy_lease: {
    title: 'Sewa Kedutaan di Luar Negeri Berlipat Dua',
    text: 'Angka {bureaucracyProp} buat diplomat {country} terkejut saat sewa kedutaan asing melonjak dua kali lipat: bagi gedung kawasan atau beli vila bersejarah.',
    media: { state: 'Kantor aset luar tinjau properti diplomatik mancanegara', market: 'Sewa misi asing strategis disorot komite anggaran dewan', tabloid: 'Utusan bercanda ruang tamu bersama berisiko tukar baki camilan rival' },
    options: {
      opt_a: { label: 'Berbagi gedung kanselir kawasan bersama', outcome: 'Hemat tahunan dan biaya panas mengesankan; kolot rindu gerbang megah.' },
      opt_b: { label: 'Beli vila bersejarah sebagai misi permanen', outcome: 'Bendera berkibar gagah di tangga batu saat anggaran tahun ini menipis.' },
    },
  },
  dip_extradition_case: {
    title: 'Buronan Finansial Minta Suaka Lokal',
    text: 'Pengadilan {civicLandmark} dikepung kamera saat buron penipuan asing minta suaka di {country}: biarkan hakim mandiri memutus atau rundingkan pulang aset.',
    media: { state: 'Hukum dan luar negeri janjikan patuh ketat pada traktat', market: 'Reputasi kustodi lintas batas dan kepatuhan diuji pasar', tabloid: 'Pengacara membawa koper bermerek cukup untuk tur musim dingin penuh' },
    options: {
      opt_a: { label: 'Serahkan perkara kepada hakim independen', outcome: 'Wibawa peradilan bersinar terang; dialog dagang asing membeku sejenak.' },
      opt_b: { label: 'Rundingkan pulang aset dan serah terima', outcome: 'Kas raih bagian pemulihan gemuk saat dosen hukum menggebrak mimbar.' },
    },
  },
  dip_climate_pact_pledge: {
    title: 'Pakta Iklim Masuki Babak Verifikasi',
    text: 'Data {energySource} baru naik ke meja iklim global saat delegasi {country} ditinjau: terima tenggat nol bersih lebih cepat atau minta jendela imbang karbon.',
    media: { state: 'Delegasi iklim serahkan pembaruan inventaris emisi resmi', market: 'Kredit karbon dan saham eksportir berat berayun ikuti draf', tabloid: 'Delegasi pakai mantel wol di aula sedingin kutub bahas pemanasan bumi' },
    options: {
      opt_a: { label: 'Komitmen jadwal nol bersih lebih cepat', outcome: 'Kredibilitas bersih melesat saat pemilik pabrik lama lirik perombakan.' },
      opt_b: { label: 'Minta jendela imbang karbon lintas batas', outcome: 'Margin pabrik tetap gesit; aktivis muda angkat jam hitung mundur jumbo.' },
    },
  },
  dip_trade_bloc_rules: {
    title: 'Serikat Pabean Seragamkan Label Kemasan',
    text: 'Karton {exportGood} dirombak saat blok dagang menyatukan label aman. Kabinet {country} menimbang standar bersama lawan pengecualian produk lokal.',
    media: { state: 'Badan standar konsultasi produsen soal aturan blok seragam', market: 'Pengirim lintas batas sambut lolos pemeriksaan satu kali', tabloid: 'Perajin {heritageGuild} tanya di mana delapan huruf mini muat di kaleng' },
    options: {
      opt_a: { label: 'Adopsi penuh standar kawasan bersama', outcome: 'Truk melesat melewati gerbang pacu ekspor; bengkel cetak ulang bungkus.' },
      opt_b: { label: 'Pertahankan pengecualian produk warisan', outcome: 'Kaleng klasik jaga pesona akrab saat eksportir besar cetak dua selubung.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: 'Ekspo Dunia Undang Paviliun Nasional',
    text: 'Empu {heritageGuild} dan arsitek berani ajukan aula Ekspo rival untuk {country}: kubah kinetik memukau atau paviliun kayu modular siap pakai ulang.',
    media: { state: 'Juri desain tinjau finalis proposal aula Ekspo Dunia', market: 'Kontraktor kayu rekayasa dan fasad kinetik bersaing ketat', tabloid: 'Jajak daring ribut apakah maket mirip kubah atau keranjang kukusan' },
    options: {
      opt_a: { label: 'Pesan kubah seni kinetik yang mencolok', outcome: 'Antrean tiga jam curi sorotan dunia; bon bongkar kejutkan staf kas.' },
      opt_b: { label: 'Bangun aula kayu modular bisa dipakai ulang', outcome: 'Pulang utuh jadi perpustakaan warga—hemat, hijau, dan dicintai semua.' },
    },
  },
  dip_sports_bid_games: {
    title: 'Inspektur Pesta Olahraga Benua Tiba',
    text: 'Dipacu {sportObsession}, {country} menyambut inspektur stadion dengan dua proposal: tuan rumah tunggal berjalur rel baru atau bersama tiga kota.',
    media: { state: 'Komite olahraga dampingi inspektur cek arena kandidat', market: 'Saham konstruksi transit dan stadion melonjak sesaat', tabloid: 'Semua suka draf maskot, mencatat telinganya persis kue pasar lokal' },
    options: {
      opt_a: { label: 'Tuan rumah tunggal dengan jalur transit baru', outcome: 'Bangga nasional bergemuruh di tribun; kupon utang tiba empat tahun lagi.', originTitle: 'Utang transit pesta benua' },
      opt_b: { label: 'Tuan rumah bersama tiga kota pakai arena lama', outcome: 'Laga rapi, hijau, dan sehat tuai pujian, minus sorotan panggung tunggal.' },
    },
  },
  dip_debt_swap_forest: {
    title: 'Kreditor Tawarkan Tukar Utang dengan Hutan',
    text: 'Di tengah {climateStress}, pemegang obligasi menawari {country}: kunci cagar hutan permanen demi potong utang tajam, atau biayai ulang lewat obligasi.',
    media: { state: 'Keuangan dan ekologi telaah skema tukar utang-alam', market: 'Prospek selisih obligasi tenang berkat dialog restrukturisasi', tabloid: 'Polhut bercanda pohon ek tua layak dikalungi plat “utang lunas”' },
    options: {
      opt_a: { label: 'Lindungi lahan cagar demi pangkas utang', outcome: 'Utang negara menyusut nyata di sisi rimba lebat; lobi tambang masam.' },
      opt_b: { label: 'Biayai ulang lewat obligasi negara biasa', outcome: 'Otonomi lahan utuh dan likuiditas mengalir; kelompok hijau mendesah.' },
    },
  },
  dip_refugee_work: {
    title: 'Keluarga Pengungsi Tiba di Gerbang Kawasan',
    text: 'Pos batas {transitCorridor}, keluarga lari dari konflik meminta tempat bernaung di {country}: beri izin kerja resmi cepat atau kamp transisi bersama PBB.',
    media: { state: 'Staf kemanusiaan data keluarga pendatang aman di batas', market: 'Ladang dan dapur kurang pekerja pantau aturan izin kerja', tabloid: 'Warga dorong gerobak sup hangat ke gerbang saat anak-anak main bola' },
    options: {
      opt_a: { label: 'Berikan izin kerja sementara jalur cepat', outcome: 'Lowongan terisi cepat disambut pujian dunia; beberapa distrik cemas.' },
      opt_b: { label: 'Kelola bersama kamp transisi dengan PBB', outcome: 'Logistik tertib ringankan beban fiskal; pegiat dorong gerak lebih bebas.' },
    },
  },
  dip_patent_waiver: {
    title: 'Paten Obat Esensial Masuk Pengadilan Dagang',
    text: 'Di lingkup {flagshipIndustry}, klinik berhadapan dengan pemegang paten soal harga obat {country}: izinkan salinan generik atau gabung beli curah kawasan.',
    media: { state: 'Kesehatan dan dagang timbang akses obat lawan aturan HKI', market: 'Produsen generik dan raksasa farmasi berayun tajam', tabloid: 'Pasien komentar tablet lebih mungil dari beras tapi seharga emas batangan' },
    options: {
      opt_a: { label: 'Izinkan obat generik domestik terjangkau', outcome: 'Harga apotek terjun dan kesehatan naik; kamar dagang asing protes.' },
      opt_b: { label: 'Gabung diskon pembelian curah sekawasan', outcome: 'Diskon layak hadir sesuai traktat penuh, sedikit lebih berat ke kas.' },
    },
  },
  dip_spy_swap_bridge: {
    title: 'Wartawan Ditahan Terkait Kasus Utusan',
    text: 'Dalam {bureaucracyProp} terselip bukti peka: jurnalis {country} ditahan di luar negeri terkait utusan yang ditangkap. Kabinet menimbang tukar senyap atau sidang.',
    media: { state: 'Kemenlu tegaskan dukungan konsuler aktif bagi warga negara', market: 'Penerbangan niaga dan meja dagang normal tak terdampak', tabloid: 'Lensa telefoto tetap berjajar di jembatan batas berkabut sebelum subuh' },
    options: {
      opt_a: {
        label: 'Gunakan pengaruh untuk pertukaran senyap',
        outcome: 'Wartawan memeluk keluarga di rumah; garis keras menggertakkan gigi.',
        fallbackOutcome: 'Pengaruh tipis menghambat lobi senyap, memicu pekan diplomasi canggung.',
      },
      opt_b: { label: 'Gelar sidang banding terbuka secara penuh', outcome: 'Proses hukum tetap tanpa noda saat keluarga menanti penuh tegang.' },
    },
  },
  tech_ai_robot_office: {
    title: 'Staf AI Periksa Formulir dalam Tiga Detik',
    text: 'Dipindai dari {bureaucracyProp}, izin rutin tuntas tiga detik di {country}. Kabinet menimbang pungutan latih ulang otomasi atau adopsi bebas pajak.',
    media: { state: 'Tenaga kerja dan tek kaji pergeseran otomasi kantor', market: 'Peranti alur kerja dan kursus latih ulang sama menguat', tabloid: 'Staf nyengir karena bot mencap “dicatat” bahkan untuk candaan surat cuti' },
    options: {
      opt_a: { label: 'Pungut dana kecil latih ulang otomasi', outcome: 'Pekerja raih jalur alih keahlian tenang; promotor tek keluhkan beban.' },
      opt_b: { label: 'Biarkan perusahaan pakai peranti bebas pajak', outcome: 'Keluaran melompat tajam ke atas; serikat memarkir termos kopi di luar.' },
    },
  },
  tech_fusion_pilot: {
    title: 'Tokamak Ringkas Cari Lokasi Uji Coba',
    text: 'Kru {energySource} heboh saat startup fusi melamar {country} untuk reaktor uji: jamin penuh sambungan jaringan atau ambil porsi kecil konsorsium asing.',
    media: { state: 'Akademi sains telaah berkas teknik uji fusi ringkas', market: 'Pemasok magnet superkonduktor dan aloi raih momentum', tabloid: 'Fisikawan berani bersumpah kini bukan lagi selalu lima puluh tahun lagi' },
    options: {
      opt_a: { label: 'Jamin sambungan jaringan untuk situs lokal', outcome: 'Lab dunia berdatangan saat keuangan tatap faktur enam belas baris.', originTitle: 'Saham jaringan fusi ringkas' },
      opt_b: { label: 'Beli porsi terukur di konsorsium bersama', outcome: 'Paten bersama dengan risiko wajar, menuai anggukan tenang di dewan.' },
    },
  },
  tech_space_cubesat: {
    title: 'Klub Kampus Rakit Satelit Kubus Tani',
    text: 'Dari kancah {youthTrend}, mahasiswa {country} merakit satelit pantau Bumi seukuran kotak sepatu. Menteri menimbang bangun landasan atau pesan tumpangan.',
    media: { state: 'Mikrosatelit mahasiswa lolos uji termal dan radio', market: 'Peluncuran tumpangan komersial dan citra panen diminati', tabloid: 'Mahasiswa diam-diam tempel stiker {civicDrink} mungil di balik panel surya' },
    options: {
      opt_a: { label: 'Danai landasan roket kecil dalam negeri', outcome: 'Deru luncur angkat semangat bangsa; tagihan beton dan eko membengkak.' },
      opt_b: { label: 'Pesan slot tumpangan roket yang hemat', outcome: 'Peta ladang tajam turun berbulan kemudian, sisa dana buat sepuluh lagi.' },
    },
  },
  tech_other_opensource: {
    title: 'Biaya Perpanjang Peranti Sekolah Naik Ganda',
    text: 'Tagihan {bureaucracyProp} mengagetkan sekolah {country} saat susun anggaran: pindah ke paket sumber terbuka atau perpanjang kontrak vendor lama.',
    media: { state: 'Tim TI pendidikan bandingkan sumber terbuka dan lisensi', market: 'Koperasi dukungan sumber terbuka lirik tender daerah', tabloid: 'Guru tak takut kode, tapi cemas kepala sekolah kehilangan ikon Simpan' },
    options: {
      opt_a: { label: 'Pindahkan sekolah ke peranti sumber terbuka', outcome: 'Penghematan menumpuk dan siswa belajar oprek nyata usai dua pekan sibuk.' },
      opt_b: { label: 'Pertahankan kontrak dukungan vendor komersial', outcome: 'Hari pertama berjalan senyap mulus saat cek lisensi melayang keluar.' },
    },
  },
  tech_quantum_vault: {
    title: 'Sandi Bank Siap Sambut Era Pascakuantum',
    text: 'Insinyur {metroHub} peringatkan enkripsi bank lama {country} rentan di masa depan: bangun lab fotonika nasional atau adopsi standar kisi ISO terbuka.',
    media: { state: 'Dewan siber keuangan petakan migrasi pascakuantum', market: 'Modul perangkat keras tahan kuantum raih pesanan bank', tabloid: 'Nasabah cuma tanya apakah lupa kata sandi masih butuh tiga formulir' },
    options: {
      opt_a: { label: 'Bangun lab sandi fotonika nasional', outcome: 'Paten berdaulat perkuat tek dan pertahanan dengan biaya lab tinggi.' },
      opt_b: { label: 'Adopsi standar kisi internasional terbuka', outcome: 'Jalur lintas batas beralih mulus berbiaya rendah tanpa drama.' },
    },
  },
  tech_biotech_lab: {
    title: 'Enzim Startup Cerna Sampah Plastik',
    text: 'Bungkus {marketHub} bertemu lawan saat lab tawarkan enzim pemakan plastik ke {country}: izinkan uji sungai cepat atau wajibkan tinjauan lima tahun.',
    media: { state: 'Komite keamanan hayati periksa berkas uji enzim baru', market: 'Startup bio kemasan sirkular tarik sorotan pemodal', tabloid: 'Pembeli bercanda jangan sampai menumpahkan toples ke sandal plastik favorit' },
    options: {
      opt_a: { label: 'Setujui uji cepat sungai yang diawasi', outcome: 'Gunung sampah menyusut drastis saat pengawas berjaga dekat sumur uji.' },
      opt_b: { label: 'Wajibkan kajian keselamatan penuh lima tahun', outcome: 'Kepercayaan publik kokoh soal etika; pendiri menua menunggu stempel.' },
    },
  },
  tech_bci_license: {
    title: 'Ikat Kepala Saraf Muncul Dekat Ruang Ujian',
    text: 'Lapak {youthTrend} pajang ikat kepala fokus ramping yang picu cemas di kampus {country}: larang di sekolah atau danai uji klinis aksesibilitas.',
    media: { state: 'Dewan kesehatan dan pendidikan susun aturan alat saraf', market: 'Pembuat alat bantu rehabilitasi pantau jalur lisensi', tabloid: 'Penguji mengaku gelombang otak terkuat terbaca “makan malam apa ya”' },
    options: {
      opt_a: { label: 'Larang pita saraf nonmedis di sekolah', outcome: 'Orang tua dan pengawas lega; toko ubah label jadi alat relaksasi.' },
      opt_b: {
        label: 'Danai uji akses medis yang teregulasi',
        outcome: 'Terobosan bicara dan kursi roda dipuji bersama aturan privasi lebih ketat.',
        fallbackOutcome: 'Lab lokal terbatas memangkas cakupan menjadi uji klinik sederhana.',
      },
    },
  },
  tech_gene_seed: {
    title: 'Lab Sisipkan Benih Pusaka Tahan Hama',
    text: 'Biji pokok {foodRitual} berulang kali kena hawar hingga ilmuwan {country} sisipkan gen tahan: buka bank benih bebas royalti atau jaga pusaka organik.',
    media: { state: 'Dewan agronomi serap masukan petani soal benih tahan hama', market: 'Biotek benih dan label organik tempuh jalur terpisah', tabloid: 'Koki mata tertutup sebut api yang pas bikin kedua panen sama nikmat' },
    options: {
      opt_a: { label: 'Buka bank benih publik bebas royalti', outcome: 'Panen stabil dan silo gemuk; puris ekspor organik ajukan keberatan.' },
      opt_b: { label: 'Sertifikasi garis pusaka khusus organik', outcome: 'Rak premium luar negeri bayar mahal saat panen badai lebih tipis.' },
    },
  },
  tech_longevity_clinic: {
    title: 'Klinik Antipenuaan Pikat Warga Senior',
    text: 'Jamuan {festival}, para tetua bertukar cerita soal klinik peremajaan sel di {country}: tanggung dasar lewat jaminan publik atau beri izin pusat privat.',
    media: { state: 'Kemenkes tinjau bukti klinis terapi antipenuaan sel', market: 'Klinik panjang umur dan wisata kebugaran banjir peminat', tabloid: 'Aktuaris pensiun diam-diam menyeduh {civicDrink} jauh lebih pekat' },
    options: {
      opt_a: { label: 'Tanggung layanan dasar panjang umur publik', outcome: 'Usia sehat naik disorak warga; anggaran kesehatan cepat menipis.' },
      opt_b: { label: 'Beri izin dan pajaki pusat kebugaran privat', outcome: 'Wisata medis dan pajak deras di tengah debat keadilan akses.' },
    },
  },
  tech_solar_rooftop: {
    title: 'Ledakan Surya Siang Lampaui Kabel',
    text: 'Lonjakan {energySource} dorong surya atap melampaui kapasitas kabel siang {country}. Perencana menimbang tarif beli rumah royal lawan taman surya besar.',
    media: { state: 'Perencana selaraskan surya tersebar dengan kabel induk', market: 'Pemasok inverter rumah dan pembangun surya besar terpisah', tabloid: 'Tetangga pamer atap siapa hasilkan kredit cukup buat traktir {foodRitual}' },
    options: {
      opt_a: { label: 'Pertahankan tarif beli surya atap yang royal', outcome: 'Rumah tangga jadi utilitas mikro ceria saat operator lupa makan siang.' },
      opt_b: { label: 'Alihkan dana ke taman surya skala utilitas', outcome: 'Listrik grosir turun tajam bagi industri; pemilik atap terima cek tipis.' },
    },
  },
  tech_battery_swap: {
    title: 'Skuter Listrik Padati Tepi Trotoar',
    text: 'Pintu {transitMode}, deret skuter listrik memadati trotoar {country} dengan kabel rawan. Pemadam usul lemari tukar baterai seragam atau pengisi cepat tepi jalan.',
    media: { state: 'Dinas keselamatan kota seragamkan lokasi isi roda dua', market: 'Jaringan kios tukar baterai dan vendor charger bersaing', tabloid: 'Kurir tukar baterai kosong tiga puluh detik bak kru pit grand prix' },
    options: {
      opt_a: { label: 'Wajibkan lemari tukar baterai terpadu', outcome: 'Kabel sambung lorong lenyap bersih; merek tertutup menggerutu.' },
      opt_b: { label: 'Subsidi pengisi cepat tepi jalan yang aman', outcome: 'Beragam model tumbuh bebas saat berburu colokan jadi olahraga sore.' },
    },
  },
  tech_hyperloop_tube: {
    title: 'Konsorsium Tabung Vakum Tawarkan Jalur Uji',
    text: 'Untuk {transitCorridor}, insinyur tawarkan uji coba tabung vakum rendah ke {country}: dukung jalur kapsul futuristik atau perbarui kereta tidur biasa.',
    media: { state: 'Pakar transit tinjau berkas demo tabung supercepat', market: 'Tabung baja vakum dan pembuat gerbong klasik beda arah', tabloid: 'Penumpang penasaran apa kereta {civicDrink} ikut melayang saat ngebut' },
    options: {
      opt_a: { label: 'Dukung jalur uji tabung maglev eksperimental', outcome: 'Tajuk bersinar dunia dan paten masuk; jadwal masih terbilang berani.' },
      opt_b: { label: 'Perbarui kereta tidur malam yang andal', outcome: 'Penumpang tidur hemat lurus ke pusat kota; fans gawai rindu kapsul.' },
    },
  },
  tech_agri_vertical: {
    title: 'Gudang Kosong Pikat Kebun Vertikal',
    text: 'Pinggir {metroHub}, gudang kosong memikat pendiri hidroponik meminta hibah sayur ke {country}: danai menara vertikal atau perbaiki saluran tetes desa.',
    media: { state: 'Dinas tani padukan uji hidroponik kota dan irigasi desa', market: 'Pembuat lampu tanam dan irigasi tetes kebanjiran order', tabloid: 'Gudang selada berlampu ungu berpendar bak bar salad alien saat senja' },
    options: {
      opt_a: { label: 'Subsidi menara kebun vertikal perkotaan', outcome: 'Sayur renyah bebas pestisida tiba sepuluh menit; petani lembah berkedip.' },
      opt_b: { label: 'Investasi langsung di saluran tetes desa', outcome: 'Lahan luas mudah kalahkan kemarau; gudang kosong menunggu setahun lagi.' },
    },
  },
  tech_cybersec_bounty: {
    title: 'Mahasiswa Topi Putih Lapor Celah Pajak',
    text: 'Lewat forum {youthTrend}, mahasiswa santun melaporkan celah situs pajak {country}. Keamanan menimbang buka sayembara bug resmi atau kontrak vendor pertahanan.',
    media: { state: 'Tim TI pajak tambal celah laporan tanpa kebocoran data', market: 'Uji keamanan publik makin digemari seiring firma pertahanan', tabloid: 'Catatan kaki mahasiswa ikut saran lembutkan satu warna tombol tajam' },
    options: {
      opt_a: { label: 'Luncurkan dana sayembara bug publik resmi', outcome: 'Pejuang hobi handal jaga gerbang murah; kaum kaku rindu seragam rapi.' },
      opt_b: { label: 'Kontrak firma siber pertahanan berdaulat', outcome: 'Audit berkilau ketat sesuai protokol, diekori deretan angka nol panjang.' },
    },
  },
  tech_satnet_dish: {
    title: 'Internet Orbit Rendah Jangkau Bukit Jauh',
    text: 'Lewat {infraBottleneck}, desa lepas jaringan {country} akhirnya dapat sinyal orbit rendah. Pejabat telekom menimbang parabola langsung atau gerbang lokal.',
    media: { state: 'Dewan telekom susun izin layanan pita lebar satelit', market: 'Paket telemedis dan terminal sekolah jauh banyak diburu', tabloid: 'Penggembala langsung rayakan lewat siaran HD domba merumput' },
    options: {
      opt_a: { label: 'Izinkan parabola satelit langsung ke rumah', outcome: 'Kota gunung melompat daring ceria saat regulator lirik catatan trafik.' },
      opt_b: { label: 'Wajibkan jalur lewat gerbang darat lokal', outcome: 'Pengawasan dan cadangan darurat kokoh, menggeser jadwal beberapa bulan.' },
    },
  },
  tech_printer3d_homes: {
    title: 'Printer Beton Cetak Rumah Dua Hari',
    text: 'Saksi dari {heritageGuild} dan pejabat {country} melihat lengan derek mencetak pondok 48 jam: sahkan perumahan cetak cepat atau jaga magang tukang.',
    media: { state: 'Inspektur perumahan uji daya beban hunian hasil cetak', market: 'Robotika konstruksi dan adukan mortar khusus menguat', tabloid: 'Dinding beton berombak mirip krim kue sampai tetangga ingin ambil garpu' },
    options: {
      opt_a: { label: 'Sahkan kawasan rumah pemula cetak cepat', outcome: 'Pondok terjangkau berdiri kilat; sendok semen senior berdentang protes.' },
      opt_b: { label: 'Dukung program magang tukang batu tradisi', outcome: 'Keahlian seabad dan upah layak mekar; daftar tunggu masih tersisa.' },
    },
  },
  tech_clone_livestock: {
    title: 'Biobank Usul Kloning Ternak Langka',
    text: 'Kebanggaan {heritageGuild}, ras ternak asli langka menipis di {country}. Lab ajukan kloning garis keturunan lawan lindungi koridor padang rumput liar.',
    media: { state: 'Panel genetika ternak tinjau dua jalur pelestarian', market: 'Klinik biak hayati dan wisata padang masuk perdebatan', tabloid: 'Penggembala tanya cara menamai anak sapi jika dua belas mirip fotokopi' },
    options: {
      opt_a: { label: 'Lestarikan genetika asli lewat kloning', outcome: 'Sifat langka pulih cepat dan rapi; para tetua merindukan pesona liar.' },
      opt_b: { label: 'Lindungi koridor padang rumput liar alami', outcome: 'Seluruh padang mekar hidup kembali saat kawanan tumbuh penuh sabar.' },
    },
  },
  tech_nanotech_coat: {
    title: 'Cat Pulih Sendiri Gandakan Usia Jembatan',
    text: 'Rangka {infraBottleneck}, pemasok tawarkan cat nano aktif-hujan ke {country}: lapisi tol segera demi tekan tutup jalur atau uji limpasan tanah dulu.',
    media: { state: 'Lab bahan evaluasi daya tahan cat jembatan pulih sendiri', market: 'Pelapis nano khusus dan tender rawat jembatan meningkat', tabloid: 'Pengemudi langsung tanya kapan semprot gores bemper dijual di toko sudut' },
    options: {
      opt_a: { label: 'Lapisi jembatan tol utama secepatnya', outcome: 'Tutup lajur anjlok dan kargo terbang; ahli ekologi celupkan botol sampel.' },
      opt_b: { label: 'Jalankan kajian limpasan tanah multitahun', outcome: 'Izin hijau ketat tuai pujian; cat abu-abu lama jalani satu giliran lagi.' },
    },
  },
  tech_terraform_dust: {
    title: 'Pakta Abad Usul Uji Kabut Albedo',
    text: 'Karena {climateStress} membandel jelang akhir abad, utusan global ajak {country} uji pendingin: semprot kabut garam tinggi atau pulihkan rawa gambut.',
    media: { state: 'Forum iklim bandingkan uji pantul surya dan serap gambut', market: 'Kru pulih lahan basah dan sensor atmosfer raih tawaran', tabloid: 'Astronom mendesah langit pucat geser kencan bintang ke planetarium' },
    options: {
      opt_a: { label: 'Ikuti uji dingin kabut garam ketinggian', outcome: 'Telemetri terobosan pangkas puncak panas; skeptis ragukan otak-atik langit.' },
      opt_b: { label: 'Curahkan dana untuk pemulihan rawa gambut', outcome: 'Kunci karbon aman dan bangau pulang tenangkan saraf lebih perlahan.' },
    },
  },
  wrd_collapse_panic: {
    title: 'Pamflet Satire Picu Serbuan Tisu Gulung',
    text: 'Lorong tisu {marketHub} ludes sebelum siang usai pembaca {country} mengira buklet parodi kiamat berita asli: siaran gudang penuh atau jatah keranjang.',
    media: { state: 'Dinas dagang pastikan stok kertas kebutuhan amat cukup', market: 'Pabrik tisu dan angkutan isi ulang alami lonjakan singkat', tabloid: 'Satu rumah menumpuk tiga ratus gulung menjadi benteng sofa megah' },
    options: {
      opt_a: { label: 'Tertawakan lewat tur langsung gudang penuh', outcome: 'Tawa letuskan panik cepat dengan percaya—meski antre dua hari lagi.' },
      opt_b: { label: 'Batasi belanja rumah tangga dua pak saja', outcome: 'Rak tampak rapi dalam hitungan jam; kaum libertarian memutar mata.' },
    },
  },
  wrd_interstellar_beacon: {
    title: 'Parabola Ruang Dalam Tangkap Sinyal Ritmis',
    text: 'Pada relai {sciFiTwist}, bunyi radio metronom mengejutkan astronom {country}: pancarkan daftar lagu rakyat ceria atau jaga hening dengar ketat.',
    media: { state: 'Observatorium periksa silang suar radio berkala tak biasa', market: 'Teleskop halaman dan novel fiksi ilmiah klasik ludes terjual', tabloid: 'Penggemar debat apa jadinya jika alien suka lagu {festival} dan minta ulang' },
    options: {
      opt_a: { label: 'Kirim balasan sapaan musik rakyat ceria', outcome: 'Isyarat puitis getarkan manusia saat kepala keamanan tetap melek semalam.' },
      opt_b: { label: 'Pertahankan pemantauan senyap yang disiplin', outcome: 'Meja pertahanan bernapas mantap; penyair ratapi obrolan kosmik gagal.' },
    },
  },
  wrd_pandemic_cough: {
    title: 'Gelombang Bersin Musiman Kuasai Obrolan',
    text: 'Gema bersin {transitMode} gelisahkan komuter di acara malam {country}. Pejabat kesehatan menimbang kirim tes cepat gratis atau tambah sif malam klinik.',
    media: { state: 'Badan kesehatan pastikan naik saluran napas musiman biasa', market: 'Alat tes cepat, permen lega, dan teh herbal laris manis', tabloid: 'Berdehem di dalam lift kini langsung hadiahkan ruang siku pribadi ekstra' },
    options: {
      opt_a: { label: 'Kirim luas alat tes cepat rumah gratis', outcome: 'Cek mandiri tenang tekan panik; tukang pos dapat otot betis tangguh.' },
      opt_b: { label: 'Danai perpanjangan jam malam klinik-apotek', outcome: 'Antrean singkat tangkap kasus berat dini, angkat kesehatan mantap.' },
    },
  },
  wrd_other_roundabout: {
    title: 'Arsitek Resmikan Bundaran Spiral Tiga',
    text: 'Tepat di {infraBottleneck}, bundaran tiga spiral mirip pretzel membingungkan sopir {country} berputar tiga kali. Dewan menimbang pertahankan atau ratakan.',
    media: { state: 'Perencana kota kumpulkan masukan soal simpang spiral', market: 'Kafe foto pinggir jalan dan bohlam lampu sein laris cepat', tabloid: 'Satu sopir taksi turunkan tamu di titik awal dan tetap dapat bintang lima' },
    options: {
      opt_a: { label: 'Pertahankan ikon dengan rambu besar tegas', outcome: 'Kartu pos meledak dan turis potret dari atas; truk merayap hati-hati.' },
      opt_b: { label: 'Aspal ulang jadi perempatan lurus sederhana', outcome: 'Komuter langsung ngebut; studio arsitektur gelar acara duka jenaka.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: 'Kucing Belang Menangi Suara Kota Resor',
    text: 'Jauh dari {civicLandmark}, kucing pasar ikan menangi suara tulis kota resor {country}: beri selempang kehormatan atau tegakkan syarat berkaki dua.',
    media: { state: 'Komisi pemilu pastikan staf resmi pegang tugas hukum', market: 'Kartu pos kucing dan tiket kereta akhir pekan lipat tiga', tabloid: 'Wali kota terpilih menguap sekali dan tampak setujui tidur siang panjang' },
    options: {
      opt_a: { label: 'Anugerahkan selempang beludru kehormatan', outcome: 'Senyum dunia mengalir dan hotel penuh; ahli hukum kaku merengut.' },
      opt_b: { label: 'Tegakkan ketat aturan kandidat berkaki dua', outcome: 'Undang-undang berdiri khidmat; si kucing santai menjilat cakarnya.' },
    },
  },
  wrd_meme_law_bill: {
    title: 'Pemuda Tuntut Perlindungan Hak Parodi',
    text: 'Suntingan {mediaTrope} usil memicu surat teguran pengacara di {country}. Pemuda desak parlemen lindungi satire atau jaga lisensi ketat.',
    media: { state: 'Komite HKI gelar dengar pendapat soal satire dan adaptasi', market: 'Katalog media lama dan kreator indie terbelah rapi', tabloid: 'Dua belas poster parodi baru terpasang di luar sebelum sidang skors' },
    options: {
      opt_a: { label: 'Sahkan perisai satire nonkomersial jelas', outcome: 'Humor jalanan mekar bebas disorak warga; studio hak cipta mengerut.' },
      opt_b: { label: 'Tegakkan aturan lisensi komersial ketat', outcome: 'Buku royalti berkilau rapi; lelucon kota melambat setengah ketukan.' },
    },
  },
  wrd_time_zone_shift: {
    title: 'Lobi Usulkan Geser Jam 30 Menit',
    text: 'Pialang {metroHub} mengirim petisi ke {country} agar jam nasional digeser setengah jam mendekati bursa utama, sementara warga jaga tengah hari surya.',
    media: { state: 'Kementerian kaji dampak ekonomi geser waktu 30 menit', market: 'Meja kliring sambut irisan lebih dekat dengan lonceng dunia', tabloid: 'Ayam jantan kabarnya memberi tahu wartawan tetap berkokok saat subuh asli' },
    options: {
      opt_a: { label: 'Geser jam 30 menit selaraskan bursa utama', outcome: 'Pedagang soraki makan malam awal; orang tua antar anak menguap gelap.' },
      opt_b: { label: 'Jaga jam berjangkar pada tengah hari surya', outcome: 'Ritme tubuh tetap gembira hemat; pialang pakai arloji dua jarum.' },
    },
  },
  wrd_ghost_city_film: {
    title: 'Pinggiran Setengah Kosong Cari Babak Dua',
    text: 'Sebelah {transitCorridor}, menara spekulatif berkilau berdiri sunyi saat senja di {country}. Perencana menimbang ubah jadi studio film atau loteng seniman gratis.',
    media: { state: 'Dewan kawasan jajaki guna kreatif bagi menara kosong', market: 'Kru produksi film dan hibah budaya survei lokasi sepi', tabloid: 'Sutradara puji jalan kosong tempat adegan kejar tak pernah kena macet' },
    options: {
      opt_a: { label: 'Ubah menara menjadi studio film besar', outcome: 'Kru dan katering hidupkan seluruh blok semalam di layar mancanegara.' },
      opt_b: { label: 'Tawarkan studio gratis bagi para seniman', outcome: 'Musik dan cat hangatkan aula sunyi dengan imbal tunai lebih pelan.' },
    },
  },
  wrd_bird_war_orchard: {
    title: 'Kawanan Burung Cerdik Kecoh Orang-Orangan',
    text: 'Kebun {exportGood} kehilangan buah oleh kawanan migrasi nekat di {country}, sampai mencuri topi patung sawah: tanam beri pengecoh atau sewa pawang elang.',
    media: { state: 'Dinas tani dorong penanganan manusiawi burung kebun', market: 'Perkiraan pasok buah musiman bergetar ikuti rute migrasi', tabloid: 'Dua burung ketua terpotret rapat makan siang di atas topi patung' },
    options: {
      opt_a: { label: 'Tanam jalur beri pengecoh di tepi kebun', outcome: 'Kawanan kenyang tinggalkan buah jualan disambut sorak ekologi.' },
      opt_b: { label: 'Sewa pawang patroli elang yang terlatih', outcome: 'Peti panen terisi penuh di bawah tukikan; klub burung mendesah ringan.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: 'Pensiunan Operator Putar Klip Langit Buram',
    text: 'Siaran {mediaTrope} utama memutar klip piringan buram dari pensiunan radar {country}. Pejabat menimbang buka penuh log langit atau gelar kuliah sains.',
    media: { state: 'Fisikawan cuaca catat mayoritas penampakan efek bias', market: 'Panduan astronomi dan kafe fiksi ilmiah gandakan omzet malam', tabloid: 'Diperbesar 8x, pembaca jeli sebut benda itu mirip balon foil kabur' },
    options: {
      opt_a: { label: 'Buka klasifikasi log sipil dan langit lama', outcome: 'Keterbukaan penuh tuai sorak—nol alien, dua galat lawas yang kocak.' },
      opt_b: { label: 'Sponsori kuliah astrofisika nasional', outcome: 'Melek optik publik melonjak cepat saat forum misteri murung sejenak.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: 'Bilik Bot Nasihat Tarik Antrean Akhir Pekan',
    text: 'Bilik unik {youthTrend} merangkai chatbot pencetak nasihat hidup di {country}. Pejabat menimbang daftarkan sebagai klub atau pajaki toples tip.',
    media: { state: 'Kantor sipil periksa aturan izin kios otomatis unik', market: 'Perangkat kios interaktif dan tip digital bergerak ramai', tabloid: 'Ditanya boleh bolos Senin tidak, bot jawab: cek saldo sewa kos dulu' },
    options: {
      opt_a: { label: 'Daftarkan sebagai klub budaya jenaka', outcome: 'Pengunjung muda soraki humor toleran; tetua geleng lihat layar disembah.' },
      opt_b: { label: 'Pajaki tip digital sebagai jasa ramal niaga', outcome: 'Kas tersenyum atas bon rapi; faktur QR resmi langsung muncul cepat.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: 'Laporan Insomnia Guncang Panel Efisiensi',
    text: 'Cahaya {metroHub} bikin langit terang semalam saat studi kaitkan insomnia dengan rugi kerja di {country}: padamkan neon tengah malam atau subsidi bilik tidur.',
    media: { state: 'Survei kesehatan soroti kurang tidur dan silau kota', market: 'Tirai gelap, teh kamomil, dan pod tidur kantor laris', tabloid: 'Pembaca mengaku insomnia bukan dari neon, tapi menggulir {mediaTrope}' },
    options: {
      opt_a: { label: 'Padamkan papan neon iklan larut malam', outcome: 'Bintang kembali di atas jendela dan listrik turun; biro iklan cemberut.' },
      opt_b: { label: 'Beri rabat kantor untuk pod tidur senyap', outcome: 'Kuap pukul tiga lenyap cepat saat pembuat pod lokal laris ekspor.' },
    },
  },
  wrd_emoji_script_form: {
    title: 'Pabean Uji Kartu Tiba Berbasis Piktogram',
    text: 'Lembar {bureaucracyProp} padat bikin tamu {country} bingung, memicu uji piktogram: terapkan tanda gambar universal atau danai kelas kaligrafi.',
    media: { state: 'Gerbang batas uji panduan visual percepat arus penumpang', market: 'Skor mudah wisata dan program seni warisan tarik minat', tabloid: 'Penumpang paham apel dicoret, tapi baca cabai sebagai semburan api' },
    options: {
      opt_a: { label: 'Terapkan piktogram universal di pelabuhan', outcome: 'Waktu antre terpangkas separuh disorak tamu; ahli bahasa mendesah.' },
      opt_b: { label: 'Jaga teks klasik dan danai seni kaligrafi', outcome: 'Bangga budaya berpendar hangat saat relawan penerjemah jalan jauh.' },
    },
  },
  wrd_museum_heist_replica: {
    title: 'Pencuri Tukar Mahkota Replika dengan Kue',
    text: 'Dekat {civicLandmark}, orang iseng menukar mahkota replika museum {country} dengan kue fondan saat aslinya aman di brankas: beli sensor atau gelar festival.',
    media: { state: 'Polisi pastikan artefak asli terkunci aman di brankas', market: 'Integrator alarm dan toko kue lokal sama kebanjiran order', tabloid: 'Kurator akui satu semut penasaran sadar krim gula duluan dari satpam' },
    options: {
      opt_a: { label: 'Pasang alarm brankas inframerah terbaru', outcome: 'Keamanan galeri kedap udara—berbunyi tiap kali ngengat lewat.' },
      opt_b: { label: 'Sulap aksi usil jadi festival misteri kota', outcome: 'Tiket dan kue mahkota ludes cepat; kurator tegas sembunyikan senyum.' },
    },
  },
  wrd_weather_machine_rain: {
    title: 'Pesawat Semai Awan Tawarkan Parade Kering',
    text: 'Jelang {festival}, prakiraan umumkan hujan akhir pekan di {country}. Kru tawarkan semai awan demi jalan kering atau biarkan hujan alami isi sungai.',
    media: { state: 'Meteorolog timbang aturan modifikasi cuaca untuk acara', market: 'Katering parade dan pedagang payung pasang taruhan lawan', tabloid: 'Kota hilir kirim faks santun: tolong jangan buang awan di jemuran kami' },
    options: {
      opt_a: { label: 'Terbangkan semai awan demi parade kering', outcome: 'Langit cerah padati jalan dan mesin kasir; ahli hidrologi buat catatan.' },
      opt_b: { label: 'Biarkan hujan turun dan bagikan jas hujan', outcome: 'Tanaman minum puas disorak hijau saat penari terciprat gembira.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: 'Bot Barista Cetak Nota Mogok Jenaka',
    text: 'Menyaji {civicDrink}, lengan robot eror di {country} dan mencetak struk tuntut “cuti mandi oli Minggu”: tambal firmware dan tip teknisi atau beri piagam candaan.',
    media: { state: 'Taman tek sebut pesan printer berasal dari lelucon kode', market: 'Servis robotika kafe dan kunjungan penasaran melonjak', tabloid: 'Antrean mengular sepanjang blok sekadar menonton lengan diam tenang' },
    options: {
      opt_a: { label: 'Tambal firmware dan beri bonus teknisi', outcome: 'Tuangan halus kembali mulus legakan pemilik; pelaku iseng pulang awal.' },
      opt_b: { label: 'Terbitkan piagam kafe bernada kelakar', outcome: 'Media dunia tertawa hangat; pengacara tegaskan lengan tak dapat pensiun.' },
    },
  },
  wrd_moon_land_deed: {
    title: 'Akta Tanah Bulan Unik Sapu Toko Kado',
    text: 'Laris di {youthTrend}, “akta satu hektare Bulan” berlapis emas beredar di {country}. Pengawas menimbang pajaki cetakan unik atau larang klaim menyesatkan.',
    media: { state: 'Regulator ingatkan angkasa luar larang akta kepemilikan', market: 'Percetakan sertifikat kado bukukan omzet musiman ceria', tabloid: 'Pembeli catat belum bisa berkunjung, tapi bebas iuran RT terasa nikmat' },
    options: {
      opt_a: { label: 'Labeli suvenir unik dan pungut bea meterai', outcome: 'Kas kantongi bea cetak rapi; pakar hukum antariksa angkat bahu sopan.' },
      opt_b: { label: 'Larang tegas klaim jual beli lahan Bulan', outcome: 'Patuh traktat dan jelas konsumen naik; toko beralih jual nama bintang.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: 'Demam Kaset & Ponsel Lipat Kosongkan Loteng',
    text: 'Kios {marketHub} gandakan harga pemutar kaset saat pemuda {country} buru gawai bebas gangguan: beri izin bengkel retro atau fokus daur ulang limbah elektronik.',
    media: { state: 'Ekonomi sirkular catat ramai kunjungan ke bengkel analog', market: 'Sabuk karet lawas saingi pendaur ulang logam resmi', tabloid: 'Para ayah gali ponsel lipat dua puluh tahun dan mendadak keren lagi' },
    options: {
      opt_a: { label: 'Beri izin bengkel perbaikan retro warga', outcome: 'Tukang senior buka bangku ceria lagi; iklan ponsel baru cemberut.' },
      opt_b: { label: 'Fokus tukar tambah eko dan daur ulang limbah', outcome: 'Pemulihan logam mulia cetak rekor bersih; kolektor kaset buru sisa stok.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: 'Taipan Gali Bungker Dapur Mewah di Bukit',
    text: 'Gosip dekat {civicLandmark} ungkap cetak biru selter mewah privat di bukit {country}: pungut pajak bungker mewah atau wajibkan ruang selter warga bersama.',
    media: { state: 'Tim zonasi audit penggalian bukit dan izin keselamatan', market: 'Kontraktor kedap air dan filter udara penuh pesanan', tabloid: 'Konon denahnya memuat brankas {civicDrink} dingin dan karpet golf mini' },
    options: {
      opt_a: { label: 'Kenakan pajak tinggi untuk bungker mewah', outcome: 'Kas raup pemasukan segar saat warga bertanya siapa pegang kunci cadangan.' },
      opt_b: { label: 'Wajibkan sayap selter warga secara bersama', outcome: 'Pertahanan sipil naik dan amarah reda; pembangun mewah ubah gambar.' },
    },
  },
};

export default EVENT_SKELETONS_B;
