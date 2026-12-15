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
    slug: 'price-to-beat-twap',
    date: '2026-12-15',
    draft: false,
    tags: ['trading bots', 'market data', 'Polymarket'],
    title: {
      en: 'The price to beat was a TWAP. My bot was reading spot.',
      id: 'Harga acuannya TWAP. Bot saya membaca harga spot.',
    },
    description: {
      en: 'How my Polymarket bot compared BTC with the wrong starting price while its health check said 99.5% exact, and how it reads the right tick now.',
      id: 'Bagaimana bot Polymarket saya membandingkan BTC dengan harga awal yang salah padahal cek kesehatannya bilang 99,5% tepat, dan cara bot membaca tick yang benar sekarang.',
    },
    body: {
      en: `Every 15 minutes Polymarket opens a market on one question: will Bitcoin be higher at the end of the window than at the start? The starting price is called the price to beat, and everything my [Polymarket bot](/work/polymarket-btc-15-minutes/) decides depends on it. Is BTC ahead or behind right now, and by how much? For weeks the bot answered that question against the wrong number.

## What the market actually settles on

The bot took the Chainlink spot price at the moment the window opened. The market does not use spot. Its configuration reads \`btc-15m-twap-60\`, and its resolution source is Chainlink's BTC/USD 60-second TWAP stream (a time-weighted average of the last 60 seconds). The price to beat is the TWAP value stamped at the window's first second, which is also the previous window's final price: that held for 129 of 129 markets I checked.

## How far off it was

Until 25 September 2026 the bot used the spot capture. Compared with the real price to beat:

- 0 of 130 markets matched exactly;
- the median gap was $9.28, the largest $94;
- 7 of 129 outcomes would have flipped.

On a market that is decided by a few dollars, that is not rounding.

## Why the health check did not catch it

The bot had a health number for the price to beat, and it said 99.5% exact. It counted which source each price came from, and the source labelled "exact" was the one in use. The label was right about the source and wrong about the value.

So the check now compares values, not labels. After each market closes, the bot fetches the price to beat Polymarket publishes a minute or two later and records whether its own matched.

## Reading the right tick

- **Timestamps, not arrival.** The bot subscribes to the 60-second TWAP on its own socket and stores every tick by the timestamp Chainlink put on it (whole seconds, delivered about a second later), then reads the tick stamped at the window's first second.
- **The stream has traps.** The subscription filter must be exactly \`{"symbol":"btc/usd"}\`: with one extra space the server replays history and then goes silent. About 3% of seconds never arrive live, so a reconnect replays the last ~60 seconds. The socket can also stall while it looks open, so it is judged on ticks, not on the connection.
- **A backup that has its own trap.** If the tick is missing, the bot asks Polymarket's crypto-price API with \`twapEnabled=true&twapLookbackSeconds=60\`. Without those two parameters the same endpoint returns spot.
- **No exact price, no trade.** After five minutes without an exact price to beat, the bot skips the market.
- **Compare like with like.** BTC is compared with the price to beat through Chainlink, never raw Binance: Binance ran $23.76 above Chainlink, the median over 116,000 recorded snapshots.

In October the TWAP feed moved to Polymarket's authenticated live feed. The first market after the switch had its exact price to beat 1.8 seconds after it opened.

## The lesson

Anything that needs "the price at second T" has to read the value stamped T, not the latest value received. And a health check is only as good as what it compares: a label can look perfect while the number behind it is wrong.`,
      id: `Setiap 15 menit Polymarket membuka market dengan satu pertanyaan: apakah harga Bitcoin di akhir jendela lebih tinggi daripada di awal? Harga awal itu disebut *price to beat* (harga acuan), dan semua keputusan [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya bergantung padanya. Apakah BTC sedang di atas atau di bawah, dan seberapa jauh? Selama berminggu-minggu bot menjawab pertanyaan itu dengan angka yang salah.

## Apa yang sebenarnya dipakai market

Bot mengambil harga spot Chainlink saat jendela dibuka. Market tidak memakai spot. Konfigurasinya tertulis \`btc-15m-twap-60\`, dan sumber penyelesaiannya adalah stream TWAP 60 detik BTC/USD dari Chainlink (rata-rata tertimbang waktu dari 60 detik terakhir). Harga acuannya adalah nilai TWAP yang dicap pada detik pertama jendela, yang sama dengan harga akhir jendela sebelumnya: berlaku untuk 129 dari 129 market yang saya cek.

## Seberapa jauh melesetnya

Sampai 25 September 2026 bot memakai harga spot. Dibanding harga acuan yang sebenarnya:

- 0 dari 130 market cocok persis;
- selisih median $9,28, paling besar $94;
- 7 dari 129 hasil akan terbalik.

Di market yang ditentukan oleh selisih beberapa dolar, itu bukan sekadar pembulatan.

## Kenapa cek kesehatannya tidak menangkapnya

Bot punya angka kesehatan untuk harga acuan, dan angkanya 99,5% tepat. Angka itu menghitung dari sumber mana setiap harga berasal, dan sumber berlabel "tepat" memang yang dipakai. Labelnya benar soal sumber, tapi salah soal nilainya.

Jadi sekarang yang dibandingkan adalah nilainya, bukan labelnya. Setelah setiap market ditutup, bot mengambil harga acuan yang dipublikasikan Polymarket satu atau dua menit kemudian, lalu mencatat apakah harga miliknya cocok.

## Membaca tick yang benar

- **Cap waktu, bukan waktu tiba.** Bot berlangganan TWAP 60 detik lewat socket tersendiri dan menyimpan setiap tick menurut cap waktu dari Chainlink (detik bulat, tiba sekitar satu detik kemudian), lalu membaca tick yang dicap pada detik pertama jendela.
- **Stream-nya punya jebakan.** Filter langganan harus persis \`{"symbol":"btc/usd"}\`: kelebihan satu spasi saja membuat server memutar ulang riwayat lalu diam. Sekitar 3% detik tidak pernah tiba secara live, jadi saat tersambung ulang bot memutar ulang ~60 detik terakhir. Socket juga bisa macet walau terlihat terbuka, jadi kesehatannya dinilai dari tick, bukan dari koneksi.
- **Cadangan yang juga punya jebakan.** Kalau tick-nya hilang, bot bertanya ke API crypto-price Polymarket dengan \`twapEnabled=true&twapLookbackSeconds=60\`. Tanpa dua parameter itu, endpoint yang sama mengembalikan harga spot.
- **Tanpa harga tepat, tidak trading.** Kalau lima menit berlalu tanpa harga acuan yang tepat, bot melewatkan market itu.
- **Bandingkan yang sejenis.** BTC dibandingkan dengan harga acuan lewat Chainlink, tidak pernah Binance mentah: harga Binance rata-rata $23,76 di atas Chainlink, median dari 116.000 snapshot yang terekam.

Pada bulan Oktober feed TWAP pindah ke feed live Polymarket yang terautentikasi. Market pertama setelah peralihan mendapat harga acuan yang tepat 1,8 detik setelah dibuka.

## Pelajarannya

Apa pun yang butuh "harga pada detik T" harus membaca nilai yang dicap T, bukan nilai terakhir yang diterima. Dan cek kesehatan hanya sebaik apa yang dibandingkannya: label bisa terlihat sempurna padahal angka di baliknya salah.`,
    },
  },
  {
    slug: 'bot-archives-itself',
    date: '2026-12-15',
    draft: false,
    tags: ['trading bots', 'evaluation', 'Polymarket'],
    title: {
      en: 'Why my trading bot archives itself whenever I change it',
      id: 'Kenapa bot trading saya mengarsipkan dirinya setiap kali saya mengubahnya',
    },
    description: {
      en: 'A track record belongs to one configuration. How the Polymarket bot fingerprints its strategy and starts a clean $100 paper run after every change.',
      id: 'Catatan hasil milik satu konfigurasi. Cara bot Polymarket memberi sidik jari pada strateginya dan memulai run simulasi $100 yang bersih setelah setiap perubahan.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) is tuned while it runs: a confidence floor, a price cap, the hours it may trade. For a long time every trade went into one journal, so the win rate and the equity curve were a blend of several strategies. When the numbers looked good, I could not say which setting had earned them.

## A record belongs to a configuration

Since 13 December the bot keeps a fingerprint of its strategy: a SHA-256 hash of everything that changes which trades it takes. That is the active model, the per-model profile overrides, and the strategy, filter and sizing settings. Operational settings such as ports, tokens and the log level are left out, because they change nothing about a trade.

When the fingerprint changes, at start-up or live when a profile is saved, reset or the model is switched, the bot:

1. moves the previous run’s trade journal, state, audit trail, feedback and signal statistics into a read-only \`archive_<date>_cfg_<hash>\` folder, with the exact settings that changed;
2. starts a new paper run at $100 with zero trades, so the win rate, profit factor, equity curve and Monte Carlo describe only the new strategy.

## The guards

It only ever does this in dry run, never with real money. It waits while a position or a resting limit order is open. And a run with no trades is not archived: its fingerprint is simply updated, so a burst of changes does not fill the disk with empty folders.

## Where it showed its worth

On 15 December the Bitcoin bot had taken no trades for a day and a half after its reset, because its volatility cap no longer fit the market. I changed its settings several times that day. One change came from replaying the previous 122-trade run: entries at 62 cents or less with model confidence of at least 35% would have gone 8 wins and 1 loss. That is an in-sample number, chosen on the same data it describes. The archive is what keeps it honest: the new settings start from $100 with no history, and they have to earn their own record.

## The lesson

Compare strategies on their own runs, not on a journal they share. Every archived run, for Bitcoin, Ether and Solana, can be opened on the [public study portal](https://poly15-study.dollarkilat.xyz).`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya disetel sambil berjalan: batas keyakinan, batas harga, jam boleh trading. Lama sekali setiap trade masuk ke satu jurnal, jadi win rate dan kurva ekuitasnya adalah campuran beberapa strategi. Saat angkanya terlihat bagus, saya tidak bisa bilang pengaturan mana yang menghasilkannya.

## Catatan hasil milik satu konfigurasi

Sejak 13 Desember bot menyimpan sidik jari strateginya: hash SHA-256 dari semua hal yang mengubah trade mana yang diambil. Itu mencakup model aktif, pengaturan khusus per model, serta pengaturan strategi, filter, dan ukuran taruhan. Pengaturan operasional seperti port, token, dan level log tidak ikut, karena tidak mengubah apa pun pada sebuah trade.

Saat sidik jarinya berubah, ketika bot dinyalakan atau saat berjalan ketika profil disimpan, direset, atau modelnya diganti, bot akan:

1. memindahkan jurnal trade, state, jejak audit, umpan balik, dan statistik sinyal dari run sebelumnya ke folder baca-saja \`archive_<tanggal>_cfg_<hash>\`, lengkap dengan pengaturan apa saja yang berubah;
2. memulai run simulasi baru dari $100 dengan nol trade, sehingga win rate, profit factor, kurva ekuitas, dan Monte Carlo hanya menggambarkan strategi yang baru.

## Pengamannya

Ini hanya terjadi di dry run, tidak pernah dengan uang sungguhan. Bot menunggu selama masih ada posisi atau limit order yang terbuka. Dan run yang belum punya trade tidak diarsipkan: sidik jarinya cukup diperbarui, sehingga perubahan beruntun tidak memenuhi disk dengan folder kosong.

## Saat manfaatnya terlihat

Pada 15 Desember bot Bitcoin tidak mengambil satu trade pun selama satu setengah hari setelah direset, karena batas volatilitasnya sudah tidak cocok dengan pasar. Hari itu saya mengubah pengaturannya beberapa kali. Salah satu perubahan berasal dari memutar ulang run sebelumnya yang berisi 122 trade: entri di harga 62 sen atau kurang dengan keyakinan model minimal 35% akan menghasilkan 8 menang dan 1 kalah. Itu angka in-sample, dipilih dari data yang sama dengan yang diukurnya. Arsip inilah yang menjaganya tetap jujur: pengaturan baru mulai dari $100 tanpa riwayat, dan harus membuktikan catatan hasilnya sendiri.

## Pelajarannya

Bandingkan strategi dari run-nya masing-masing, bukan dari jurnal yang dipakai bersama. Setiap run yang diarsipkan, untuk Bitcoin, Ether, dan Solana, bisa dibuka di [portal riset publik](https://poly15-study.dollarkilat.xyz).`,
    },
  },
  {
    slug: 'model-said-88-won-68',
    date: '2026-12-10',
    draft: false,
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
      en: `I built a bot that trades Polymarket’s 15-minute “Bitcoin up or down” markets. One of its earlier models looked excellent on paper: 78% test accuracy and an AUC of 0.87. On live markets, in paper trading, it was 88% sure on average about the trades it took. Those trades won 68% of the time.

## Accuracy was the wrong number

A trading model does not need to be right often. It needs to know *how* right it is, because the price you pay already contains the market’s own estimate. Buying a token at 60 cents is a bet that the true probability is above 60%, plus fees. A model that says 88% when the truth is 68% keeps buying things that are only fairly priced.

The number that answers this is the Brier score, compared with the market price at the same instant. On that test the model lost: 0.147 against 0.143 for the market’s own price. It was accurate, and still worse than simply trusting the price.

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
- **Shrinking toward the market.** Bet size uses the price plus half of the model’s disagreement with it. Over 438 paper trades, the edge the old model claimed was 24 percentage points; the edge it realised was 4.3.
- **The real fee.** Polymarket charges takers \`shares × 0.07 × p × (1 − p)\` per fill, win or lose. At a 60-cent entry, breakeven is 61.68%, not 60%.

## What it still cannot do

Measured later against fresh, per-second trade prices, even the new model does not beat the market price, in any month, including the months it was trained on. What it has is disagreement that pays: in an out-of-sample backtest on those fresh prices, the bot’s entry rule made money on both UP and DOWN trades. That is a smaller claim than “76% accurate”, and a truer one.

## The lesson

A high win rate is easy to buy: pay more for favourites. What matters is the margin over breakeven, measured against the market price, on data the model has not seen. Everything else is a nice-looking chart.

The bot, its model registry and its research notes are on [GitHub](https://github.com/masterputra169/polymarket-btc-15-minutes), and the [case study](/work/polymarket-btc-15-minutes/) has the current numbers.`,
      id: `Saya membuat bot yang trading di market 15 menit “Bitcoin naik atau turun” di Polymarket. Salah satu model awalnya terlihat sangat bagus di atas kertas: akurasi uji 78% dan AUC 0,87. Di market sungguhan, dalam trading simulasi, rata-rata keyakinannya 88% untuk trade yang ia ambil. Trade-trade itu menang 68% dari waktu.

## Akurasi adalah angka yang salah

Model trading tidak perlu sering benar. Ia perlu tahu *seberapa* benar dirinya, karena harga yang kita bayar sudah berisi perkiraan pasar sendiri. Membeli token di harga 60 sen berarti bertaruh bahwa peluang sebenarnya di atas 60%, ditambah fee. Model yang bilang 88% padahal kenyataannya 68% akan terus membeli sesuatu yang harganya sebenarnya sudah wajar.

Angka yang menjawab ini adalah Brier score, dibandingkan dengan harga pasar di detik yang sama. Di uji itu model tersebut kalah: 0,147 melawan 0,143 untuk harga pasar. Model itu akurat, tapi tetap lebih buruk daripada sekadar memercayai harga.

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
- **Menarik ke arah pasar.** Ukuran taruhan memakai harga ditambah separuh selisih pendapat model terhadapnya. Dalam 438 trade simulasi, edge yang diklaim model lama 24 poin persentase; yang benar-benar terwujud 4,3.
- **Fee yang sebenarnya.** Polymarket menarik fee dari taker sebesar \`shares × 0,07 × p × (1 − p)\` per fill, menang atau kalah. Di harga masuk 60 sen, titik impasnya 61,68%, bukan 60%.

## Yang masih belum bisa

Saat diukur belakangan terhadap harga transaksi per detik yang segar, model baru pun tidak mengalahkan harga pasar, di bulan mana pun, termasuk bulan-bulan yang dipakai untuk melatihnya. Yang ia punya adalah perbedaan pendapat yang menghasilkan: dalam backtest out-of-sample dengan harga segar itu, aturan masuk bot tetap untung baik di trade UP maupun DOWN. Klaim itu lebih kecil daripada “akurasi 76%”, dan lebih jujur.

## Pelajarannya

Win rate tinggi itu mudah dibeli: bayar lebih mahal untuk pilihan favorit. Yang penting adalah margin di atas titik impas, diukur terhadap harga pasar, pada data yang belum dilihat model. Sisanya hanya grafik yang enak dipandang.

Bot, registri model, dan catatan risetnya ada di [GitHub](https://github.com/masterputra169/polymarket-btc-15-minutes), dan [studi kasusnya](/id/work/polymarket-btc-15-minutes/) memuat angka terbaru.`,
    },
  },
  {
    slug: 'usdc-to-qris-indonesia',
    date: '2026-12-10',
    draft: false,
    tags: ['Web3', 'Solana', 'payments', 'QRIS', 'Indonesia'],
    title: {
      en: 'Why paying a QRIS merchant with USDC is hard in Indonesia',
      id: 'Kenapa membayar merchant QRIS dengan USDC sulit di Indonesia',
    },
    description: {
      en: 'Notes from dollarkilat, a 14-day hackathon MVP: turning USDC into a QRIS payment is the easy part. Licensing decides what can actually ship.',
      id: 'Catatan dari dollarkilat, MVP hackathon 14 hari: mengubah USDC jadi pembayaran QRIS itu bagian mudahnya. Perizinan yang menentukan apa yang bisa dirilis.',
    },
    body: {
      en: `Indonesian freelancers increasingly get paid in USDC, while daily life runs on QRIS, Bank Indonesia’s national QR payment standard. Spending that USDC usually takes four steps: send it to an exchange, sell it for rupiah at a 0.5–1.5% spread, withdraw to a bank, then scan QRIS with the bank app. For Superteam Indonesia’s National Campus Hackathon, which also required every team to submit to Colosseum Frontier 2026, a teammate from another university and I built [dollarkilat](/work/dollarkilat/) in 14 days to make it one tap.

## The easy part: the code

dollarkilat is a mobile web app (PWA) on Solana:

- signing up with email creates a non-custodial Solana wallet through Privy, so there is no seed phrase and no wallet to install;
- the app pays the SOL network fee for every transaction, so users never need SOL;
- a QRIS code is scanned or pasted and decoded in the browser, and the USDC-to-rupiah rate comes from CoinGecko;
- the USDC settles on Solana in about 400 ms, and the rupiah side goes to a payment service provider through an adapter connected to Flip Bisnis in sandbox mode.

It is open source under the MIT license and runs on Solana devnet, the test network.

## The hard part: the rules

- **Rupiah only.** Article 21 of the Currency Law (No. 7 of 2011) requires rupiah for payments in Indonesia. The user can hold USDC, but the merchant has to receive rupiah.
- **Crypto is supervised by OJK.** Oversight of crypto assets moved from Bappebti to OJK on 10 January 2025.
- **Paying a merchant is a payment service.** Under Bank Indonesia’s rules (PBI 23/6/PBI/2021), whoever provides it needs a payment service provider (PJP) licence, and processing QRIS transactions needs Bank Indonesia’s approval as well. The alternative is to work through a company that already has both.

That is a long licensing process with the regulator, not something a two-student team can finish during a hackathon.

## What we shipped

So dollarkilat holds no OJK or Bank Indonesia licence and has no production PJP account. The rupiah leg runs only against Flip Bisnis’s sandbox, a test environment, and no real money moves. What it does show is the whole experience end to end, on devnet, and an honest list of what is missing.

## What it would take

The project’s README lists what has to come before mainnet: Flip Bisnis’s production certification for real QRIS payouts, and a multi-signature treasury, because a single key is fine for test money but not for real money. In payments, the blockchain is rarely the bottleneck. The rail that touches real money, and the licence to run it, decides what can launch.`,
      id: `Freelancer Indonesia makin sering dibayar dalam USDC, sementara kehidupan sehari-hari berjalan dengan QRIS, standar pembayaran QR nasional dari Bank Indonesia. Membelanjakan USDC itu biasanya butuh empat langkah: kirim ke exchange, jual ke rupiah dengan spread 0,5–1,5%, tarik ke bank, lalu scan QRIS dengan aplikasi bank. Untuk National Campus Hackathon dari Superteam Indonesia, yang juga mewajibkan setiap tim submit ke Colosseum Frontier 2026, saya dan satu rekan dari universitas lain membangun [dollarkilat](/id/work/dollarkilat/) dalam 14 hari untuk membuatnya cukup satu ketukan.

## Bagian yang mudah: kodenya

dollarkilat adalah aplikasi web mobile (PWA) di Solana:

- daftar dengan email langsung membuat wallet Solana non-custodial lewat Privy, jadi tanpa seed phrase dan tanpa perlu install wallet;
- aplikasi membayarkan fee jaringan SOL untuk setiap transaksi, jadi pengguna tidak perlu punya SOL;
- kode QRIS dipindai atau ditempel lalu diurai di browser, dan kurs USDC ke rupiah diambil dari CoinGecko;
- USDC diselesaikan di Solana dalam sekitar 400 ms, dan sisi rupiahnya dikirim ke penyedia jasa pembayaran lewat adapter yang terhubung ke Flip Bisnis dalam mode sandbox.

Kodenya open source dengan lisensi MIT dan berjalan di Solana devnet, jaringan uji.

## Bagian yang sulit: aturannya

- **Hanya rupiah.** Pasal 21 Undang-Undang Mata Uang (No. 7 Tahun 2011) mewajibkan rupiah untuk pembayaran di Indonesia. Pengguna boleh memegang USDC, tapi merchant harus menerima rupiah.
- **Kripto diawasi OJK.** Pengawasan aset kripto berpindah dari Bappebti ke OJK pada 10 Januari 2025.
- **Membayar merchant adalah jasa pembayaran.** Menurut aturan Bank Indonesia (PBI 23/6/PBI/2021), penyelenggaranya butuh izin penyedia jasa pembayaran (PJP), dan memproses transaksi QRIS juga butuh persetujuan Bank Indonesia. Alternatifnya bekerja lewat perusahaan yang sudah memegang keduanya.

Itu proses perizinan panjang dengan regulator, bukan sesuatu yang bisa diselesaikan tim dua mahasiswa selama hackathon.

## Yang kami rilis

Karena itu dollarkilat tidak memegang izin OJK maupun Bank Indonesia dan tidak punya akun PJP produksi. Sisi rupiahnya hanya berjalan di sandbox Flip Bisnis, sebuah lingkungan uji, dan tidak ada uang sungguhan yang berpindah. Yang ditunjukkannya adalah pengalaman pengguna dari awal sampai akhir, di devnet, dan daftar jujur tentang apa yang belum ada.

## Yang dibutuhkan

README proyeknya mencatat apa yang harus ada sebelum mainnet: sertifikasi produksi Flip Bisnis untuk pembayaran QRIS sungguhan, dan treasury multi-signature, karena satu kunci masih wajar untuk uang uji tapi tidak untuk uang sungguhan. Dalam pembayaran, blockchain jarang menjadi hambatannya. Jalur yang menyentuh uang sungguhan, dan izin untuk menjalankannya, yang menentukan apa yang bisa diluncurkan.`,
    },
  },
  {
    slug: 'media-downloader-without-ffmpeg',
    date: '2026-12-10',
    draft: false,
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

The built-in preview plays video through Windows Media Foundation and gives audio its own thread with a small buffer. When decoding a video frame takes a moment, the sound keeps going. Since v0.8.0 the video is decoded on the GPU through D3D11/DXGI, with a software fallback, and a setting chooses between a light 640p/24 fps mode, a sharper 854p/30 fps mode and handing the file to the system player. The interface does not repaint while it is idle.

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

Preview bawaan memutar video lewat Windows Media Foundation dan memberi audio thread sendiri dengan buffer kecil. Saat mendekode satu frame video butuh waktu, suaranya tetap berjalan. Sejak v0.8.0 videonya didekode di GPU lewat D3D11/DXGI, dengan cadangan software, dan sebuah pengaturan memilih antara mode ringan 640p/24 fps, mode lebih tajam 854p/30 fps, atau menyerahkan file ke pemutar sistem. Antarmukanya tidak menggambar ulang saat diam.

## Downloader juga celah serangan

Aplikasi yang mengambil URL apa pun yang ditempel bisa diarahkan ke jaringan internal penggunanya sendiri. Setiap request melewati allowlist per platform dan resolver yang menolak alamat loopback, privat, CGNAT, link-local, dan alamat non-publik lain saat koneksi dibuat, yang juga mencegah DNS rebinding. Folder tujuan diperiksa dengan cara yang sama: tanpa network share, path traversal, symlink, atau folder sistem.

## Merilisnya

Setiap rilis di-build di GitHub Actions publik dan diterbitkan dengan checksum SHA-256. Tanpa sertifikat code-signing berbayar, Windows SmartScreen tetap memberi peringatan saat pertama kali dijalankan; checksum itulah cara pengguna memverifikasi file-nya. Engine media yang sama kini juga berjalan di dalam [BookmarkMaster](/id/work/bookmarkmaster/).`,
    },
  },
]

export const publishedNotes = () => NOTES.filter((n) => !n.draft).sort((a, b) => b.date.localeCompare(a.date))
export const getNote = (slug: string) => NOTES.find((n) => n.slug === slug)
