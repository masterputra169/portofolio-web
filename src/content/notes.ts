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
    slug: 'clustering-bookmarks-into-categories',
    date: '2026-12-17',
    draft: false,
    tags: ['Rust', 'machine learning', 'embeddings'],
    title: {
      en: 'Letting 2,800 bookmarks sort themselves into categories',
      id: 'Membiarkan 2.800 bookmark menyusun kategorinya sendiri',
    },
    description: {
      en: 'How BookmarkMaster finds its own categories: spherical k-means++ on embeddings, mean-centring to remove a shared bias, and a silhouette score that picks how many groups there are.',
      id: 'Cara BookmarkMaster menemukan kategorinya sendiri: spherical k-means++ pada embedding, mean-centering untuk membuang bias bersama, dan skor silhouette yang memilih berapa banyak kelompok.',
    },
    body: {
      en: `My own [BookmarkMaster](/work/bookmarkmaster/) library holds about 2,800 saved posts. Each one has an embedding, a vector that places similar posts near each other. Categories could be typed by hand, but the app can also find them: cluster the vectors and let an AI name each cluster. The clustering is plain Rust, in one file.

## Spherical k-means++

Embeddings are compared by direction, not length, so the vectors are normalised to unit length and clustered with **spherical** k-means: a post joins the centroid it points most closely towards (the highest dot product), and each centroid is the normalised average of its posts. Starting centroids are chosen k-means++ style, spread out instead of random, and every k is run three times with different seeds, keeping the run whose posts sit closest to their centroids.

## Removing the shared bias first

Embeddings from one model tend to point into the same narrow cone: every vector shares a common component, which makes everything look a little similar to everything else. Before clustering, the code subtracts the mean vector from all of them and normalises again (only with at least four vectors). What is left is what makes each post different.

## Choosing how many categories

The app does not ask for a number. It tries a range of k that grows with the library: 2 to 6 for under 20 posts, up to 8 to 18 for 800 or more. Each k is scored with the cosine **silhouette**, which measures how much closer a post is to its own cluster than to the nearest other one. Two small adjustments shape the choice:

- a tiny bonus that grows with the logarithm of k, so a split that is nearly as clean is allowed to be finer;
- a penalty when one cluster swallows more than 65% of the posts, which is usually one big bucket called "misc".

A user can still force a number from 2 to 20.

## Naming

Each cluster then gets a name and a one-line description from the AI model, duplicate names are made unique, and the user can rename, merge or delete categories. In my library the result is 15 categories, such as AI coding tools, learning to program, financial market news, and airdrops and testnets.

## The lesson

Clustering text embeddings works much better once you remove what all the vectors have in common, and "how many groups" is a question the data can answer, as long as you tell it what a useless answer looks like.`,
      id: `Perpustakaan [BookmarkMaster](/id/work/bookmarkmaster/) milik saya berisi sekitar 2.800 postingan yang disimpan. Masing-masing punya embedding, vektor yang menempatkan postingan serupa saling berdekatan. Kategori bisa diketik manual, tapi aplikasi ini juga bisa menemukannya sendiri: kelompokkan vektornya, lalu biarkan AI memberi nama tiap kelompok. Clustering-nya ditulis dalam Rust biasa, dalam satu file.

## Spherical k-means++

Embedding dibandingkan berdasarkan arah, bukan panjang, jadi vektornya dinormalkan ke panjang satu lalu dikelompokkan dengan k-means **spherical**: sebuah postingan masuk ke centroid yang paling searah dengannya (dot product tertinggi), dan setiap centroid adalah rata-rata postingannya yang dinormalkan. Centroid awal dipilih dengan gaya k-means++, saling berjauhan alih-alih acak, dan setiap nilai k dijalankan tiga kali dengan seed berbeda, lalu diambil yang postingannya paling dekat ke centroid-nya.

## Membuang bias bersama lebih dulu

Embedding dari satu model cenderung mengarah ke kerucut sempit yang sama: setiap vektor punya komponen bersama, sehingga semuanya terlihat sedikit mirip satu sama lain. Sebelum clustering, kode mengurangi semua vektor dengan vektor rata-ratanya lalu menormalkan lagi (hanya kalau ada minimal empat vektor). Yang tersisa adalah apa yang membuat tiap postingan berbeda.

## Memilih berapa banyak kategori

Aplikasi tidak meminta angka. Ia mencoba rentang k yang membesar seiring ukuran perpustakaan: 2 sampai 6 untuk kurang dari 20 postingan, sampai 8 hingga 18 untuk 800 postingan atau lebih. Setiap k dinilai dengan **silhouette** kosinus, yang mengukur seberapa dekat sebuah postingan ke kelompoknya sendiri dibanding ke kelompok lain yang terdekat. Dua penyesuaian kecil membentuk pilihannya:

- bonus kecil yang naik mengikuti logaritma k, supaya pembagian yang hampir sama rapinya boleh lebih rinci;
- penalti kalau satu kelompok menelan lebih dari 65% postingan, yang biasanya berarti satu wadah besar bernama "lain-lain".

Pengguna tetap bisa memaksa angka antara 2 dan 20.

## Penamaan

Setiap kelompok lalu diberi nama dan deskripsi satu baris oleh model AI, nama yang kembar dibuat unik, dan pengguna bisa mengganti nama, menggabungkan, atau menghapus kategori. Di perpustakaan saya hasilnya 15 kategori, misalnya alat AI coding, belajar pemrograman, berita pasar finansial, serta airdrop dan testnet.

## Pelajarannya

Clustering embedding teks bekerja jauh lebih baik setelah kamu membuang apa yang dimiliki bersama oleh semua vektor, dan "berapa banyak kelompok" adalah pertanyaan yang bisa dijawab data, asalkan kamu memberi tahu seperti apa jawaban yang tidak berguna.`,
    },
  },
  {
    slug: 'retryable-or-permanent',
    date: '2026-12-17',
    draft: false,
    tags: ['Rust', 'reliability', 'pipelines'],
    title: {
      en: 'Retryable or permanent: sorting failures before retrying them',
      id: 'Bisa dicoba ulang atau permanen: memilah kegagalan sebelum mengulanginya',
    },
    description: {
      en: 'A pipeline that downloads thousands of social posts will see deleted videos, geo-blocks and rate limits. How BookmarkMaster sorts failures so "retry all" only retries what can succeed.',
      id: 'Pipeline yang mengunduh ribuan postingan media sosial pasti bertemu video terhapus, blokir wilayah, dan batas laju. Cara BookmarkMaster memilah kegagalan supaya "coba ulang semua" hanya mengulang yang bisa berhasil.',
    },
    body: {
      en: `[BookmarkMaster](/work/bookmarkmaster/) downloads the media behind every saved post and sends it to an AI model. With thousands of posts from TikTok, Instagram and X, some always fail. A single "Retry all" button would spend time and AI credits on posts that can never succeed, and bury the few that can.

## Two kinds of failure

Every failed job is classified, deterministically, into one of a few categories:

| Category | Kind |
|---|---|
| Network error | retryable |
| Rate limit | retryable |
| AI error | retryable |
| Unavailable media (deleted) | permanent |
| Geo-restricted | permanent, or fixable with a VPN |
| Login required | permanent, or fixable by signing in |

## What the user can do with that

- **Smart Retry** retries every transient failure and skips the deleted and geo-blocked ones automatically.
- **Auto-archive** moves unavailable or geo-restricted items to an Archived state, per item, per group or automatically, so they stop counting as failures.
- **Roll back** an item or a whole group to Failed at any time, for example after deciding an archive was wrong.
- **Retry geo/login** runs just those items again after switching on a VPN or signing in.
- **Grouped alerts** collapse repeated log lines into one with a count, so a burst of identical errors does not hide the one different one.

On my own library the dashboard showed 3 failed items and 454 archived: the 454 are posts whose media is unavailable or geo-restricted, and they no longer clutter the work queue.

## The lesson

Before you add a retry button, decide which failures a retry can fix. Sort them once, deterministically, and let people act on the groups.`,
      id: `[BookmarkMaster](/id/work/bookmarkmaster/) mengunduh media di balik setiap postingan yang disimpan lalu mengirimnya ke model AI. Dengan ribuan postingan dari TikTok, Instagram, dan X, selalu ada yang gagal. Satu tombol "Coba ulang semua" akan menghabiskan waktu dan kredit AI untuk postingan yang tidak akan pernah berhasil, dan menenggelamkan sedikit yang bisa.

## Dua jenis kegagalan

Setiap job yang gagal diklasifikasikan secara deterministik ke salah satu dari beberapa kategori:

| Kategori | Jenis |
|---|---|
| Error jaringan | bisa dicoba ulang |
| Batas laju | bisa dicoba ulang |
| Error AI | bisa dicoba ulang |
| Media tidak tersedia (terhapus) | permanen |
| Dibatasi wilayah | permanen, atau bisa diatasi dengan VPN |
| Perlu login | permanen, atau bisa diatasi dengan login |

## Yang bisa dilakukan pengguna

- **Smart Retry** mengulang semua kegagalan sementara dan otomatis melewati yang terhapus atau diblokir wilayah.
- **Arsip otomatis** memindahkan item yang tidak tersedia atau dibatasi wilayah ke status Archived, per item, per kelompok, atau otomatis, sehingga tidak lagi dihitung sebagai kegagalan.
- **Kembalikan** satu item atau satu kelompok ke Failed kapan saja, misalnya setelah memutuskan bahwa arsipnya keliru.
- **Retry geo/login** menjalankan ulang item-item itu saja setelah VPN dinyalakan atau setelah login.
- **Peringatan berkelompok** menggabungkan baris log yang berulang menjadi satu dengan jumlahnya, jadi rentetan error yang sama tidak menyembunyikan satu error yang berbeda.

Di perpustakaan saya, dashboard menunjukkan 3 item gagal dan 454 diarsipkan: 454 itu adalah postingan yang medianya tidak tersedia atau dibatasi wilayah, dan tidak lagi mengotori antrean kerja.

## Pelajarannya

Sebelum menambah tombol coba ulang, putuskan kegagalan mana yang bisa diperbaiki dengan mencoba ulang. Pilah sekali, secara deterministik, dan biarkan orang bertindak pada kelompoknya.`,
    },
  },
  {
    slug: 'automating-your-own-account-safely',
    date: '2026-12-17',
    draft: false,
    tags: ['browser extensions', 'security', 'automation'],
    title: {
      en: 'Automating your own X account without asking for trouble',
      id: 'Mengotomasi akun X sendiri tanpa cari masalah',
    },
    description: {
      en: 'SapuX unfollows inactive accounts from your browser. The design choices that keep it slow, reversible and safe: a rolling limit, stop on any error, simulation by default, and no server.',
      id: 'SapuX berhenti mengikuti akun yang tidak aktif langsung dari browser-mu. Pilihan desain yang membuatnya lambat, bisa dibatalkan, dan aman: batas bergulir, berhenti di error apa pun, simulasi sebagai default, dan tanpa server.',
    },
    body: {
      en: `[SapuX](/work/sapux/) is a Chrome extension that scans the accounts you follow on X, sorts them by when they last posted, and unfollows the ones you pick. Automating an account is easy to get wrong: too fast and the account gets limited, too eager and you lose people you meant to keep. Most of the work went into saying no.

## Slow on purpose

- A random pause of 20 to 45 seconds between unfollows, a 3 to 6 minute break every 10, and a default limit of 80 per 24 hours (500 at most). The pause cannot go below 10 seconds.
- The limit is **rolling**: only unfollows in the last 24 hours count, not "today", so it cannot double around midnight. When it is full, SapuX shows when the next slot opens.
- If X answers with a rate limit, a 403, a locked account or an unknown error, SapuX **stops completely**. No retries.

## Nothing irreversible by accident

- **Simulation mode is on by default.** A run goes through the whole flow without sending one unfollow and writes the result to History.
- Before every live run a confirmation shows how many accounts now, how many go to the queue, the estimated time and any warnings.
- Accounts with no data are kept in their own group and are not pre-selected. Your keep list, mutuals and big accounts are never touched.
- Every unfollow is logged, and anyone can be followed again with one click.
- What is left when the limit is hit, Stop is pressed or the tab closes waits in a queue you can resume.

## Nothing leaves the browser

- There is no server and no account. Requests go only to \`x.com\` and \`api.x.com\`; the font and icons are bundled.
- The session token lives in \`chrome.storage.session\`, which is memory only and gone when the browser closes. The \`auth_token\` cookie is never read.
- The panel lives in a closed Shadow DOM and renders names and bios with \`textContent\`, never \`innerHTML\`, so a malicious bio cannot inject markup.
- CSV cells starting with \`= + - @\` are escaped, so an export cannot run formulas in a spreadsheet.
- An imported backup goes through the same validator as the settings form, so every number is clamped and unknown fields are dropped.

## Telling quiet from inactive

"Last post" misses people who read but never post. If an account's following count changed between two scans, it is still using X, so SapuX counts it as active.

## The lesson

When a tool acts on someone's account, the defaults are the product: slow, reversible, stop on doubt, and simulate first.`,
      id: `[SapuX](/id/work/sapux/) adalah ekstensi Chrome yang memindai akun yang kamu ikuti di X, mengurutkannya berdasarkan kapan terakhir memposting, lalu berhenti mengikuti akun yang kamu pilih. Mengotomasi akun mudah salah: terlalu cepat, akunnya dibatasi; terlalu bersemangat, orang yang ingin kamu pertahankan ikut hilang. Sebagian besar kerjanya adalah berkata tidak.

## Sengaja lambat

- Jeda acak 20 sampai 45 detik antar-unfollow, istirahat 3 sampai 6 menit setiap 10 akun, dan batas default 80 per 24 jam (maksimal 500). Jedanya tidak bisa di bawah 10 detik.
- Batasnya **bergulir**: hanya unfollow dalam 24 jam terakhir yang dihitung, bukan "hari ini", jadi tidak bisa berlipat dua di sekitar tengah malam. Kalau penuh, SapuX menunjukkan kapan slot berikutnya terbuka.
- Kalau X menjawab dengan batas laju, 403, akun terkunci, atau error yang tidak dikenal, SapuX **berhenti total**. Tanpa percobaan ulang.

## Tidak ada yang permanen secara tidak sengaja

- **Mode simulasi aktif secara default.** Sebuah run menjalankan seluruh alur tanpa mengirim satu unfollow pun dan menulis hasilnya ke History.
- Sebelum setiap run sungguhan, konfirmasi menunjukkan berapa akun sekarang, berapa yang masuk antrean, perkiraan waktu, dan peringatan.
- Akun tanpa data disimpan di kelompoknya sendiri dan tidak dipilih otomatis. Daftar simpan, akun mutual, dan akun besar tidak pernah disentuh.
- Setiap unfollow dicatat, dan siapa pun bisa diikuti lagi dengan satu klik.
- Sisa akun saat batas tercapai, tombol Stop ditekan, atau tab tertutup menunggu di antrean yang bisa dilanjutkan.

## Tidak ada yang keluar dari browser

- Tidak ada server dan tidak ada akun. Request hanya ke \`x.com\` dan \`api.x.com\`; font dan ikon sudah dibundel.
- Token sesi disimpan di \`chrome.storage.session\`, yang hanya di memori dan hilang saat browser ditutup. Cookie \`auth_token\` tidak pernah dibaca.
- Panelnya ada di Shadow DOM tertutup dan menampilkan nama serta bio dengan \`textContent\`, tidak pernah \`innerHTML\`, jadi bio berbahaya tidak bisa menyisipkan markup.
- Sel CSV yang diawali \`= + - @\` di-escape, jadi file ekspor tidak bisa menjalankan formula di spreadsheet.
- Cadangan yang diimpor melewati validator yang sama dengan form pengaturan, jadi setiap angka dibatasi ke rentang aman dan field yang tidak dikenal dibuang.

## Membedakan pendiam dari tidak aktif

"Postingan terakhir" melewatkan orang yang membaca tapi tidak pernah memposting. Kalau jumlah following sebuah akun berubah di antara dua pemindaian, akun itu masih memakai X, jadi SapuX menghitungnya aktif.

## Pelajarannya

Kalau sebuah alat bertindak atas akun seseorang, pengaturan default-nya adalah produknya: lambat, bisa dibatalkan, berhenti saat ragu, dan simulasi lebih dulu.`,
    },
  },
  {
    slug: 'forty-nine-magic-numbers',
    date: '2026-12-17',
    draft: false,
    tags: ['trading bots', 'testing', 'refactoring'],
    title: {
      en: 'Moving 49 magic numbers into config without changing one decision',
      id: 'Memindahkan 49 angka ajaib ke konfigurasi tanpa mengubah satu keputusan pun',
    },
    description: {
      en: 'My bot\'s trade filters compared against 49 hard-coded numbers. How they became bounded, validated settings, and the golden test that proved the refactor changed nothing.',
      id: 'Filter trading bot saya membandingkan dengan 49 angka yang ditulis langsung di kode. Cara angka-angka itu menjadi pengaturan yang dibatasi dan divalidasi, dan golden test yang membuktikan refactor-nya tidak mengubah apa pun.',
    },
    body: {
      en: `The entry filters of my [Polymarket bot](/work/polymarket-btc-15-minutes/) are about twenty numbered gates: minimum model confidence, price floor and ceiling, spreads, time windows and more. Behind them were 49 numbers written straight into the code. Testing a different threshold meant editing code and redeploying.

## Every number gets a name, a default and bounds

The 49 numbers moved to one module. Each has a default (the old literal), allowed bounds, and an environment override \`FILTER_<NAME>\`, read once at startup.

## Refuse a bad override instead of ignoring it

An override is **refused at startup with a warning** when it is not a number, falls outside its bounds, or turns an ordered pair upside down (a lower bound above its upper bound, a relaxed confidence stricter than the normal one). It is never silently replaced by the default, because a setting that quietly does nothing is worse than an error: you think you changed the strategy and you did not.

## Proving nothing changed

A refactor like this is only safe if every decision stays the same. Before moving anything, I recorded the output of the filter function for 20,000 seeded random inputs and stored a hash of the results. The golden test runs the same 20,000 inputs through the new code and compares hashes. It still passes, so with no override set, the bot filters exactly as before.

## The rules around it

- Changing an override changes which trades the bot takes, so during an evaluation it restarts the evaluation window.
- The dashboard still reads the shared defaults and does not see overrides. That is written down, so nobody trusts the dashboard's numbers for a tuned bot.

This is how the bot's rule was later softened from the environment alone, and how it can be reverted by deleting three variables.

## The lesson

Turning constants into config is easy. Making it safe takes bounds, loud failures, and a test that proves the defaults reproduce the old behaviour exactly.`,
      id: `Filter entri [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya terdiri dari sekitar dua puluh gate bernomor: keyakinan model minimum, batas bawah dan atas harga, spread, jendela waktu, dan lainnya. Di baliknya ada 49 angka yang ditulis langsung di kode. Menguji ambang yang berbeda berarti mengubah kode dan deploy ulang.

## Setiap angka mendapat nama, default, dan batas

Ke-49 angka itu dipindahkan ke satu modul. Masing-masing punya default (nilai lamanya), batas yang diizinkan, dan override lewat variabel lingkungan \`FILTER_<NAMA>\`, dibaca sekali saat bot dinyalakan.

## Tolak override yang buruk, jangan abaikan

Override **ditolak saat start-up dengan peringatan** kalau bukan angka, di luar batasnya, atau membalik pasangan yang berurutan (batas bawah di atas batas atasnya, keyakinan versi longgar yang lebih ketat dari versi normal). Override tidak pernah diam-diam diganti default, karena pengaturan yang diam-diam tidak berpengaruh lebih buruk daripada error: kamu mengira sudah mengubah strategi, padahal belum.

## Membuktikan tidak ada yang berubah

Refactor seperti ini hanya aman kalau setiap keputusan tetap sama. Sebelum memindahkan apa pun, saya merekam keluaran fungsi filter untuk 20.000 input acak yang di-seed dan menyimpan hash hasilnya. Golden test menjalankan 20.000 input yang sama melalui kode baru lalu membandingkan hash-nya. Tes itu tetap lolos, jadi tanpa override apa pun, bot menyaring persis seperti sebelumnya.

## Aturan di sekitarnya

- Mengubah override mengubah trade mana yang diambil bot, jadi selama evaluasi berjalan, jendela evaluasinya dimulai ulang.
- Dashboard masih membaca default bersama dan tidak melihat override. Itu ditulis di dokumentasi, supaya tidak ada yang memercayai angka dashboard untuk bot yang sudah disetel.

Dengan cara inilah aturan bot kemudian dilonggarkan hanya lewat variabel lingkungan, dan bisa dikembalikan dengan menghapus tiga variabel.

## Pelajarannya

Mengubah konstanta jadi konfigurasi itu mudah. Membuatnya aman butuh batas, kegagalan yang jelas, dan tes yang membuktikan nilai default menghasilkan perilaku lama dengan persis.`,
    },
  },
  {
    slug: 'model-registry-after-losing-a-dataset',
    date: '2026-12-18',
    draft: false,
    tags: ['machine learning', 'MLOps', 'trading bots'],
    title: {
      en: 'I lost a training set, so I built a model registry',
      id: 'Saya kehilangan data latih, jadi saya membuat registry model',
    },
    description: {
      en: 'The training CSV of my live model was overwritten before anything kept a copy. The append-only registry that now records every model, its data, its gates and its deploys.',
      id: 'CSV data latih model live saya tertimpa sebelum ada yang menyimpan salinannya. Registry append-only yang sekarang mencatat setiap model, datanya, gate-nya, dan deploy-nya.',
    },
    body: {
      en: `On 24 September 2026 the training CSV of the model my [Polymarket bot](/work/polymarket-btc-15-minutes/) was running was overwritten by a new training run. The model files survived, but the exact data it learned from did not. Nobody could rebuild it or check a result against it any more.

## What the registry keeps

The registry is a folder in the repository:

- **\`journal.jsonl\`**, append-only: every model that is registered, every deploy gate it passed or failed, every evaluation, deploy, retirement, rollback and note.
- **\`models/<id>/\`**: the gzipped model files, a manifest with the source and a SHA-256 of every file, the metrics and the date range of the data, plus the training CSV, its metadata and the training report when they exist. A missing CSV is recorded together with the reason it is missing.
- **\`MODELS.md\`**, generated from the journal and never edited by hand.

## Every model has an id that tells you what it is

Ids look like \`20260924-p2-0d88d4\`: the date, the feature pipeline version and the first six characters of the XGBoost file's hash. The bot logs that id when it loads a model and stamps it on every trade, so the paper-trading report can split win rate, profit and "model vs market" by model. A model swap can no longer blur two models' results together.

## Backfilled from history

The registry was filled in from git history: all 17 models ever deployed, with their real deploy dates. The oldest ones, from February to April, are stored as references to their git commit to keep the repository small. Four models that only ever existed as local backups are marked as archived.

## Nothing trains around it

The automatic retrain registers every model it trains and **fails closed** if it cannot. It also writes the gate result, the deploy and any rollback to the journal.

## The lesson

Keep the data with the model, write history to an append-only file, and put the model's id on every decision it makes. You only need a registry once, and then it is too late to build one.`,
      id: `Pada 24 September 2026, CSV data latih model yang sedang dipakai [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya tertimpa oleh pelatihan baru. File modelnya selamat, tapi data persis yang dipelajarinya tidak. Tidak ada lagi yang bisa membangunnya ulang atau mengecek hasil terhadapnya.

## Isi registry

Registry-nya berupa folder di repository:

- **\`journal.jsonl\`**, append-only: setiap model yang didaftarkan, setiap gate deploy yang lolos atau gagal, setiap evaluasi, deploy, pensiun, rollback, dan catatan.
- **\`models/<id>/\`**: file model yang di-gzip, manifest berisi sumber dan SHA-256 setiap file, metrik dan rentang tanggal datanya, ditambah CSV data latih, metadatanya, dan laporan pelatihan kalau ada. CSV yang hilang dicatat beserta alasannya.
- **\`MODELS.md\`**, dihasilkan dari jurnal dan tidak pernah diedit manual.

## Setiap model punya id yang menjelaskan dirinya

Id-nya berbentuk \`20260924-p2-0d88d4\`: tanggal, versi pipeline fitur, dan enam karakter pertama hash file XGBoost. Bot mencatat id itu saat memuat model dan mencantumkannya di setiap trade, jadi laporan simulasi bisa memisahkan win rate, profit, dan "model vs pasar" per model. Pergantian model tidak bisa lagi mencampur hasil dua model.

## Diisi dari riwayat

Registry diisi dari riwayat git: ke-17 model yang pernah di-deploy, dengan tanggal deploy aslinya. Model paling lama, dari Februari sampai April, disimpan sebagai referensi ke commit git-nya supaya repository tetap kecil. Empat model yang hanya pernah ada sebagai cadangan lokal ditandai sebagai arsip.

## Tidak ada pelatihan yang melewatinya

Pelatihan ulang otomatis mendaftarkan setiap model yang dilatihnya dan **gagal dengan aman** kalau tidak bisa. Ia juga menulis hasil gate, deploy, dan rollback ke jurnal.

## Pelajarannya

Simpan data bersama modelnya, tulis riwayat ke file append-only, dan cantumkan id model di setiap keputusan yang diambilnya. Kamu hanya butuh registry sekali, dan saat itu sudah terlambat untuk membuatnya.`,
    },
  },
  {
    slug: 'paper-fills-too-good',
    date: '2026-12-18',
    draft: false,
    tags: ['trading bots', 'backtesting', 'Polymarket'],
    title: {
      en: 'My paper trades filled at prices a real order would not get',
      id: 'Trade simulasi saya terisi di harga yang tidak akan didapat order sungguhan',
    },
    description: {
      en: 'For months my bot\'s dry run booked every entry at the quoted price with zero slippage. How simulated fills now use the same limit a live order sends, and reject what the book cannot fill.',
      id: 'Selama berbulan-bulan dry run bot saya mencatat setiap entri di harga kutipan tanpa slippage. Cara fill simulasi sekarang memakai limit yang sama dengan order live, dan menolak apa yang tidak bisa diisi buku.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) runs in dry run: it decides, books a position, settles it and writes the journal exactly as it would live, but no order reaches the exchange. Its results are what I judge the strategy by, so the simulated fill has to be honest.

## The optimistic bound

Until 20 September 2026 every simulated entry was booked at the quoted price, with zero slippage. All 378 dry-run rows from that period look like that. A real fill-or-kill buy cannot do better than the quote and often does worse, so those rows are the best case, not a measurement.

## Fill like the live order

Since then a dry-run entry is charged at the same limit price the live path would submit, which allows for the spread, not at the bare quote. And an order larger than the ask liquidity available near the top of the book is rejected, exactly as a real fill-or-kill order would be.

## Keep old and new comparable

Every new row records how it was filled (\`fillModel: 'fok_limit'\`), the quoted price and the price it was charged. Rows from before the change have neither, so the two groups can be told apart without a separate flag, and nothing old had to be rewritten.

## Judge on the realistic rows

The breakeven report now has two views: the whole history, and a "realistic" one that keeps only rows whose entry price is one a live order would have got, meaning live trades and dry-run rows with the new fill model. The window is defined by the data itself, not by a deploy date that someone has to remember to update.

## The lesson

A backtest or a paper trade is only as good as its fill model. Charge yourself what a real order would pay, refuse what the book could not fill, and label every row with how it was filled.`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya berjalan dalam dry run: ia memutuskan, mencatat posisi, menyelesaikannya, dan menulis jurnal persis seperti saat live, tapi tidak ada order yang sampai ke bursa. Hasilnya menjadi dasar saya menilai strategi, jadi fill simulasinya harus jujur.

## Batas yang terlalu optimis

Sampai 20 September 2026, setiap entri simulasi dicatat di harga kutipan, tanpa slippage. Ke-378 baris dry run dari periode itu semuanya begitu. Order beli fill-or-kill sungguhan tidak bisa lebih baik dari harga kutipan dan sering lebih buruk, jadi baris-baris itu adalah skenario terbaik, bukan hasil pengukuran.

## Terisi seperti order live

Sejak itu, entri dry run dikenai harga limit yang sama dengan yang akan dikirim jalur live, yang memperhitungkan spread, bukan harga kutipan mentah. Order yang lebih besar dari likuiditas ask yang tersedia di dekat puncak buku ditolak, persis seperti order fill-or-kill sungguhan.

## Menjaga data lama dan baru tetap bisa dibandingkan

Setiap baris baru mencatat cara pengisiannya (\`fillModel: 'fok_limit'\`), harga kutipan, dan harga yang dikenakan. Baris sebelum perubahan tidak punya keduanya, jadi dua kelompok itu bisa dibedakan tanpa penanda terpisah, dan tidak ada data lama yang perlu ditulis ulang.

## Menilai dari baris yang realistis

Laporan titik impas sekarang punya dua tampilan: seluruh riwayat, dan tampilan "realistis" yang hanya memuat baris dengan harga entri yang memang bisa didapat order live, yaitu trade live dan baris dry run dengan model fill baru. Jendelanya ditentukan oleh data itu sendiri, bukan oleh tanggal deploy yang harus diingat untuk diperbarui.

## Pelajarannya

Backtest atau trade simulasi hanya sebaik model fill-nya. Kenakan dirimu harga yang akan dibayar order sungguhan, tolak apa yang tidak bisa diisi buku, dan beri label pada setiap baris tentang cara pengisiannya.`,
    },
  },
  {
    slug: 'hard-gates-before-bypasses',
    date: '2026-12-18',
    draft: false,
    tags: ['trading bots', 'risk', 'design'],
    title: {
      en: 'Put the hard rules before the clever exceptions',
      id: 'Letakkan aturan keras sebelum pengecualian yang pintar',
    },
    description: {
      en: 'My bot has bypasses that relax signal thresholds when the edge is big. A session I chose not to trade is not a signal threshold, so that gate now runs before every bypass.',
      id: 'Bot saya punya bypass yang melonggarkan ambang sinyal saat edge-nya besar. Sesi yang sengaja tidak saya perdagangkan bukan ambang sinyal, jadi gate itu sekarang dijalankan sebelum semua bypass.',
    },
    body: {
      en: `The trade filters in my [Polymarket bot](/work/polymarket-btc-15-minutes/) are a list of gates, and a few of them have exceptions. When the edge is unusually large, the oracle is lagging, or the model is very confident, some thresholds are relaxed. That is deliberate: a strong enough signal may clear a bar a weaker one cannot.

## The problem with exceptions

Those bypasses were written to relax **signal** thresholds. But the same list also held a different kind of rule: trading sessions I had decided not to trade at all. A rule like that is not about how strong a signal is. If a bypass ran first, a strong signal could carry a trade straight through a session I had blocked.

## Filter 0

The session block became filter 0, a hard gate placed ahead of every bypass in the module. It is read once from \`BLOCKED_SESSIONS\` when the bot starts. No signal, however strong, gets past it.

## Two details from running it

- Time-based gates are now off by default. The operator decision was that every hour and session trades, so \`BLOCKED_SESSIONS\` is empty.
- The hosting platform at the time refused an empty environment variable, so "empty" was written as a single comma. A small thing, but the kind of thing that turns into a silent misconfiguration if nobody writes it down.

## The lesson

Sort your rules into two kinds: decisions about the world ("we do not trade here") and thresholds on a signal ("this is not strong enough"). Exceptions may bend the second kind. They should never reach the first, so put those first in the code.`,
      id: `Filter trading di [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya adalah daftar gate, dan beberapa di antaranya punya pengecualian. Saat edge-nya sangat besar, oracle tertinggal, atau model sangat yakin, beberapa ambang dilonggarkan. Itu disengaja: sinyal yang cukup kuat boleh melewati batas yang tidak bisa dilewati sinyal lemah.

## Masalahnya dengan pengecualian

Bypass itu ditulis untuk melonggarkan ambang **sinyal**. Tapi daftar yang sama juga berisi jenis aturan yang berbeda: sesi trading yang sudah saya putuskan untuk tidak diperdagangkan sama sekali. Aturan seperti itu bukan soal seberapa kuat sinyalnya. Kalau bypass dijalankan lebih dulu, sinyal yang kuat bisa membawa trade menembus sesi yang sudah saya blokir.

## Filter 0

Blokir sesi menjadi filter 0, gate keras yang diletakkan sebelum semua bypass di modul itu. Nilainya dibaca sekali dari \`BLOCKED_SESSIONS\` saat bot dinyalakan. Tidak ada sinyal, sekuat apa pun, yang bisa melewatinya.

## Dua detail dari menjalankannya

- Gate berbasis waktu sekarang mati secara default. Keputusan operatornya: semua jam dan sesi boleh trading, jadi \`BLOCKED_SESSIONS\` kosong.
- Platform hosting saat itu menolak variabel lingkungan yang kosong, jadi "kosong" ditulis sebagai satu koma. Hal kecil, tapi jenis hal yang bisa jadi salah konfigurasi diam-diam kalau tidak ada yang mencatatnya.

## Pelajarannya

Pilah aturanmu menjadi dua jenis: keputusan tentang dunia ("kita tidak trading di sini") dan ambang untuk sebuah sinyal ("ini belum cukup kuat"). Pengecualian boleh membengkokkan jenis kedua. Pengecualian tidak boleh menyentuh jenis pertama, jadi letakkan aturan jenis itu paling depan di kode.`,
    },
  },
  {
    slug: 'websockets-have-no-same-origin-policy',
    date: '2026-12-14',
    draft: false,
    tags: ['security', 'WebSockets', 'trading bots'],
    title: {
      en: 'WebSockets have no same-origin policy',
      id: 'WebSocket tidak punya same-origin policy',
    },
    description: {
      en: 'My bot\'s control server listened only on localhost, which felt safe. Any web page the operator opened could still have told it to sell a position. How the server checks origins now.',
      id: 'Server kontrol bot saya hanya mendengarkan di localhost, dan itu terasa aman. Padahal halaman web mana pun yang dibuka operator tetap bisa menyuruhnya menjual posisi. Cara server mengecek origin sekarang.',
    },
    body: {
      en: `The dashboard of my [Polymarket bot](/work/polymarket-btc-15-minutes/) talks to the bot over a WebSocket on the operator's own machine. The same socket that streams the bot's state also accepts commands: pause, set the bankroll, sell a position, force a settlement.

## Why localhost was not enough

Binding the server to localhost keeps other machines out. It does not keep other web pages out. A browser enforces the same-origin policy for ordinary requests, but a WebSocket connection is not covered by it: any page open in the operator's browser can open a socket to \`localhost\` and send messages. A malicious page, or a compromised ad on a normal one, could have sent \`sellPosition\`, \`setBankroll\` or \`forceSettle\`.

## The fix (29 September 2026)

- **Check the Origin header.** Without a token, the loopback-bound server now refuses browser connections whose origin is not loopback and not on an explicit allowlist. The browser sets that header itself and a page cannot fake it.
- **Or require a token.** With a token configured, the origin no longer matters, because a page that does not know the token cannot do anything. The token is never put in a public frontend bundle, and the dashboard removes it from the address bar once it has stored it.
- **Throttle expensive commands.** Commands that start analysis, optimisation or trader scans are rate-limited.
- **Validate inputs.** Trader addresses must be valid EVM addresses.
- **Act only on what was asked.** A dashboard sell only settles the tracked position if the sold token is that position's token; partial sells go through their own path.

One related bug turned up on the way: command responses shared a buffer with the regular state snapshots, so the next snapshot could overwrite a response before the dashboard read it. Responses are now delivered at once.

## The lesson

"It only listens on localhost" protects you from the network, not from the browser. Any local server that accepts commands over WebSocket needs an origin check or a secret.`,
      id: `Dashboard [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya berbicara dengan bot lewat WebSocket di mesin operator sendiri. Socket yang sama yang mengalirkan state bot juga menerima perintah: jeda, atur bankroll, jual posisi, paksa settlement.

## Kenapa localhost tidak cukup

Mengikat server ke localhost membuat mesin lain tidak bisa masuk. Tapi itu tidak membuat halaman web lain tidak bisa masuk. Browser menegakkan same-origin policy untuk request biasa, tapi koneksi WebSocket tidak tercakup: halaman apa pun yang terbuka di browser operator bisa membuka socket ke \`localhost\` dan mengirim pesan. Halaman jahat, atau iklan yang disusupi di halaman biasa, bisa saja mengirim \`sellPosition\`, \`setBankroll\`, atau \`forceSettle\`.

## Perbaikannya (29 September 2026)

- **Cek header Origin.** Tanpa token, server yang terikat ke loopback sekarang menolak koneksi browser yang origin-nya bukan loopback dan tidak ada di daftar izin yang eksplisit. Browser mengisi header itu sendiri, dan halaman tidak bisa memalsukannya.
- **Atau wajibkan token.** Kalau token diatur, origin tidak lagi penting, karena halaman yang tidak tahu token-nya tidak bisa melakukan apa pun. Token tidak pernah dimasukkan ke bundle frontend publik, dan dashboard menghapusnya dari address bar setelah menyimpannya.
- **Batasi perintah yang berat.** Perintah yang memulai analisis, optimasi, atau pemindaian trader dibatasi lajunya.
- **Validasi input.** Alamat trader harus berupa alamat EVM yang valid.
- **Bertindak hanya sesuai permintaan.** Penjualan dari dashboard hanya menutup posisi yang dilacak kalau token yang dijual memang token posisi itu; penjualan sebagian lewat jalurnya sendiri.

Ada satu bug lain yang ditemukan di jalan: respons perintah berbagi buffer dengan snapshot state biasa, jadi snapshot berikutnya bisa menimpa respons sebelum dashboard membacanya. Respons sekarang langsung dikirim.

## Pelajarannya

"Hanya mendengarkan di localhost" melindungimu dari jaringan, bukan dari browser. Server lokal apa pun yang menerima perintah lewat WebSocket butuh pengecekan origin atau rahasia.`,
    },
  },
  {
    slug: 'secrets-out-of-logs',
    date: '2026-12-14',
    draft: false,
    tags: ['security', 'logging', 'trading bots'],
    title: {
      en: 'Keeping secrets out of every log line and alert',
      id: 'Menjauhkan rahasia dari setiap baris log dan notifikasi',
    },
    description: {
      en: 'A trading bot holds keys that move money, and logs get pasted into chats and forwarded. The redaction and other hardening my Polymarket bot got in a security audit.',
      id: 'Bot trading memegang kunci yang bisa memindahkan uang, dan log sering ditempel ke chat lalu diteruskan. Penyamaran rahasia dan pengamanan lain yang didapat bot Polymarket saya dari audit keamanan.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) holds credentials that can sign orders, an RPC key, a Telegram bot token and a Discord webhook. Its logs and alerts go to a terminal, a Telegram chat and a Discord channel, and from there they get copied, screenshotted and forwarded. In September 2026 I audited what could leak and what a bad input could do.

## Redact everything that leaves the process

One function, \`redactSecrets()\`, now runs over every log line and every Telegram and Discord alert. It masks:

- the values of environment variables that look secret, and the key part of URL values;
- \`user:password@\` in URLs;
- Telegram bot tokens and the secret part of Discord webhook URLs;
- any 32-byte hex string, the shape of a private key.

## Refuse instead of guessing

- The order client refuses to sign an order whose price or size is not a finite number in range, instead of sending whatever arrived.
- The self-optimiser can no longer tune risk limits such as the maximum bet or the maximum daily loss. Those are a human decision. Its \`.env\` backups are written with permissions 0600.
- HTTP responses from Polymarket are capped in size.
- A \`state.json\` that fails to parse is moved aside as \`state.json.corrupt-<timestamp>\` instead of being overwritten with defaults, which would have reset the bankroll silently.
- Every on-chain read uses the configured RPC endpoint, not a public default.

## Smaller things that add up

- \`.gitignore\` covers every \`.env.*\` file except the \`.example\` templates.
- The dashboard removes the control token from the address bar once it has stored it, so it does not end up in history or a screenshot.
- CI runs with a read-only GitHub token.
- Shutdown saves state first and forces an exit after 20 seconds.

## The lesson

Assume every log line will be read by someone you did not choose. Mask secrets at the single point where text leaves the process, and make the code refuse bad numbers rather than act on them.`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya memegang kredensial yang bisa menandatangani order, kunci RPC, token bot Telegram, dan webhook Discord. Log dan notifikasinya masuk ke terminal, chat Telegram, dan channel Discord, lalu dari sana disalin, di-screenshot, dan diteruskan. Pada September 2026 saya mengaudit apa saja yang bisa bocor dan apa yang bisa dilakukan input yang buruk.

## Samarkan semua yang keluar dari proses

Satu fungsi, \`redactSecrets()\`, sekarang dijalankan pada setiap baris log dan setiap notifikasi Telegram dan Discord. Fungsi ini menyamarkan:

- nilai variabel lingkungan yang terlihat rahasia, dan bagian kunci dari nilai berupa URL;
- \`user:password@\` di URL;
- token bot Telegram dan bagian rahasia URL webhook Discord;
- string hex 32 byte, bentuk sebuah private key.

## Menolak, bukan menebak

- Klien order menolak menandatangani order yang harga atau ukurannya bukan angka terhingga dalam rentang yang wajar, alih-alih mengirim apa pun yang datang.
- Self-optimizer tidak bisa lagi mengubah batas risiko seperti taruhan maksimum atau rugi harian maksimum. Itu keputusan manusia. Cadangan \`.env\` miliknya ditulis dengan izin 0600.
- Respons HTTP dari Polymarket dibatasi ukurannya.
- \`state.json\` yang gagal diurai dipindahkan sebagai \`state.json.corrupt-<waktu>\` alih-alih ditimpa dengan nilai default, yang akan mereset bankroll diam-diam.
- Setiap pembacaan on-chain memakai endpoint RPC yang dikonfigurasi, bukan default publik.

## Hal kecil yang terkumpul

- \`.gitignore\` mencakup setiap file \`.env.*\` kecuali template \`.example\`.
- Dashboard menghapus token kontrol dari address bar setelah menyimpannya, supaya tidak tersimpan di riwayat atau terekam di screenshot.
- CI berjalan dengan token GitHub yang hanya bisa membaca.
- Saat dimatikan, bot menyimpan state lebih dulu dan memaksa keluar setelah 20 detik.

## Pelajarannya

Anggap setiap baris log akan dibaca orang yang tidak kamu pilih. Samarkan rahasia di satu titik tempat teks keluar dari proses, dan buat kode menolak angka yang buruk alih-alih bertindak berdasarkan angka itu.`,
    },
  },
  {
    slug: 'early-stopping-wrong-metric',
    date: '2026-12-15',
    draft: false,
    tags: ['machine learning', 'XGBoost', 'bugs'],
    title: {
      en: 'My models stopped training on the wrong metric',
      id: 'Model saya berhenti berlatih berdasarkan metrik yang salah',
    },
    description: {
      en: 'XGBoost early-stops on the last metric in its list. Mine listed log loss first and AUC last, so every fit stopped on AUC. What changed when it followed log loss.',
      id: 'XGBoost menghentikan pelatihan berdasarkan metrik terakhir di daftarnya. Daftar saya menaruh log loss di depan dan AUC di belakang, jadi setiap pelatihan berhenti berdasarkan AUC. Apa yang berubah saat mengikuti log loss.',
    },
    body: {
      en: `The model in my [Polymarket bot](/work/polymarket-btc-15-minutes/) is an ensemble of XGBoost and LightGBM. Both use early stopping: training ends when a validation metric stops improving. The bot needs good probabilities, not just a good ranking, so the metric that should decide is log loss.

## The bug

The XGBoost setting was \`eval_metric = ["logloss", "auc"]\`. It reads as "log loss first". But when several metrics are listed, XGBoost early-stops on the **last** one. Every fit stopped on AUC.

AUC only measures whether the model ranks winners above losers. It does not care whether a 70% prediction wins 70% of the time. Stopping on it can end training before the probabilities are as good as they could be.

## The fix (26 September 2026)

- XGBoost's list is now \`("auc", "logloss")\`, so log loss is last and decides.
- LightGBM's early stopping uses \`first_metric_only=True\`; its first metric is its binary log loss.
- A test pins the library behaviour, so an upgrade that changes it fails CI instead of silently changing the models.

## What changed

An A/B on the same training data, with no tuning:

| | Before | After |
|---|---|---|
| XGBoost trees | 103 | 317 (same Brier score) |
| LightGBM calibrated Brier | 0.1636 | 0.1575 |
| LightGBM calibration error (ECE) | 0.078 | 0.034 |
| Ensemble calibration error | 0.031 | 0.021 |

## Why it was not deployed straight away

A better-calibrated model is a less confident one, and the bot's entry thresholds were sized to the old model's confidence. In a test on fresh prices, the corrected model scored slightly better on probabilities, but under the live rule it took 269 trades instead of 466 and made +21 instead of +40. A model and its rule ship as a pair, so the fix takes effect at the next retrain, with a rule chosen for the new model.

## The lesson

Read how your library interprets a list of metrics; order can mean something. And measure the change on the decision you actually make, not only on the metric you fixed.`,
      id: `Model di [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya adalah gabungan XGBoost dan LightGBM. Keduanya memakai early stopping: pelatihan berhenti saat metrik validasi tidak membaik lagi. Bot butuh probabilitas yang bagus, bukan sekadar urutan yang bagus, jadi metrik yang seharusnya menentukan adalah log loss.

## Bug-nya

Pengaturan XGBoost tertulis \`eval_metric = ["logloss", "auc"]\`. Terbacanya seperti "log loss duluan". Tapi kalau beberapa metrik didaftarkan, XGBoost menghentikan pelatihan berdasarkan metrik **terakhir**. Setiap pelatihan berhenti berdasarkan AUC.

AUC hanya mengukur apakah model mengurutkan yang menang di atas yang kalah. AUC tidak peduli apakah prediksi 70% benar-benar menang 70% dari waktu. Berhenti berdasarkan AUC bisa mengakhiri pelatihan sebelum probabilitasnya sebagus yang mungkin.

## Perbaikannya (26 September 2026)

- Daftar XGBoost sekarang \`("auc", "logloss")\`, jadi log loss berada di akhir dan yang menentukan.
- Early stopping LightGBM memakai \`first_metric_only=True\`; metrik pertamanya adalah log loss biner.
- Sebuah tes mengunci perilaku library itu, jadi upgrade yang mengubahnya akan menggagalkan CI, bukan diam-diam mengubah model.

## Apa yang berubah

Uji A/B pada data latih yang sama, tanpa tuning:

| | Sebelum | Sesudah |
|---|---|---|
| Pohon XGBoost | 103 | 317 (skor Brier sama) |
| Brier LightGBM terkalibrasi | 0,1636 | 0,1575 |
| Galat kalibrasi LightGBM (ECE) | 0,078 | 0,034 |
| Galat kalibrasi ensemble | 0,031 | 0,021 |

## Kenapa tidak langsung dipasang

Model yang lebih terkalibrasi adalah model yang kurang percaya diri, dan ambang entri bot disesuaikan dengan tingkat percaya diri model lama. Dalam uji dengan harga segar, model yang sudah diperbaiki sedikit lebih baik dalam probabilitas, tapi dengan aturan live ia mengambil 269 trade, bukan 466, dan menghasilkan +21, bukan +40. Model dan aturannya dirilis berpasangan, jadi perbaikan ini berlaku di pelatihan ulang berikutnya, dengan aturan yang dipilih untuk model baru.

## Pelajarannya

Baca bagaimana library-mu menafsirkan daftar metrik; urutan bisa punya arti. Dan ukur perubahannya pada keputusan yang benar-benar kamu ambil, bukan hanya pada metrik yang kamu perbaiki.`,
    },
  },
  {
    slug: 'longer-history-smoother-model',
    date: '2026-12-15',
    draft: false,
    tags: ['machine learning', 'trading bots', 'evaluation'],
    title: {
      en: 'More training history gave better probabilities and worse trades',
      id: 'Data latih yang lebih panjang memberi probabilitas lebih baik dan trade lebih buruk',
    },
    description: {
      en: 'I retrained my Polymarket model on 60 to 287 days of history. Longer was better at forecasting and worse at trading. Why the 180-day window stayed.',
      id: 'Saya melatih ulang model Polymarket saya dengan riwayat 60 sampai 287 hari. Yang lebih panjang lebih baik dalam meramal dan lebih buruk dalam trading. Kenapa jendela 180 hari tetap dipakai.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) trains on 180 days of markets. That number came from an old lesson: older rows used simulated outcomes, so a longer window diluted the real ones. By late September 2026 every label was a real Polymarket result, 29,906 markets going back to October 2025, so the old reason was gone. Time to test it again.

## The test

Same pipeline, no tuning, windows of 60 to 287 days ending on 31 July 2026, scored on fresh prices from 31 July to 26 September.

## Forecasting improves with length

The 240- and 287-day models beat the 180-day one on Brier score by 0.0017 (95% interval 0.0012 to 0.0024). Against the market price, their skill improved from −2.5% to −1.4%. Weighting recent markets more heavily added nothing.

## Trading gets worse with length

Under the live entry rule, with the official fee:

| Window | Profit |
|---|---|
| 60 days | +16 |
| 90 days | +35 |
| 120 days | +35 |
| 180 days | +23 |
| 240 days | +12 |
| 287 days | +7 |
| Deployed model (180 days, tuned) | +40 |

## Why

A longer window gives a smoother model that sits closer to the market price. The bot's rule earns from the moments the model disagrees with the market. A model that disagrees less is a better forecaster and gives the rule less to work with.

## The decision

The 180-day window stays for the current model and rule. A longer window only makes sense together with a rule chosen again for it.

## The lesson

The same pattern as training on cleaner prices: when the strategy profits from disagreement, improving the forecast in the direction of the market can cost money. Test the model and the rule together.`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya berlatih dengan 180 hari market. Angka itu berasal dari pelajaran lama: baris yang lebih tua memakai hasil simulasi, jadi jendela yang lebih panjang mengencerkan hasil yang asli. Pada akhir September 2026 semua label sudah hasil Polymarket yang sebenarnya, 29.906 market sejak Oktober 2025, jadi alasan lama itu sudah tidak berlaku. Saatnya diuji lagi.

## Ujinya

Pipeline yang sama, tanpa tuning, jendela 60 sampai 287 hari yang berakhir 31 Juli 2026, dinilai dengan harga segar dari 31 Juli sampai 26 September.

## Ramalan membaik seiring panjangnya

Model 240 dan 287 hari mengalahkan model 180 hari dalam skor Brier sebesar 0,0017 (interval 95% 0,0012 sampai 0,0024). Dibanding harga market, skill-nya membaik dari −2,5% ke −1,4%. Memberi bobot lebih pada market terbaru tidak menambah apa-apa.

## Trading memburuk seiring panjangnya

Dengan aturan entri live dan biaya resmi:

| Jendela | Profit |
|---|---|
| 60 hari | +16 |
| 90 hari | +35 |
| 120 hari | +35 |
| 180 hari | +23 |
| 240 hari | +12 |
| 287 hari | +7 |
| Model terpasang (180 hari, dituning) | +40 |

## Kenapa

Jendela yang lebih panjang menghasilkan model yang lebih halus dan lebih dekat ke harga market. Aturan bot untung dari saat-saat model berbeda pendapat dengan market. Model yang lebih jarang berbeda pendapat adalah peramal yang lebih baik, tapi memberi aturan lebih sedikit bahan.

## Keputusannya

Jendela 180 hari tetap dipakai untuk model dan aturan saat ini. Jendela yang lebih panjang hanya masuk akal kalau aturannya juga dipilih ulang untuk itu.

## Pelajarannya

Polanya sama dengan melatih memakai harga yang lebih bersih: kalau strategi untung dari perbedaan pendapat, memperbaiki ramalan ke arah pasar bisa merugikan. Uji model dan aturannya bersama-sama.`,
    },
  },
  {
    slug: 'clob-v2-migration',
    date: '2026-12-16',
    draft: false,
    tags: ['trading bots', 'Polymarket', 'migrations'],
    title: {
      en: 'Moving a trading bot to an exchange\'s new order format',
      id: 'Memindahkan bot trading ke format order baru sebuah bursa',
    },
    description: {
      en: 'Polymarket moved to CLOB V2 and orders signed the old way stopped being accepted. How my bot migrated, and why its live start-up now fails closed.',
      id: 'Polymarket pindah ke CLOB V2 dan order yang ditandatangani dengan cara lama tidak diterima lagi. Cara bot saya bermigrasi, dan kenapa start-up live-nya sekarang gagal dengan aman.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) ran in dry run for months, which hid a problem: the order library it used, \`@polymarket/clob-client\` 5.8.1, signed orders for the old EIP-712 domain version "1". Polymarket's production order book had stopped accepting those at its V2 cutover on 28 April 2026. A dry run never builds the order client, so nothing failed.

## What changed in V2

The bot now uses \`@polymarket/clob-client-v2\` 1.2.0, pinned to an exact version. Orders are signed for domain version "2" and the new exchange contract, the order fields changed, the fee is charged at match instead of being part of the order, and collateral is pUSD instead of USDC.e. API keys stayed the same.

## A timeout that could report a fill as a failure

The new library's order call can wait up to 30 seconds for settlement hashes. The bot gives an order 15 seconds. A fill-or-kill order that had filled could therefore be reported to the bot as a failure. That wait is disabled.

## Fail closed at start-up

Live mode now refuses to start unless:

- the funding wallet holds pUSD;
- pUSD is approved for the new exchange contract, and the outcome tokens are approved for it too;
- the exchange reports version 2.

The old start-up call that looked like an approval turned out to be only a cache sync on the exchange's side, never an on-chain approval. The new check only reads; it never wraps funds or sends an approval by itself. If the wallet holds USDC.e but no pUSD, it stops and explains how to wrap.

## Orders are checked before they are signed

Every order is rounded to the market's tick inward (a buy rounds down, a sell rounds up), refused if it is under the market's minimum size rather than quietly enlarged, and refused if it is a timed order with less than three minutes left.

## The proof

On 19 October 2026 the pre-flight passed on the server, and a 5-share post-only order at 0.01, far from the market, was placed live through the bot's own functions and cancelled. Signing, posting and cancelling were proven without risking a fill.

## The lesson

A dry run tests your strategy, not your integration. Check the exchange's version and your approvals at start-up, and refuse to run live when they are wrong.`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya berjalan dalam mode dry run selama berbulan-bulan, dan itu menyembunyikan masalah: library order yang dipakainya, \`@polymarket/clob-client\` 5.8.1, menandatangani order untuk versi domain EIP-712 lama, "1". Order book produksi Polymarket sudah berhenti menerima order seperti itu sejak peralihan ke V2 pada 28 April 2026. Dry run tidak pernah membangun klien order, jadi tidak ada yang gagal.

## Yang berubah di V2

Bot sekarang memakai \`@polymarket/clob-client-v2\` 1.2.0, dikunci ke versi persis. Order ditandatangani untuk versi domain "2" dan kontrak bursa yang baru, field order berubah, biaya ditagih saat order dicocokkan alih-alih menjadi bagian dari order, dan jaminannya pUSD, bukan USDC.e. Kunci API tetap sama.

## Timeout yang bisa melaporkan order terisi sebagai gagal

Pemanggilan order di library baru bisa menunggu sampai 30 detik untuk hash settlement. Bot memberi waktu 15 detik untuk sebuah order. Jadi order fill-or-kill yang sudah terisi bisa dilaporkan ke bot sebagai gagal. Penantian itu dimatikan.

## Gagal dengan aman saat start-up

Mode live sekarang menolak berjalan kecuali:

- dompet pendana memegang pUSD;
- pUSD sudah di-approve untuk kontrak bursa baru, dan token hasil juga sudah di-approve untuknya;
- bursa melaporkan versi 2.

Panggilan start-up lama yang terlihat seperti approval ternyata hanya sinkronisasi cache di sisi bursa, tidak pernah approval on-chain. Pengecekan baru hanya membaca; ia tidak pernah membungkus dana atau mengirim approval sendiri. Kalau dompet memegang USDC.e tapi tidak punya pUSD, pengecekan berhenti dan menjelaskan cara membungkusnya.

## Order dicek sebelum ditandatangani

Setiap order dibulatkan ke tick market ke arah dalam (beli dibulatkan ke bawah, jual ke atas), ditolak kalau di bawah ukuran minimum market alih-alih diam-diam diperbesar, dan ditolak kalau berupa order berbatas waktu dengan sisa kurang dari tiga menit.

## Buktinya

Pada 19 Oktober 2026 pengecekan awal lolos di server, dan order post-only 5 share di harga 0,01, jauh dari harga pasar, dipasang secara live lewat fungsi bot sendiri lalu dibatalkan. Penandatanganan, pengiriman, dan pembatalan terbukti tanpa risiko terisi.

## Pelajarannya

Dry run menguji strategimu, bukan integrasimu. Cek versi bursa dan approval-mu saat start-up, dan tolak berjalan live kalau ada yang salah.`,
    },
  },
  {
    slug: 'paused-bot-kept-restarting',
    date: '2026-12-16',
    draft: false,
    tags: ['trading bots', 'reliability', 'operations'],
    title: {
      en: 'The watchdog restarted my paused bot, and it came back trading',
      id: 'Watchdog me-restart bot saya yang sedang di-pause, dan bot kembali trading',
    },
    description: {
      en: 'A paused bot stops polling, the liveness check saw no polls, and the restart erased the pause. How a paused bot now tells the watchdog it is idle on purpose.',
      id: 'Bot yang di-pause berhenti polling, pengecek kehidupannya tidak melihat polling, dan restart menghapus status pause. Cara bot yang di-pause sekarang memberi tahu watchdog bahwa ia sengaja diam.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) has two ways to be stopped without being shut down: an operator pause from the dashboard, and the circuit breaker that halts trading after too many losses. It also has watchdogs. The two did not know about each other.

## How the watchdog decides

A healthy bot completes a poll every fraction of a second, and each poll writes a heartbeat. An external watchdog runs every few minutes and restarts the service if no poll has completed for about 10 minutes. That catches a process that is up but frozen.

## What went wrong

A paused or halted bot does not run its trading poll, so it wrote no heartbeat. The watchdog saw a frozen bot and restarted it, about every 10 minutes. The pause and the halt cooldown only lived in memory, so after each restart the bot came back trading.

So the safety stop was undone by the safety net, repeatedly.

## The fix (29 September 2026)

A paused or halted poll now does two things it skipped before:

- beats the in-process liveness watch;
- writes an idle heartbeat to the same file the external watchdog reads, marked as idle.

The watchdog sees a process that is alive and deliberately not trading, and leaves it alone.

## The lesson

When you add a watchdog, list every state in which the program is supposed to look quiet. And a "stop" that lives only in memory is undone by any restart, including the ones your own tooling causes.`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya punya dua cara untuk dihentikan tanpa dimatikan: pause oleh operator dari dashboard, dan circuit breaker yang menghentikan trading setelah terlalu banyak kalah. Bot ini juga punya watchdog. Keduanya tidak saling tahu.

## Cara watchdog memutuskan

Bot yang sehat menyelesaikan satu putaran polling setiap sepersekian detik, dan setiap putaran menulis heartbeat. Watchdog eksternal berjalan setiap beberapa menit dan me-restart service kalau tidak ada putaran yang selesai selama sekitar 10 menit. Itu menangkap proses yang hidup tapi membeku.

## Apa yang salah

Bot yang di-pause atau dihentikan tidak menjalankan putaran trading-nya, jadi tidak menulis heartbeat. Watchdog melihat bot yang membeku lalu me-restart-nya, kira-kira setiap 10 menit. Status pause dan masa tunggu circuit breaker hanya tersimpan di memori, jadi setelah setiap restart bot kembali trading.

Jadi rem pengaman dibatalkan oleh jaring pengaman, berulang kali.

## Perbaikannya (29 September 2026)

Putaran yang sedang di-pause atau dihentikan sekarang melakukan dua hal yang dulu dilewatinya:

- memberi detak ke pengawas kehidupan di dalam proses;
- menulis heartbeat idle ke file yang sama yang dibaca watchdog eksternal, ditandai sebagai idle.

Watchdog melihat proses yang hidup dan sengaja tidak trading, lalu membiarkannya.

## Pelajarannya

Saat menambah watchdog, daftar setiap keadaan saat program memang seharusnya terlihat diam. Dan "berhenti" yang hanya hidup di memori dibatalkan oleh restart apa pun, termasuk restart yang disebabkan alatmu sendiri.`,
    },
  },
  {
    slug: 'nine-seconds-became-150-ms',
    date: '2026-12-16',
    draft: false,
    tags: ['trading bots', 'bugs', 'configuration'],
    title: {
      en: 'A nine-second confirmation that lasted 150 milliseconds',
      id: 'Konfirmasi sembilan detik yang hanya berlangsung 150 milidetik',
    },
    description: {
      en: 'My bot waited a fixed number of polls to confirm a signal. The number was derived from the browser\'s poll interval, not the bot\'s, so "nine seconds" was 0.15 s.',
      id: 'Bot saya menunggu sejumlah putaran polling untuk mengonfirmasi sinyal. Jumlahnya diturunkan dari interval polling browser, bukan milik bot, jadi "sembilan detik" hanya 0,15 detik.',
    },
    body: {
      en: `Before my [Polymarket bot](/work/polymarket-btc-15-minutes/) enters, a signal has to stay the same for a while, so one noisy moment cannot trigger a trade. The comment in the code said about nine seconds.

## How the number was made

The confirmation was a count of polls: \`round(9 / 3) = 3\`, nine seconds divided by a three-second poll. Three seconds was the poll interval of the browser dashboard, from the shared config. The bot itself polls every 50 milliseconds. Three polls at 50 ms is about **150 milliseconds**, not nine seconds.

It was spotted in an audit on 29 September 2026 and written down as a known issue instead of being fixed on the spot, because changing it changes which trades the bot takes, and that restarts the evaluation of the strategy.

## The fix (19 October 2026)

The count is now derived from the bot's own poll interval: \`max(2, round(9000 / POLL_INTERVAL_MS))\`, which is 180 polls at 50 ms, about nine seconds. The evaluation window was restarted from the deploy time, as the rule requires.

## What it changed

Less than feared. After the deploy, the logs showed signals holding for up to 535 polls against the 180 required. The confirmation was not what kept the bot from trading; the entry-price cap and other filters were. It was still worth fixing: a safeguard that does not do what its comment says is worse than none, because people rely on it.

## The lesson

When a value is computed from a shared constant, check which process that constant belongs to. A unit mismatch between a dashboard and a bot running 60 times faster is easy to miss and hard to see in the results.`,
      id: `Sebelum [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya masuk, sinyal harus tetap sama selama beberapa waktu, supaya satu momen yang berisik tidak memicu trade. Komentar di kodenya menyebut sekitar sembilan detik.

## Cara angka itu dibuat

Konfirmasinya berupa jumlah putaran polling: \`round(9 / 3) = 3\`, sembilan detik dibagi polling tiga detik. Tiga detik adalah interval polling dashboard di browser, dari konfigurasi bersama. Bot sendiri melakukan polling setiap 50 milidetik. Tiga putaran di 50 ms hanya sekitar **150 milidetik**, bukan sembilan detik.

Hal ini ditemukan dalam audit pada 29 September 2026 dan dicatat sebagai masalah yang diketahui, tidak langsung diperbaiki, karena mengubahnya mengubah trade mana yang diambil bot, dan itu mengulang evaluasi strateginya.

## Perbaikannya (19 Oktober 2026)

Jumlahnya sekarang diturunkan dari interval polling bot sendiri: \`max(2, round(9000 / POLL_INTERVAL_MS))\`, yaitu 180 putaran di 50 ms, sekitar sembilan detik. Jendela evaluasi dimulai ulang dari waktu deploy, sesuai aturan.

## Apa yang berubah

Lebih sedikit dari yang dikhawatirkan. Setelah deploy, log menunjukkan sinyal bertahan sampai 535 putaran dari 180 yang dibutuhkan. Bukan konfirmasi yang membuat bot jarang trading; yang menahannya adalah batas harga entri dan filter lain. Tetap layak diperbaiki: pengaman yang tidak melakukan apa yang tertulis di komentarnya lebih buruk daripada tidak ada, karena orang mengandalkannya.

## Pelajarannya

Kalau sebuah nilai dihitung dari konstanta bersama, cek konstanta itu milik proses yang mana. Ketidakcocokan satuan antara dashboard dan bot yang berjalan 60 kali lebih cepat mudah terlewat dan sulit terlihat di hasilnya.`,
    },
  },
  {
    slug: 'settlement-audit-bugs',
    date: '2026-12-16',
    draft: false,
    tags: ['trading bots', 'bugs', 'accounting'],
    title: {
      en: 'Four accounting bugs an audit found in my trading bot',
      id: 'Empat bug pembukuan yang ditemukan audit di bot trading saya',
    },
    description: {
      en: 'A token price compared with an $80,000 Bitcoin price, a guaranteed win booked as a loss, a sync that refunded a trade, and a field that was never set.',
      id: 'Harga token dibandingkan dengan harga Bitcoin $80.000, kemenangan pasti yang dicatat kalah, sinkronisasi yang mengembalikan biaya trade, dan field yang tidak pernah diisi.',
    },
    body: {
      en: `In late September 2026 I audited the accounting paths of my [Polymarket bot](/work/polymarket-btc-15-minutes/): settlement, early exits and balance sync. None of these bugs fired often. Each would have made the books wrong when it did.

## 1. A token price compared with the Bitcoin price

When neither the oracle nor Binance gave a BTC price at settlement, the code fell back to the position's price. That is the token price, a number between 0 and 1, and it was compared with a price to beat of around $80,000. Now the settlement price is empty in that case, and the row is booked as unknown and provisional, for the verifier to resolve later.

## 2. A guaranteed win booked as a loss

An arbitrage position holds both sides, so it wins whatever happens. Its side is recorded as \`ARB\`, which equals neither outcome, so a stale arbitrage position was booked as a loss. It is now settled as the win it is.

## 3. A balance sync that refunded a trade

The bot syncs its bankroll with the wallet balance in the background. A sync queued before a trade could land after it and hand the trade's cost back. A queued sync now remembers the bankroll it was queued against and is dropped if a trade has moved it since.

## 4. A field that was never set

At startup the bot reconciles fills, looking only at orders after the position's entry time. It read a field called \`entryTime\` that was never set, so the filter did nothing, and it could have unwound a real position older than 30 minutes. It now reads the field that is actually written.

## Also fixed

Every early exit (cut-loss, emergency, smart sell, take-profit, dashboard sell) now books the same profit as the bankroll does: proceeds minus cost minus the entry fee. The journal used to record proceeds minus cost.

## The lesson

Accounting bugs hide in fallbacks and rare paths. Look at every place a number can come from when the normal source is missing, and make sure the journal and the bankroll use the same formula.`,
      id: `Pada akhir September 2026 saya mengaudit jalur pembukuan [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya: settlement, keluar lebih awal, dan sinkronisasi saldo. Tidak ada bug ini yang sering terjadi. Tapi setiap kali terjadi, pembukuannya jadi salah.

## 1. Harga token dibandingkan dengan harga Bitcoin

Kalau oracle maupun Binance tidak memberi harga BTC saat settlement, kodenya beralih ke harga posisi. Itu adalah harga token, angka antara 0 dan 1, dan dibandingkan dengan harga acuan sekitar $80.000. Sekarang harga settlement dibiarkan kosong dalam kasus itu, dan barisnya dicatat sebagai tidak diketahui dan sementara, untuk diselesaikan verifier nanti.

## 2. Kemenangan pasti dicatat sebagai kalah

Posisi arbitrase memegang kedua sisi, jadi pasti menang apa pun hasilnya. Sisinya tercatat sebagai \`ARB\`, yang tidak sama dengan hasil mana pun, sehingga posisi arbitrase yang kedaluwarsa dicatat kalah. Sekarang dicatat sebagai kemenangan, sebagaimana mestinya.

## 3. Sinkronisasi saldo yang mengembalikan biaya trade

Bot menyinkronkan bankroll dengan saldo dompet di latar belakang. Sinkronisasi yang diantrekan sebelum trade bisa dijalankan sesudahnya dan mengembalikan biaya trade itu. Sinkronisasi yang diantrekan sekarang mengingat bankroll saat ia diantrekan, dan dibatalkan kalau ada trade yang mengubahnya sejak itu.

## 4. Field yang tidak pernah diisi

Saat dinyalakan, bot merekonsiliasi order yang terisi, hanya melihat order setelah waktu masuk posisi. Kodenya membaca field bernama \`entryTime\` yang tidak pernah diisi, jadi filternya tidak bekerja, dan bisa membatalkan posisi sungguhan yang berumur lebih dari 30 menit. Sekarang kodenya membaca field yang benar-benar ditulis.

## Yang juga diperbaiki

Setiap keluar lebih awal (cut-loss, darurat, smart sell, take-profit, jual dari dashboard) sekarang mencatat profit yang sama dengan bankroll: hasil penjualan dikurangi biaya dikurangi biaya masuk. Jurnal dulu mencatat hasil penjualan dikurangi biaya saja.

## Pelajarannya

Bug pembukuan bersembunyi di fallback dan jalur yang jarang dilewati. Periksa setiap tempat sebuah angka bisa berasal saat sumber normalnya tidak ada, dan pastikan jurnal dan bankroll memakai rumus yang sama.`,
    },
  },
  {
    slug: 'market-tape-recorder',
    date: '2026-12-13',
    draft: false,
    tags: ['trading bots', 'data engineering', 'Polymarket'],
    title: {
      en: 'Recording the market once a second, without ever hurting the bot',
      id: 'Merekam pasar setiap detik, tanpa pernah mengganggu bot',
    },
    description: {
      en: 'Why my Polymarket bot keeps a 1 Hz tape of the order book, trades and BTC prices, and the four rules that keep a recorder from breaking the thing it records.',
      id: 'Kenapa bot Polymarket saya menyimpan rekaman 1 Hz dari order book, trade, dan harga BTC, dan empat aturan yang menjaga perekam supaya tidak merusak yang direkamnya.',
    },
    body: {
      en: `The training data for my [Polymarket bot](/work/polymarket-btc-15-minutes/) had a hole. The market price history it learned from had roughly one print a minute, and the order-book features had to be left neutral because there was no book history at all. Live, the bot sees the book many times a second. So in September 2026 I gave it a tape recorder.

## What the tape holds

Once a second it writes one line with:

- the top 10 levels of the order book for both outcome tokens;
- every trade printed on the market;
- BTC from the three price feeds, and the price to beat the bot is using.

Since 25 September the tape also records the bot's own decision trail: the signal it saw, which gates held it back, and whether it entered. Re-testing an entry rule needs exactly that, and most of the gates depend on live state that no other dataset has.

## Where it goes

Lines are appended to a gzip file per hour, one gzip member per minute. Finished hours are uploaded to object storage (Cloudflare R2) and the local file is deleted once it is stored. One command downloads the tape and prints coverage per day.

## Four rules so the recorder never hurts the bot

1. **Every entry point is total.** The trading loop calls the tape on every poll, so a tape error is counted, never thrown. A dry-run window must not change because the recorder had a bad moment.
2. **The tape loses to the bot's state.** Under a minimum of free disk it stops writing, and over its own size cap it deletes its oldest finished files. The file that holds the bankroll always wins.
3. **A restart never overwrites.** Each process writes its own file per hour. Lines are routed by the highest timestamp seen so far, so a clock that steps backwards cannot reopen an hour that was already uploaded.
4. **Secrets stay in one place.** The storage keys are read only by the tape module, never copied into the bot's general config. The status shown on the public dashboard is a plain yes or no for uploads, never the bucket address, because that address contains the storage account id.

## The lesson

A recorder is only useful if you can leave it running forever, and you can only do that if it is impossible for it to take the main program down with it.`,
      id: `Data latih [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya punya lubang. Riwayat harga market yang dipelajarinya hanya berisi sekitar satu transaksi per menit, dan fitur order book terpaksa dibuat netral karena tidak ada riwayat buku sama sekali. Saat live, bot melihat buku berkali-kali per detik. Jadi pada September 2026 saya memberinya perekam.

## Isi rekamannya

Setiap detik perekam menulis satu baris berisi:

- 10 level teratas order book untuk kedua token hasil;
- setiap trade yang tercetak di market;
- harga BTC dari tiga feed harga, dan harga acuan yang sedang dipakai bot.

Sejak 25 September rekaman juga mencatat jejak keputusan bot sendiri: sinyal yang dilihatnya, gate mana yang menahannya, dan apakah bot masuk. Menguji ulang aturan entri butuh persis data itu, dan sebagian besar gate bergantung pada keadaan live yang tidak ada di dataset lain.

## Ke mana rekamannya disimpan

Baris ditambahkan ke satu file gzip per jam, satu member gzip per menit. Jam yang sudah selesai diunggah ke object storage (Cloudflare R2), dan file lokalnya dihapus setelah tersimpan. Satu perintah mengunduh rekaman dan menampilkan cakupan per hari.

## Empat aturan supaya perekam tidak pernah mengganggu bot

1. **Setiap pintu masuk tidak pernah gagal ke luar.** Loop trading memanggil perekam di setiap putaran, jadi error di perekam hanya dihitung, tidak pernah dilempar. Jendela dry run tidak boleh berubah karena perekam sedang bermasalah.
2. **Perekam selalu kalah dari state bot.** Di bawah batas ruang disk minimum ia berhenti menulis, dan di atas batas ukurannya sendiri ia menghapus file selesai yang paling lama. File yang menyimpan bankroll selalu menang.
3. **Restart tidak pernah menimpa.** Setiap proses menulis file sendiri per jam. Baris diarahkan menurut cap waktu tertinggi yang pernah terlihat, jadi jam sistem yang mundur tidak bisa membuka lagi jam yang sudah diunggah.
4. **Rahasia tinggal di satu tempat.** Kunci storage hanya dibaca oleh modul perekam, tidak pernah disalin ke konfigurasi umum bot. Status yang tampil di dashboard publik hanya ya atau tidak untuk unggahan, tidak pernah alamat bucket, karena alamat itu berisi id akun storage.

## Pelajarannya

Perekam baru berguna kalau bisa dibiarkan berjalan selamanya, dan itu hanya mungkin kalau ia mustahil menjatuhkan program utamanya.`,
    },
  },
  {
    slug: 'provisional-settlement',
    date: '2026-12-13',
    draft: false,
    tags: ['trading bots', 'reliability', 'Polymarket'],
    title: {
      en: 'Booking a result before the market resolves, then checking it',
      id: 'Mencatat hasil sebelum market selesai, lalu mengeceknya',
    },
    description: {
      en: 'My bot settles every trade from its own price comparison so it can move on, then verifies against the official result 90 seconds later. Why that trade-off, and the gap it still had.',
      id: 'Bot saya menyelesaikan setiap trade dari perbandingan harganya sendiri supaya bisa lanjut, lalu memverifikasinya dengan hasil resmi 90 detik kemudian. Kenapa memilih kompromi itu, dan celah yang masih tersisa.',
    },
    body: {
      en: `Every 15 minutes one market of my [Polymarket bot](/work/polymarket-btc-15-minutes/) closes and the next one opens. The official result of the old market arrives a little later. The bot cannot wait for it: a trade still marked "pending" would block it from trading the new market.

## The trade-off

So at expiry the bot books the result itself, by comparing BTC with the price to beat, and labels the row \`price_fallback\`. That is provisional on purpose, and it can be wrong: on 7 September 2026 one row booked as a win turned out to be a loss.

## Closing the gap

A verifier re-checks every provisional row against the real resolution, starting 90 seconds after settlement, which is about when the official result is available anyway. It asks the order book API by the market's condition id, then Polymarket's market API by slug. (The list form of that endpoint, with \`?slug=\`, returns an empty list for these markets; the path form works.)

When the official result differs, the verifier rewrites the journal row with when it was verified and what it was corrected from, and corrects wins, losses and the losing streak. For paper trades it corrects the bankroll too. So the exposure is about 90 seconds, not a wrong number that stays forever.

## The gap it still had

Rows that stay unresolved after about 47 minutes of retries wait for a sweep that runs at startup. That sweep only looks back 7 days, because the APIs stop answering for older markets. "They fix themselves on the next deploy" was only true inside that window.

Three rows from 9 September sat unverified through two redeploys before anything said so. Since 22 September the sweep counts those aged-out rows and names them in a warning instead of skipping them silently.

## The lesson

A shortcut is fine when something checks it afterwards. But the check needs its own report, including the cases it can no longer reach, or "self-healing" quietly becomes "never healed".`,
      id: `Setiap 15 menit, satu market [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya ditutup dan market berikutnya dibuka. Hasil resmi market lama baru tersedia sedikit kemudian. Bot tidak bisa menunggunya: trade yang masih berstatus "pending" akan menghalangi bot trading di market baru.

## Kompromi yang dipilih

Jadi saat market berakhir, bot mencatat hasilnya sendiri dengan membandingkan BTC dengan harga acuan, lalu memberi label \`price_fallback\` pada barisnya. Itu sengaja dibuat sementara, dan bisa salah: pada 7 September 2026 satu baris yang dicatat menang ternyata kalah.

## Menutup celahnya

Sebuah verifier mengecek ulang setiap baris sementara terhadap hasil resmi, mulai 90 detik setelah settlement, kira-kira saat hasil resmi memang sudah tersedia. Verifier bertanya ke API order book memakai condition id market, lalu ke API market Polymarket memakai slug. (Bentuk daftar endpoint itu, dengan \`?slug=\`, mengembalikan daftar kosong untuk market ini; bentuk path-nya yang berhasil.)

Kalau hasil resmi berbeda, verifier menulis ulang baris jurnal dengan waktu verifikasi dan nilai asal yang dikoreksi, lalu membetulkan jumlah menang, kalah, dan rentetan kekalahan. Untuk trade simulasi, bankroll juga dikoreksi. Jadi risikonya sekitar 90 detik, bukan angka salah yang tinggal selamanya.

## Celah yang masih tersisa

Baris yang tetap belum terselesaikan setelah sekitar 47 menit percobaan menunggu sweep yang berjalan saat bot dinyalakan. Sweep itu hanya melihat 7 hari ke belakang, karena API berhenti menjawab untuk market yang lebih lama. "Nanti beres sendiri di deploy berikutnya" hanya benar di dalam jendela itu.

Tiga baris dari 9 September tidak terverifikasi melewati dua kali redeploy sebelum ada yang memberi tahu. Sejak 22 September sweep menghitung baris-baris yang kedaluwarsa itu dan menyebutnya dalam peringatan, bukan melewatinya diam-diam.

## Pelajarannya

Jalan pintas tidak masalah selama ada yang mengeceknya sesudahnya. Tapi pengecekan itu butuh laporannya sendiri, termasuk kasus yang sudah tidak bisa dijangkaunya, kalau tidak "memperbaiki diri sendiri" diam-diam berubah menjadi "tidak pernah diperbaiki".`,
    },
  },
  {
    slug: 'two-clock-bugs',
    date: '2026-12-13',
    draft: false,
    tags: ['trading bots', 'bugs', 'time'],
    title: {
      en: 'Two clock bugs: a PC 12 hours fast and a day that never ended',
      id: 'Dua bug jam: PC yang 12 jam terlalu cepat dan hari yang tidak pernah berakhir',
    },
    description: {
      en: 'A dashboard that trusted the viewer\'s clock, and a daily loss limit that only rolled over when the bot restarted. Both came from asking the wrong clock.',
      id: 'Dashboard yang memercayai jam penonton, dan batas rugi harian yang hanya berganti hari saat bot di-restart. Keduanya berasal dari bertanya ke jam yang salah.',
    },
    body: {
      en: `Two separate bugs in my [Polymarket bot](/work/polymarket-btc-15-minutes/), with the same root: a piece of code asked a clock that was not the one that mattered.

## 1. The dashboard trusted the viewer's clock

The dashboard shows countdowns and ages: time to settlement, how long a position has been open. It computed them as a bot timestamp minus the browser's \`Date.now()\`.

Then the operator's PC ran 36 minutes slow, and later exactly 12 hours fast. Every countdown sat at 0, and ages read 43,200 seconds.

**The fix:** every bot snapshot carries the server's time. The dashboard keeps one offset, server time minus local time, refreshed on every snapshot, and every duration measured against a bot timestamp uses "server now" instead of the browser's clock. Raw \`Date.now()\` is still correct where both sides of the subtraction are local, such as a fetch backoff.

## 2. The daily loss limit never started a new day

The circuit breaker stops trading after a maximum daily loss. "Daily" was measured from a baseline that rolled over to a new day only when the bot started. A bot that ran for 9.5 days without a restart was comparing more than a week of profit and loss with a one-day limit.

**The fix (20 September 2026):** the day rollover is checked in the poll loop itself, not only when state is loaded at startup.

## The lesson

For every timestamp, ask whose clock it came from and whose clock it is compared with. And for anything "per day", ask what actually makes the day end.`,
      id: `Dua bug terpisah di [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya, dengan akar yang sama: sepotong kode bertanya ke jam yang bukan jam yang penting.

## 1. Dashboard memercayai jam penonton

Dashboard menampilkan hitung mundur dan umur: waktu sampai settlement, berapa lama posisi sudah terbuka. Nilainya dihitung sebagai cap waktu bot dikurangi \`Date.now()\` milik browser.

Lalu PC operator berjalan 36 menit terlalu lambat, dan kemudian tepat 12 jam terlalu cepat. Semua hitung mundur tertahan di 0, dan umur terbaca 43.200 detik.

**Perbaikannya:** setiap snapshot bot membawa waktu server. Dashboard menyimpan satu selisih, waktu server dikurangi waktu lokal, yang diperbarui di setiap snapshot, dan setiap durasi yang diukur terhadap cap waktu bot memakai "waktu server sekarang", bukan jam browser. \`Date.now()\` mentah tetap benar kalau kedua sisi pengurangannya lokal, misalnya jeda percobaan ulang fetch.

## 2. Batas rugi harian tidak pernah memulai hari baru

Circuit breaker menghentikan trading setelah rugi harian maksimum. "Harian" diukur dari titik awal yang hanya berganti hari saat bot dinyalakan. Bot yang berjalan 9,5 hari tanpa restart membandingkan untung-rugi lebih dari seminggu dengan batas untuk satu hari.

**Perbaikannya (20 September 2026):** pergantian hari dicek di dalam loop polling itu sendiri, tidak hanya saat state dimuat ketika bot dinyalakan.

## Pelajarannya

Untuk setiap cap waktu, tanyakan dari jam siapa asalnya dan dengan jam siapa ia dibandingkan. Dan untuk apa pun yang "per hari", tanyakan apa yang sebenarnya membuat hari itu berakhir.`,
    },
  },
  {
    slug: 'webhooks-first-polling-second',
    date: '2026-12-13',
    draft: false,
    tags: ['automation', 'APIs', 'Discord'],
    title: {
      en: 'Webhooks first, polling second, on 30 requests an hour',
      id: 'Webhook dulu, polling belakangan, dengan jatah 30 request per jam',
    },
    description: {
      en: 'How Alphabot Auto Entry enters NFT raffles within seconds on a tight API budget, never enters twice, and still finds a win whose webhook was lost.',
      id: 'Cara Alphabot Auto Entry masuk ke raffle NFT dalam hitungan detik dengan jatah API yang ketat, tidak pernah masuk dua kali, dan tetap menemukan kemenangan yang webhook-nya hilang.',
    },
    body: {
      en: `[Alphabot Auto Entry](/work/alphabot-auto-entry/) enters NFT raffles for my own Alphabot account through Alphabot's official API. Some raffles are first come, first served, and the list endpoint allows only 30 requests an hour. That budget shaped the whole design.

## Webhooks are the trigger

Alphabot pushes a \`raffle:active\` webhook when a raffle opens, and the payload already carries the full requirement set, including the exact Discord servers it is gated on. Receiving it costs nothing from the budget. The bot verifies the HMAC signature, answers 200 at once, and puts the raffle on a queue that runs one entry at a time, removes duplicates and spaces requests 700 ms apart.

## Polling is the safety net

The client allows itself 28 list requests per rolling hour, two under the limit. A poller runs every 10 minutes to cover any time the bot was down, and spends what is left of the budget fetching the requirements of Discord-gated raffles the list cannot describe.

## Matching requirements honestly

Discord requirements are checked against the servers my account has actually joined, read through Discord OAuth2 with the \`identify guilds\` scope. No user token and no self-bot: those break Discord's Terms of Service. Before registering, raffle links are also checked against MetaMask's phishing blacklist, and a drainer raffle is blocked for good.

## Never twice, never lost

- **No double entries.** Every attempt is recorded on a mounted volume, so the record survives redeploys. A successful entry is never repeated. An entry Alphabot declined is retried later, because "one or more tasks incomplete" is something I can go and fix. A failure with an unknown outcome is not retried.
- **Alerts survive a busy Discord.** Messages to a channel are queued in order and spaced to stay under Discord's 30-messages-a-minute limit. A rate limit is waited out for exactly as long as Discord asks; a server error is retried with backoff. Entering a raffle never waits for a chat message.
- **A missed win is still found.** A \`raffle:won\` webhook delivered while the container restarts is simply gone. So the bot also asks Alphabot which raffles it has won, at startup and every few hours, and announces anything the webhooks never delivered. Winning and announcing are tracked separately, so a win whose alert failed stays on a backlog until it is sent, and is never announced twice.

## The lesson

Use the push channel for speed, the pull channel for truth, and budget the pull channel so it can never starve the push path.`,
      id: `[Alphabot Auto Entry](/id/work/alphabot-auto-entry/) mendaftarkan akun Alphabot saya sendiri ke raffle NFT lewat API resmi Alphabot. Sebagian raffle berlaku siapa cepat dia dapat, dan endpoint daftarnya hanya mengizinkan 30 request per jam. Jatah itu yang membentuk seluruh desainnya.

## Webhook adalah pemicunya

Alphabot mengirim webhook \`raffle:active\` saat raffle dibuka, dan isinya sudah membawa semua syarat, termasuk server Discord persis yang menjadi syarat. Menerimanya tidak memakan jatah. Bot memverifikasi tanda tangan HMAC, langsung menjawab 200, lalu memasukkan raffle ke antrean yang menjalankan satu entri per waktu, membuang duplikat, dan memberi jeda 700 ms antar-request.

## Polling adalah jaring pengaman

Klien membatasi dirinya 28 request daftar per jam bergulir, dua di bawah batas. Poller berjalan setiap 10 menit untuk menutup waktu saat bot mati, dan memakai sisa jatah untuk mengambil syarat raffle bergerbang Discord yang tidak bisa dijelaskan oleh daftar.

## Mencocokkan syarat dengan jujur

Syarat Discord dicek terhadap server yang benar-benar sudah diikuti akun saya, dibaca lewat OAuth2 Discord dengan scope \`identify guilds\`. Tanpa user token dan tanpa self-bot: keduanya melanggar Ketentuan Layanan Discord. Sebelum mendaftar, link raffle juga dicek ke daftar hitam phishing MetaMask, dan raffle penguras dompet diblokir selamanya.

## Tidak pernah dua kali, tidak pernah hilang

- **Tidak ada entri ganda.** Setiap percobaan dicatat di volume yang terpasang, jadi catatannya bertahan saat redeploy. Entri yang berhasil tidak pernah diulang. Entri yang ditolak Alphabot dicoba lagi nanti, karena "satu atau lebih tugas belum selesai" adalah sesuatu yang bisa saya bereskan. Kegagalan yang hasilnya tidak diketahui tidak dicoba ulang.
- **Notifikasi selamat saat Discord sibuk.** Pesan ke satu channel diantrekan berurutan dan diberi jarak supaya tetap di bawah batas Discord, 30 pesan per menit. Batas laju ditunggu persis selama yang diminta Discord; error server dicoba ulang dengan jeda yang makin panjang. Masuk ke raffle tidak pernah menunggu pesan chat.
- **Kemenangan yang terlewat tetap ditemukan.** Webhook \`raffle:won\` yang dikirim saat container sedang restart hilang begitu saja. Jadi bot juga menanyakan ke Alphabot raffle mana yang dimenangkannya, saat dinyalakan dan setiap beberapa jam, lalu mengumumkan apa pun yang tidak pernah dikirim webhook. Menang dan mengumumkan dicatat terpisah, jadi kemenangan yang notifikasinya gagal tetap di antrean sampai terkirim, dan tidak pernah diumumkan dua kali.

## Pelajarannya

Pakai jalur push untuk kecepatan, jalur pull untuk kebenaran, dan atur jatah jalur pull supaya tidak pernah membuat jalur push kelaparan.`,
    },
  },
  {
    slug: 'atomic-arbitrage-or-nothing',
    date: '2026-12-14',
    draft: false,
    tags: ['DeFi', 'smart contracts', 'arbitrage'],
    title: {
      en: 'Atomic arbitrage: both legs in one transaction, or nothing',
      id: 'Arbitrase atomik: kedua sisi dalam satu transaksi, atau tidak sama sekali',
    },
    description: {
      en: 'How my RobinHood arbitrage bot trades between a bonding curve and Uniswap V4 through a contract that reverts unless its ETH balance grows, and why new pools are never trusted automatically.',
      id: 'Cara bot arbitrase RobinHood saya trading antara bonding curve dan Uniswap V4 lewat kontrak yang membatalkan transaksi kecuali saldo ETH-nya bertambah, dan kenapa pool baru tidak pernah dipercaya otomatis.',
    },
    body: {
      en: `The [RobinHood Arbitrage Bot](/work/robinhood-arbitrage-bot/) looks for price gaps between a RobinFun bonding curve and a Uniswap V4 pool for the same token on Robinhood Chain. It quotes both directions: buy on the curve and sell on V4, or the reverse.

## Two transactions is a gamble

The obvious version buys in one transaction and sells in the next. Between the two, the price can move, someone else can take the gap, or the second transaction can fail, and the bot is left holding a token it did not want. That path is disabled in this bot.

## One transaction that checks its own profit

Live trades go through a small contract, \`ArbExecutor\`. Both legs execute inside one transaction, and at the end the contract checks its own ETH balance. Unless the balance grew by at least the requested profit floor, the whole transaction reverts: either both legs happen and the profit is there, or nothing happens. The floor already includes the net target plus explicit gas and fee ceilings, so a trade that only "wins" before costs is refused.

## Nothing is trusted by default

- Every pool needs an on-chain allowlist entry. A newly discovered pool never gets permission automatically; I review the scanner's watchlist and grant it with a separate command.
- Removing a pool from the scanner does not revoke its permission. That has to be done at the contract level, and the documentation says so.
- The contract enforces a maximum trade size and rejects pools with hooks.
- It measures token balance changes, and uses safe ERC-20 calls, a reentrancy guard, two-step ownership transfer and a pause switch.
- The bot runs scanning and execution one at a time, so two trades cannot overlap and race for the same nonce.

## Small details

The scanner reads historical pool events once, then only new blocks with a small overlap for reorgs, and it uses a separate RPC endpoint so history reads do not eat the trading endpoint's quota.

The README says it plainly: the software does not guarantee profit. It is designed to reject unprofitable or unsupported trades.

## The lesson

On a blockchain you can make "only if it is profitable" a rule the chain enforces, not a hope the bot holds. Put the check inside the transaction.`,
      id: `[RobinHood Arbitrage Bot](/id/work/robinhood-arbitrage-bot/) mencari selisih harga antara bonding curve RobinFun dan pool Uniswap V4 untuk token yang sama di Robinhood Chain. Bot ini menghitung kedua arah: beli di curve lalu jual di V4, atau sebaliknya.

## Dua transaksi adalah taruhan

Versi yang paling jelas adalah membeli di satu transaksi lalu menjual di transaksi berikutnya. Di antara keduanya, harga bisa bergerak, orang lain bisa mengambil selisihnya, atau transaksi kedua bisa gagal, dan bot tertinggal memegang token yang tidak diinginkannya. Jalur itu dimatikan di bot ini.

## Satu transaksi yang mengecek untungnya sendiri

Trade live dijalankan lewat kontrak kecil, \`ArbExecutor\`. Kedua sisi dieksekusi di dalam satu transaksi, dan di akhir kontrak mengecek saldo ETH-nya sendiri. Kalau saldonya tidak bertambah minimal sebesar batas untung yang diminta, seluruh transaksi dibatalkan: kedua sisi terjadi dan untungnya ada, atau tidak terjadi apa-apa. Batas itu sudah memasukkan target bersih ditambah batas gas dan biaya yang eksplisit, jadi trade yang hanya "menang" sebelum biaya ditolak.

## Tidak ada yang dipercaya secara default

- Setiap pool butuh entri allowlist on-chain. Pool yang baru ditemukan tidak pernah otomatis diberi izin; saya meninjau watchlist hasil scanner dan memberi izin dengan perintah terpisah.
- Menghapus pool dari scanner tidak mencabut izinnya. Itu harus dilakukan di level kontrak, dan dokumentasinya menyatakannya.
- Kontrak membatasi ukuran trade maksimum dan menolak pool yang memakai hook.
- Kontrak mengukur perubahan saldo token, dan memakai pemanggilan ERC-20 yang aman, pelindung reentrancy, pemindahan kepemilikan dua langkah, dan tombol jeda.
- Bot menjalankan scan dan eksekusi satu per satu, jadi dua trade tidak bisa tumpang tindih dan berebut nonce yang sama.

## Detail kecil

Scanner membaca event pool historis sekali, lalu hanya blok baru dengan sedikit tumpang tindih untuk reorg, dan memakai endpoint RPC terpisah supaya pembacaan riwayat tidak menghabiskan kuota endpoint trading.

README-nya menyatakan dengan jelas: software ini tidak menjamin untung. Ia dirancang untuk menolak trade yang tidak menguntungkan atau tidak didukung.

## Pelajarannya

Di blockchain, "hanya kalau menguntungkan" bisa dijadikan aturan yang ditegakkan oleh chain, bukan harapan yang dipegang bot. Letakkan pengecekannya di dalam transaksi.`,
    },
  },
  {
    slug: 'fresh-prices-removed-the-edge',
    date: '2026-12-14',
    draft: false,
    tags: ['machine learning', 'trading bots', 'evaluation'],
    title: {
      en: 'Training on cleaner prices made my model worse at trading',
      id: 'Melatih dengan harga yang lebih bersih justru membuat model saya lebih buruk untuk trading',
    },
    description: {
      en: 'I retrained my Polymarket model on second-by-second trade prices. Its probabilities barely changed, it stopped disagreeing with the market, and the trades disappeared.',
      id: 'Saya melatih ulang model Polymarket saya dengan harga transaksi per detik. Probabilitasnya hampir tidak berubah, model berhenti berbeda pendapat dengan pasar, dan trade-nya hilang.',
    },
    body: {
      en: `The model behind my [Polymarket bot](/work/polymarket-btc-15-minutes/) learned from a market price history with about one print a minute. When I rebuilt that history from per-second trade prints, the old prices turned out to be off by 10.6 cents on average, and by more than 5 cents in 57% of rows. Training on the clean prices looked like an obvious improvement.

## The new model

The candidate (pipeline v3) used the same feature builder, trained on 14,585 markets with fresh prices. It passed every deploy check except one: on the probability-quality test against the same-instant market price, it scored −1.5%.

## Head to head

On 3,687 markets that neither model had seen, with fresh prices:

| | Brier score (lower is better) |
|---|---|
| Market price | 0.1520 |
| Live model (v2) | 0.1537 |
| Candidate (v3) | 0.1533 |

None of the differences is statistically significant. As forecasters, the three are the same.

## Where they differ: trading

Under the bot's live entry rule, the candidate took **8** trades. It had learned to agree with the market, and the rule only enters when the model disagrees.

The live model under the same rule: return on investment **+10.7%** (confidence interval +1.3% to +19.5%, 230 trades), ahead of simply buying the favourite with no model (+2.5%) in both halves of the period.

## The decision

The live model stayed. Training on fresh prices removed the disagreement the rule trades on; it did not add edge. I also tested the new model as a veto on the old one's entries: at every entry it already gave the old model's side at least 0.58, so vetoes up to 0.55 removed nothing, and the one threshold that did bite (0.60, in the second half) removed 5 trades that all won.

## The lesson

A better forecast is not automatically a better strategy. If your rule earns from disagreeing with the market, a model that matches the market more closely can be more accurate and useless at the same time. Judge the model and the rule together.`,
      id: `Model di balik [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya belajar dari riwayat harga market yang hanya berisi sekitar satu transaksi per menit. Saat riwayat itu saya bangun ulang dari transaksi per detik, ternyata harga lama meleset rata-rata 10,6 sen, dan lebih dari 5 sen di 57% baris. Melatih dengan harga yang bersih terlihat seperti perbaikan yang jelas.

## Model barunya

Kandidat (pipeline v3) memakai pembangun fitur yang sama, dilatih dengan 14.585 market dengan harga segar. Model ini lolos semua pengecekan deploy kecuali satu: di uji kualitas probabilitas terhadap harga market pada detik yang sama, skornya −1,5%.

## Adu langsung

Di 3.687 market yang belum pernah dilihat kedua model, dengan harga segar:

| | Skor Brier (lebih rendah lebih baik) |
|---|---|
| Harga market | 0,1520 |
| Model live (v2) | 0,1537 |
| Kandidat (v3) | 0,1533 |

Tidak ada selisih yang signifikan secara statistik. Sebagai peramal, ketiganya sama.

## Di mana bedanya: trading

Dengan aturan entri live bot, kandidat hanya mengambil **8** trade. Model itu sudah belajar untuk setuju dengan pasar, padahal aturan hanya masuk saat model berbeda pendapat.

Model live dengan aturan yang sama: return on investment **+10,7%** (interval kepercayaan +1,3% sampai +19,5%, 230 trade), di atas sekadar membeli favorit tanpa model (+2,5%) di kedua paruh periode.

## Keputusannya

Model live tetap dipakai. Melatih dengan harga segar menghilangkan perbedaan pendapat yang menjadi sumber trading aturan itu; tidak menambah edge. Saya juga menguji model baru sebagai veto atas entri model lama: di setiap entri, model baru sudah memberi sisi model lama minimal 0,58, jadi veto sampai 0,55 tidak menyaring apa pun, dan satu-satunya ambang yang berpengaruh (0,60, di paruh kedua) menyaring 5 trade yang semuanya menang.

## Pelajarannya

Ramalan yang lebih baik belum tentu strategi yang lebih baik. Kalau aturanmu untung dari berbeda pendapat dengan pasar, model yang lebih mirip pasar bisa lebih akurat sekaligus tidak berguna. Nilai model dan aturannya bersama-sama.`,
    },
  },
  {
    slug: 'mcp-server-in-rust',
    date: '2026-12-11',
    draft: false,
    tags: ['Rust', 'MCP', 'AI agents'],
    title: {
      en: 'An MCP server in plain Rust, without an SDK',
      id: 'Server MCP dalam Rust biasa, tanpa SDK',
    },
    description: {
      en: 'How BookmarkMaster lets Claude, Cursor and other AI agents search a local bookmark library: stdio JSON-RPC 2.0, eight tools, a hoax quarantine and a path jail.',
      id: 'Cara BookmarkMaster membuat Claude, Cursor, dan agen AI lain bisa mencari perpustakaan bookmark lokal: JSON-RPC 2.0 lewat stdio, delapan tool, karantina hoaks, dan path jail.',
    },
    body: {
      en: `[BookmarkMaster](/work/bookmarkmaster/) turns saved TikTok, Instagram, X and WhatsApp posts into a local library that an AI has read: summaries, key points, steps, transcripts. The library is only useful if my AI agents can search it too, so the app ships a second executable, \`bookmark-master-mcp.exe\`, a Model Context Protocol server written in plain Rust.

## The protocol is small

An MCP client such as Claude Desktop, Cursor, Windsurf or Codex starts the server as a child process and talks to it over stdin and stdout, one JSON-RPC 2.0 message per line. The server does not need an MCP SDK. Its main loop reads a line, parses it with \`serde_json\`, and answers with one line:

- \`initialize\` returns the protocol version (\`2024-11-05\`), the server name and its capabilities;
- \`tools/list\` and \`resources/list\` describe what the agent may call, with a JSON Schema for every argument;
- \`tools/call\` runs a tool, \`resources/read\` returns a resource;
- a message without an \`id\` is a notification and gets no answer, as JSON-RPC requires;
- unparseable input gets error \`-32700\`, an unknown method \`-32601\`, a bad argument \`-32602\`.

The whole server is about 460 lines. It opens the same SQLite database as the desktop app (or one passed with \`--db\`), so the agent always sees what the app sees.

## Eight tools and one resource

\`search_bookmarks\`, \`get_bookmark\`, \`list_categories\`, \`list_bookmarks_by_category\` and \`brain_stats\` read the library. \`read_vault_note\`, \`append_personal_note\` and \`create_vault_note\` work with the user's Obsidian vault. The resource \`bookmark://brain/overview\` gives categories and counts.

Search is hybrid: an embedding of the query plus full-text matching over summaries, steps, entities, OCR text and transcripts. The query is embedded in the same vector space the library was built in (OpenRouter or the offline \`local-hash-v1\`), because comparing vectors from two different models gives scores that mean nothing.

## Do not let the agent cite a hoax

The app fact-checks claims in saved posts. A bookmark marked as a hoax is quarantined, and the MCP server leaves it out of every list and search. Asking for it by id returns an error instead of its content.

Everything that is returned carries a \`grounding_note\` written for the agent, such as "Flagged as HOAX / QUARANTINED. Do NOT cite claims from this bookmark as factual truth", "rated MISLEADING / OUT OF CONTEXT", "not yet externally fact-checked" or "Lower-confidence extraction". A social media post is a claim, and the server says so in the data itself.

## Writing files safely

Three tools touch real files, so the vault is a jail:

- paths must be relative; absolute paths, \`..\` and drive prefixes are refused;
- hidden folders (anything starting with a dot) and \`node_modules\` are refused;
- only \`.md\` can be written, and only \`.md\`, \`.markdown\` or \`.txt\` read, at most 200 KB;
- the resolved folder is canonicalised and must still be inside the vault, which also stops symlinks that point outside;
- folders the app manages itself (\`Items/\`, \`Categories/\`, \`Entities/\`, \`_Quarantine/\`, \`_Media/\`) cannot be written; new notes go to folders such as \`Projects/\` or \`Notes/\`;
- \`create\` refuses to overwrite an existing note: the agent has to ask for \`append\` or \`overwrite\` explicitly.

## Setup

The app can install the server into Claude Code, Claude Desktop and Antigravity with one click, or show the short \`mcpServers\` snippet to paste into any other client.

## The lesson

An MCP server is mostly a careful JSON-RPC loop. The work that matters is deciding what an agent is allowed to see and touch, and saying plainly, inside the answer, how far it can trust what it reads.`,
      id: `[BookmarkMaster](/id/work/bookmarkmaster/) mengubah postingan TikTok, Instagram, X, dan WhatsApp yang disimpan menjadi perpustakaan lokal yang sudah dibaca AI: ringkasan, poin penting, langkah, transkrip. Perpustakaan itu baru berguna kalau agen AI saya juga bisa mencarinya, jadi aplikasinya punya file kedua, \`bookmark-master-mcp.exe\`, server Model Context Protocol yang ditulis dalam Rust biasa.

## Protokolnya kecil

Klien MCP seperti Claude Desktop, Cursor, Windsurf, atau Codex menjalankan server sebagai proses anak dan berbicara lewat stdin dan stdout, satu pesan JSON-RPC 2.0 per baris. Server tidak butuh SDK MCP. Loop utamanya membaca satu baris, mengurainya dengan \`serde_json\`, lalu menjawab dengan satu baris:

- \`initialize\` mengembalikan versi protokol (\`2024-11-05\`), nama server, dan kemampuannya;
- \`tools/list\` dan \`resources/list\` menjelaskan apa yang boleh dipanggil agen, dengan JSON Schema untuk setiap argumen;
- \`tools/call\` menjalankan tool, \`resources/read\` mengembalikan resource;
- pesan tanpa \`id\` adalah notifikasi dan tidak dijawab, sesuai aturan JSON-RPC;
- input yang tidak bisa diurai mendapat error \`-32700\`, method yang tidak dikenal \`-32601\`, argumen yang salah \`-32602\`.

Seluruh server sekitar 460 baris. Ia membuka database SQLite yang sama dengan aplikasi desktop (atau yang diberikan lewat \`--db\`), jadi agen selalu melihat isi yang sama dengan aplikasi.

## Delapan tool dan satu resource

\`search_bookmarks\`, \`get_bookmark\`, \`list_categories\`, \`list_bookmarks_by_category\`, dan \`brain_stats\` membaca perpustakaan. \`read_vault_note\`, \`append_personal_note\`, dan \`create_vault_note\` bekerja dengan vault Obsidian pengguna. Resource \`bookmark://brain/overview\` berisi kategori dan jumlahnya.

Pencariannya hibrida: embedding dari query ditambah pencocokan teks penuh di ringkasan, langkah, entitas, teks OCR, dan transkrip. Query di-embed di ruang vektor yang sama dengan saat perpustakaan dibangun (OpenRouter atau \`local-hash-v1\` yang offline), karena membandingkan vektor dari dua model berbeda menghasilkan skor yang tidak berarti apa-apa.

## Jangan biarkan agen mengutip hoaks

Aplikasi ini mengecek fakta klaim di postingan yang disimpan. Bookmark yang ditandai hoaks dikarantina, dan server MCP mengeluarkannya dari semua daftar dan pencarian. Meminta bookmark itu lewat id menghasilkan error, bukan isinya.

Setiap hasil membawa \`grounding_note\` yang ditulis untuk agen, misalnya "Flagged as HOAX / QUARANTINED. Do NOT cite claims from this bookmark as factual truth" (jangan kutip sebagai fakta), "rated MISLEADING / OUT OF CONTEXT" (menyesatkan), "not yet externally fact-checked" (belum dicek fakta), atau "Lower-confidence extraction" (keyakinan rendah). Postingan media sosial adalah klaim, dan server menyatakannya di dalam data itu sendiri.

## Menulis file dengan aman

Tiga tool menyentuh file sungguhan, jadi vault diperlakukan sebagai penjara:

- path harus relatif; path absolut, \`..\`, dan prefix drive ditolak;
- folder tersembunyi (yang diawali titik) dan \`node_modules\` ditolak;
- hanya \`.md\` yang boleh ditulis, dan hanya \`.md\`, \`.markdown\`, atau \`.txt\` yang boleh dibaca, maksimal 200 KB;
- folder tujuan di-canonicalize dan harus tetap berada di dalam vault, sehingga symlink yang mengarah ke luar juga tertahan;
- folder yang dikelola aplikasi (\`Items/\`, \`Categories/\`, \`Entities/\`, \`_Quarantine/\`, \`_Media/\`) tidak bisa ditulis; catatan baru masuk ke folder seperti \`Projects/\` atau \`Notes/\`;
- mode \`create\` menolak menimpa catatan yang sudah ada: agen harus meminta \`append\` atau \`overwrite\` secara eksplisit.

## Pemasangan

Aplikasi bisa memasang server ini ke Claude Code, Claude Desktop, dan Antigravity dengan satu klik, atau menampilkan potongan \`mcpServers\` singkat untuk ditempel di klien lain.

## Pelajarannya

Server MCP sebagian besar hanyalah loop JSON-RPC yang rapi. Pekerjaan yang penting adalah memutuskan apa yang boleh dilihat dan disentuh agen, dan mengatakan dengan jelas, di dalam jawabannya, seberapa jauh agen boleh memercayai apa yang dibacanya.`,
    },
  },
  {
    slug: 'taker-fee-booked-wrong',
    date: '2026-12-11',
    draft: false,
    tags: ['trading bots', 'fees', 'Polymarket'],
    title: {
      en: 'I booked the trading fee at a quarter of its real size',
      id: 'Saya mencatat biaya trading hanya seperempat dari ukuran aslinya',
    },
    description: {
      en: 'Polymarket\'s taker fee is charged on every fill, win or lose. My bot modelled it as a cut of winning profit, which made breakeven look 1 to 1.3 points lower than it is.',
      id: 'Biaya taker Polymarket ditagih di setiap transaksi, menang atau kalah. Bot saya memodelkannya sebagai potongan dari keuntungan, sehingga titik impas terlihat 1 sampai 1,3 poin lebih rendah dari aslinya.',
    },
    body: {
      en: `For months my [Polymarket bot](/work/polymarket-btc-15-minutes/) charged itself a fee only when a trade won, as a percentage of the profit. Every backtest used the same model. It was wrong in the direction that flatters a strategy.

## The real fee

Polymarket's order book charges the taker, the side that crosses the spread, at the moment the order is matched:

**fee = shares × 0.07 × p × (1 − p)**

where *p* is the price paid per share. It is charged whether the trade later wins or loses. Makers, whose resting orders are filled, pay nothing and share 20% of the taker fees as a daily rebate. The rate, the formula and the rebate are in the market's own fee schedule.

## How wrong the old model was

The old model took a cut of the winning profit only. Measured against the real fee it was about a quarter of the size. That error went everywhere the number was used:

- breakeven win rate came out 1.0 to 1.3 percentage points too low;
- return on investment came out about 2 points too high;
- both in the bot's own profit and loss and in every backtest.

## What breakeven really is

With the fee paid at entry, breakeven is simply the price plus the fee per share:

**breakeven = p + 0.07 · p · (1 − p)**

At 60 cents that is 61.68%. A bot that buys at 60 cents and wins 61% of the time is losing money, even though it "wins most of its trades".

## Everything that prices a trade had to change

Since late September the same function books settlement, bankroll and breakeven, and entry selection uses it too:

- the edge the bot needs before entering is about one point lower at 60 cents, so the high-edge bypass threshold moved from 0.10 to 0.09 to keep the validated rule where it was;
- Kelly sizing uses odds net of the fee: b = (1 − p − fee) / (p + fee);
- an arbitrage that buys both sides now needs the two asks to sum below about 0.965, not below 1;
- limit orders, which are filled as maker, are priced with no fee.

Trades booked before the change keep their old figures: the fix changes the model going forward, it does not rewrite history.

## The lesson

Read the fee schedule before trusting a backtest. A fee that only bites on winners makes every strategy look better than it is, and the error grows with trade count, not with how clever the model is.`,
      id: `Selama berbulan-bulan [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya hanya memotong biaya ketika trade menang, sebagai persentase dari keuntungan. Semua backtest memakai model yang sama. Model itu salah ke arah yang membuat strategi terlihat lebih bagus.

## Biaya yang sebenarnya

Order book Polymarket menagih taker, pihak yang mengambil harga di seberang spread, saat ordernya dicocokkan:

**biaya = jumlah share × 0,07 × p × (1 − p)**

dengan *p* adalah harga yang dibayar per share. Biaya ini ditagih entah trade-nya nanti menang atau kalah. Maker, yang order-nya menunggu di buku lalu terisi, tidak membayar apa-apa dan mendapat bagian 20% dari biaya taker sebagai rebate harian. Tarif, rumus, dan rebate itu tercantum di jadwal biaya market itu sendiri.

## Seberapa salah model lama

Model lama hanya memotong keuntungan dari trade yang menang. Dibanding biaya sebenarnya, besarnya hanya sekitar seperempat. Kesalahan itu terbawa ke semua tempat angka itu dipakai:

- win rate titik impas keluar 1,0 sampai 1,3 poin persentase terlalu rendah;
- return on investment keluar sekitar 2 poin terlalu tinggi;
- di catatan untung-rugi bot sendiri maupun di setiap backtest.

## Titik impas yang sebenarnya

Karena biaya dibayar saat masuk, titik impas cukup harga ditambah biaya per share:

**titik impas = p + 0,07 · p · (1 − p)**

Di harga 60 sen hasilnya 61,68%. Bot yang membeli di 60 sen dan menang 61% dari waktu sedang rugi, padahal "sebagian besar trade-nya menang".

## Semua yang menghargai trade harus ikut berubah

Sejak akhir September fungsi yang sama dipakai untuk settlement, bankroll, dan titik impas, dan pemilihan entri juga memakainya:

- edge yang dibutuhkan bot sebelum masuk sekitar satu poin lebih rendah di 60 sen, jadi ambang bypass edge tinggi diubah dari 0,10 ke 0,09 supaya aturan yang sudah divalidasi tetap di tempat yang sama;
- ukuran taruhan Kelly memakai odds setelah biaya: b = (1 − p − biaya) / (p + biaya);
- arbitrase yang membeli kedua sisi sekarang butuh jumlah dua harga ask di bawah sekitar 0,965, bukan di bawah 1;
- limit order, yang terisi sebagai maker, dihitung tanpa biaya.

Trade yang dicatat sebelum perubahan tetap memakai angka lamanya: perbaikannya mengubah model ke depan, bukan menulis ulang sejarah.

## Pelajarannya

Baca jadwal biaya sebelum memercayai backtest. Biaya yang hanya memotong trade yang menang membuat setiap strategi terlihat lebih bagus dari aslinya, dan kesalahannya membesar seiring jumlah trade, bukan seiring pintarnya model.`,
    },
  },
  {
    slug: 'quiet-book-is-not-stale',
    date: '2026-12-11',
    draft: false,
    tags: ['trading bots', 'WebSockets', 'market data'],
    title: {
      en: 'A quiet order book is not a stale one',
      id: 'Order book yang sepi belum tentu basi',
    },
    description: {
      en: 'My bot treated 15 seconds without a price change as a dead feed and fell back to data that was older still. How it now tells a quiet book from a dropped subscription.',
      id: 'Bot saya menganggap 15 detik tanpa perubahan harga sebagai feed mati, lalu beralih ke data yang justru lebih lama. Cara bot sekarang membedakan buku yang sepi dari langganan yang putus.',
    },
    body: {
      en: `My [Polymarket bot](/work/polymarket-btc-15-minutes/) reads prices from the order book over a WebSocket. Until 21 September 2026 it judged that feed with one number: if no quote had changed for 15 seconds, the book was "stale".

## Why that was wrong

A book that has not changed for 15 seconds is often simply quiet: nobody moved a price. The bot could not tell that apart from a socket that had silently stopped delivering. Worse, when it declared the book stale, it fell back to a REST price from a 30-second cache, data strictly older than the book it had just rejected. Small arbitrage opportunities under 1% were also switched off while it was in that state.

## Four facts instead of one number

The feed health now keeps separate facts:

- is the socket connected;
- has a book for the current market arrived;
- when did any frame last arrive (a reply to a ping counts: the link is alive);
- when did a quote last arrive (a book or price change).

From those, a small pure function returns one of three states: **live**, **quiet** or **down**, and the dashboard shows which.

## Proving a quiet book is still subscribed

A link can be alive while the subscription behind it has died. The only way to know is to ask again. After 25 seconds without a quote, the bot opens a second socket, subscribes to the same market and waits for a quote there. Only when the new socket delivers one does it replace the old one (make before break), so the feed never goes blank while checking. Past 60 seconds without a quote, the book is refused outright.

## Two details that decided whether it worked

- **Only the serving socket keeps the feed alive.** The standby socket's handshake and pings must not refresh the "last message" time, or a dead serving socket would look alive for up to the 60-second ceiling.
- **Retries back off.** A market that accepts the subscription but never sends a book would otherwise make the bot reconnect every 8 seconds forever, against the same host it places orders on. Replacements now back off exponentially, capped at 60 seconds.

## The lesson

"Nothing happened" and "I stopped hearing" are different facts, and a fallback is only a fallback if it is fresher than what it replaces.`,
      id: `[Bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya membaca harga dari order book lewat WebSocket. Sampai 21 September 2026 bot menilai feed itu dengan satu angka: kalau tidak ada harga yang berubah selama 15 detik, buku dianggap "basi".

## Kenapa itu salah

Buku yang tidak berubah selama 15 detik sering kali hanya sepi: tidak ada yang menggeser harga. Bot tidak bisa membedakannya dari socket yang diam-diam berhenti mengirim data. Lebih buruk lagi, saat buku dinyatakan basi, bot beralih ke harga REST dari cache 30 detik, data yang justru lebih lama daripada buku yang baru saja ditolaknya. Peluang arbitrase kecil di bawah 1% juga dimatikan selama keadaan itu.

## Empat fakta, bukan satu angka

Kesehatan feed sekarang menyimpan fakta yang terpisah:

- apakah socket tersambung;
- apakah buku untuk market saat ini sudah tiba;
- kapan terakhir ada frame apa pun yang tiba (balasan ping juga dihitung: tautannya hidup);
- kapan terakhir ada harga yang tiba (buku atau perubahan harga).

Dari fakta-fakta itu, satu fungsi murni kecil mengembalikan salah satu dari tiga status: **live**, **quiet**, atau **down**, dan dashboard menampilkannya.

## Membuktikan buku yang sepi masih berlangganan

Tautan bisa hidup padahal langganan di baliknya sudah mati. Satu-satunya cara tahu adalah bertanya lagi. Setelah 25 detik tanpa harga, bot membuka socket kedua, berlangganan ke market yang sama, dan menunggu harga di sana. Baru setelah socket baru mengirim harga, socket lama diganti (make before break), jadi feed tidak pernah kosong selama pengecekan. Lewat dari 60 detik tanpa harga, buku langsung ditolak.

## Dua detail yang menentukan berhasil atau tidaknya

- **Hanya socket yang sedang melayani yang menjaga feed tetap hidup.** Handshake dan ping dari socket cadangan tidak boleh memperbarui waktu "pesan terakhir", kalau tidak socket utama yang mati akan terlihat hidup sampai batas 60 detik.
- **Percobaan ulang melambat.** Market yang menerima langganan tapi tidak pernah mengirim buku akan membuat bot tersambung ulang setiap 8 detik tanpa henti, ke host yang sama yang dipakai untuk mengirim order. Penggantian sekarang melambat secara eksponensial, maksimal 60 detik.

## Pelajarannya

"Tidak ada yang terjadi" dan "saya berhenti mendengar" adalah dua fakta berbeda, dan cadangan baru layak disebut cadangan kalau datanya lebih segar daripada yang digantikannya.`,
    },
  },
  {
    slug: 'order-book-worst-first',
    date: '2026-12-12',
    draft: false,
    tags: ['trading bots', 'bugs', 'market data'],
    title: {
      en: 'The order book arrived worst-first, and I summed the wrong end',
      id: 'Order book datang dari harga terburuk, dan saya menjumlahkan ujung yang salah',
    },
    description: {
      en: 'Polymarket sends book levels from the worst price to the best. My bot added up the first five levels and measured liquidity at 1 to 5 cents and 95 to 99 cents.',
      id: 'Polymarket mengirim level buku dari harga terburuk ke terbaik. Bot saya menjumlahkan lima level pertama dan mengukur likuiditas di 1 sampai 5 sen dan 95 sampai 99 sen.',
    },
    body: {
      en: `A small bug in my [Polymarket bot](/work/polymarket-btc-15-minutes/), and a good example of why "the first five levels" is not a safe assumption.

## The assumption

To know how much it can buy or sell without moving the price, the bot adds up the size of the five price levels nearest the top of the book: the best bids and the best asks. The code took the first five entries of each list.

## What the feed actually sends

Polymarket's order book sends levels worst-first on both sides: bids in ascending price, asks in descending price. The first five bids were the lowest bids in the book, around 1 to 5 cents. The first five asks were the highest, around 95 to 99 cents. The bot was measuring depth at prices nobody would trade at in these markets.

## What read that number

The wrong depth was not only a dashboard figure. It fed:

- the dry-run check that rejects a fill-or-kill order larger than the available liquidity;
- the order-flow signal;
- the sizing of arbitrage trades;
- the cut-loss logic.

## The fix

One helper, \`depthNearTop()\`, now orders the levels best-first before summing five of them. The live WebSocket book and the REST book summary both go through it, so the two sources cannot disagree again about which end is the top.

## The lesson

When a feed gives you a list, check its order against a real message before writing \`slice(0, 5)\`. Prices sorted the "wrong" way look perfectly plausible until you notice the numbers are the edges of the book.`,
      id: `Ini bug kecil di [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya, dan contoh yang bagus kenapa "lima level pertama" bukan asumsi yang aman.

## Asumsinya

Untuk tahu berapa banyak yang bisa dibeli atau dijual tanpa menggeser harga, bot menjumlahkan ukuran lima level harga yang paling dekat dengan puncak buku: bid terbaik dan ask terbaik. Kodenya mengambil lima entri pertama dari setiap daftar.

## Yang sebenarnya dikirim feed

Order book Polymarket mengirim level dari harga terburuk di kedua sisi: bid dengan harga naik, ask dengan harga turun. Lima bid pertama adalah bid terendah di buku, sekitar 1 sampai 5 sen. Lima ask pertama adalah yang tertinggi, sekitar 95 sampai 99 sen. Bot mengukur kedalaman di harga yang tidak akan dipakai siapa pun untuk trading di market ini.

## Apa saja yang membaca angka itu

Kedalaman yang salah bukan sekadar angka di dashboard. Angka itu dipakai oleh:

- pengecekan dry run yang menolak order fill-or-kill yang lebih besar dari likuiditas yang tersedia;
- sinyal arus order;
- penentuan ukuran trade arbitrase;
- logika cut-loss.

## Perbaikannya

Satu fungsi bantu, \`depthNearTop()\`, sekarang mengurutkan level dari harga terbaik dulu sebelum menjumlahkan lima di antaranya. Buku live dari WebSocket dan ringkasan buku dari REST sama-sama lewat fungsi itu, jadi dua sumber itu tidak bisa lagi berbeda pendapat soal ujung mana yang merupakan puncak.

## Pelajarannya

Kalau sebuah feed memberi daftar, cek urutannya dengan pesan sungguhan sebelum menulis \`slice(0, 5)\`. Harga yang diurutkan ke arah "salah" terlihat masuk akal, sampai kamu sadar angkanya adalah tepi-tepi buku.`,
    },
  },
  {
    slug: 'higher-win-rate-trap',
    date: '2026-12-12',
    draft: false,
    tags: ['trading bots', 'evaluation', 'Polymarket'],
    title: {
      en: 'A higher win rate is easy to buy, and it loses money',
      id: 'Win rate tinggi mudah dibeli, dan justru merugi',
    },
    description: {
      en: 'Why my Polymarket bot caps the price it pays: favourites win more often but cost more than they return. Judge a strategy by its margin over breakeven, not its win rate.',
      id: 'Kenapa bot Polymarket saya membatasi harga yang dibayarnya: favorit lebih sering menang tapi biayanya lebih besar dari hasilnya. Nilai strategi dari selisihnya di atas titik impas, bukan dari win rate.',
    },
    body: {
      en: `People who see my [Polymarket bot](/work/polymarket-btc-15-minutes/) often ask why it trades so rarely, and why it does not simply buy the side that is already winning. The answer is in one number that win rate hides.

## Price is a probability you pay for

In these markets a share that pays $1 if it wins costs between 1 and 99 cents. Buying at 82 cents means paying for an 82% chance. If that side wins 82% of the time, you have only paid the market's price. After fees, you have lost.

The breakeven win rate is the price plus the fee per share: at 60 cents it is 61.68%. A strategy is only good if it wins more often than its own breakeven.

## What happened when I raised the price cap

The bot will not pay more than 68 cents in live trading. I tested relaxing that cap on fresh price data. The extra trades were favourites at around 82 cents:

- win rate **73.5%**, which looks better than anything else the bot does;
- return on investment **−11%**.

The bot's own paper journal agreed. Trades above a 72-cent cap won 73.8% of the time, and their breakeven was also 73.8%: 65 trades for a result of −0.10.

## The other end is worse

Cheap shares look like value, and they are not either. In the same journal, entries below 50 cents won 23.5% of the time (17 trades, −20.24). Between 50 and 65 cents the picture changes:

| Entry price | Trades / win rate | Result |
|---|---|---|
| 50–55c | 61 trades, 55.7% | +0.58 |
| 55–60c | 61.8% | +10.84 |
| 60–65c | 65.7% | +15.93 |

That is why the bot keeps a 50-cent floor and a 68-cent cap, and why most of its decisions are "wait".

## The lesson

Win rate is the easiest number to improve and the easiest to be fooled by. Compare it with the breakeven for the price you paid, and judge a strategy by the margin between the two.`,
      id: `Orang yang melihat [bot Polymarket](/id/work/polymarket-btc-15-minutes/) saya sering bertanya kenapa bot ini jarang trading, dan kenapa tidak membeli saja sisi yang sedang unggul. Jawabannya ada di satu angka yang disembunyikan oleh win rate.

## Harga adalah peluang yang kamu bayar

Di market ini, satu share yang dibayar $1 jika menang harganya antara 1 dan 99 sen. Membeli di 82 sen berarti membayar untuk peluang 82%. Kalau sisi itu menang 82% dari waktu, kamu hanya membayar harga pasar. Setelah biaya, kamu rugi.

Win rate titik impas adalah harga ditambah biaya per share: di 60 sen nilainya 61,68%. Strategi baru bagus kalau menang lebih sering daripada titik impasnya sendiri.

## Yang terjadi saat batas harga saya naikkan

Bot tidak akan membayar lebih dari 68 sen saat trading sungguhan. Saya menguji pelonggaran batas itu dengan data harga yang segar. Trade tambahan yang muncul adalah favorit di sekitar 82 sen:

- win rate **73,5%**, terlihat lebih bagus dari apa pun yang dilakukan bot;
- return on investment **−11%**.

Jurnal simulasi bot sendiri juga setuju. Trade di atas batas 72 sen menang 73,8% dari waktu, dan titik impasnya juga 73,8%: 65 trade dengan hasil −0,10.

## Ujung yang lain lebih buruk

Share murah terlihat seperti barang bagus, padahal tidak juga. Di jurnal yang sama, entri di bawah 50 sen menang 23,5% dari waktu (17 trade, −20,24). Di antara 50 dan 65 sen gambarnya berubah:

| Harga entri | Trade / win rate | Hasil |
|---|---|---|
| 50–55 sen | 61 trade, 55,7% | +0,58 |
| 55–60 sen | 61,8% | +10,84 |
| 60–65 sen | 65,7% | +15,93 |

Itulah kenapa bot memakai batas bawah 50 sen dan batas atas 68 sen, dan kenapa sebagian besar keputusannya adalah "tunggu".

## Pelajarannya

Win rate adalah angka yang paling mudah ditingkatkan dan paling mudah menipu. Bandingkan dengan titik impas untuk harga yang kamu bayar, dan nilai strategi dari selisih keduanya.`,
    },
  },
  {
    slug: 'price-to-beat-twap',
    date: '2026-12-12',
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
