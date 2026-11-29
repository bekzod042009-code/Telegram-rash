# Rash yordamchi

Telegram mini ilova: o‘qituvchi test yaratadi, o‘quvchi kod yoki fan bo‘yicha topib yechadi.
Python (FastAPI + aiogram) + PostgreSQL, Railway uchun tayyor.

## Qo‘lda qilinadigan ishlar

1. **Bot yarating.** Telegramda @BotFather → `/newbot` → tokenni nusxalang.
2. **Railway.** railway.com → New Project → *Deploy from GitHub repo* → `telegram-rash`.
3. **Baza.** Shu loyihada: *+ New* → *Database* → *PostgreSQL*.
4. **O‘zgaruvchilar.** Ilova servisi → *Variables*:

   | Nomi | Qiymati |
   |---|---|
   | `BOT_TOKEN` | BotFather bergan token |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
   | `ADMIN_IDS` | sizning Telegram ID (7-qadamda olinadi) |
   | `PAYMENT_INFO` | ixtiyoriy: to‘lov uchun karta yoki admin username |

5. **Domen.** Servis → *Settings* → *Networking* → *Generate Domain*.
6. **Qayta deploy** qiling (*Deployments* → *Redeploy*).
7. Botga `/id` yuboring, chiqqan raqamni `ADMIN_IDS` ga yozing (yana deploy bo‘ladi).
8. Botga `/start` yuboring → **Ilovani ochish**.

Menyu tugmasi va ilova manzili avtomatik sozlanadi. Tokenni hech qachon GitHub'ga yozmang.

Faqat bitta nusxa (replica) ishlasin: bot long polling orqali ishlaydi.

## To‘lovlar

Click/Payme hali ulanmagan. Balans to‘ldirish, kredit paketi va pul yechish **ariza** sifatida
adminga keladi: Admin → Daromad → Tasdiqlash / Rad etish. Pulni o‘zingiz tekshirasiz va o‘tkazasiz.

## Variantlar va tekshiruv

Oddiy testda har bir variant uchun matn qatori bor (rasmli savolda ixtiyoriy).
O‘qituvchi: Testlarim → Natijalar → o‘quvchi. Imlo xatosi sabab xato olingan yozma javobni
**To‘g‘ri deb hisoblash** mumkin (bekor qilish ham bor).

## Milliy sertifikat qoliplari

Test yaratishda **fan** tanlanadi (`app/templates.py`). Huquqshunoslik uchun spetsifikatsiya yo‘q.

* 36-savoldan boshlab ochiq savol: a, b yozish joylari (1–6 tagacha o‘zgartirish mumkin).
* Savollarga ball qo‘yilmaydi: qiyinlikni Rash modeli javoblardan hisoblaydi.
* Rash (`app/scoring.py`): dixotomik model, T = 50 + 10Z, 0–75. Kamida 10 o‘quvchi kerak;
  har birining birinchi urinishi olinadi.
* Yozma ish va esse qo‘lda baholanadi: Testlarim → Natijalar → o‘quvchi.
  Maksimal ball qolipda: Kimyo 25/25/25, Biologiya 30/35/10, esse 75, chet tili 25 tadan.
* Kimyo, biologiya, ona tili: yakuniy = (Rash + yozma 75 ballga keltirilgan) / 2.
  Rasmiy birlashtirish formulasi spetsifikatsiyada yo‘q.
* Chet tili: Listening, Reading, Writing, Speaking o‘rtachasi; Use of English alohida ko‘rsatiladi.
  Audio yuklash hozircha yo‘q.

Ballar taxminiy, rasmiy natija farq qilishi mumkin.

## Fayldan yuklash

Yaratish → **Tayyor testni fayldan yuklash** (`web/import.js`).

1. Fan tanlanadi, **AI uchun ko‘rsatma** nusxalanadi.
2. Ko‘rsatma va PDF istalgan AI'ga yuboriladi.
3. AI bergan JSON fayl tanlanadi yoki kodi joylanadi — forma to‘ladi.
4. O‘qituvchi tekshiradi, rasmlarni qo‘shadi va **Yuklash**ni bosadi.

Format:

    {"fan": "mat", "nom": "Test nomi", "vaqt": 150, "savollar": [
      {"n": 1, "matn": "...", "variantlar": ["...", "...", "...", "..."], "javob": "B", "rasm": false},
      {"n": 36, "matn": "...", "javoblar": [["12"], ["0,5", "1/2"]]}
    ]}

`fan`: `""` (erkin test), `mat`, `fiz`, `kim`, `bio`, `ona`, `rus`, `qq`, `tar`, `geo`, `multi`.
`javoblar`: har bir band (a, b, ...) uchun alohida ro‘yxat. `nom`, `vaqt`, `rasm` ixtiyoriy.

Rasm: `"rasm_data": "data:image/jpeg;base64,..."` (JPG, PNG, WEBP; har savolga bitta). Buni faqat kod
ishga tushira oladigan AI to‘g‘ri tayyorlaydi. Rasm kelmasa, `rasm: true` savoli rasm so‘raydi.
Fayl 30 MB gacha.

## Rasmlar

Faqat oddiy testda. JPG, PNG, WEBP; telefonda kichraytiriladi (1600 px gacha) va bazada saqlanadi.

## Tuzilma

    app/main.py        server
    app/bot.py         bot
    app/db.py          baza jadvallari
    app/checking.py    yozma javobni tekshirish
    app/routes/        API (o‘qituvchi, o‘quvchi, admin)
    web/               mini ilova (HTML, CSS, JS)

## Hozircha yo‘q

Click/Payme, Listening uchun audio.
