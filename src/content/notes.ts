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
    slug: 'mcp-server-in-rust',
    date: '2026-12-15',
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
    date: '2026-12-15',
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
    date: '2026-12-15',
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
    date: '2026-12-15',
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
    date: '2026-12-15',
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
