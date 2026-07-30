// ============================================================
// 1-QADAM: Express va kerakli funksiyalarni chaqirish
// ============================================================

// require("express") — Express — bu server yaratish frameworki
// Express orqali: route'lar (yo'llar), middleware'lar, so'rov/javob
const express = require("express");

// express.Router() — YO'LLARNI AYIRIB OLISH
// Router — bu kichik "Express ilovasi" degan ma'noni anglatadi
// Hammasini index.js ga yozmasdan, alohida fayllarga ajratamiz
// Bu kodni toza va tartibli qiladi
const router = express.Router();

// require("../controllers/authControllers") — controller'dan
// login va register funksiyalarini chaqiramiz
// Bu funksiyalar asosiy logikani o'z ichiga oladi
const { login, register } = require("../controllers/authControllers");

// ============================================================
// 2-QADAM: Yo'llarni (route) belgilash
// ============================================================

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Yangi foydalanuvchini ro'yxatdan o'tkazish
 *     description: |
 *       Email va parol orqali yangi foydalanuvchi yaratish.
 *       
 *       **Eslatma:** Email unikal bo'lishi kerak. Agar email allaqachon mavjud bo'lsa, xato qaytadi.
 *       
 *       Parol avtomatik ravishda (bcrypt yordamida) maxfiy kodga aylantiriladi va bazada shunday saqlanadi.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *           example:
 *             email: "ali@mail.com"
 *             password: "123456"
 *     responses:
 *       201:
 *         description: Foydalanuvchi muvaffaqiyatli yaratildi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegisterResponse'
 *             example:
 *               success: true
 *               message: "Foydalanuvchi yaratildi"
 *       400:
 *         description: Email va parol majburiy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server xatosi (masalan, email allaqachon mavjud)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServerError'
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Tizimga kirish va JWT token olish
 *     description: |
 *       Email va parolni tekshirib, muvaffaqiyatli bo'lsa JWT token qaytaradi.
 *       
 *       **Tokenni qayerda ishlatish kerak?**
 *       
 *       Olingan tokenni **Authorize** tugmasi orqali kiriting.
 *       Shunda barcha himoyalangan endpointlar (POST, PUT, DELETE /api/students) ga so'rov yuborishingiz mumkin.
 *       
 *       **Token muddati:** 1 soat
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *           example:
 *             email: "ali@mail.com"
 *             password: "123456"
 *     responses:
 *       200:
 *         description: Tizimga muvaffaqiyatli kirildi. Tokenni saqlab qo'ying!
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *             example:
 *               success: true
 *               token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwZDVmNDg0ZjFhMmIzYzRkNWU2Zjc4OSIsImlhdCI6MTYyNDg5MzIwMCwiZXhwIjoxNjI0ODk2ODAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
 *       401:
 *         description: Email yoki parol xato
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               message: "Email yoki parol xato"
 *       500:
 *         description: Serverda ichki xatolik
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServerError'
 */
router.post("/login", login);

// ============================================================
// 3-QADAM: Router'ni tashqariga chiqarish
// module.exports = router
// index.js da shunday ulanadi:
//   const authRoutes = require("./routes/authRoutes");
//   app.use("/api/auth", authRoutes);
//
// Natija: "/api/auth/register" va "/api/auth/login" yo'llari ishlaydi
// ============================================================
module.exports = router;
