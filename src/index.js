// ============================================================
// 1-QADAM: .env faylidagi maxfiy ma'lumotlarni yuklash
// .env — bu "environment" (muhit) degani.
// Bu yerda: MONGO_URI, PORT, JWT_SECRET kabi maxfiy narsalar
// saqlanadi. .env fayli hech qachon GitHub'ga yuklanmaydi!
// ============================================================
require("dotenv").config();

// ============================================================
// 2-QADAM: Kerakli tashqi kutubxonalarni (library) chaqirish
// Kutubxona — bu birov oldindan yozib qo'ygan kodlar to'plami
// ============================================================

// express — server yaratish uchun eng mashhur Node.js framework
// "Framework" — bu "asos" degani. Express orqali biz:
//   - So'rovlarni qabul qilamiz (GET, POST, PUT, DELETE)
//   - Javob qaytaramiz (JSON, HTML, fayllar)
//   - Middleware'larni (o'rta qatlam) ulaymiz
const express = require("express");

// swagger-ui-express — bu Swagger hujjatini chiroyli ko'rinishda
// brauzerda ko'rsatadi. API hujjatini avtomatik yaratadi
const swaggerUI = require("swagger-ui-express");

// require("../swagger") — swagger.js faylidan tayyor hujjatni olamiz
// Bu hujjat swagger-jsdoc orqali route'lardagi @swagger
// izohlaridan yaratilgan
const specs = require("../swagger");

// mongoose — MongoDB (ma'lumotlar bazasi) bilan gaplashish
// Mongoose orqali:
//   - Ma'lumot qo'shamiz (create)
//   - Ma'lumot o'qiymiz (find)
//   - Ma'lumot yangilaymiz (findByIdAndUpdate)
//   - Ma'lumot o'chiramiz (findByIdAndDelete)
const mongoose = require("mongoose");

// cors — "Cross-Origin Resource Sharing" = "Boshqa manzillardan
// kelgan so'rovlarga ruxsat berish"
//
// NEGA KERAK? Faraz qilaylik:
//   - Frontend: http://localhost:3000 (React)
//   - Backend:  http://localhost:8000 (bu loyiha)
// CORS bo'lmasa, brauzer 3000 dan 8000 ga so'rovni BLOKLAYDI!
// CORS: "Mayli, ikkala manzil ham ruxsat, so'rovni o'tkaz" deydi
const cors = require("cors");

// ============================================================
// 3-QADAM: O'zimiz yozgan fayllarni (middleware va route) chaqirish
// ============================================================

// logger — har bir so'rovni konsolga yozib boradi
// Masalan: "28.07.2026, 15:30:00 - GET /api/students"
const logger = require("./middleware/logger");

// errorHandler — global xatolarni ushlab, chiroyli javob qaytaradi
// Agar biror joyda next(error) chaqirilsa, xato shu yerga keladi
const errorHandler = require("./middleware/errorMiddleware");

// studentRoutes — o'quvchilar bilan bog'liq barcha yo'llar
// Ichida: GET, POST, PUT, DELETE /api/students...
const studentRoutes = require("./routes/studentRoutes");

// authRoutes — ro'yxatdan o'tish va kirish yo'llari
// Ichida: POST /api/auth/register, POST /api/auth/login
const authRoutes = require("./routes/authRoutes");

// ============================================================
// 4-QADAM: Express ilovasini (SERVER) yaratish
// app — bu butun serverimiz.
// Shu app orqali: middleware ulaymiz, route ulaymiz,
// xatolarni boshqaramiz va serverni ishga tushiramiz
// ============================================================
const app = express();

// ============================================================
// 5-QADAM: Middleware'larni (o'rta qatlam) ulash
// Middleware — bu so'rov controller'ga yetib borguncha,
// orada ishlovchi funksiyalar.
// Masalan: logger -> json o'qish -> cors -> route -> controller
// ============================================================

// Swagger UI — API hujjati sahifasi
// "/api-docs" manziliga kirilsa, Swagger hujjati ko'rinadi
// Masalan: http://localhost:8000/api-docs
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(specs));

// express.json() — foydalanuvchi yuborgan JSON ma'lumotni o'qish
// Busiz: req.body = undefined bo'lib qoladi!
// Bu middleware kelgan so'rovning body qismini JSON formatida
// o'qib, req.body ga yozib qo'yadi
app.use(express.json());

// cors() — boshqa manzillardan (port/manzil) so'rov yuborishga ruxsat
// Masalan: http://localhost:3000 (React) dan kelgan so'rovga ruxsat
app.use(cors());

// logger — har bir so'rovni konsolga chiqaradi
// Masalan: "28.07.2026, 15:30:00 - GET /api/students"
// Bu debug (xato qidirish) uchun juda foydali
app.use(logger);

// ============================================================
// 6-QADAM: Route'larni (yo'llarni) ulash
// ============================================================

// app.use("/api/students", studentRoutes)
// — "/api/students" bilan boshlangan so'rovlarni studentRoutes'ga
// yo'naltirish. studentRoutes ichidagi "/" endi "/api/students" degani
// Masalan:
//   GET    /api/students/     -> getAllStudents
//   POST   /api/students/     -> createStudent
//   PUT    /api/students/123  -> updateStudent
//   DELETE /api/students/123  -> deleteStudent
app.use("/api/students", studentRoutes);

// app.use("/api/auth", authRoutes)
// — "/api/auth" bilan boshlangan so'rovlarni authRoutes'ga yo'naltirish
// Masalan:
//   POST /api/auth/register   -> register
//   POST /api/auth/login      -> login
app.use("/api/auth", authRoutes);

// errorHandler — XATOLIKLARNI BOSHQARUVCHI
// MUHIM! Bu eng OXIRIDA turishi KERAK!
// NEGA? Chunki u faqat oldingi middleware'larda yoki route'larda
// next(error) chaqirilsa ishga tushadi.
// Agar boshida tursa, hali xatolik bo'lmaganida ham u ishlaydi
app.use(errorHandler);

// ============================================================
// 7-QADAM: Bosh sahifa (HOME)
// ============================================================

// app.get("/", ...) — "/" (bosh sahifa) ga GET so'rovi kelganda
// Masalan: http://localhost:8000
app.get("/", (req, res) => {
    // res.json(...) — JSON formatida javob qaytarish
    res.json({
        // Foydalanuvchiga server ishlayotgani va API manzili haqida xabar
        message: "Server ishlayapti! O'quvchilar ro'yxati: /api/students",
    });
});

// ============================================================
// 8-QADAM: Serverni ishga tushirish
// ============================================================

// PORT — server qaysi RAQAMLI ESHIKDA (port) ishlashini belgilaydi
// process.env.PORT — .env faylida PORT=8000 deb yozilgan bo'lsa
// || 8000 — agar .env da PORT bo'lmasa, standart 8000 ishlatiladi
const PORT = process.env.PORT || 8000;

// mongoose.connect(process.env.MONGO_URI) — MONGODB'GA ULANISH
// MONGO_URI — ma'lumotlar bazasining manzili (.env faylida)
// Masalan:
//   mongodb://localhost:27017/1-dars
//   mongodb+srv://user:pass@cluster.mongodb.net/1-dars
mongoose
    .connect(process.env.MONGO_URI)

    // .then() — agar ulanish Muvaffaqiyatli bo'lsa
    .then(() => {
        // app.listen(PORT, ...) — serverni ishga tushirish
        // Server portni tinglay boshlaydi
        app.listen(PORT, () => {
            // Konsolga server manzilini chiqaramiz
            console.log(`Server ishlayapti: http://localhost:${PORT}`);
            console.log(`O'quvchilar ro'yxati: http://localhost:${PORT}/api/students`);
        });
    })

    // .catch() — agar ulanishda XATOLIK bo'lsa
    // (masalan: MongoDB ishlamayotgan bo'lsa yoki MONGO_URI noto'g'ri)
    .catch((error) => {
        // Xato sababini konsolga chiqaramiz
        console.log("MongoDB ga ulanishda xatolik:", error.message);
    });
