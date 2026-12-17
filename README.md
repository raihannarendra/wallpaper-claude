# wallpaper-claude: Retro Pixel Nippon

Wallpaper ASCII yang selalu bergerak untuk Claude Code: 8 ibukota dunia dan 6 pemandangan Jepang. Setiap pemandangan tersusun dari petak warna kecil dengan karakter di atasnya, bergaya game 8/16-bit, dan bergerak pelan (lalu lintas, awan, hujan, burung, kelopak sakura, kunang-kunang).

![Semua wallpaper](screenshots/semua.png)

Selain wallpaper, setiap pemandangan juga mengubah warna antarmuka. Pesan tampil sebagai kotak dialog RPG bersudut pixel dengan font monospace. Ada juga bunyi chiptune yang bisa dinyalakan lewat ikon speaker di judul sesi.

## Ibukota dunia

| Nama | Isi |
|---|---|
| Jakarta | Monas saat senja, lampu kota dan lalu lintas |
| Kuala Lumpur | Menara kembar di malam hari |
| Tokyo | Tokyo Tower dan jendela kota yang menyala |
| Seoul | Menara di bukit Namsan saat senja |
| Paris | Menara Eiffel di pagi hari, burung dan sungai (terang) |
| London | Menara jam Westminster saat hujan malam |
| Roma | Colosseum di siang hari (terang) |
| Kairo | Piramida saat matahari terbenam |

<table>
<tr><td align="center"><img src="screenshots/jakarta.png" alt="Jakarta" width="400"><br><b>Jakarta</b></td><td align="center"><img src="screenshots/kualalumpur.png" alt="Kuala Lumpur" width="400"><br><b>Kuala Lumpur</b></td></tr>
<tr><td align="center"><img src="screenshots/tokyo.png" alt="Tokyo" width="400"><br><b>Tokyo</b></td><td align="center"><img src="screenshots/seoul.png" alt="Seoul" width="400"><br><b>Seoul</b></td></tr>
<tr><td align="center"><img src="screenshots/paris.png" alt="Paris" width="400"><br><b>Paris</b></td><td align="center"><img src="screenshots/london.png" alt="London" width="400"><br><b>London</b></td></tr>
<tr><td align="center"><img src="screenshots/roma.png" alt="Roma" width="400"><br><b>Roma</b></td><td align="center"><img src="screenshots/kairo.png" alt="Kairo" width="400"><br><b>Kairo</b></td></tr>
</table>

## Nippon

| Nama | Isi |
|---|---|
| Fuji Senja | Gunung Fuji, matahari retro bergaris, awan dan sakura melayang |
| Sakura | Dahan sakura, kelopak berjatuhan, Fuji di kejauhan (terang) |
| Kolam Koi | Ikan koi berenang di antara daun teratai |
| Hotaru | Kunang-kunang berpendar di atas rerumputan |
| Tsuki | Bulan sabit, awan berarak, bintang, siluet pagoda |
| Lentera | Lampion merah berayun di malam festival |

<table>
<tr><td align="center"><img src="screenshots/fuji.png" alt="Fuji Senja" width="400"><br><b>Fuji Senja</b></td><td align="center"><img src="screenshots/sakura.png" alt="Sakura" width="400"><br><b>Sakura</b></td></tr>
<tr><td align="center"><img src="screenshots/koi.png" alt="Kolam Koi" width="400"><br><b>Kolam Koi</b></td><td align="center"><img src="screenshots/hotaru.png" alt="Hotaru" width="400"><br><b>Hotaru</b></td></tr>
<tr><td align="center"><img src="screenshots/tsuki.png" alt="Tsuki" width="400"><br><b>Tsuki</b></td><td align="center"><img src="screenshots/lentera.png" alt="Lentera" width="400"><br><b>Lentera</b></td></tr>
</table>

Gambar di atas adalah cuplikan diam. Di aplikasi, wallpaper-nya bergerak.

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
- `/wallpaper <nama>`: langsung ganti wallpaper, misalnya `/wallpaper koi`, `/wallpaper jakarta`, `/wallpaper paris`.

Pilihan terakhir tersimpan dan dipakai lagi di sesi berikutnya.

Tema ini tidak menambah pemakaian token: wallpaper, warna, dan suara digambar oleh aplikasi, bukan oleh model.

## Di mana tampil

- Aplikasi Claude desktop (tab Code) dan aplikasi mobile: wallpaper bergerak, warna, gaya pesan, dan suara.
- Claude Code di terminal atau VS Code: perintah `/wallpaper` saja, tanpa wallpaper.
- Tab Chat biasa di claude.ai: tidak didukung, karena mod hanya berjalan di Claude Code.

## Catatan

`hooks/make-colors.js` dan `hooks/make-colors.d.ts` adalah helper warna yang disalin dari kit plugin-authoring Claude Code.
