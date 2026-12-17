# wallpaper-claude: Retro Pixel Nippon

Wallpaper ASCII bernuansa Jepang yang selalu bergerak untuk Claude Code. Setiap pemandangan tersusun dari petak warna kecil dengan karakter di atasnya, bergaya game 8/16-bit:

| # | Nama | Isi |
|---|---|---|
| 1 | Fuji Senja | Gunung Fuji, matahari retro bergaris, awan dan sakura melayang |
| 2 | Sakura | Dahan sakura, kelopak berjatuhan, Fuji di kejauhan (versi terang) |
| 3 | Kolam Koi | Ikan koi berenang di antara daun teratai |
| 4 | Hotaru | Kunang-kunang berpendar di atas rerumputan |
| 5 | Tsuki | Bulan sabit, awan berarak, bintang, siluet pagoda |
| 6 | Lentera | Lampion merah berayun di malam festival |

Selain wallpaper, setiap pemandangan juga mengubah warna antarmuka. Pesan tampil sebagai kotak dialog RPG bersudut pixel dengan font monospace. Ada juga bunyi chiptune bertangga nada Jepang (miyako-bushi), yang bisa dinyalakan lewat ikon speaker di judul sesi.

## Instal

Di prompt sesi Claude Code di terminal:

```
/plugin install retro-pixel-nippon --marketplace raihannarendra/wallpaper-claude
```

Jawab `y` untuk menambahkan marketplace, lalu pilih scope (user scope disarankan).

Dari shell:

```
claude plugin install retro-pixel-nippon --marketplace raihannarendra/wallpaper-claude
```

Di aplikasi desktop, tempat `/plugin` tidak bisa dijalankan: klik **+** di samping kotak prompt, pilih **Plugins**, lalu **Add marketplace** dengan `raihannarendra/wallpaper-claude`, kemudian **Add plugin**.

## Cara pakai

- `/wallpaper`: menampilkan galeri kartu bergambar. Klik salah satu untuk memakainya.
- `/wallpaper <nama>`: langsung ganti wallpaper, misalnya `/wallpaper koi`, `/wallpaper tsuki`.

Pilihan terakhir tersimpan dan dipakai lagi di sesi berikutnya.

## Di mana tampil

- Aplikasi Claude desktop (tab Code) dan aplikasi mobile: wallpaper bergerak, warna, gaya pesan, dan suara.
- Claude Code di terminal atau VS Code: perintah `/wallpaper` saja, tanpa wallpaper.
- Tab Chat biasa di claude.ai: tidak didukung, karena mod hanya berjalan di Claude Code.

## Catatan

`hooks/make-colors.js` dan `hooks/make-colors.d.ts` adalah helper warna yang disalin dari kit plugin-authoring Claude Code.
