// ============================================================
// require("jsonwebtoken") — JWT tokenlarni yaratish va tekshirish
// JWT (JSON Web Token) — bu foydalanuvchining "shaxsiy guvohnomasi"
// Tizimga kirgan foydalanuvchi o'z tokenini yuboradi,
// biz esa uni tekshirib, haqiqiy yoki yo'qligini aniqlaymiz
// ============================================================
const jwt = require("jsonwebtoken");

// ============================================================
// protect — HIMOYA QILUVCHI FUNKSIYA
// Bu funksiya faqat TOKENI BOR (tizimga kirgan) foydalanuvchilarga
// ruxsat beradi. Token bo'lmasa — 401, token yaroqsiz bo'lsa — 403
// ============================================================
const protect = (req, res, next) => {
    // req.headers.authorization — foydalanuvchi yuborgan token
    // Token odatda: "Bearer eyJhbGciOiJIUzI1NiIs..." shaklida keladi
    // split(" ") — so'zni bo'laklarga ajratadi: ["Bearer", "eyJhbG..."]
    // [1] — ikkinchi bo'lakni oladi (faqat tokenning o'zi)
    //
    // ?. — bu "optional chaining". Agar authorization umuman
    // bo'lmasa (undefined bo'lsa), dastur yiqilmaydi,
    // shunchaki undefined qaytadi
    const token = req.headers.authorization?.split(" ")[1];

    // if (!token) — AGAR TOKEN BO'LMASA
    // (!) — bu "emas" degani. !token = "token yo'q"
    if (!token) {
        // 401 — "Unauthorized" = "Ruxsat berilmadi"
        // Bu foydalanuvchi tizimga kirmaganligini anglatadi
        return res.status(401).json({
            message: "Token yo'q, ruxsat berilmaydi"
        });
    }

    // try — bu blokda xatolik bo'lsa, catch ushlab oladi
    try {
        // jwt.verify(token, JWT_SECRET) — tokenning haqiqiyligini tekshiramiz
        //   - token — foydalanuvchi yuborgan token
        //   - process.env.JWT_SECRET — maxfiy kalit (.env faylida)
        //
        // Agar token SOXTA bo'lsa yoki muddati O'TGAN bo'lsa,
        // xatolik (error) chiqadi va catch ga tushadi
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // decoded — bu token ichidagi ma'lumotlar:
        //   { id: "...", iat: 1234567890, exp: 1234571490 }
        //   - id — foydalanuvchining MongoDB'dagi ID si
        //   - iat — token yaratilgan vaqt
        //   - exp — token muddati tugaydigan vaqt
        //
        // req.user = decoded — bu ma'lumotni keyingi funksiyalar
        // ham ishlatishi uchun req.user ga yozib qo'yamiz
        // Masalan: controller da req.user.id ni olish mumkin
        req.user = decoded;

        // next() — hamma narsa to'g'ri, so'rovni davom ettir
        next();

    } catch (error) {
        // 403 — "Forbidden" = "Taqiqlangan"
        // Token BOR, lekin u YAROQSIZ (soxta yoki muddati o'tgan)
        res.status(403).json({
            // "Token yaroqsiz" — token buzilgan yoki eskirgan
            message: "Token yaroqsiz"
        });
    }
};

// ============================================================
// module.exports = protect — bu funksiyani tashqariga chiqarish
// Route'larda shunday ishlatiladi:
//   router.get("/", protect, getAllStudents)
//   router.post("/", protect, createStudent)
// Ya'ni: avval token tekshiriladi, keyin controller ishlaydi
// ============================================================
module.exports = protect;
