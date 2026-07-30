// ============================================================
// require("joi") — Joi — bu ma'lumotlarni TEKSHIRISH kutubxonasi
// (Validatsiya — "to'g'riligini tekshirish" degani)
//
// NEGA KERAK? Foydalanuvchi yuborgan ma'lumotni tekshiramiz:
//   - ism juda qisqa bo'lmasligi kerak
//   - yosh juda kichik/katta bo'lmasligi kerak
//   - rol faqat ruxsat etilgan ro'llardan biri bo'lishi kerak
// ============================================================
const Joi = require("joi");

// ============================================================
// validateStudent — MA'LUMOTLARNI TEKSHIRISH FUNKSIYASI
// Bu middleware: foydalanuvchi yuborgan ma'lumot to'g'rimi,
// yo'qmi tekshiradi. Agar xato bo'lsa — darhol javob qaytaradi
// va so'rovni controller'ga YETKAZMAYDI!
// ============================================================
const validateStudent = (req, res, next) => {
    // schema — QOIDALAR (qolip)
    // Bu yerda ma'lumotlar QANDAY bo'lishi kerakligini yozamiz:
    const schema = Joi.object({
        // ism — o'quvchining ismi:
        //   .string() — matn bo'lishi shart
        //   .min(3) — eng kamida 3 ta harf (masalan: "Ali" = 3, ok)
        //   .max(30) — eng ko'pi 30 ta harf
        //   .required() — majburiy, yozilishi shart
        ism: Joi.string().min(3).max(30).required(),

        // age — o'quvchining yoshi:
        //   .number() — son bo'lishi shart
        //   .min(15) — eng kami 15 yosh (10 yoshli bola qo'shilmaydi)
        //   .max(70) — eng ko'pi 70 yosh
        //   .required() — majburiy
        age: Joi.number().min(15).max(70).required(),

        // role — o'quvchining yo'nalishi:
        //   .string() — matn bo'lishi shart
        //   .valid("frontend", "backend", "fullstack") — FAQAT shu
        //     3 ta qiymatdan biri bo'lishi mumkin!
        //     "frontend" — interfeys dasturchisi
        //     "backend" — server dasturchisi
        //     "fullstack" — ikkalasini ham biladigan
        //   .required() — majburiy
        role: Joi.string().valid("frontend", "backend", "fullstack").required()
    });

    // schema.validate(req.body) — foydalanuvchi yuborgan ma'lumotni
    // (req.body) yuqoridagi qoidalarga solishtiramiz
    //
    // { error } — bu "destructuring". Agar xato bo'lsa,
    // error ichida xato sababi yoziladi.
    // Agar xato bo'lmasa, error = undefined bo'ladi
    const { error } = schema.validate(req.body);

    // if (error) — AGAR XATO BO'LSA
    // (masalan: yosh 10 qilindi, lekin minimal 15 talab qilinadi)
    if (error) {
        // 400 — "Bad Request" = "Yomon so'rov"
        // Bu foydalanuvchi XATO ma'lumot yuborganini anglatadi
        // (serverda muammo yo'q, foydalanuvchi xato qilgan)
        return res.status(400).json({
            // success: false — so'rov muvaffaqiyatsiz
            success: false,

            // message — umumiy xato xabari
            message: "Validatsiya xatosi",

            // detail — ANIQ xato sababi
            // error.details — xatolar ro'yxati
            // [0] — birinchi xato
            // .message — xato matni
            // Masalan: "age 15 dan katta yoki teng bo'lishi kerak"
            detail: error.details[0].message
        });
    }

    // next() — agar xato YO'Q bo'lsa, so'rovni davom ettir
    // (controller'dagi funksiyaga o'tkazadi)
    next();
};

// ============================================================
// module.exports — bu funksiyani tashqariga chiqarish
// studentRoutes.js da:
//   router.post("/", protect, validateStudent, createStudent)
//   Ya'ni: token tekshir -> ma'lumotni tekshir -> o'quvchini yarat
// ============================================================
module.exports = validateStudent;
