// ============================================================
// 1-QADAM: Kerakli kutubxona va modellarni chaqirish
// ============================================================

// require("jsonwebtoken") — JWT (JSON Web Token) yaratish uchun
// JWT — bu foydalanuvchi tizimga kirganini isbotlovchi "maxfiy token"
// Token ichida: foydalanuvchi ID si, token yaratilgan vaqt,
// token tugash vaqti kabi ma'lumotlar bo'ladi
const jwt = require("jsonwebtoken");

// require("bcrypt") — parollarni maxfiy kodga aylantirish (hash)
// ODATDA: parol "123456" bo'lsa, bazaga "$2b$10$...uL7y" deb saqlanadi
// Bu xavfsizlik uchun: hech kim parollarni o'qiy olmaydi!
const bcrypt = require("bcrypt");

// require("../models/userModel") — User modelini chaqirish
// Bu model orqali MongoDB'dagi "users" kolleksiyasi bilan ishlaymiz
const User = require("../models/userModel");

// ============================================================
// 2-QADAM: Ro'yxatdan o'tish (REGISTER) funksiyasi
// QACHON ISHLAYDI: POST /api/auth/register
// VAZIFASI: Yangi foydalanuvchi yaratish
// KELGAN MA'LUMOT: { "email": "ali@mail.com", "password": "123456" }
// NATIJA: Muvaffaqiyatli bo'lsa — 201 (yaratildi) javobi
// ============================================================
const register = async (req, res, next) => {
    // try — bu blokda xatolik bo'lsa, catch ushlab oladi
    // catch — xatolikni ushlab, errorHandler'ga yuboradi
    try {
        // req.body — foydalanuvchi yuborgan ma'lumotlar
        // Masalan: { "email": "ali@mail.com", "password": "123456" }
        const { email, password } = req.body;

        // *** XATO TO'G'IRLANDI ***
        // Agar email yoki password bo'sh bo'lsa (yuborilmagan bo'lsa),
        // bazaga murojaat qilmasdan, darhol xato qaytaramiz
        if (!email || !password) {
            // 400 — "Bad Request" = "Yomon so'rov"
            // Foydalanuvchi to'liq ma'lumot yubormagan
            return res.status(400).json({
                success: false,
                message: "Email va parol majburiy!"
            });
        }

        // User.create() — MongoDB bazasiga YANGI foydalanuvchi qo'shish
        //
        // DIQQAT! Bu yerda parolni hash'lamaymiz!
        // NEGA? Chunki userModel.js dagi pre("save") funksiyasi
        // AVTOMATIK ravishda parolni hash'lab qo'yadi!
        const newUser = await User.create({
            email,      // email: email deb yozishning qisqa shakli
            password    // password: password deb yozishning qisqa shakli
        });

        // 201 — "Created" = "Yaratildi"
        // 200 dan farqi: 201 yangi narsa yaratilganda ishlatiladi
        res.status(201).json({
            success: true,         // Frontend uchun: "hammasi yaxshi"
            message: "Foydalanuvchi yaratildi"  // Tushunarli xabar
        });

    } catch (error) {
        // Agar xatolik bo'lsa (masalan: email allaqachon mavjud —
        // "E11000 duplicate key error"), next(error) orqali
        // errorHandler'ga yuboramiz
        next(error);
    }
};

// ============================================================
// 3-QADAM: Tizimga kirish (LOGIN) funksiyasi
// QACHON ISHLAYDI: POST /api/auth/login
// VAZIFASI: Email va parolni tekshirib, TOKEN (shaxsiy guvohnoma) berish
// KELGAN MA'LUMOT: { "email": "ali@mail.com", "password": "123456" }
// NATIJA: Muvaffaqiyatli bo'lsa — 200 va JWT token
// ============================================================
const login = async (req, res, next) => {
    // try — bu blokda xatolik bo'lsa, catch ushlab oladi
    try {
        // req.body — foydalanuvchi yuborgan email va parol
        const { email, password } = req.body;

        // User.findOne({ email }) — MongoDB'dan bitta foydalanuvchini qidiramiz
        // Qidiruv sharti: email = berilgan email
        // Natija: agar topilsa — foydalanuvchi obyekti, aks holda — null
        const user = await User.findOne({
            email  // email: email deb yozishning qisqa shakli
        });

        // 2 TA TEKSHIRISH:
        // 1) !user — bunday email li foydalanuvchi TOPILMADIMI?
        // 2) !(await bcrypt.compare(password, user.password)) —
        //    foydalanuvchi yuborgan parol, bazadagi hash parol bilan
        //    mos keladimi? bcrypt.compare() buni tekshiradi
        //
        // Agar ikkalasidan biri xato bo'lsa:
        if (!user || !(await bcrypt.compare(password, user.password))) {
            // 401 — "Unauthorized" = "Ruxsat berilmadi"
            //
            // XAVFSIZLIK: "Email xato" yoki "Parol xato" deb alohida
            // aytmaymiz! Chunki xakerlar "Email xato" degan xabarni
            // ko'rib, qaysi email bazada borligini bilib olishadi.
            // Shuning uchun: "Email yoki parol xato" — umumiy xabar!
            return res.status(401).json({
                message: "Email yoki parol xato"
            });
        }

        // jwt.sign() — JWT TOKEN YARATISH
        // 3 ta narsa kerak:
        //
        //   1) { id: user._id } — token ICHIGA yashiriladigan ma'lumot
        //      Bu yerda foydalanuvchining MongoDB ID sini yashiramiz
        //
        //   2) process.env.JWT_SECRET — MAXFIY KALIT
        //      Bu .env faylida yashirincha saqlanadi
        //      Token faqat shu kalit bilan yaratiladi va tekshiriladi
        //
        //   3) { expiresIn: "1h" } — TOKEN MUDDATI
        //      "1h" = 1 soat. Token 1 soatdan keyin o'chadi.
        //      Foydalanuvchi qayta kirishi kerak bo'ladi
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // 200 — "OK" = "Muvaffaqiyatli"
        // Foydalanuvchiga token beramiz
        // Frontend bu tokenni (masalan localStorage'da) saqlab qo'yadi
        // va har bir so'rov bilan "Authorization: Bearer TOKEN" deb yuboradi
        res.status(200).json({
            success: true,  // So'rov muvaffaqiyatli
            token           // Foydalanuvchining "shaxsiy guvohnomasi"
        });

    } catch (error) {
        // Agar xatolik bo'lsa, xatoni boshqaruvchiga yuboramiz
        next(error);
    }
};

// ============================================================
// 4-QADAM: Funksiyalarni tashqariga chiqarish
// module.exports = { login, register }
// Bu funksiyalar authRoutes.js da ishlatiladi:
//   router.post("/register", register)
//   router.post("/login", login)
// ============================================================
module.exports = { login, register };
