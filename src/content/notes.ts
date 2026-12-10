import type { L10n } from './types'

/**
 * Short articles. A note with `draft: true` is built and reachable by its URL so the owner can review it,
 * but it is noindex, left out of the sitemap, llms.txt, the /notes/ list and the header until approved.
 * Every figure comes from the project's own repository or case study; nothing here is estimated.
 */
export type Note = {
  slug: string
  date: string
  draft: boolean
  title: L10n
  description: L10n
  tags: string[]
  /** Markdown */
  body: L10n
}

export const NOTES: Note[] = [
  {
    slug: 'model-said-88-won-68',
    date: '2026-12-10',
    draft: true,
    tags: ['machine learning', 'calibration', 'Polymarket'],
    title: {
      en: 'My model said 88%. It won 68%.',
      id: 'Model saya bilang 88%. Kenyataannya menang 68%.',
    },
    description: {
      en: 'What a Polymarket trading bot taught me about calibration: why a model with 78% accuracy lost to the market price, and what fixed it.',
      id: 'Pelajaran kalibrasi dari bot trading Polymarket: kenapa model dengan akurasi 78% kalah dari harga pasar, dan apa yang memperbaikinya.',
    },
    body: {
      en: `I built a bot that trades Polymarket’s 15-minute “Bitcoin up or down” markets. Its first model looked excellent on paper: 78% test accuracy and an AUC of 0.87. Live, when it said it was 88% sure, it won 68% of the time.

## Accuracy was the wrong number

A trading model does not need to be right often. It needs to know *how* right it is, because the price you pay already contains the market’s own estimate. Buying a token at 60 cents is a bet that the true probability is above 60%, plus fees. A model that says 88% when the truth is 68% keeps buying things that are only fairly priced.

The number that answers this is the Brier score, compared with the market price at the same instant. On that test the first model lost: 0.147 against 0.143 for the market’s own price. It was accurate, and still worse than simply trusting the price.

## Where the overconfidence came from

The training data was built by a script that re-implemented every indicator by hand, separately from the live bot. That copy had three quiet differences:

- a 60-second look-ahead: it read a candle’s close but stamped it with the candle’s open time;
- a fake “price to beat”, taken from fifteen candles earlier instead of the real window open;
- market prices from the window open, while the live bot sees current prices.

Each one made the past look more predictable than the present.

## What fixed it

- **One feature builder.** Training rows and live features now go through the same function. A model and the code that feeds it ship as a pair, with a version number.
- **A gate against the market.** A new model is deployed only if its Brier score beats the same-instant market price on data it has not seen.
- **Calibration.** The replacement model is less sharp but honest: where it claims 71%, it wins about 68%.
- **Shrinking toward the market.** Bet size uses the price plus half of the model’s disagreement with it. Over 438 paper trades, the edge the first model claimed was 24 percentage points; the edge it realised was 4.3.
- **The real fee.** Polymarket charges takers \`shares × 0.07 × p × (1 − p)\` per fill, win or lose. At a 60-cent entry, breakeven is 61.68%, not 60%.

## The lesson

A high win rate is easy to buy: pay more for favourites. What matters is the margin over breakeven, measured against the market price, on data the model has not seen. Everything else is a nice-looking chart.

The bot, its model registry and its research notes are on [GitHub](https://github.com/masterputra169/polymarket-btc-15-minutes), and the [case study](/work/polymarket-btc-15-minutes/) has the current numbers.`,
      id: `Saya membuat bot yang trading di market 15 menit “Bitcoin naik atau turun” di Polymarket. Model pertamanya terlihat sangat bagus di atas kertas: akurasi uji 78% dan AUC 0,87. Saat berjalan sungguhan, setiap kali model itu bilang 88% yakin, ia hanya menang 68% dari waktu.

## Akurasi adalah angka yang salah

Model trading tidak perlu sering benar. Ia perlu tahu *seberapa* benar dirinya, karena harga yang kita bayar sudah berisi perkiraan pasar sendiri. Membeli token di harga 60 sen berarti bertaruh bahwa peluang sebenarnya di atas 60%, ditambah fee. Model yang bilang 88% padahal kenyataannya 68% akan terus membeli sesuatu yang harganya sebenarnya sudah wajar.

Angka yang menjawab ini adalah Brier score, dibandingkan dengan harga pasar di detik yang sama. Di uji itu model pertama kalah: 0,147 melawan 0,143 untuk harga pasar. Model itu akurat, tapi tetap lebih buruk daripada sekadar memercayai harga.

## Dari mana rasa terlalu yakin itu datang

Data latih dibuat oleh skrip yang menulis ulang setiap indikator secara manual, terpisah dari bot live. Salinan itu punya tiga perbedaan yang tidak terlihat:

- *look-ahead* 60 detik: skrip membaca harga penutupan candle tapi mencatatnya di waktu pembukaan candle;
- “price to beat” palsu, diambil dari lima belas candle sebelumnya, bukan dari pembukaan window yang sebenarnya;
- harga pasar dari pembukaan window, padahal bot live melihat harga saat itu.

Masing-masing membuat masa lalu tampak lebih mudah ditebak daripada masa kini.

## Yang memperbaikinya

- **Satu pembuat fitur.** Baris data latih dan fitur live sekarang lewat fungsi yang sama. Model dan kode yang memberinya input dirilis berpasangan, dengan nomor versi.
- **Gerbang terhadap pasar.** Model baru hanya di-deploy kalau Brier score-nya mengalahkan harga pasar di detik yang sama, pada data yang belum pernah dilihatnya.
- **Kalibrasi.** Model penggantinya kurang tajam tapi jujur: saat ia mengklaim 71%, ia menang sekitar 68%.
- **Menarik ke arah pasar.** Ukuran taruhan memakai harga ditambah separuh selisih pendapat model terhadapnya. Dalam 438 trade simulasi, edge yang diklaim model pertama 24 poin persentase; yang benar-benar terwujud 4,3.
- **Fee yang sebenarnya.** Polymarket menarik fee dari taker sebesar \`shares × 0,07 × p × (1 − p)\` per fill, menang atau kalah. Di harga masuk 60 sen, titik impasnya 61,68%, bukan 60%.

## Pelajarannya

Win rate tinggi itu mudah dibeli: bayar lebih mahal untuk pilihan favorit. Yang penting adalah margin di atas titik impas, diukur terhadap harga pasar, pada data yang belum dilihat model. Sisanya hanya grafik yang enak dipandang.

Bot, registri model, dan catatan risetnya ada di [GitHub](https://github.com/masterputra169/polymarket-btc-15-minutes), dan [studi kasusnya](/id/work/polymarket-btc-15-minutes/) memuat angka terbaru.`,
    },
  },
  {
    slug: 'usdc-to-qris-indonesia',
    date: '2026-12-10',
    draft: true,
    tags: ['Web3', 'Solana', 'payments', 'Indonesia'],
    title: {
      en: 'Why paying a QRIS merchant with USDC is hard in Indonesia',
      id: 'Kenapa membayar merchant QRIS dengan USDC sulit di Indonesia',
    },
    description: {
      en: 'Notes from dollarkilat, a hackathon MVP: turning USDC into a QRIS payment is the easy part. Licensing decides what can actually ship.',
      id: 'Catatan dari dollarkilat, MVP hackathon: mengubah USDC jadi pembayaran QRIS itu bagian yang mudah. Perizinan yang menentukan apa yang bisa dirilis.',
    },
    body: {
      en: `Indonesian freelancers increasingly get paid in USDC, while daily life runs on QRIS, Bank Indonesia’s national QR payment standard. For Superteam Indonesia’s National Campus Hackathon, which also required every team to submit to Colosseum Frontier 2026, my team built [dollarkilat](/work/dollarkilat/) to connect the two.

## The easy part: the code

The app is a mobile web app (PWA) on Solana:

- an embedded wallet created from an email sign-up, so there is no seed phrase and no wallet to install;
- USDC received on Solana, where transfers settle in seconds for a fraction of a cent;
- a QRIS flow that converts USDC to rupiah at the moment of payment.

All of it is open source under the MIT license and runs on Solana devnet, the test network.

## The hard part: the rules

Payments inside Indonesia have to be made in rupiah; the Currency Law (No. 7 of 2011) requires it. Crypto assets themselves are supervised by OJK. Paying a QRIS merchant on someone’s behalf is a payment service, which in Indonesia requires a payment service provider (PJP) licence from Bank Indonesia, or a partnership with a company that holds one.

Getting those licences is a long process with capital, compliance and audit requirements. A student hackathon team could not realistically complete it, and pretending otherwise would have been the wrong demo.

## What we shipped instead

So the MVP does not use any OJK, Bank Indonesia or PJP licence or service, and it does not move real money. It shows the experience end to end on devnet and is honest about the gap: what is built, and what a licensed partner would have to provide.

## What I took from it

In payments, the blockchain is rarely the bottleneck. The rail that touches real money, and the licence to operate it, decides what can launch. Taking dollarkilat to mainnet with real QRIS payouts would mean partnering with a licensed PJP first, and building the product around that partner’s rules.`,
      id: `Freelancer Indonesia makin sering dibayar dalam USDC, sementara kehidupan sehari-hari berjalan dengan QRIS, standar pembayaran QR nasional dari Bank Indonesia. Untuk National Campus Hackathon dari Superteam Indonesia, yang juga mewajibkan setiap tim submit ke Colosseum Frontier 2026, tim saya membuat [dollarkilat](/id/work/dollarkilat/) untuk menghubungkan keduanya.

## Bagian yang mudah: kodenya

Aplikasinya berupa aplikasi web mobile (PWA) di Solana:

- wallet yang dibuat otomatis dari pendaftaran email, jadi tanpa seed phrase dan tanpa perlu install wallet;
- USDC diterima di Solana, tempat transfer selesai dalam hitungan detik dengan biaya sangat kecil;
- alur QRIS yang mengonversi USDC ke rupiah saat pembayaran.

Semuanya open source dengan lisensi MIT dan berjalan di Solana devnet, jaringan uji.

## Bagian yang sulit: aturannya

Pembayaran di Indonesia wajib memakai rupiah; Undang-Undang Mata Uang (No. 7 Tahun 2011) mengharuskannya. Aset kripto sendiri diawasi OJK. Membayar merchant QRIS atas nama orang lain termasuk jasa pembayaran, yang di Indonesia butuh izin penyedia jasa pembayaran (PJP) dari Bank Indonesia, atau kerja sama dengan perusahaan yang memegang izin itu.

Mendapatkan izin tersebut adalah proses panjang dengan syarat modal, kepatuhan, dan audit. Secara realistis tim hackathon mahasiswa tidak bisa menyelesaikannya, dan berpura-pura sebaliknya akan jadi demo yang salah.

## Yang kami rilis

Karena itu MVP-nya tidak memakai izin maupun layanan OJK, Bank Indonesia, atau PJP, dan tidak memindahkan uang sungguhan. Aplikasinya menunjukkan pengalaman pengguna dari awal sampai akhir di devnet dan jujur soal celahnya: apa yang sudah dibangun, dan apa yang harus disediakan mitra berizin.

## Yang saya pelajari

Dalam pembayaran, blockchain jarang menjadi hambatannya. Jalur yang menyentuh uang sungguhan, dan izin untuk menjalankannya, yang menentukan apa yang bisa diluncurkan. Membawa dollarkilat ke mainnet dengan pembayaran QRIS sungguhan berarti bekerja sama dulu dengan PJP berizin, lalu membangun produknya mengikuti aturan mitra itu.`,
    },
  },
  {
    slug: 'media-downloader-without-ffmpeg',
    date: '2026-12-10',
    draft: true,
    tags: ['Rust', 'desktop', 'video', 'security'],
    title: {
      en: 'A media downloader without FFmpeg: notes from MediaVault',
      id: 'Downloader media tanpa FFmpeg: catatan dari MediaVault',
    },
    description: {
      en: 'How MediaVault downloads and plays video from seven platforms as one Rust program: its own MP4 muxer, ranged streaming and an SSRF-safe resolver.',
      id: 'Cara MediaVault mengunduh dan memutar video dari tujuh platform dalam satu program Rust: muxer MP4 sendiri, streaming bertahap, dan resolver aman SSRF.',
    },
    body: {
      en: `Most desktop downloaders are a browser shell around yt-dlp, FFmpeg and a Python or Node runtime. That works, but it means 100 to 250 MB to install, several tools to keep updated, and a lot of memory for a window that mostly waits. [MediaVault](/work/mediavault/) does the same job as one compiled Rust program: its Windows installer is about 6.3 MiB.

## Muxing MP4 without FFmpeg

Platforms often serve video and audio as separate streams. Joining them is usually FFmpeg’s job. MediaVault has its own ISO-BMFF engine instead: it reads both plain and fragmented (DASH) MP4, joins H.264 video and AAC audio into a fast-start MP4 that phones, editors and messaging apps accept, extracts audio losslessly to M4A or to 16-bit WAV, and probes a file’s resolution, codecs and length in under a millisecond.

## Downloading at full speed

YouTube slows down a single long request to roughly playback speed. MediaVault asks for the file in 4 MiB ranges instead, so a download is not held to the length of the video.

## Playing it back without stutter

The built-in preview plays video through Windows Media Foundation and gives audio its own thread with a small buffer. When decoding a video frame takes a moment, the sound keeps going. Frames are scaled to 854 px and capped at 30 fps, and the interface does not repaint while it is idle.

## A downloader is also an attack surface

An app that fetches whatever URL is pasted into it can be pointed at the user’s own network. Every request goes through a per-platform allowlist and a resolver that refuses loopback, private, CGNAT, link-local and other non-public addresses at connect time, which also blocks DNS rebinding. Save paths are checked the same way: no network shares, path traversal, symlinks or system folders.

## Shipping it

Every release is built in public GitHub Actions and published with SHA-256 checksums. Without a paid code-signing certificate, Windows SmartScreen still warns on first run; the checksums are how a user can verify the file instead. The same media engine now runs inside [BookmarkMaster](/work/bookmarkmaster/).`,
      id: `Kebanyakan downloader desktop berupa shell browser yang membungkus yt-dlp, FFmpeg, dan runtime Python atau Node. Cara itu berhasil, tapi berarti 100 sampai 250 MB untuk diinstal, beberapa tool yang harus terus diperbarui, dan banyak memori untuk jendela yang sebagian besar hanya menunggu. [MediaVault](/id/work/mediavault/) melakukan pekerjaan yang sama sebagai satu program Rust yang dikompilasi: installer Windows-nya sekitar 6,3 MiB.

## Muxing MP4 tanpa FFmpeg

Platform sering menyajikan video dan audio sebagai stream terpisah. Menggabungkannya biasanya tugas FFmpeg. MediaVault punya engine ISO-BMFF sendiri: ia membaca MP4 biasa maupun yang terfragmentasi (DASH), menggabungkan video H.264 dan audio AAC menjadi MP4 fast-start yang diterima HP, editor video, dan aplikasi chat, mengekstrak audio tanpa kehilangan kualitas ke M4A atau ke WAV 16-bit, dan membaca resolusi, codec, serta durasi file dalam kurang dari satu milidetik.

## Mengunduh dengan kecepatan penuh

YouTube memperlambat satu request panjang sampai kira-kira secepat pemutaran video. MediaVault meminta file dalam potongan 4 MiB, sehingga unduhan tidak tertahan selama durasi videonya.

## Memutar tanpa tersendat

Preview bawaan memutar video lewat Windows Media Foundation dan memberi audio thread sendiri dengan buffer kecil. Saat mendekode satu frame video butuh waktu, suaranya tetap berjalan. Frame diskalakan ke 854 px dan dibatasi 30 fps, dan antarmukanya tidak menggambar ulang saat diam.

## Downloader juga celah serangan

Aplikasi yang mengambil URL apa pun yang ditempel bisa diarahkan ke jaringan internal penggunanya sendiri. Setiap request melewati allowlist per platform dan resolver yang menolak alamat loopback, privat, CGNAT, link-local, dan alamat non-publik lain saat koneksi dibuat, yang juga mencegah DNS rebinding. Folder tujuan diperiksa dengan cara yang sama: tanpa network share, path traversal, symlink, atau folder sistem.

## Merilisnya

Setiap rilis di-build di GitHub Actions publik dan diterbitkan dengan checksum SHA-256. Tanpa sertifikat code-signing berbayar, Windows SmartScreen tetap memberi peringatan saat pertama kali dijalankan; checksum itulah cara pengguna memverifikasi file-nya. Engine media yang sama kini juga berjalan di dalam [BookmarkMaster](/id/work/bookmarkmaster/).`,
    },
  },
]

export const publishedNotes = () => NOTES.filter((n) => !n.draft).sort((a, b) => b.date.localeCompare(a.date))
export const getNote = (slug: string) => NOTES.find((n) => n.slug === slug)
