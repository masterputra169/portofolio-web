import type { CuratedProject } from './types'

/**
 * Hand-written case studies for the featured projects (from the PRD).
 * Every other public repo on GitHub is listed automatically at build time.
 */
export const CURATED: CuratedProject[] = [
  {
    slug: 'polymarket-btc-15-minutes',
    repo: 'polymarket-btc-15-minutes',
    title: 'Polymarket 15-min bot',
    categories: ['ml', 'web3'],
    journeys: ['crypto', 'dev', 'ai'],
    summary: {
      en: 'Trades Polymarket’s 15-minute Bitcoin, Ether and Solana markets from a 20 Hz TypeScript loop: a calibrated XGBoost + LightGBM ensemble, numbered trade gates and an LLM veto. More than 800 paper trades, a small live pilot in October 2026, and a public research portal.',
      id: 'Trading di market 15 menit Bitcoin, Ether, dan Solana di Polymarket dari loop TypeScript 20 Hz: ensemble XGBoost + LightGBM terkalibrasi, gate trade bernomor, dan veto LLM. Lebih dari 800 trade simulasi, pilot live kecil pada Oktober 2026, dan portal riset publik.',
    },
    stats: [
      { value: '67', label: { en: 'model features', id: 'fitur model' } },
      { value: '20 Hz', label: { en: 'decision loop', id: 'loop keputusan' } },
      { value: '3', label: { en: 'markets: BTC, ETH, SOL', id: 'market: BTC, ETH, SOL' } },
      { value: '800+', label: { en: 'simulated trades', id: 'trade simulasi' } },
    ],
    stack: ['TypeScript', 'Node.js', 'Python', 'XGBoost', 'LightGBM', 'WebSocket', 'Polymarket CLOB', 'Chainlink', 'React 19'],
    homepage: 'https://poly15-study.dollarkilat.xyz',
    gallery: [
      {
        src: '/images/work/polymarket/dashboard-overview.webp',
        width: 1318,
        height: 662,
        alt: { en: 'POLY//15 dashboard: market pulse, bot decision, prediction, edge analysis and the Polymarket order book', id: 'Dashboard POLY//15: market pulse, keputusan bot, prediksi, analisis edge, dan order book Polymarket' },
        caption: {
          en: 'The live dashboard (dry run, 4 Nov 2026). Chainlink oracle price against the exact price to beat (TWAP), the bot’s decision, model and rule probabilities, and edge against the Polymarket book.',
          id: 'Dashboard live (dry run, 4 Nov 2026). Harga oracle Chainlink terhadap price to beat yang tepat (TWAP), keputusan bot, probabilitas model dan rule, serta edge terhadap order book Polymarket.',
        },
      },
      {
        src: '/images/work/polymarket/dashboard-signals.webp',
        width: 1318,
        height: 662,
        alt: { en: 'Dashboard panels: TA matrix, ML engine, JEV LLM layer, positions, session and bet sizing', id: 'Panel dashboard: matriks TA, ML engine, layer LLM JEV, posisi, sesi, dan bet sizing' },
        caption: {
          en: 'Signal internals: indicators, the ML ensemble blended with the rules, the LLM advisor (still in shadow mode when this was taken), and Kelly sizing.',
          id: 'Isi sinyal: indikator, ensemble ML yang dipadukan dengan rule, advisor LLM (masih mode shadow saat diambil), dan Kelly sizing.',
        },
      },
      {
        src: '/images/work/polymarket/dashboard-journal.webp',
        width: 1318,
        height: 662,
        alt: { en: 'Dashboard panels: trade accuracy, journal analytics against breakeven, and the global risk feed', id: 'Panel dashboard: akurasi trade, analitik jurnal terhadap titik impas, dan feed risiko global' },
        caption: {
          en: 'Every trade is journaled and scored against breakeven, including a “realistic fills” view that keeps only fills a live order would have got.',
          id: 'Setiap trade dicatat dan dinilai terhadap titik impas, termasuk tampilan “realistic fills” yang hanya memakai fill yang benar-benar bisa didapat order live.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'A trading system for Polymarket’s 15-minute crypto markets, now running one bot each for Bitcoin, Ether and Solana. A TypeScript loop polls every 50 ms (20 Hz) and spends 3 to 4 ms per poll; live feeds become 67 features for a calibrated XGBoost + LightGBM ensemble, and a Python pipeline trains, gates and registers every model per asset. A 5-desk React terminal shows the bots live, and a public study portal publishes the evaluation, including a 1-million-path Monte Carlo of the bankroll. It has run more than 800 simulated trades, plus a small live pilot with real funds in October 2026.',
        id: 'Sistem trading untuk market crypto 15 menit di Polymarket, kini dengan satu bot masing-masing untuk Bitcoin, Ether, dan Solana. Loop TypeScript melakukan polling setiap 50 ms (20 Hz) dan hanya butuh 3–4 ms per polling; data live diolah jadi 67 fitur untuk ensemble XGBoost + LightGBM terkalibrasi, dan pipeline Python melatih, menguji, dan mencatat setiap model per aset. Terminal React 5 desk menampilkan bot secara live, dan portal studi publik menerbitkan evaluasinya, termasuk simulasi Monte Carlo 1 juta jalur untuk bankroll. Bot ini sudah menjalankan lebih dari 800 trade simulasi, ditambah pilot live kecil dengan dana sungguhan pada Oktober 2026.',
      },
      problem: {
        en: 'Fifteen minutes is short enough that noise dominates and long enough that fees and slippage matter. The market price is already a strong forecast, so a model has to beat it, not just be accurate. And a raw classifier score is not a probability: betting on an uncalibrated score is how accounts go to zero.',
        id: 'Lima belas menit cukup singkat sehingga noise mendominasi, tapi cukup lama sehingga fee dan slippage berpengaruh. Harga pasar sendiri sudah merupakan prediksi yang kuat, jadi model harus mengalahkannya, bukan sekadar akurat. Dan skor classifier mentah bukan probabilitas: bertaruh dengan skor yang tidak terkalibrasi adalah cara cepat menghabiskan modal.',
      },
      approach: {
        en: 'Calibrated probabilities instead of raw scores, with online calibration that guards itself on a rolling Brier score; Kelly sizing shrunk toward the market price; more than twenty numbered trade gates, including toxicity checks (VPIN, order-book imbalance, a Kalman velocity tracker) that cancel resting orders before they get picked off. Positions are held to expiry, because early exits lost to spread and fees. Every model is registered per asset with its data and metrics, and a deploy gate rejects any model that does not beat the same-instant market price. An LLM layer can veto a trade it disagrees with, but never place one. In December came a queue-position guard (Stoikov) that keeps resting orders out of a book about to move, Venn-Abers calibration, and change-point detection (BOCPD) that notices when the market’s behaviour shifts.',
        id: 'Probabilitas terkalibrasi, bukan skor mentah, dengan kalibrasi online yang menjaga dirinya lewat skor Brier bergulir; Kelly sizing yang ditarik ke arah harga pasar; lebih dari dua puluh gate trade bernomor, termasuk pemeriksaan toksisitas (VPIN, ketidakseimbangan order book, pelacak kecepatan Kalman) yang membatalkan order sebelum dimakan pihak lain. Posisi ditahan sampai expiry, karena keluar lebih awal kalah oleh spread dan fee. Setiap model dicatat per aset bersama data dan metriknya, dan gate deploy menolak model yang tidak mengalahkan harga pasar di detik yang sama. Layer LLM bisa memveto trade yang tidak ia setujui, tapi tidak pernah membuka trade sendiri. Pada Desember ditambahkan penjaga posisi antrean (Stoikov) yang menahan order saat order book akan bergerak, kalibrasi Venn-Abers, dan deteksi titik perubahan (BOCPD) yang mengenali saat perilaku pasar bergeser.',
      },
      broke: {
        en: 'Three things looked fine until they were measured. An earlier model claimed about 88% confidence in paper trading and won 68%: its training data had a 60-second look-ahead and a fake price-to-beat, so training and live features were rebuilt through one shared builder. The bot compared Bitcoin with the wrong reference: Polymarket settles on Chainlink’s 60-second TWAP, not the spot price, and matched 0 of 130 markets exactly until it read the TWAP tick. And the fee model charged about a quarter of the real taker fee, which put breakeven one to 1.3 points too low.',
        id: 'Tiga hal terlihat baik-baik saja sampai diukur. Salah satu model awal mengklaim keyakinan sekitar 88% di paper trading tapi hanya menang 68%: data latihnya punya look-ahead 60 detik dan price-to-beat palsu, sehingga fitur training dan live dibangun ulang lewat satu builder yang sama. Bot membandingkan Bitcoin dengan acuan yang salah: Polymarket menyelesaikan market dengan TWAP 60 detik Chainlink, bukan harga spot, dan tidak ada satu pun dari 130 market yang cocok persis sampai bot membaca tick TWAP. Dan model fee hanya menghitung sekitar seperempat dari taker fee sebenarnya, sehingga titik impas 1–1,3 poin terlalu rendah.',
      },
      results: {
        en: 'After more than 800 simulated trades, a small live pilot ran from 26 October 2026; one trade entered against the model’s own direction, so a consensus gate now blocks that, and all bots are back in dry run. In the clean Bitcoin evaluation that followed, the bot settled 113 paper trades with a 66.4% win rate and took a $100 paper bankroll to $116.54 (8 December 2026); the Ether and Solana bots started their own clean evaluations that day. Since 13 December every change of strategy, setting or model archives the previous run and restarts a clean $100 paper bankroll, so each configuration is judged on its own record; the archived runs, that Bitcoin one included, can be browsed on the study portal. Going live again needs a statistically verified margin over the fee-adjusted breakeven, not a win rate. Results are shown as architecture, evidence and lessons, not profit claims.',
        id: 'Setelah lebih dari 800 trade simulasi, pilot live kecil berjalan sejak 26 Oktober 2026; satu trade masuk berlawanan dengan arah model sendiri, jadi sekarang gate konsensus memblokirnya, dan semua bot kembali ke dry run. Dalam evaluasi Bitcoin yang bersih setelahnya, bot menyelesaikan 113 trade simulasi dengan win rate 66,4% dan membawa bankroll simulasi $100 menjadi $116,54 (8 Desember 2026); bot Ether dan Solana memulai evaluasi bersihnya sendiri pada hari yang sama. Sejak 13 Desember setiap perubahan strategi, pengaturan, atau model mengarsipkan run sebelumnya dan memulai lagi bankroll simulasi $100 yang bersih, sehingga setiap konfigurasi dinilai dari catatannya sendiri; run yang diarsipkan, termasuk run Bitcoin tadi, bisa dibuka di portal riset. Kembali live butuh margin yang terbukti secara statistik di atas titik impas setelah fee, bukan sekadar win rate. Hasil ditampilkan sebagai arsitektur, bukti, dan pelajaran, bukan klaim profit.',
      },
    },
  },
  {
    slug: 'mastermint',
    repo: 'MasterMint',
    title: 'MasterMint',
    categories: ['web3', 'desktop', 'ai'],
    journeys: ['crypto', 'dev', 'ai'],
    summary: {
      en: 'A pure-Rust desktop app, CLI and MCP server for NFT minting on EVM chains, Solana and Bitcoin Ordinals. It scores a contract’s risk and simulates every mint for free before anything is signed.',
      id: 'Aplikasi desktop, CLI, dan server MCP dalam Rust murni untuk minting NFT di chain EVM, Solana, dan Bitcoin Ordinals. Risiko kontrak dinilai dan setiap mint disimulasikan gratis sebelum ada yang ditandatangani.',
    },
    stats: [
      { value: '30', label: { en: 'MCP tools', id: 'tool MCP' } },
      { value: '25', label: { en: 'built-in networks', id: 'jaringan bawaan' } },
      { value: '21', label: { en: 'Rust crates', id: 'crate Rust' } },
      { value: 'v0.2.3', label: { en: 'latest release', id: 'rilis terbaru' } },
    ],
    stack: ['Rust', 'iced', 'revm', 'SQLite', 'MCP (JSON-RPC 2.0)', 'Solidity'],
    releaseDownloads: true,
    gallery: [
      {
        src: '/images/work/mastermint/modes.webp',
        width: 1600,
        height: 648,
        alt: { en: 'Diagram from the MasterMint guide: Simple Mode, the eight tabs of Pro Mode, and the CLI with 30 MCP tools', id: 'Diagram dari panduan MasterMint: Simple Mode, delapan tab Pro Mode, dan CLI dengan 30 tool MCP' },
        caption: {
          en: 'From the project’s own guide: a guided Simple Mode, an eight-tab Pro Mode, and a separate CLI binary for scripts and AI agents, all on the same Rust engine.',
          id: 'Dari panduan proyeknya: Simple Mode yang dipandu, Pro Mode dengan delapan tab, dan binary CLI terpisah untuk skrip dan agen AI, semuanya di atas engine Rust yang sama.',
        },
      },
      {
        src: '/images/work/mastermint/four-steps.webp',
        width: 1600,
        height: 575,
        alt: { en: 'Diagram of the four Simple Mode steps: prepare wallet, paste drop link, dry-run simulate, mint and verify', id: 'Diagram empat langkah Simple Mode: siapkan wallet, tempel link drop, simulasi dry-run, mint dan verifikasi' },
        caption: {
          en: 'The beginner path: unlock the encrypted wallet, paste a drop link, run the free simulation, and only then mint.',
          id: 'Jalur pemula: buka wallet terenkripsi, tempel link drop, jalankan simulasi gratis, baru kemudian mint.',
        },
      },
      {
        src: '/images/work/mastermint/safety.webp',
        width: 1600,
        height: 635,
        alt: { en: 'Diagram of the 0 to 100 contract risk score and the difference between a dry run and a live broadcast', id: 'Diagram skor risiko kontrak 0 sampai 100 dan perbedaan dry run dengan siaran live' },
        caption: {
          en: 'Every contract gets a risk score from 0 to 100. A dry run is the default; a live transaction needs an explicit switch and still obeys the spending caps.',
          id: 'Setiap kontrak mendapat skor risiko 0 sampai 100. Dry run adalah default; transaksi live butuh saklar eksplisit dan tetap mengikuti batas pengeluaran.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'Minting an NFT means trusting a contract you have not read, often within seconds of a drop opening. MasterMint puts the checks first: paste a drop link or a contract address, see what the contract is and how risky it looks, simulate the mint, and only then send it. One Rust engine sits behind a native Windows app, a command-line tool and an MCP server that AI agents can drive.',
        id: 'Minting NFT berarti memercayai kontrak yang belum kamu baca, sering kali hanya beberapa detik setelah drop dibuka. MasterMint mendahulukan pengecekan: tempel link drop atau alamat kontrak, lihat kontrak apa itu dan seberapa berisiko, simulasikan mint-nya, baru kirim. Satu engine Rust berada di balik aplikasi Windows native, alat command line, dan server MCP yang bisa dijalankan agen AI.',
      },
      problem: {
        en: 'A failed mint still costs gas, and a malicious contract can cost far more. Each marketplace describes its drops differently, every chain has its own endpoints and explorers, and a tool that signs transactions has to be trusted with private keys.',
        id: 'Mint yang gagal tetap memakan gas, dan kontrak berbahaya bisa jauh lebih mahal. Setiap marketplace menjelaskan drop-nya dengan cara berbeda, setiap chain punya endpoint dan explorer sendiri, dan alat yang menandatangani transaksi harus dipercaya memegang private key.',
      },
      approach: {
        en: 'A workspace of 21 crates. Detection reads OpenSea SeaDrop, Zora, Manifold, Highlight, Magic Eden and Thirdweb drops and scans the contract for risky patterns. The simulator runs the mint through eth_call and a local revm and decodes the custom error if it would fail. Keys live in a vault encrypted with Argon2id and AES-256-GCM and are wiped from memory when it locks. Around that core: an EIP-1559 gas oracle, an RPC pool with failover, private transaction routing, Solana Candy Machine and Bitcoin Ordinals support, and listing through Seaport after a mint. The desktop app (iced) has a four-step Simple Mode and an eight-tab Pro Mode.',
        id: 'Workspace berisi 21 crate. Bagian deteksi membaca drop OpenSea SeaDrop, Zora, Manifold, Highlight, Magic Eden, dan Thirdweb, lalu memindai kontraknya untuk pola berisiko. Simulator menjalankan mint lewat eth_call dan revm lokal, dan menerjemahkan custom error kalau mint itu akan gagal. Kunci disimpan di vault yang dienkripsi dengan Argon2id dan AES-256-GCM, dan dihapus dari memori saat vault dikunci. Di sekelilingnya: gas oracle EIP-1559, pool RPC dengan failover, rute transaksi privat, dukungan Solana Candy Machine dan Bitcoin Ordinals, serta listing lewat Seaport setelah mint. Aplikasi desktop-nya (iced) punya Simple Mode empat langkah dan Pro Mode delapan tab.',
      },
      broke: {
        en: 'Small mapping mistakes matter when money moves. The first releases sent “monad” links to the testnet, collapsed a drop’s Team, GTD and Public stages into one, and could show one RPC provider’s API key under another. Each was fixed in its own release, and keys moved into the operating system’s credential store. Live execution stays off by default: a transaction needs a passed simulation, an explicit opt-in and spending caps, and one command (kill) disarms everything, including for AI agents.',
        id: 'Kesalahan pemetaan kecil jadi penting saat uang bergerak. Rilis awal mengarahkan link “monad” ke testnet, menggabungkan tahap Team, GTD, dan Public sebuah drop menjadi satu, dan bisa menampilkan API key satu penyedia RPC di bawah penyedia lain. Masing-masing diperbaiki di rilisnya sendiri, dan key dipindahkan ke penyimpanan kredensial sistem operasi. Eksekusi live tetap mati secara default: transaksi butuh simulasi yang lolos, persetujuan eksplisit, dan batas pengeluaran, dan satu perintah (kill) mematikan semuanya, termasuk untuk agen AI.',
      },
      results: {
        en: 'First released on 19 December 2026 and at v0.2.3 two days later: a Windows installer plus command-line builds for Windows, Linux and macOS, built in public GitHub Actions with SHA-256 checksums, open source under MIT. The binaries are not code-signed yet, so Windows shows a warning; the README says so and asks users to try testnets first.',
        id: 'Pertama dirilis 19 Desember 2026 dan mencapai v0.2.3 dua hari kemudian: installer Windows ditambah build command line untuk Windows, Linux, dan macOS, dibangun di GitHub Actions publik dengan checksum SHA-256, open source dengan lisensi MIT. Binary-nya belum ditandatangani secara digital, jadi Windows menampilkan peringatan; README menyatakannya dan meminta pengguna mencoba di testnet dulu.',
      },
    },
  },
  {
    slug: 'dollarkilat',
    repo: 'dollarkilat',
    title: 'dollarkilat',
    categories: ['web3'],
    journeys: ['crypto', 'dev'],
    homepage: 'https://dollarkilat.xyz',
    team: { en: 'Built in 14 days by two undergraduate students from different Indonesian universities, for Superteam Indonesia’s National Campus Hackathon, which also required every team to submit to Colosseum Frontier 2026', id: 'Dibangun dalam 14 hari oleh dua mahasiswa S1 dari universitas berbeda di Indonesia, untuk National Campus Hackathon dari Superteam Indonesia, yang juga mewajibkan setiap tim submit ke Colosseum Frontier 2026' },
    summary: {
      en: 'An MVP for Indonesian freelancers: USDC on Solana in, QRIS payments out. Open source, live on devnet.',
      id: 'MVP untuk freelancer Indonesia: USDC di Solana masuk, bayar QRIS keluar. Open source, live di devnet.',
    },
    stats: [
      { value: 'USDC', label: { en: 'in', id: 'masuk' } },
      { value: 'QRIS', label: { en: 'out', id: 'keluar' } },
      { value: 'MVP', label: { en: 'live on Solana devnet', id: 'live di Solana devnet' } },
      { value: 'MIT', label: { en: 'open source', id: 'open source' } },
    ],
    stack: ['Solana', 'Next.js 16', 'PWA', 'Privy', 'Hono', 'Supabase', 'Flip Bisnis (sandbox)', 'Vercel', 'Railway'],
    gallery: [
      {
        src: '/images/work/dollarkilat/landing-desktop.webp',
        width: 1440,
        height: 900,
        alt: { en: 'dollarkilat landing page: Earned in dollars, spend in rupiah', id: 'Halaman depan dollarkilat: Earned in dollars, spend in rupiah' },
        caption: {
          en: 'The public landing page at dollarkilat.xyz, the MVP running on Solana devnet.',
          id: 'Halaman publik dollarkilat.xyz, MVP yang berjalan di Solana devnet.',
        },
      },
      {
        src: '/images/work/dollarkilat/landing-phone.webp',
        width: 720,
        height: 1561,
        alt: { en: 'dollarkilat on a phone: headline, sign-up buttons and a balance preview card', id: 'dollarkilat di HP: judul, tombol daftar, dan kartu contoh saldo' },
        caption: {
          en: 'On a phone, where the PWA is meant to be used. The balance card is the page’s own preview, not a real account.',
          id: 'Di HP, tempat PWA ini dipakai. Kartu saldo adalah contoh dari halamannya sendiri, bukan akun sungguhan.',
        },
      },
      {
        src: '/images/work/dollarkilat/features-phone.webp',
        width: 720,
        height: 1561,
        alt: { en: 'dollarkilat features: embedded wallet, instant QRIS, live rate', id: 'Fitur dollarkilat: embedded wallet, QRIS instan, kurs live' },
        caption: {
          en: 'An embedded Solana wallet created from your email, QRIS payments, and a live USDC to IDR rate.',
          id: 'Wallet Solana yang dibuat otomatis dari email, pembayaran QRIS, dan kurs USDC ke IDR yang live.',
        },
      },
      {
        src: '/images/work/dollarkilat/steps-phone.webp',
        width: 720,
        height: 1561,
        alt: { en: 'dollarkilat in three steps: sign up with email, receive USDC, scan QRIS', id: 'dollarkilat dalam tiga langkah: daftar dengan email, terima USDC, scan QRIS' },
        caption: {
          en: 'Three steps: sign up with email, receive USDC, scan a QRIS code. No seed phrase and no wallet to install.',
          id: 'Tiga langkah: daftar dengan email, terima USDC, scan QRIS. Tanpa seed phrase dan tanpa install wallet.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'Indonesian freelancers increasingly get paid in USDC, but daily life runs on QRIS. dollarkilat bridges the two in one mobile web app.',
        id: 'Freelancer Indonesia makin sering dibayar dalam USDC, tapi kehidupan sehari-hari berjalan dengan QRIS. dollarkilat menjembatani keduanya dalam satu aplikasi web mobile.',
      },
      problem: {
        en: 'Spending USDC on a coffee in Kediri usually takes four steps: send it to an exchange and wait, sell it for rupiah at a 0.5–1.5% spread, withdraw to a bank, then scan QRIS with the bank app. Every step costs fees and time.',
        id: 'Membelanjakan USDC untuk secangkir kopi di Kediri biasanya butuh empat langkah: kirim ke exchange lalu menunggu, jual ke rupiah dengan spread 0,5–1,5%, tarik ke bank, lalu scan QRIS dengan aplikasi bank. Setiap langkah memakan fee dan waktu.',
      },
      approach: {
        en: 'A Solana PWA built around one flow. Signing up with email creates a non-custodial Solana wallet through Privy (no seed phrase, no wallet to install). The app pays the SOL fee for every transaction, so users never need SOL. A QRIS payload is scanned or pasted and parsed in the browser; the USDC-to-rupiah rate comes from CoinGecko; the USDC settles on Solana in about 400 ms; and the rupiah leg goes to a payment service provider (PJP) adapter, connected to Flip Bisnis in sandbox mode. The team’s pitch covered the business model and a Value Proposition Canvas.',
        id: 'PWA Solana yang dibangun di sekitar satu alur. Daftar dengan email langsung membuat wallet Solana non-custodial lewat Privy (tanpa seed phrase, tanpa install wallet). Aplikasi membayarkan fee SOL untuk setiap transaksi, jadi pengguna tidak perlu punya SOL. Payload QRIS dipindai atau ditempel lalu diurai di browser; kurs USDC ke rupiah diambil dari CoinGecko; USDC diselesaikan di Solana dalam sekitar 400 ms; dan sisi rupiahnya dikirim ke adapter penyedia jasa pembayaran (PJP) yang terhubung ke Flip Bisnis dalam mode sandbox. Pitch tim mencakup model bisnis dan Value Proposition Canvas.',
      },
      broke: {
        en: 'The hard part is not the chain but regulation. Payments in Indonesia must be made in rupiah, crypto assets are supervised by OJK, and paying a QRIS merchant is a payment service that needs a Bank Indonesia PJP licence, or a licensed partner. A two-student hackathon team holds no such licence, so the MVP runs only against Flip Bisnis’s sandbox: no OJK or Bank Indonesia licence, no production PJP account, and no real money moves.',
        id: 'Bagian tersulitnya bukan di chain, tapi di regulasi. Pembayaran di Indonesia wajib memakai rupiah, aset kripto diawasi OJK, dan membayar merchant QRIS adalah jasa pembayaran yang butuh izin PJP dari Bank Indonesia, atau mitra berizin. Tim hackathon dua mahasiswa tidak memegang izin itu, jadi MVP-nya hanya berjalan di sandbox Flip Bisnis: tanpa izin OJK atau Bank Indonesia, tanpa akun PJP produksi, dan tanpa memindahkan uang sungguhan.',
      },
      results: {
        en: 'Shipped as an open-source MVP (MIT) for Superteam Indonesia’s National Campus Hackathon and submitted to Colosseum Frontier 2026, live at dollarkilat.xyz on Solana devnet. Its users so far are a small group of testers. The README lists what mainnet would need first: Flip Bisnis’s production certification for real QRIS payouts, and a multi-signature treasury, since a single key is acceptable on devnet but not for real money.',
        id: 'Dirilis sebagai MVP open source (MIT) untuk National Campus Hackathon dari Superteam Indonesia dan di-submit ke Colosseum Frontier 2026, live di dollarkilat.xyz di Solana devnet. Penggunanya sejauh ini sekelompok kecil penguji. README-nya mencatat apa yang dibutuhkan dulu sebelum mainnet: sertifikasi produksi Flip Bisnis untuk pembayaran QRIS sungguhan, dan treasury multi-signature, karena satu kunci masih bisa diterima di devnet tapi tidak untuk uang sungguhan.',
      },
    },
  },
  {
    slug: 'bookmarkmaster',
    repo: 'BookmarkMaster',
    title: 'BookmarkMaster',
    categories: ['desktop', 'ai'],
    journeys: ['dev', 'ai'],
    summary: {
      en: 'A local-first Windows app and stdio MCP server in pure Rust: turns saved TikTok, Instagram, X and WhatsApp bookmarks into a searchable AI library, with web fact-checking and Obsidian sync.',
      id: 'Aplikasi Windows local-first dan server MCP stdio dalam Rust murni: mengubah bookmark TikTok, Instagram, X, dan WhatsApp jadi pustaka AI yang bisa dicari, dengan cek fakta web dan sinkronisasi Obsidian.',
    },
    stats: [
      { value: '4', label: { en: 'import sources', id: 'sumber impor' } },
      { value: '8', label: { en: 'MCP tools', id: 'tool MCP' } },
      { value: '2', label: { en: 'native executables', id: 'file exe native' } },
      { value: 'v0.4.0', label: { en: 'Windows release', id: 'rilis Windows' } },
    ],
    stack: ['Rust', 'egui / eframe', 'SQLite', 'MCP (JSON-RPC 2.0)', 'OpenRouter', 'Obsidian'],
    releaseDownloads: true,
    gallery: [
      {
        src: '/images/work/bookmarkmaster/dashboard.webp',
        width: 1266,
        height: 713,
        alt: { en: 'BookmarkMaster dashboard: 2,824 bookmarks in 15 categories, 2,360 indexed, pipeline progress and AI spend', id: 'Dashboard BookmarkMaster: 2.824 bookmark dalam 15 kategori, 2.360 terindeks, progres pipeline, dan biaya AI' },
        caption: {
          en: 'The dashboard on my own library: 2,824 bookmarks, 15 categories, 2,360 indexed for search, and what the AI has cost so far.',
          id: 'Dashboard pada perpustakaan saya sendiri: 2.824 bookmark, 15 kategori, 2.360 terindeks untuk pencarian, dan biaya AI sejauh ini.',
        },
      },
      {
        src: '/images/work/bookmarkmaster/bookmarks.webp',
        width: 1266,
        height: 713,
        alt: { en: 'BookmarkMaster bookmark list with filters for needs review, suspected hoax, failed and archived, and a detail panel marking a post as an unverified claim', id: 'Daftar bookmark BookmarkMaster dengan filter perlu ditinjau, curiga hoaks, gagal, dan diarsipkan, serta panel detail yang menandai postingan sebagai klaim belum terverifikasi' },
        caption: {
          en: 'Every bookmark with its AI analysis. A post that only makes a claim is labelled "Social media claim, unverified", and 31 are flagged as suspected hoaxes.',
          id: 'Setiap bookmark dengan analisis AI-nya. Postingan yang hanya berisi klaim diberi label "Social media claim, unverified", dan 31 ditandai curiga hoaks.',
        },
      },
      {
        src: '/images/work/bookmarkmaster/second-brain.webp',
        width: 1266,
        height: 713,
        alt: { en: 'BookmarkMaster Second Brain and MCP page: deep extraction counts, legacy hoax screening and hybrid semantic search', id: 'Halaman Second Brain dan MCP BookmarkMaster: jumlah ekstraksi mendalam, penyaringan hoaks lama, dan pencarian semantik hibrida' },
        caption: {
          en: 'Second Brain and MCP: 2,361 items with takeaways, entities and OCR, hoax screening of older items, and the hybrid search that AI agents also use.',
          id: 'Second Brain dan MCP: 2.361 item dengan poin penting, entitas, dan OCR, penyaringan hoaks untuk item lama, dan pencarian hibrida yang juga dipakai agen AI.',
        },
      },
      {
        src: '/images/work/bookmarkmaster/categories.webp',
        width: 1266,
        height: 713,
        alt: { en: 'BookmarkMaster categories created by auto-clustering, such as AI coding tools, learning to program and crypto market news', id: 'Kategori BookmarkMaster hasil auto-clustering, misalnya alat AI coding, belajar pemrograman, dan berita pasar kripto' },
        caption: {
          en: 'Categories found by clustering the embeddings (spherical K-means++), each with an AI-written description and a count.',
          id: 'Kategori yang ditemukan dengan clustering embedding (spherical K-means++), masing-masing dengan deskripsi buatan AI dan jumlah item.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'Saved posts pile up in four apps and are never seen again. BookmarkMaster imports them into one local SQLite library, downloads the media, and has a multimodal model read the actual video, audio, images and captions, so a reel’s commands, recipe or claim become searchable notes.',
        id: 'Postingan yang disimpan menumpuk di empat aplikasi dan tidak pernah dilihat lagi. BookmarkMaster mengimpornya ke satu pustaka SQLite lokal, mengunduh medianya, lalu model multimodal membaca video, audio, gambar, dan caption aslinya, sehingga perintah, resep, atau klaim di sebuah reel menjadi catatan yang bisa dicari.',
      },
      problem: {
        en: 'Bookmarks live in platform silos: links break, screenshots cannot be searched, and the useful part of a 60-second video is buried in its audio. AI agents that could use this knowledge cannot reach it, and a saved hoax is as easy to cite as a fact.',
        id: 'Bookmark tersimpan di silo tiap platform: link mati, screenshot tidak bisa dicari, dan bagian penting video 60 detik terkubur di audionya. Agen AI yang bisa memakai pengetahuan ini tidak bisa menjangkaunya, dan hoaks yang tersimpan sama mudahnya dikutip seperti fakta.',
      },
      approach: {
        en: 'Two Windows executables with no Python, Node.js, yt-dlp or WebView: a native egui desktop app and a stdio MCP server for Claude, Cursor, Windsurf and other agents. Official exports from TikTok, Instagram, X (or X API sync over OAuth 2.0 with PKCE) and WhatsApp are imported with SHA-256 deduplication; media comes through the pure-Rust engine from MediaVault. The classifier writes structured fields (summary, key points, steps, entities, transcript), escalates low-confidence items to a stronger model, and checks claims against live web sources. Spherical k-means clusters the library, hybrid search combines embeddings with keywords, and an Obsidian sync writes linked notes without overwriting the owner’s own.',
        id: 'Dua file exe Windows tanpa Python, Node.js, yt-dlp, atau WebView: aplikasi desktop native egui dan server MCP stdio untuk Claude, Cursor, Windsurf, dan agen lain. Ekspor resmi TikTok, Instagram, X (atau sinkronisasi X API lewat OAuth 2.0 dengan PKCE), dan WhatsApp diimpor dengan deduplikasi SHA-256; media diunduh lewat engine Rust murni dari MediaVault. Classifier menulis field terstruktur (ringkasan, poin penting, langkah, entitas, transkrip), meneruskan item berkeyakinan rendah ke model yang lebih kuat, dan mengecek klaim ke sumber web. Spherical k-means mengelompokkan pustaka, pencarian hybrid menggabungkan embedding dengan kata kunci, dan sinkronisasi Obsidian menulis catatan yang saling terhubung tanpa menimpa catatan pribadi pemiliknya.',
      },
      broke: {
        en: 'Giving agents a memory also gives them something to be wrong about. Debunked bookmarks are quarantined: excluded from every MCP result and kept in a separate folder in Obsidian, so an agent never cites them. Failures needed the same care: network errors, rate limits and AI errors are retried, while deleted, geo-blocked or login-only media are archived instead of retried forever.',
        id: 'Memberi agen AI sebuah ingatan juga memberinya sesuatu untuk salah. Bookmark yang terbukti hoaks dikarantina: dikeluarkan dari setiap hasil MCP dan disimpan di folder terpisah di Obsidian, sehingga agen tidak pernah mengutipnya. Kegagalan juga perlu ditangani hati-hati: error jaringan, rate limit, dan error AI dicoba ulang, sedangkan media yang dihapus, diblokir wilayah, atau butuh login diarsipkan, bukan dicoba ulang terus-menerus.',
      },
      results: {
        en: 'Released as v0.4.0 for Windows x64, open source under MIT. API keys and X tokens stay in Windows Credential Manager, never in the database; the interface switches between English and Bahasa Indonesia.',
        id: 'Dirilis sebagai v0.4.0 untuk Windows x64, open source dengan lisensi MIT. API key dan token X disimpan di Windows Credential Manager, tidak pernah di database; antarmukanya bisa berganti antara bahasa Inggris dan Indonesia.',
      },
    },
  },
  {
    slug: 'mediavault',
    repo: 'MediaVault',
    title: 'MediaVault',
    categories: ['desktop', 'tools'],
    journeys: ['dev'],
    summary: {
      en: 'A single-binary Windows downloader and media player in 100% Rust for public videos, audio and photos from seven platforms, with no yt-dlp, FFmpeg or WebView.',
      id: 'Downloader dan pemutar media Windows satu file dalam 100% Rust untuk video, audio, dan foto publik dari tujuh platform, tanpa yt-dlp, FFmpeg, atau WebView.',
    },
    stats: [
      { value: '7', label: { en: 'platforms', id: 'platform' } },
      { value: '0', label: { en: 'external tools', id: 'tool eksternal' } },
      { value: '6.3 MiB', label: { en: 'installer', id: 'installer' } },
      { value: 'v0.8.0', label: { en: 'Windows release', id: 'rilis Windows' } },
    ],
    stack: ['Rust', 'egui / eframe', 'Tokio', 'SQLite', 'Media Foundation', 'NSIS'],
    releaseDownloads: true,
    gallery: [
      {
        src: '/images/work/mediavault/main.webp',
        width: 1180,
        height: 742,
        alt: { en: 'MediaVault main window: a URL box for YouTube, Instagram, TikTok, X, Threads, Facebook and Pinterest, and the downloads list', id: 'Jendela utama MediaVault: kotak URL untuk YouTube, Instagram, TikTok, X, Threads, Facebook, dan Pinterest, serta daftar unduhan' },
        caption: {
          en: 'The main window: paste a public URL from seven platforms, analyse it, and manage downloads with preview, folder and retry, all in pure Rust.',
          id: 'Jendela utama: tempel URL publik dari tujuh platform, analisis, lalu kelola unduhan dengan pratinjau, folder, dan unduh ulang, semuanya dalam Rust murni.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'Paste a public link from YouTube, TikTok, Instagram, X, Facebook, Threads or Pinterest, pick MP4, M4A, WAV or a photo album, and play it inside the app. Everything, from extraction to muxing to playback, is compiled Rust in one program.',
        id: 'Tempel link publik dari YouTube, TikTok, Instagram, X, Facebook, Threads, atau Pinterest, pilih MP4, M4A, WAV, atau album foto, lalu putar langsung di aplikasinya. Semuanya, dari ekstraksi, muxing, sampai pemutaran, adalah Rust yang dikompilasi dalam satu program.',
      },
      problem: {
        en: 'Desktop downloaders are usually a browser shell around yt-dlp, FFmpeg and a Python or Node runtime: 100 to 250 MB to install, several processes to keep updated, and hundreds of megabytes of RAM for a window that mostly waits.',
        id: 'Downloader desktop biasanya berupa shell browser yang membungkus yt-dlp, FFmpeg, dan runtime Python atau Node: 100 sampai 250 MB untuk diinstal, beberapa proses yang harus terus diperbarui, dan ratusan megabyte RAM untuk jendela yang sebagian besar hanya menunggu.',
      },
      approach: {
        en: 'A native GPU interface (egui) with no idle repaint, extractors written per platform, and an ISO-BMFF muxer of its own that joins H.264 video and AAC audio into fast-start MP4 and probes a file in under a millisecond. YouTube is streamed in 4 MiB ranged chunks to avoid throttled downloads. Preview plays video on Windows Media Foundation with audio on its own thread, so playback does not stutter; since v0.8.0 it decodes on the GPU through D3D11/DXGI, falls back to software when it cannot, and offers a lighter 640p/24 fps mode or the system player.',
        id: 'Antarmuka GPU native (egui) tanpa repaint saat diam, extractor yang ditulis per platform, dan muxer ISO-BMFF buatan sendiri yang menggabungkan video H.264 dan audio AAC menjadi MP4 fast-start serta memeriksa file dalam kurang dari satu milidetik. YouTube di-stream dalam potongan 4 MiB agar unduhan tidak diperlambat. Preview memutar video lewat Windows Media Foundation dengan audio di thread tersendiri, sehingga pemutaran tidak tersendat; sejak v0.8.0 videonya didekode di GPU lewat D3D11/DXGI, kembali ke software bila tidak bisa, dan tersedia mode ringan 640p/24 fps atau pemutar sistem.',
      },
      broke: {
        en: 'A downloader that fetches any pasted URL is an easy way to make a computer talk to its own network. Every request goes through allowlists per platform and a resolver that refuses private, loopback and non-global addresses at connect time, which also stops DNS rebinding. Save paths are checked the same way: no network shares, traversal, symlinks or system folders.',
        id: 'Downloader yang mengambil URL apa pun yang ditempel bisa dengan mudah dipakai untuk membuat komputer mengakses jaringan internalnya sendiri. Setiap request melewati allowlist per platform dan resolver yang menolak alamat privat, loopback, dan non-global saat koneksi dibuat, yang juga mencegah DNS rebinding. Folder tujuan diperiksa dengan cara yang sama: tanpa network share, traversal, symlink, atau folder sistem.',
      },
      results: {
        en: 'Releases through v0.8.0: a 6.3 MiB installer and a portable exe, built in public GitHub Actions and published with SHA-256 checksums. No accounts and no telemetry. Its media engine now also runs inside BookmarkMaster.',
        id: 'Rilis hingga v0.8.0: installer 6,3 MiB dan exe portable, di-build di GitHub Actions publik dan diterbitkan dengan checksum SHA-256. Tanpa akun dan tanpa telemetri. Engine medianya kini juga dipakai di BookmarkMaster.',
      },
    },
  },
  {
    slug: 'alphabot-auto-entry',
    repo: 'alphabot-auto-entry',
    title: 'Alphabot Auto Entry',
    categories: ['web3', 'ai', 'tools'],
    journeys: ['crypto', 'dev', 'ai'],
    summary: {
      en: 'Enters Alphabot NFT raffles for its owner within seconds of a webhook, through the official API, with a research dashboard, anti-phishing checks and Discord alerts.',
      id: 'Mendaftarkan pemiliknya ke raffle NFT Alphabot dalam hitungan detik setelah webhook masuk, lewat API resmi, dengan dashboard riset, cek anti-phishing, dan notifikasi Discord.',
    },
    stats: [
      { value: '30', label: { en: 'unit-test files', id: 'file unit test' } },
      { value: '28/h', label: { en: 'API reads, of the 30 allowed', id: 'baca API, dari 30 yang diizinkan' } },
      { value: '700 ms', label: { en: 'pacing between entries', id: 'jeda antar entri' } },
    ],
    stack: ['TypeScript', 'Node.js', 'Zod', 'Vitest', 'Discord OAuth2', 'Railway'],
    gallery: [
      {
        src: '/images/work/alphabot/research-dashboard.webp',
        width: 1280,
        height: 720,
        alt: { en: 'Alphabot Research dashboard: a list of NFT projects with mint price, supply, demand per slot, social reach and a verdict score', id: 'Dashboard Alphabot Research: daftar proyek NFT dengan harga mint, supply, permintaan per slot, jangkauan sosial, dan skor verdict' },
        caption: {
          en: 'The research and Alpha Radar console, from the repository’s README.',
          id: 'Konsol riset dan Alpha Radar, dari README repositorinya.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'Alphabot runs whitelist raffles for NFT launches. This service enters them for one account, its owner’s, using Alphabot’s official public API, and adds a research console that scores projects before mint day.',
        id: 'Alphabot menjalankan raffle whitelist untuk peluncuran NFT. Layanan ini mendaftarkan satu akun, milik pemiliknya sendiri, lewat API publik resmi Alphabot, dan menambahkan konsol riset yang menilai proyek sebelum hari mint.',
      },
      problem: {
        en: 'First-come raffles fill in minutes, and many are gated on Discord servers and roles. Entering by hand means watching all day; the API allows only 30 list reads an hour; and some raffle links lead to wallet drainers.',
        id: 'Raffle yang siapa cepat dia dapat penuh dalam hitungan menit, dan banyak yang mensyaratkan server serta role Discord tertentu. Mendaftar manual berarti memantau seharian; API hanya mengizinkan 30 kali baca daftar per jam; dan sebagian link raffle mengarah ke wallet drainer.',
      },
      approach: {
        en: 'Webhooks are the trigger: each raffle:active payload is verified with HMAC, answered at once, and queued with deduplication and 700 ms pacing. A poller every 10 minutes is the safety net and spends at most 28 of the 30 hourly reads. Discord requirements are matched against the servers the owner has really joined, read through OAuth2 (no user token, no self-bot). Links are checked against MetaMask’s phishing list before any entry, and a daily digest names the Discord servers that would unblock the most raffles.',
        id: 'Webhook menjadi pemicu: setiap payload raffle:active diverifikasi dengan HMAC, langsung dijawab, lalu masuk antrean dengan deduplikasi dan jeda 700 ms. Poller setiap 10 menit menjadi jaring pengaman dan memakai paling banyak 28 dari 30 kali baca per jam. Syarat Discord dicocokkan dengan server yang benar-benar diikuti pemiliknya, dibaca lewat OAuth2 (tanpa token user, tanpa self-bot). Link dicek ke daftar phishing MetaMask sebelum mendaftar, dan ringkasan harian menyebut server Discord yang paling banyak membuka raffle.',
      },
      broke: {
        en: 'Webhooks are lost while the container restarts, and a win nobody heard about looks exactly like a win whose alert failed. So every attempt and every win is recorded on a volume, a win whose Discord alert failed stays on a backlog that retries each cycle, and the bot asks Alphabot directly which raffles it has won at startup and every few hours.',
        id: 'Webhook hilang saat container restart, dan kemenangan yang tidak pernah terdengar tampak persis sama dengan kemenangan yang notifikasinya gagal. Karena itu setiap percobaan dan kemenangan dicatat di volume, kemenangan yang notifikasi Discord-nya gagal masuk antrean yang dicoba ulang setiap siklus, dan bot menanyakan langsung ke Alphabot raffle mana yang dimenangkan saat start dan setiap beberapa jam.',
      },
      results: {
        en: 'Deploys to Railway from a Dockerfile, with a health endpoint that reports entries, wins and what is blocking the rest. Every module is unit-tested with the network mocked, and GitHub Actions runs typecheck, tests and build on every push.',
        id: 'Di-deploy ke Railway dari Dockerfile, dengan endpoint health yang melaporkan entri, kemenangan, dan apa yang menghalangi sisanya. Setiap modul diuji unit dengan jaringan di-mock, dan GitHub Actions menjalankan typecheck, test, dan build di setiap push.',
      },
    },
  },
  {
    slug: 'robinhood-arbitrage-bot',
    repo: 'RobinHood-Arbitrage-Bot',
    title: 'RobinHood Arbitrage Bot',
    categories: ['web3'],
    journeys: ['crypto', 'dev'],
    summary: {
      en: 'Atomic arbitrage on Robinhood Chain between a RobinFun bonding curve and Uniswap V4, through an executor contract that reverts unless the trade pays.',
      id: 'Arbitrase atomik di Robinhood Chain antara bonding curve RobinFun dan Uniswap V4, lewat kontrak executor yang membatalkan transaksi kecuali trade-nya untung.',
    },
    stats: [
      { value: '1', label: { en: 'transaction for both legs', id: 'transaksi untuk kedua leg' } },
      { value: '2', label: { en: 'directions quoted', id: 'arah yang dihitung' } },
      { value: '0', label: { en: 'pools allowed by default', id: 'pool diizinkan secara default' } },
    ],
    stack: ['Solidity', 'Node.js', 'Uniswap V4', 'ethers', 'PM2', 'Telegram'],
    caseStudy: {
      overview: {
        en: 'A token on RobinFun trades on its bonding curve and, once a pool exists, on Uniswap V4 too. When the two prices drift apart, the bot buys on one and sells on the other, in either direction.',
        id: 'Token di RobinFun diperdagangkan di bonding curve-nya dan, begitu pool-nya ada, juga di Uniswap V4. Saat kedua harga berselisih, bot membeli di satu tempat dan menjual di tempat lain, ke dua arah.',
      },
      problem: {
        en: 'Two separate transactions can leave you holding the token when the second leg fails or the price moves first. Gas, slippage and fees can also turn a quoted spread into a loss.',
        id: 'Dua transaksi terpisah bisa membuatmu tertahan memegang token saat leg kedua gagal atau harga bergerak lebih dulu. Gas, slippage, dan fee juga bisa mengubah selisih harga yang terlihat menjadi rugi.',
      },
      approach: {
        en: 'Both legs run in one transaction through an ArbExecutor contract, which reverts unless its ETH balance grows by the profit floor (gas reserve included). The unsafe two-transaction path is disabled. A read-only scanner finds eligible pools incrementally; none can be traded until it is allowlisted on-chain by hand.',
        id: 'Kedua leg berjalan dalam satu transaksi lewat kontrak ArbExecutor, yang membatalkan transaksi kecuali saldo ETH-nya bertambah sebesar batas minimum profit (termasuk cadangan gas). Jalur dua transaksi yang tidak aman dimatikan. Scanner read-only mencari pool yang memenuhi syarat secara bertahap; tidak ada yang bisa ditradingkan sebelum dimasukkan ke allowlist on-chain secara manual.',
      },
      broke: {
        en: 'The bot is designed to say no. The executor caps trade size, rejects hook-enabled pools, uses balance deltas, safe ERC-20 calls, a reentrancy guard, two-step ownership and a pause switch; scans and trades are serialized to avoid nonce races. It does not promise profit, only that an unprofitable trade does not settle.',
        id: 'Bot ini dirancang untuk menolak. Executor membatasi ukuran trade, menolak pool dengan hook, memakai selisih saldo, pemanggilan ERC-20 yang aman, reentrancy guard, kepemilikan dua langkah, dan tombol jeda; scan dan trade dijalankan berurutan agar tidak terjadi nonce race. Tidak ada janji profit, hanya jaminan bahwa trade yang rugi tidak akan tereksekusi.',
      },
      results: {
        en: 'Runs as two PM2 processes, a trader and a scanner every 30 minutes, with Telegram alerts, dry-run modes and an emergency pause. Contract and risk logic have their own tests.',
        id: 'Berjalan sebagai dua proses PM2, trader dan scanner setiap 30 menit, dengan notifikasi Telegram, mode dry-run, dan jeda darurat. Logika kontrak dan risikonya punya test tersendiri.',
      },
    },
  },
  {
    slug: 'jurnalisme-damai',
    repo: 'jurnalisme-damai',
    title: 'Anyaman',
    categories: ['fullstack', 'ai'],
    journeys: ['dev', 'ai'],
    homepage: 'https://jurnalisme-damai.vercel.app',
    summary: {
      en: 'A peace-journalism news portal and discussion forum in Next.js 15: balanced viewpoints, argument-based reactions instead of likes, moderation, and RSS imports sorted by an LLM.',
      id: 'Portal berita jurnalisme damai dan forum diskusi dengan Next.js 15: sudut pandang berimbang, reaksi berbasis argumen sebagai pengganti like, moderasi, dan impor RSS yang dikategorikan LLM.',
    },
    stats: [
      { value: '18', label: { en: 'news categories', id: 'kategori berita' } },
      { value: '3', label: { en: 'reaction types, no likes', id: 'jenis reaksi, tanpa like' } },
      { value: '3', label: { en: 'RSS sources imported', id: 'sumber RSS diimpor' } },
    ],
    stack: ['Next.js 15', 'TypeScript', 'PostgreSQL', 'Prisma', 'Auth.js', 'OpenRouter'],
    caseStudy: {
      overview: {
        en: 'Built for a Pancasila course: a news portal that practises peace journalism, with a forum where readers argue without dehumanising each other. The project maps each of the five values of Pancasila to a concrete feature in the code.',
        id: 'Dibuat untuk mata kuliah Pancasila: portal berita yang menerapkan jurnalisme damai, dengan forum tempat pembaca berdebat tanpa saling merendahkan. Proyek ini memetakan setiap sila Pancasila ke fitur nyata di kodenya.',
      },
      problem: {
        en: 'Comment sections reward outrage, and like buttons measure agreement rather than reasoning. A portal for peaceful discussion needs the interface itself to ask for sources and other perspectives.',
        id: 'Kolom komentar memberi panggung pada kemarahan, dan tombol like mengukur rasa setuju, bukan nalar. Portal untuk diskusi yang damai butuh antarmuka yang sendiri meminta sumber dan sudut pandang lain.',
      },
      approach: {
        en: 'Next.js 15 with server components and ISR, PostgreSQL on Supabase through Prisma, Auth.js and Zod. Controversial articles must carry a balanced-viewpoint box with at least two entries. Forum reactions are “strong argument”, “needs a source” and “another perspective”. A Vercel cron imports RSS from ANTARA, Republika and CNN Indonesia, and an LLM categorises and rewrites the items.',
        id: 'Next.js 15 dengan server component dan ISR, PostgreSQL di Supabase lewat Prisma, Auth.js, dan Zod. Artikel kontroversial wajib memuat kotak sudut pandang berimbang dengan minimal dua isi. Reaksi forum berupa “argumen kuat”, “butuh sumber”, dan “sudut pandang lain”. Cron Vercel mengimpor RSS dari ANTARA, Republika, dan CNN Indonesia, lalu LLM mengategorikan dan menulis ulang isinya.',
      },
      broke: {
        en: 'Letting people reply without an account keeps the forum open but invites abuse. Replies are sanitised and rate-limited, any reply can be reported, and editors work through a moderation queue in the dashboard.',
        id: 'Membolehkan orang membalas tanpa akun membuat forum tetap terbuka, tapi juga mengundang penyalahgunaan. Balasan disanitasi dan dibatasi frekuensinya, setiap balasan bisa dilaporkan, dan editor memproses antrean moderasi di dashboard.',
      },
      results: {
        en: 'Has a public demo on Vercel (linked from the README), with NewsArticle structured data on every article, security headers and accessible defaults (visible focus, reduced motion, about 12:1 text contrast).',
        id: 'Punya demo publik di Vercel (ditautkan dari README), dengan data terstruktur NewsArticle di setiap artikel, security header, dan aksesibilitas bawaan (fokus terlihat, reduced motion, kontras teks sekitar 12:1).',
      },
    },
  },
  {
    slug: 'sapux',
    repo: 'sapuX',
    title: 'SapuX',
    categories: ['tools'],
    journeys: ['dev'],
    summary: {
      en: 'A Chrome extension that unfollows X accounts inactive for 6–12 months, filtered by follower count. Free, and nothing leaves your browser.',
      id: 'Chrome extension yang meng-unfollow akun X yang tidak aktif 6–12 bulan, dengan filter jumlah follower. Gratis, dan tidak ada data yang keluar dari browser.',
    },
    stats: [
      { value: 'Free', label: { en: 'for everyone', id: 'untuk semua' } },
      { value: '0', label: { en: 'third-party servers', id: 'server pihak ketiga' } },
      { value: '6–12', label: { en: 'months inactive', id: 'bulan tidak aktif' } },
    ],
    stack: ['Chrome Extension', 'JavaScript'],
    gallery: [
      {
        src: '/images/work/sapux/review.webp',
        width: 720,
        height: 1384,
        alt: { en: 'SapuX Review tab: accounts grouped as inactive, small and one-way, each with days since its last post', id: 'Tab Review SapuX: akun dikelompokkan jadi tidak aktif, kecil, dan satu arah, masing-masing dengan hari sejak post terakhir' },
        caption: {
          en: 'The Review tab after a scan of a test account: who has been silent, for how long, and who to keep. Simulation mode is on until you turn it off.',
          id: 'Tab Review setelah memindai akun uji: siapa yang diam, sudah berapa lama, dan siapa yang dipertahankan. Mode simulasi aktif sampai kamu matikan.',
        },
      },
      {
        src: '/images/work/sapux/confirm.webp',
        width: 720,
        height: 1384,
        alt: { en: 'SapuX confirmation before a live run: accounts to unfollow, estimated time and warnings', id: 'Konfirmasi SapuX sebelum menjalankan sungguhan: jumlah akun, perkiraan waktu, dan peringatan' },
        caption: {
          en: 'Before a live run it shows how many accounts, how long it will take, and which ones may still be active.',
          id: 'Sebelum menjalankan sungguhan, SapuX menunjukkan jumlah akun, perkiraan waktu, dan akun mana yang mungkin masih aktif.',
        },
      },
      {
        src: '/images/work/sapux/queue.webp',
        width: 720,
        height: 1384,
        alt: { en: 'SapuX queue card after the daily limit: Resume or Discard', id: 'Kartu antrean SapuX setelah batas harian: Resume atau Discard' },
        caption: {
          en: 'A daily limit stops the run; what is left waits in a queue you can resume the next day.',
          id: 'Batas harian menghentikan proses; sisanya menunggu di antrean yang bisa dilanjutkan besok.',
        },
      },
    ],
    caseStudy: {
      overview: {
        en: 'SapuX ("sapu" means broom) cleans up the accounts you follow on X: anyone silent for six months to a year, optionally filtered by follower count.',
        id: 'SapuX membersihkan akun yang kamu follow di X: siapa pun yang diam enam bulan sampai setahun, dengan filter jumlah follower opsional.',
      },
      problem: {
        en: 'Third-party unfollow tools ask for full account access. Handing your X session to a stranger’s server is a security risk.',
        id: 'Tools unfollow pihak ketiga meminta akses penuh ke akun. Menyerahkan sesi X ke server orang lain adalah risiko keamanan.',
      },
      approach: {
        en: 'Everything runs inside your own browser as an extension. No backend, no account handover.',
        id: 'Semuanya berjalan di dalam browser sendiri sebagai extension. Tanpa backend, tanpa menyerahkan akun.',
      },
      broke: {
        en: 'Releasing it publicly means designing for people who are not me: safe defaults and clear limits matter more than raw speed.',
        id: 'Merilisnya ke publik berarti mendesain untuk orang lain: default yang aman dan batas yang jelas lebih penting daripada kecepatan.',
      },
      results: {
        en: 'Open source on GitHub and free for anyone to use.',
        id: 'Open source di GitHub dan gratis dipakai siapa saja.',
      },
    },
  },
  {
    slug: 'thesis-xgboost-lstm-btc',
    title: 'XGBoost vs LSTM, pre & post ETF',
    categories: ['research', 'ml'],
    journeys: ['ai', 'crypto'],
    summary: {
      en: 'Final thesis: predicting Bitcoin’s daily close with fused technical and on-chain features, compared before and after spot ETF approval.',
      id: 'Tugas akhir: memprediksi harga penutupan harian Bitcoin dengan fusi fitur teknikal dan on-chain, dibandingkan sebelum dan sesudah persetujuan ETF spot.',
    },
    stats: [
      { value: '2', label: { en: 'models', id: 'model' } },
      { value: '2', label: { en: 'market regimes', id: 'rezim pasar' } },
    ],
    stack: ['Python', 'XGBoost', 'LSTM', 'Binance BTCUSDT', 'Coin Metrics'],
    caseStudy: {
      overview: {
        en: '“Comparative analysis of XGBoost and LSTM for Bitcoin daily closing price prediction based on fusion of technical indicators and on-chain data, pre and post spot ETF.”',
        id: '“Analisis Komparasi Algoritma XGBoost dan LSTM untuk Prediksi Harga Penutupan Harian Bitcoin Berbasis Fusion of Technical Indicators and On-Chain Data pada Periode Pra dan Pasca ETF Spot.”',
      },
      problem: {
        en: 'Spot ETF approval changed who trades Bitcoin. A model that worked before may not work after, and most studies ignore the break.',
        id: 'Persetujuan ETF spot mengubah siapa yang memperdagangkan Bitcoin. Model yang bekerja sebelumnya belum tentu bekerja sesudahnya, dan banyak studi mengabaikan perubahan ini.',
      },
      approach: {
        en: 'Daily BTCUSDT prices from Binance fused with Coin Metrics on-chain data, evaluated separately for the pre-ETF and post-ETF periods.',
        id: 'Harga harian BTCUSDT dari Binance difusikan dengan data on-chain Coin Metrics, lalu dievaluasi terpisah untuk periode pra dan pasca ETF.',
      },
      broke: {
        en: 'Every experiment is logged, including the ones that did not work. The thesis is as much about honest comparison as about the best score.',
        id: 'Setiap eksperimen dicatat, termasuk yang gagal. Tugas akhir ini soal perbandingan yang jujur, bukan hanya skor terbaik.',
      },
      results: {
        en: 'In progress; a journal version is being prepared.',
        id: 'Sedang berjalan; versi jurnal sedang disiapkan.',
      },
    },
  },
]
