import type { L10n, Lang } from './types'

export const SITE = {
  url: 'https://masterputra.tech',
  name: 'Timotius Kusuma Wardana Putra',
  shortName: 'Timotius',
  alias: 'masterputra',
  role: { en: 'Full-stack & Web3 developer', id: 'Full-stack & Web3 developer' } as L10n,
  location: { en: 'Kediri, Indonesia', id: 'Kediri, Indonesia' } as L10n,
  /** search-result snippet (meta description): 50-160 characters, which Bing and Google show in full */
  metaDescription: {
    en: 'Timotius Kusuma Wardana Putra (masterputra), full-stack and Web3 developer from Kediri, Indonesia: trading bots, on-chain apps, ML models and Rust tools.',
    id: 'Timotius Kusuma Wardana Putra (masterputra), full-stack dan Web3 developer dari Kediri: bot trading, aplikasi on-chain, model ML, dan aplikasi Rust.',
  } as L10n,
  identity: {
    en: 'Timotius Kusuma Wardana Putra (masterputra) is a full-stack and Web3 developer from Kediri, Indonesia, focused on crypto and AI: trading bots, on-chain apps, ML models and Rust desktop tools.',
    id: 'Timotius Kusuma Wardana Putra (masterputra) adalah full-stack dan Web3 developer dari Kediri, Indonesia, yang fokus di crypto dan AI: bot trading, aplikasi on-chain, model machine learning, dan aplikasi desktop Rust.',
  } as L10n,
  tagline: {
    en: 'I used to trade the market. Now I build for it.',
    id: 'Dulu saya trading di pasar. Sekarang saya membangun untuknya.',
  } as L10n,
  githubUser: 'masterputra169',
  /**
   * One CV per site language (public/cv-en.pdf, public/cv-id.pdf), shown on /cv/ and /id/cv/.
   * `pages` are the PDF pages rendered at 150 dpi (public/images/cv/cv-<lang>-<n>.webp, 1241×1754),
   * so the CV can be read on phones whose browsers download PDFs instead of showing them.
   * After replacing a PDF: pdftoppm -r 150 -png public/cv-en.pdf <tmp>/cv-en, then convert to WebP.
   */
  cv: {
    en: { url: '/cv-en.pdf', file: 'CV_Timotius_Kusuma_Wardana_Putra_EN.pdf', name: 'English', pages: 2 },
    id: { url: '/cv-id.pdf', file: 'CV_Timotius_Kusuma_Wardana_Putra_ID.pdf', name: 'Bahasa Indonesia', pages: 2 },
  } as Record<Lang, { url: string; file: string; name: string; pages: number }> | null,
  email: 'timotiusputra1@gmail.com' as string | null,
  /** What I am doing right now: shown on /about, in the contact section and on the experience entry */
  status: {
    en: 'Open to work: full-stack, Web3 and AI roles.',
    id: 'Terbuka untuk pekerjaan: posisi full-stack, Web3, dan AI.',
  } as L10n,
  photo: '/images/timotius.webp',
  photoJpg: '/images/timotius.jpg',
  avatar: '/images/avatar.jpg',
  /** the X profile picture and bio, shown with the X link (hero, /about card, contact) */
  xProfile: {
    avatar: '/images/x-avatar.webp',
    name: 'masterputra',
    bio: 'comeback arc | builder arc',
    /** the full profile artwork (the avatar is its centre square), shown in the X pop-up */
    artwork: { src: '/images/x-pfp.webp', width: 1000, height: 1258 },
    /** screenshot of the X profile (followers, smart followers), shown in the X pop-up */
    snapshot: { src: '/images/x-profile.webp', width: 472, height: 617, date: { en: 'November 2026', id: 'November 2026' } as L10n },
  },
}

/** /about: the opening line under the name (the name itself is the heading, so it is not repeated) */
export const ABOUT = {
  lead: {
    en: 'Full-stack and Web3 developer from Kediri, Indonesia, focused on crypto and AI: trading bots, on-chain apps, ML models and Rust desktop tools.',
    id: 'Full-stack dan Web3 developer dari Kediri, Indonesia, yang fokus di crypto dan AI: bot trading, aplikasi on-chain, model machine learning, dan aplikasi desktop Rust.',
  } as L10n,
  story: {
    en: 'I came to code through markets. Four years of trading, airdrop hunting and alpha hunting taught me risk, patience and how protocols feel from the user’s side. Now I build the tools I wished I had: bots that know when to stop, payment rails for freelancers like me, and models I can explain.',
    id: 'Saya sampai ke dunia coding lewat pasar. Empat tahun trading, berburu airdrop, dan berburu alpha mengajari saya soal risiko, kesabaran, dan rasanya memakai protokol dari sisi user. Sekarang saya membangun tools yang dulu saya cari: bot yang tahu kapan berhenti, jalur pembayaran untuk freelancer seperti saya, dan model yang bisa saya jelaskan.',
  } as L10n,
  /** "at a glance" numbers; keep them true (the trades are the bot's paper trades, followers as of the X snapshot) */
  glance: [
    { value: '4+', label: { en: 'years in crypto', id: 'tahun di crypto' } },
    { value: '800+', label: { en: 'paper trades by my bot', id: 'trade simulasi bot saya' } },
    { value: 'repos', label: { en: 'public repositories on GitHub', id: 'repositori publik di GitHub' } },
    { value: { en: '1,791', id: '1.791' }, label: { en: 'followers on X', id: 'follower di X' } },
  ] as Array<{ value: string | L10n; label: L10n }>,
}

export const SOCIALS = [
  { key: 'x', label: 'X', handle: '@masterputra6969', url: 'https://x.com/masterputra6969' },
  { key: 'instagram', label: 'Instagram', handle: '@masterputra_99', url: 'https://www.instagram.com/masterputra_99/' },
  { key: 'github', label: 'GitHub', handle: 'masterputra169', url: 'https://github.com/masterputra169' },
  { key: 'linkedin', label: 'LinkedIn', handle: 'Timotius K. W. Putra', url: 'https://www.linkedin.com/in/timotius-kusuma-wardana-putra/' },
] as const

/** "current arc" status. Edit freely;, the label cycles through these */
export const ARCS = [
  { key: 'builder', label: 'builder arc', meaning: { en: 'Shipping projects', id: 'Sedang shipping proyek' } },
  { key: 'locked', label: 'locked in arc', meaning: { en: 'Heads down: thesis, study, code every day', id: 'Fokus penuh: TA, belajar, ngoding tiap hari' } },
  { key: 'crypto', label: 'crypto arc', meaning: { en: 'Active in the market and on-chain', id: 'Aktif di pasar dan on-chain' } },
] as const

export const EXPERTISE = {
  shipping: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'Rust', 'Laravel', 'Filament', 'Firebase', 'XGBoost', 'LightGBM', 'Solana', 'EVM / Base', 'MCP servers', 'Cloudflare', 'VPS'],
  obsessed: [
    { en: 'Game theory', id: 'Game theory' },
    { en: 'Quant finance: Monte Carlo, copulas, Brier score', id: 'Quant finance: Monte Carlo, copula, Brier score' },
    { en: 'On-chain analytics', id: 'Analisis data on-chain' },
    { en: 'Prediction markets', id: 'Prediction market' },
    { en: 'Liquidity providing', id: 'Liquidity providing' },
  ] as L10n[],
}

/** `start` (YYYY-MM) orders the list: newest first, whatever order the entries are written in. */
export const EXPERIENCE = [
  { start: '2026-09', org: 'PT PLN (Persero) UP3 Kediri', role: { en: 'Web development intern', id: 'Magang pengembangan web' }, period: { en: '7 Sep – 30 Nov 2026', id: '7 Sep – 30 Nov 2026' }, note: { en: 'Built two web apps for the office: a QR-code attendance and activity platform (forms, quizzes, digital signatures, exports) and a portal for internship applications and intern management.', id: 'Membangun dua aplikasi web untuk kantor: platform presensi QR Code dan aktivitas kegiatan (formulir, kuis, tanda tangan digital, ekspor) serta portal pendaftaran dan pengelolaan peserta magang.' } },
  { start: '2026-07', org: 'Indonesia Web3 Hackathon 2026 · online workshop', role: { en: 'Workshop participant', id: 'Peserta workshop' }, period: { en: 'Jul – Aug 2026', id: 'Jul – Agu 2026' }, note: { en: 'The hackathon’s weekly online workshops: Web3 fundamentals, smart contracts in Solidity, AI × Web3. Mentored by Dev Web3 Jogja.', id: 'Workshop online mingguan dari hackathon ini: fundamental Web3, smart contract dengan Solidity, AI × Web3. Dimentori Dev Web3 Jogja.' } },
  { start: '2026-04', org: 'Superteam Indonesia · National Campus Hackathon 2026', role: { en: 'Hackathon participant (dollarkilat)', id: 'Peserta hackathon (dollarkilat)' }, period: { en: 'Apr – May 2026', id: 'Apr – Mei 2026' }, note: { en: 'Built dollarkilat, a Solana payment PWA, with a team; the hackathon also required every team to submit to Colosseum Frontier 2026.', id: 'Membangun dollarkilat, PWA pembayaran Solana, bersama tim; hackathon ini juga mewajibkan setiap tim submit ke Colosseum Frontier 2026.' } },
  { start: '2023-09', org: 'Universitas Dian Nuswantoro · PSDKU Kediri', role: { en: 'B.Sc. Informatics Engineering', id: 'S1 Teknik Informatika' }, period: { en: '2023 – present', id: '2023 – sekarang' }, note: { en: 'Final-year thesis on Bitcoin price prediction.', id: 'Tugas akhir tentang prediksi harga Bitcoin.' } },
] as const

export const CERTIFICATES = [
  {
    slug: 'indonesia-web3-hackathon-2026',
    title: 'Online Workshop Indonesia Web3 Hackathon 2026',
    issuer: 'Binance Academy, BNB Chain, Coinvestasi · mentoring by Dev Web3 Jogja',
    date: { en: 'Jul 5 – Aug 30, 2026', id: '5 Jul – 30 Agu 2026' },
    topics: { en: 'Web3 fundamentals, smart contract development, AI × Web3', id: 'Fundamental Web3, smart contract development, AI × Web3' },
    verify: null as string | null,
  },
  {
    slug: 'asean-data-science-explorers-2026',
    title: 'ASEAN Data Science Explorers 2026 Enablement Session: SAP Analytics Cloud',
    issuer: 'SAP & ASEAN Foundation',
    date: { en: '2026', id: '2026' },
    topics: { en: 'SAP Analytics Cloud training session', id: 'Sesi pelatihan SAP Analytics Cloud' },
    verify: null as string | null,
  },
  {
    slug: 'ibm-cloud-computing',
    title: 'Introduction to Cloud Computing',
    issuer: 'IBM via Coursera',
    date: { en: 'Apr 12, 2026', id: '12 Apr 2026' },
    topics: { en: 'Cloud service models, deployment models, cloud-native basics', id: 'Model layanan cloud, model deployment, dasar cloud-native' },
    verify: 'https://coursera.org/verify/JJ8EY4UTVTRB',
  },
  {
    slug: 'ibm-supervised-ml',
    title: 'Supervised Machine Learning: Classification',
    issuer: 'IBM via Coursera',
    date: { en: 'Apr 9, 2026', id: '9 Apr 2026' },
    topics: { en: 'Classification models and evaluation', id: 'Model klasifikasi dan evaluasinya' },
    verify: 'https://coursera.org/verify/PNB7MJBIBW66',
  },
]

export const FAQ: Array<{ q: L10n; a: L10n }> = [
  {
    q: { en: 'Who is Timotius Kusuma Wardana Putra?', id: 'Siapa Timotius Kusuma Wardana Putra?' },
    a: {
      en: 'Timotius Kusuma Wardana Putra, also known as masterputra, is a full-stack and Web3 developer and Informatics Engineering student at Universitas Dian Nuswantoro in Kediri, Indonesia, who completed a web development internship at PLN UP3 Kediri (September to November 2026). He spent about four years in crypto as a trader, airdrop hunter and alpha hunter before becoming a builder, and now focuses on crypto and AI.',
      id: 'Timotius Kusuma Wardana Putra, dikenal juga sebagai masterputra, adalah full-stack dan Web3 developer sekaligus mahasiswa Teknik Informatika Universitas Dian Nuswantoro di Kediri, Indonesia, yang telah menyelesaikan magang pengembangan web di PLN UP3 Kediri (September–November 2026). Ia menghabiskan sekitar empat tahun di crypto sebagai trader, airdrop hunter, dan alpha hunter sebelum menjadi builder, dan kini fokus di crypto dan AI.',
    },
  },
  {
    q: { en: 'What has masterputra built?', id: 'Apa saja yang sudah dibangun masterputra?' },
    a: {
      en: 'A Polymarket 15-minute trading bot for Bitcoin, Ether and Solana with a calibrated XGBoost + LightGBM ensemble and a public research portal; MasterMint, a pure-Rust app, CLI and MCP server for safe NFT minting on EVM chains, Solana and Bitcoin; dollarkilat, an open-source MVP of a Solana payment PWA for Indonesian freelancers; BookmarkMaster and MediaVault, local-first Windows desktop apps written in pure Rust; Alphabot Auto Entry, a webhook-driven NFT raffle service; an atomic arbitrage bot for Uniswap V4 on Robinhood Chain; Anyaman, a peace-journalism news portal and forum; SapuX, a Chrome extension that unfollows inactive X accounts; and thesis research comparing XGBoost and LSTM for Bitcoin price prediction.',
      id: 'Bot trading Polymarket 15 menit untuk Bitcoin, Ether, dan Solana dengan ensemble XGBoost + LightGBM terkalibrasi dan portal riset publik; MasterMint, aplikasi, CLI, dan server MCP dalam Rust murni untuk minting NFT yang aman di chain EVM, Solana, dan Bitcoin; dollarkilat, MVP open source berupa PWA pembayaran Solana untuk freelancer Indonesia; BookmarkMaster dan MediaVault, aplikasi desktop Windows local-first yang ditulis murni dengan Rust; Alphabot Auto Entry, layanan raffle NFT berbasis webhook; bot arbitrase atomik untuk Uniswap V4 di Robinhood Chain; Anyaman, portal berita dan forum jurnalisme damai; SapuX, Chrome extension untuk unfollow akun X yang tidak aktif; dan riset tugas akhir yang membandingkan XGBoost dan LSTM untuk prediksi harga Bitcoin.',
    },
  },
  {
    q: { en: 'What technologies does he use?', id: 'Teknologi apa yang ia pakai?' },
    a: {
      en: 'React, Next.js and TypeScript on the frontend; Node.js, Python, Laravel with Filament, and Firebase on the backend; Rust with egui for desktop apps and local MCP servers; XGBoost, LightGBM and LSTM for machine learning; LLM APIs through OpenRouter; Solana and EVM chains such as Base for Web3.',
      id: 'React, Next.js, dan TypeScript di frontend; Node.js, Python, Laravel dengan Filament, dan Firebase di backend; Rust dengan egui untuk aplikasi desktop dan server MCP lokal; XGBoost, LightGBM, dan LSTM untuk machine learning; API LLM lewat OpenRouter; Solana dan chain EVM seperti Base untuk Web3.',
    },
  },
  {
    q: { en: 'Is he open to work?', id: 'Apakah ia terbuka untuk pekerjaan?' },
    a: {
      en: 'Yes. He is looking for full-stack, Web3, fintech and data roles, remote or in Indonesia, where he can keep building systems that work with real money and real data. His CV is at masterputra.tech/cv.',
      id: 'Ya. Ia mencari posisi full-stack, Web3, fintech, dan data, remote atau di Indonesia, tempat ia bisa terus membangun sistem yang bekerja dengan uang dan data sungguhan. CV-nya ada di masterputra.tech/cv.',
    },
  },
  {
    q: { en: 'Where can I find him online?', id: 'Di mana saya bisa menemukannya?' },
    a: {
      en: 'By email at timotiusputra1@gmail.com, on LinkedIn as Timotius Kusuma Wardana Putra, on GitHub as masterputra169, on X as @masterputra6969 and on Instagram as @masterputra_99.',
      id: 'Lewat email di timotiusputra1@gmail.com, di LinkedIn sebagai Timotius Kusuma Wardana Putra, di GitHub sebagai masterputra169, di X sebagai @masterputra6969, dan di Instagram sebagai @masterputra_99.',
    },
  },
]
