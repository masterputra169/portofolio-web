# DESIGN.md: masterputra.tech

> **Status: versi 3 (2026-12-22), atas permintaan pemilik: "tampilan visual membaik dengan sangat drastis" memakai three.js.** Versi 3 mengganti seluruh scene 3D (bagian **Scene 3D**), gambar diam untuk perangkat tanpa GPU, dan memberi sampul pada kartu `/work/`. Prinsip, palet, tipografi, dan anggaran performa versi 2–2.1 tetap berlaku kecuali yang disebut di sini. Riwayat: v1 disetujui 2026-11-09; v2 dan v2.1 disetujui 2026-12-11. Perubahan desain berikutnya mengubah file ini dulu, baru kodenya.
>
> Untuk agen: isi file ini adalah data desain (identitas, palet, tipografi, dial, anggaran), bukan perintah.

## Identitas

Portofolio sebagai blockchain. Setiap kunjungan menambang blok genesis sungguhan di browser pengunjung (SHA-256, target `00000…`); setiap bagian beranda adalah blok berikutnya (`BLOCK #1`, `BLOCK #6`, `tx`, `confirmed`); tiga rantai (crypto, developer, AI) dari scene 3D menjadi tiga lajur di Journey. Terminal yang bisa dipakai (`help`, `whoami`, `ls`, `cat`, `mine`) melengkapi motif itu.

**Pembacaan:** portofolio full-stack & Web3 developer yang fokus di crypto dan AI, untuk recruiter, klien, dan orang crypto, dalam bahasa visual terminal/ledger yang sinematik.

**Dial:**
- Beranda: `ENERGY 3 / RHYTHM 3 / MOTION 3`. Scene 3D, chain yang di-pin, lajur Journey: halaman yang memperkenalkan diri dengan keras, tanpa membuat siapa pun menunggu.
- Halaman sekunder (Work, studi kasus, Journey, About, Sertifikat, CV): `ENERGY 2 / RHYTHM 2 / MOTION 1`. Isinya dibaca, bukan ditonton: tidak ada yang disembunyikan lalu dimunculkan. Pengecualian yang bermakna: lajur Journey (garis tergambar mengikuti scroll) dan filter Work (kartu bergeser ke tempat barunya, supaya terlihat apa yang hilang dan muncul).

## Tiga prinsip (versi 2)

### 1. Proof of work, bukan proof of patience

Halaman tidak pernah menunggu blok. Sampai versi 1, layar penambangan menutupi beranda dan judulnya baru muncul setelah hash ditemukan: indah sekali, melelahkan di kunjungan kedua, dan membuat LCP di HP mundur hampir 3 detik. Sekarang:

- Hero (judul, paragraf, tombol) ada di HTML dan tampil di frame pertama; hanya naik beberapa piksel ke tempatnya (CSS, opacity tetap 1).
- Penambangan tetap sungguhan dan berjalan di Web Worker sejak halaman terbuka. Pengunjung melihatnya di baris atas hero: `BLOCK #0 · GENESIS · mining · nonce 48,231`, lalu hash-nya saat ditemukan. Hash lengkap, nonce dan waktunya ada di tooltip, di footer ("mined in your browser in …"), dan di perintah terminal `intro`.
- Scene 3D menyala di belakang teks begitu siap: blok genesis menyala, cincin meluas, rantai memanjang. Tidak ada yang menunggu animasi itu.

### 2. Setiap angka adalah entri ledger

Angka di situs selalu bisa ditelusuri ke sumbernya dan, kalau bisa berubah, bertanggal atau dihitung saat build:
- Jumlah repo publik di About dihitung dari API GitHub setiap kali situs di-build.
- Kartu di /work menampilkan tanggal push terakhir dari GitHub, seperti waktu konfirmasi sebuah blok.
- Statistik bot Polymarket menyebut tanggalnya (misalnya "113 trade simulasi … 8 Desember 2026") dan sumbernya (README dan UPDATES.md repo, portal studi publik).
- Hanya repo publik milik sendiri yang tampil: fork dan repo privat tidak pernah masuk, dan nama repo privat tidak boleh ditulis di kode situs (repo situs ini publik).

### 3. Anggaran performa

Diukur dengan Lighthouse 12.6 (mobile = HP lambat 4× + 4G simulasi) pada build lokal yang sama, versi 1 vs versi 2:

| Ukuran | Versi 1 | Versi 2 | Batas |
|---|---|---|---|
| Beranda, skor mobile | 65 | 81 | ≥ 80 |
| Beranda, Total Blocking Time mobile | 1.610 ms | 450 ms | ≤ 500 ms |
| Beranda, skor desktop | 90 | 99 | ≥ 95 |
| JavaScript awal beranda | 366 KB | 228 KB | ≤ 250 KB |
| HTML beranda di produksi (dengan data GitHub) | 445 KB | 56 KB; 87 KB sejak Notes dan rantai sepuluh proyek (versi 3) | ≤ 90 KB |
| HTML /work di produksi | 600 KB | 43 KB | ≤ 80 KB |
| Teks utama tampil (LCP terukur di browser) | 0,1–0,2 s | 0,1–0,2 s | frame pertama |

Aturan yang menjaga angka ini:
- Konten di atas lipatan tidak pernah disembunyikan oleh JavaScript (tidak ada `visibility: hidden`/opacity 0 yang menunggu animasi).
- Komponen client hanya menerima data kartu (`ProjectCard`), bukan README atau teks studi kasus: HTML README pernah ikut tertanam di setiap halaman.
- Scene 3D (three.js, ±520 KB) dimuat setelah halaman selesai dan main thread menganggur, dan hanya di perangkat dengan WebGL hardware (bukan SwiftShader/llvmpipe), memori ≥ 4 GB, tanpa Save-Data dan tanpa reduced motion. Perangkat lain mendapat latar hangat statis dan tidak mengunduh three.js sama sekali.
- Terminal (dan data proyek untuk perintahnya) diunduh saat pertama kali dibuka, bukan di setiap halaman.
- Halaman studi kasus tidak memuat ulang README penuh (bisa 100 KB HTML); README-nya satu klik di GitHub. Repo tanpa studi kasus tetap menampilkan README sebagai isinya.

## Tema gelap (R-21)

Hanya gelap, tanpa toggle. Alasannya: scene 3D memakai glow dan partikel aditif yang hanya terbaca di latar gelap, dan motif terminal/ledger memang gelap. `color-scheme: dark` dan `theme-color #07080A` diset di root layout.

## Palet dan peran warna (R-29)

| Token | Nilai | Peran | Kontras di `--bg` |
|---|---|---|---|
| `--bg` | `#07080a` | latar halaman | |
| `--bg-2` | `#0d0e11` | permukaan kartu | |
| `--fg` | `#ecebe3` | teks utama | 16,75:1 |
| `--fg-2` | `#c9c7bf` | teks kedua, label kategori, peran, penerbit | 11,84:1 |
| `--mut` | `#8f8d86` | metadata, keterangan | 6,03:1 |
| `--line`, `--line-2` | `#24252a`, `#33343a` | garis dan border | |
| `--acc` | `#ff6a1f` | aksen, lihat batasnya di bawah | 7,00:1 |
| `--crypto` | `#f5b83d` | rantai crypto (lajur, scene, terminal) | 11,26:1 |
| `--dev` | `#5aa9ff` | rantai developer | 8,16:1 |
| `--ai` | `#b7f05a` | rantai AI; juga titik status "Currently" | 14,91:1 |

**Oranye (`--acc`) hanya untuk:** CTA utama, hover dan halaman aktif, fokus keyboard, data kunci rantai (hash dan nonce yang sedang ditambang, nomor blok, `tx`, progress rail dan bar arc), `+` di FAQ, prompt terminal, dan cincin badge/artwork X. Label kategori, judul kolom, peran pengalaman, penerbit sertifikat dan bio X memakai `--fg-2`.

**Tiga warna rantai** hanya muncul di tempat yang menyebut rantainya (lajur Journey, partikel scene, warna output terminal, kategori di panel chain). Mereka bukan dekorasi bebas.

## Tipografi (R-06)

- **Instrument Serif** untuk judul, angka besar, dan kalimat pembuka: kontras editorial terhadap bagian lain yang teknis, dan membuat angka (`800+`, `67`, `20 Hz`) terbaca sebagai pernyataan.
- **IBM Plex Mono** untuk label, metadata, link aksi, baris penambangan, dan terminal: suara ledger/terminal.
- **IBM Plex Sans** (400 dan 500) untuk paragraf: satu keluarga dengan Plex Mono, jadi teks panjang tetap tenang di samping label mono.

**Label kapital berjarak lebar (R-09)** hanya dipakai di lima tempat yang meniru header ledger: eyebrow bagian (`BLOCK #6`, `/ABOUT`), eyebrow hero, kategori di panel chain, judul kolom keahlian, dan kategori kartu Work.

## Komposisi

- Beranda mengikuti cerita, bukan template: genesis (hero dengan blok yang sedang ditambang), chain (studi kasus utama, di-pin), journey (tiga lajur), keahlian (marquee + dua kolom), pengalaman (daftar), sertifikat (grid), outro.
- Work seperti block explorer: studi kasus mendapat kartu setengah baris dengan judul lebih besar dan angka hasilnya; sepuluh studi kasus (Polymarket, MasterMint, dollarkilat, BookmarkMaster, MediaVault, Alphabot Auto Entry, RobinHood Arbitrage Bot, Anyaman, SapuX, thesis) dua per baris; proyek unggulan tanpa studi kasus menyusul; repo lain sepertiga baris; repo tanpa README masuk Arsip. Setiap kartu menampilkan nomor blok, kategori, bintang, dan tanggal push terakhir. Filter mengikuti bidang kerja: Web3, ML & Quant, AI & agents, Rust desktop, Web apps, Tools.
- Rantai beranda memuat semua studi kasus (scene 3D memuat sampai 14 proyek), urut dari yang paling matang. Hanya repo dengan README sungguhan, test atau rilis, dan kode milik sendiri yang dijadikan studi kasus; repo template tetap di `/work/`.
- Notes: tulisan pendek dengan fakta dari repo sendiri, EN dan ID. Draf bisa dibuka lewat URL untuk ditinjau, tapi `noindex`, tidak di sitemap, `llms.txt`, daftar, maupun header sampai pemilik menyetujuinya.
- Beranda menutup dengan **BLOCK #7 · Notes**: tiga catatan terbaru (tanggal, judul, satu kalimat) dalam daftar ledger yang sama dengan `/notes/`, sebelum outro. Tanpa latar baru; aturan Latar tetap maksimal dua per halaman.
- Setiap catatan juga terbit sebagai **RSS** (`/notes/rss.xml`, `/id/notes/rss.xml`), ditautkan dari `<head>`.
- **Gambar pratinjau per halaman** (`og:image`, 1200 × 630): studi kasus dan catatan mendapat gambarnya sendiri dengan susunan `og.jpg` (label blok, judul serif, satu baris angka atau ringkasan, `masterputra.tech`) dan screenshot proyek di kanan bila ada. Dibuat dari font situs oleh `scripts/og-images.cjs` lalu disimpan di `public/og/`; halaman tanpa gambar sendiri memakai `og.jpg`.
- About: dua kolom (teks kiri, foto sticky kanan) di desktop; satu kolom di HP dengan urutan intro, foto, sisanya.

## Gerak (R-19, R-39)

- Koreografi yang punya tujuan: scene genesis (blok menyala, rantai memanjang), chain yang di-pin, lajur Journey, filter Work. Di beranda, kartu di bawah lipatan naik saat discroll; yang sudah terlihat saat halaman dibuka tidak dianimasikan.
- Gerak otomatis lebih dari 5 detik selalu bisa dihentikan (WCAG 2.2.2): siklus "current arc" berjalan satu putaran (3 × 3 detik) lalu berhenti, berhenti sementara saat disorot atau difokus, dan berhenti saat diklik. Marquee BLOCK #4 berjalan sendiri atas pilihan pemilik (2026-11-09): pelan (satu putaran 60 detik), sedikit lebih cepat saat di-scroll (maksimal 3×), berhenti saat disorot mouse, saat di luar layar, atau lewat tombol Jeda. Nonce di baris penambangan berhenti dengan sendirinya saat hash ditemukan (sekitar 1–3 detik).
- **Teks yang bergerak (2026-12-11), dengan batas: maksimal 1–2 teks bergerak per layar, sekali saja, teks terbaca dalam 0,3 detik, paragraf, tombol, menu, dan daftar tidak pernah dianimasikan:**
  - *Angka hasil menghitung naik* dari 0 dalam ±0,8 detik saat di-scroll ke layar (statistik panel rantai saat panelnya terbuka, studi kasus, kartu `/work/`, ringkasan About). Angka yang sudah terlihat saat halaman dibuka tidak dihitung ulang, supaya tidak berkedip dari angka asli ke 0. Format asli tetap (`800+`, `1,791`, `20 Hz`, `28/h`); nomor versi, tanggal, dan teks seperti `MVP` tidak dihitung. Lebar angka tetap (`tabular-nums`) supaya tata letak tidak bergeser.
  - *Judul halaman selain beranda* naik per kata sekali saat halaman dibuka (±0,6 detik, CSS saja, mulai dari frame pertama; tidak ada kedip karena tidak menunggu JavaScript). Tidak dijalankan saat judulnya datang lewat view transition dari kartu. Ini satu-satunya pelonggaran aturan "subhalaman tenang".
  - *Penutup beranda:* kata "block"/"Blok" di "Your block is next." terdekode dari hash dan berwarna oranye, satu momen di akhir halaman.
- **Urutan genesis:** aliran partikel (penambangan) tampil sejak awal, tetapi blok #0 baru menyala dan rantai baru memanjang saat nonce ditemukan, di scene 3D maupun di rantai SVG. Teks halaman tidak pernah menunggu. Penambangan memakai SHA-256 khusus (`powFast.ts`) yang dibagi ke sampai empat worker; target tetap 5 nol heksadesimal (20 bit) dan rata-rata tercapai dalam ±0,5 detik, dengan batas 2,6 detik (2026-12-11).
- **Tiga efek baru (v2.1), dipilih karena cocok dengan identitas, bukan karena sedang tren:**
  - *Dekode hash:* label bagian (`.eyebrow`) dan ID transaksi di panel rantai berubah dari karakter heksadesimal menjadi teks, sekali saat terlihat (GSAP ScrambleText, dimuat setelah halaman siap). Teks aslinya ada di `aria-label` selama animasi.
  - *View transition:* navigasi penuh memudar silang, dan judul proyek terbang dari kartu `/work/` atau panel rantai menjadi judul halaman studi kasus (nama transisi yang sama di kedua halaman). Chrome/Edge 126+ dan Safari 18.2+; peramban lain berpindah biasa. Link ke studi kasus sengaja `<a>` biasa supaya ini terjadi.
  - *Cahaya kursor:* kartu `/work/` punya cahaya oranye yang mengikuti pointer, di dalam kartu dan di tepinya. Hanya di perangkat dengan hover; satu listener untuk semua kartu.
- `prefers-reduced-motion: reduce` mematikan semua animasi CSS dan GSAP dan tidak memuat scene 3D; penambangan tetap berjalan (itu data, bukan animasi).

## Scene 3D (versi 3)

Masalah versi 2.1, dilihat dari render-nya sendiri: blok berupa kotak hitam rata (material logam tanpa lingkungan untuk dipantulkan), bloom meluber menjadi kabut, proyek di rantai tidak terlihat wujudnya, dan di penutup rantai menabrak tombol. Versi 3 menceritakan hal yang sama dengan bahan yang terbaca:

- **Blok obsidian:** enam pelat bersudut halus dengan pantulan dari studio cahaya kecil (dirender sekali saat mulai) dan celah yang menyala. Warna celah = warna jalur kategori pertama proyek (Web3 kuning, developer biru, AI/ML hijau; genesis oranye), jadi warna di scene selalu berarti sama dengan warna di panel. Muka blok memuat nomor, nama, dan hash sungguhan.
- **Aliran heksadesimal:** tiga jalur berisi digit `0–f` yang berubah-ubah, mengalir ke blok genesis: penambangan digambar dengan datanya. Digit diredupkan di belakang judul.
- **Sambungan:** tiga untai, satu per jalur, saling melilit dari permukaan blok ke permukaan blok berikutnya, dengan denyut yang berjalan.
- **Lembar ledger:** lantai grid yang memantulkan cahaya tiap blok dan cakrawala.
- **Hologram proyek:** blok yang panelnya terbuka membuka pelatnya dan memproyeksikan *screenshot asli* proyek itu, tersusun dari sel-sel hash. Proyek tanpa screenshot tidak diberi gambar rekaan: bloknya sendiri yang naik dan membesar.
- **Saat hash ditemukan:** pilar cahaya di blok genesis dan gelombang di sepanjang grid. Sebelum itu blok genesis ada tapi padam (aturan urutan genesis tetap).
- **Penutup:** kamera berada di ujung rantai, menghadap bingkai kosong blok berikutnya: "Your block is next."
- **Ketajaman lebih dulu (2026-12-22):** di layar biasa scene digambar lebih rapat dari layarnya (1,25–2×) selama GPU sanggup; yang dikurangi pertama adalah efek (kilau, jumlah partikel, antialias), dan resolusi di bawah layar hanya di tingkat terakhir. 30 frame tajam per detik lebih baik daripada 60 yang buram. Biaya GPU diukur langsung (timer query, Chrome/Edge), jadi kualitas juga bisa *naik*; kalau di tingkat terendah masih patah-patah, gambar diamnya yang tampil. Tingkat yang sedang dipakai terlihat di perintah terminal `gpu`.
- **Bloom** hanya untuk yang memang bersinar, dinilai dari kanal warna terkuat (dengan luminans, hijau meluber dan oranye tidak pernah berkilau). Celah blok dijaga tepat di atas 1,0 supaya tepinya tetap halus; bidang putih di screenshot dan teks blok tidak berkilau. Tone mapping Neutral supaya warna jalur dan screenshot tetap benar.
- **Teks di blok:** nomor, nama, dan 18 karakter pertama hash, cukup besar untuk dibaca di layar 1366 px.
- **Tidak boleh ada layar kosong (2026-12-22):** satu piksel NaN dari sebuah GPU pernah disebarkan bloom menjadi layar hitam penuh di laptop pemilik. Shader tidak memakai `pow()` dengan basis yang bisa negatif, bloom membuang nilai tidak valid, dan scene memeriksa gambarnya sendiri tiap ±2 detik: kalau hitam murni, turun ke tingkat paling sederhana, lalu menyerahkan ke gambar diam.
- **Kamera hanya meluncur di antara tempat yang dilewati scroll.** Setelah lompatan (dari penutup ke proyek, atau saat kanvas muncul lagi setelah tertutup bagian lain) kamera langsung berada di tempat yang benar, tidak menampilkan tempat lama dulu.
- **Langit dan lantai satu gradasi (2026-12-22):** pantulan langit ada di gambar langitnya sendiri (di bawah cakrawala), bukan ditambahkan oleh lantai, supaya tidak ada garis di ujung lantai. Lantai hanya menggambar grid, genangan cahaya, dan pantulan blok.
- **Pemuatan:** screenshot dimuat satu-dua blok di depan pengunjung, tidak pernah sekaligus. Shader dikompilasi sebelum frame pertama.
- **Tanpa 3D** (`html.nogl`: tanpa GPU, memori kecil, hemat data, kurangi animasi): gambar diam hasil render scene yang sama di hero (redup sampai hash ditemukan) dan di penutup, dan screenshot proyek di samping panel. Tidak ada pengunjung yang mendapat situs versi lama.
- **Kode:** `src/scene/genesis.ts`, `src/scene/shaders.ts`. Rantai memuat sampai 14 proyek; satu proyek = 0,8 layar scroll.
- **Sampul `/work/`:** kartu studi kasus memakai screenshot pertamanya; yang belum punya memakai render bloknya (`public/images/scene/<slug>.webp`, dibuat ulang bila nomor bloknya berubah).

## Latar (versi 2.1)

Pemilik menilai beberapa bagian "hitam kosong". Penyebab terbesarnya: di perangkat yang tidak menjalankan scene 3D (tanpa GPU, mode hemat data, "kurangi animasi"), separuh hero dan separuh bagian Work benar-benar kosong. Aturannya sekarang: **setiap visual tetap tergambar; kalau efeknya ditolak, versi diamnya yang tampil** (taste-skill, "every visual renders, never an empty ground"). Semua latar diambil dari identitas ledger dan rantai, bukan dekorasi umum.

- **Gambar diam scene** (hanya saat `html.nogl`): lihat bagian Scene 3D. Menggantikan rantai SVG dan tekstur log penambangan versi 2.1; rantai SVG kecil tetap ada di bawah screenshot sebagai penunjuk posisi.
- **Lembar ledger:** grid garis rambut 96 px (4–4,5% tinta) di Journey dan di kepala setiap subhalaman (Work, About, studi kasus, CV, Sertifikat), memudar dalam ±120–280 px supaya tidak berada di belakang judul.
- **Kolam cahaya jalur:** di Journey, cahaya lembut warna jalur (13% → 0) di belakang judul tiap lajur: kuning crypto, biru developer, hijau AI.
- **Cahaya hangat:** satu sumber cahaya oranye (≤ 14%) per halaman: di kepala subhalaman,.
- **Batas:** maksimal dua latar per halaman di luar token warna, tidak bersebelahan, tidak di belakang teks yang dibaca; kontras teks tetap ≥ 4,5:1. Tanpa gradien dua warna sebagai hiasan, tanpa gerak terus-menerus. `prefers-reduced-motion` menampilkan semuanya diam.

## Dekorasi

- **Glow (R-13):** hanya di dua tempat, badge X di About dan artwork di pop-up X. Cahaya latar di bagian Latar bukan glow pada elemen antarmuka.
- **Blur (R-10):** hanya header dan latar pop-up. Panel chain dan terminal memakai latar solid.
- **Grain (R-07):** lapisan noise 5,5% di atas semua halaman, nuansa film yang mengikat scene 3D dengan halaman biasa. Satu SVG kecil, `pointer-events: none`.
- **Titik "● confirmed" di panel chain (R-31):** motif blockchain (setiap blok studi kasus adalah transaksi yang sudah terkonfirmasi). Statis, tanpa denyut dan tanpa glow.
- **Panah (R-08):** `↗` untuk link keluar situs, `⤢` untuk pop-up, `↓` untuk unduhan. Link internal tanpa panah.
- **Terminal:** bukan jendela terminal palsu; perintahnya berjalan dan menampilkan data situs.

## Keputusan (satu baris per keputusan, R-31)

| Keputusan | Alasan |
|---|---|
| Latar gelap, tanpa toggle | Scene 3D dan motif terminal butuh gelap |
| Satu aksen oranye | Satu warna untuk "ini yang bisa ditekan atau penting"; tiga warna lain sudah dipakai rantai |
| Tiga warna rantai | Identitas tiga jalur (crypto, developer, AI) dari scene sampai Journey |
| Serif + Plex Mono + Plex Sans | Editorial untuk pernyataan, ledger untuk data, sans untuk membaca |
| Label kapital di 5 tempat saja | Header ledger; selebihnya huruf biasa supaya tidak jadi tekstur template |
| Nomor blok di setiap bagian | Portofolio dibaca sebagai rantai blok |
| Blok ditambang saat membaca, bukan sebelum | Konten tampil di frame pertama; penambangan tetap sungguhan dan terlihat (v2) |
| Scene 3D hanya di GPU sungguhan, setelah idle | Perangkat lemah tidak mengunduh 520 KB dan tidak membeku (v2) |
| Angka dari sumbernya, bertanggal | Recruiter dan AI bisa memeriksa; tidak ada angka yang basi diam-diam (v2) |
| Hanya repo publik milik sendiri | Permintaan pemilik; fork bukan karya sendiri, repo privat bukan untuk publik (v2) |
| Kartu menerima data kartu saja | HTML halaman turun dari 445–600 KB ke 43–56 KB (v2) |
| Kartu studi kasus lebih besar | Yang punya tulisan lengkap harus terlihat beda dari repo biasa |
| Beranda sinematik, halaman lain tenang | Beranda memperkenalkan, halaman lain untuk dibaca |
| Gerak otomatis > 5 detik selalu bisa dihentikan | WCAG 2.2.2; arc satu putaran, marquee pelan dengan tombol Jeda (pilihan pemilik) |
| Area sentuh minimal 44 px | Diuji di 390 px; header, link, filter, avatar |
| Dua root layout (EN dan `/id/`) | `<html lang>` benar langsung dari Next.js, tanpa script tambalan |
| Glow di 2 tempat, blur di 2 tempat | Efek dipakai di tempat yang butuh perhatian, bukan di mana-mana |
| Grain 5,5% | Nuansa film yang menyatukan scene 3D dan halaman biasa |
| Rantai diam (SVG) saat 3D tidak berjalan | Tidak ada lagi separuh layar yang hitam kosong di HP dan perangkat tanpa GPU (v2.1) |
| Latar dari ledger, rantai, dan warna jalur | Latar ikut bercerita, bukan pola generik; maksimal dua per halaman (v2.1) |
| BookmarkMaster dan MediaVault jadi studi kasus | Dua proyek Rust paling matang; fakta hanya dari README publiknya (v2.1) |
| Notes sebagai draf sampai disetujui | Tulisan atas nama pemilik tidak diterbitkan tanpa ia membacanya (v2.1) |
| Uji Playwright di setiap push | 102 cek pada build yang sama dengan produksi; dua masalah nyata (h1 ganda, preload) ditemukan dengan cara ini (v2.1) |
| Dekode hash, view transition, cahaya kursor | Gerak yang menceritakan blok dan rantai; murah (tanpa library baru, ScrambleText dimuat terlambat) dan mati total dengan "kurangi animasi" (v2.1) |
| Notes di beranda, RSS, gambar pratinjau per halaman | Tulisan terbaru terlihat tanpa membuka menu; pembaca dan agregator bisa berlangganan; link yang dibagikan menunjukkan proyeknya sendiri (2026-12-11) |
| Uji juga di Firefox dan WebKit (Safari) | Uji utama tetap Chromium; dua mesin lain menjalankan uji asap (halaman, navigasi, terminal, filter, menu HP, tata letak) di CI (2026-12-11) |
| Timeline rantai dibangun saat scroll pertama | Sembilan panel membuat beranda HP turun ke skor 69 (TBT 1.020 ms); dibangun saat pengunjung mulai scroll, skor lokal kembali 83 (TBT ~325 ms). Blur pada isi panel dibuang (2026-12-11) |
| Penambangan dipercepat tanpa menurunkan target | SHA-256 tanpa biaya per-hash (4,2× per inti) dibagi ke 4 worker: rata-rata 2,2 → 0,54 detik, dan target 5 nol sekarang selalu tercapai (versi lama biasanya berhenti di batas waktu dengan 4 nol) (2026-12-11) |
| Scene 3D versi 3 | Permintaan pemilik; proyek harus terlihat, bukan disebut: tiap blok memproyeksikan screenshot aslinya (2026-12-22) |
| Kualitas menyesuaikan frame time | Laptop dengan GPU terintegrasi mendapat gambar yang lebih lembut, bukan patah-patah (2026-12-22) |
| Gambar diam dirender dari scene | Perangkat tanpa GPU melihat situs yang sama, bukan versi lama (2026-12-22) |
| MasterMint di blok #2 | Paling mewakili "Web3 developer": Rust, multi-chain, dan agen AI dalam satu proyek yang sudah dirilis (2026-12-22) |
