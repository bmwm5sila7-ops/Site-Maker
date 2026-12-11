# Site Maker — Vizual Sayt Yaratish Platformasi

**Site Maker** — kod yozmasdan bloklarni drag-and-drop yordamida joylashtirib, zamonaviy saytlarni yaratish, real vaqtda ko‘rish va toza HTML/CSS/JS ko‘rinishida eksport qilish imkonini beruvchi vizual platforma.

## Asosiy imkoniyatlar

- **Vizual muharrir (3 zonali)**: Chapda elementlar paneli, markazda jonli sahifa muharriri, o‘ngda element sozlamalari paneli.
- **15 ta tayyor blok turi**: Hero bo‘limi, Navbar, Footer, Sarlavha, Matn, Tugma, Havola, Rasm, Video, Mahsulot kartasi, Kontakt formasi, 2/3 ustunli tizim, Fon bloki, Ajratuvchi chiziq, Bo‘sh joy.
- **Drag-and-Drop va mobil qulaylik**: Kompyuterda sudrab tashlash (`@dnd-kit`), telefon va planshetda esa bir bosish bilan qo‘shish hamda Yuqoriga/Pastga tugmalari bilan tartiblash.
- **To‘liq uslub sozlamalari**: Matn, rang, fon, gradient, shrift, o‘lcham, qalinlik, padding, margin, chegara, radius, soya va animatsiyalar.
- **Ko‘p sahifali loyihalar va Shablonlar**: 4 ta tayyor shablon, sahifa qo‘shish/nusxalash/nomlash.
- **Undo / Redo va Avtomatik saqlash**: 50 qadamgacha bekor qilish/qaytarish (`Ctrl+Z` / `Ctrl+Shift+Z`) va brauzer `localStorage` xotirasiga avtomatik saqlash.
- **Eksport va Xavfsizlik**: Mustaqil HTML5, CSS3 va JavaScript (`.zip` arxiv yoki alohida fayllar), JSON loyiha saqlash/ochish, XSS va xavfli URL larni avtomatik filtrlash.

## O‘rnatish va ishga tushirish

```bash
# 1. Bog‘liqliklarni o‘rnatish
npm install

# 2. Ishlab chiqish rejimida ishga tushirish (http://localhost:3000)
npm run dev

# 3. Tip tekshiruvi va testlarni ishga tushirish
npm run lint
npm test

# 4. Ishlab chiqarish (production) uchun yig‘ish
npm run build
```

## Saqlash va ixtiyoriy backend arxitekturasi

Hozirgi versiyada loyihalar foydalanuvchi brauzerining **lokal xotirasida (`localStorage`)** saqlanadi va `.sitemaker.json` fayl sifatida eksport/import qilinadi. Agar kelajakda ko‘p qurilmali sinxronizatsiya va foydalanuvchi akkauntlari kerak bo‘lsa:
1. Autentifikatsiya (Firebase Auth yoki OAuth) qo‘shiladi.
2. Loyihaning JSON modeli (`SiteProject`) server/ma’lumotlar bazasida (Firestore yoki PostgreSQL) foydalanuvchi ID siga bog‘lab saqlanadi.

## Deploy qilish bo‘yicha yo‘riqnoma

`npm run build` buyrug‘i barcha statik fayllarni `dist/` papkasiga yig‘adi. Uni quyidagi platformalarga joylashtirish mumkin:
- **Vercel / Netlify / Cloudflare Pages**: Build command `npm run build`, Output directory `dist`.
- **Eksport qilingan foydalanuvchi saytlari**: Platformadan yuklab olingan `.zip` arxiv ichidagi `index.html`, `styles.css` va `script.js` fayllarini istalgan statik hostingga to‘g‘ridan-to‘g‘ri yuklash kifoya.
