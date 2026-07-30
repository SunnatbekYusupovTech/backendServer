// ============================================================
// require("express") — Express server yaratish frameworki
// Express orqali: GET, POST, PUT, DELETE so'rovlarini qabul qilamiz
// ============================================================
const express = require("express");

// ============================================================
// express.Router() — "Kichik Express ilovasi" yaratish
// Bu orqali route'larni (yo'llarni) alohida faylda saqlaymiz
// va index.js ga ulaymiz. Kod toza va tartibli bo'ladi
// ============================================================
const router = express.Router();

// ============================================================
// require("../middleware/validateStudent") — MA'LUMOT TEKSHIRUVCHI
// Bu middleware foydalanuvchi yuborgan ma'lumotni tekshiradi
// (ism, age, role). Agar xato bo'lsa, controller'ga o'tkazmaydi!
// ============================================================
const validateStudent = require("../middleware/validateStudent");

// ============================================================
// require("../middleware/authMiddleware") — TOKEN TEKSHIRUVCHI
// protect — bu "qo'riqchi" funksiyasi.
// Faqat TOKENI BOR (tizimga kirgan) foydalanuvchilarga ruxsat beradi
// ============================================================
const protect = require("../middleware/authMiddleware");

// ============================================================
// Controller'dan barcha funksiyalarni chaqirish:
//   getAllStudents — barcha o'quvchilarni olish
//   createStudent — yangi o'quvchi yaratish
//   updateStudent — o'quvchini yangilash
//   deleteStudent — o'quvchini o'chirish
// ============================================================
const {
    getAllStudents,
    createStudent,
    deleteStudent,
    updateStudent
} = require("../controllers/studentControllers");

// ============================================================
// GET /api/students — BARCHA O'QUVCHILARNI OLISH
// Hech qanday himoya (protect) YO'Q — hamma ko'rishi mumkin
// Sababi: o'quvchilar ro'yxati ochiq ma'lumot
// ============================================================

/**
 * @swagger
 * /api/students:
 *   get:
 *     tags:
 *       - Students
 *     summary: Barcha o'quvchilarni olish
 *     description: Hech qanday himoya talab qilmaydi. Hamma ko'rishi mumkin.
 *     security: []
 *     responses:
 *       200:
 *         description: O'quvchilar ro'yxati muvaffaqiyatli topildi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentListResponse'
 *             example:
 *               success: true
 *               message: "Oquvchilar muvaffaqiyatli topildi"
 *               data:
 *                 - _id: "60d5f484f1a2b3c4d5e6f789"
 *                   ism: "Ali"
 *                   age: 20
 *                   role: "frontend"
 *                   __v: 0
 *                 - _id: "60d5f484f1a2b3c4d5e6f790"
 *                   ism: "Zaynab"
 *                   age: 22
 *                   role: "backend"
 *                   __v: 0
 *       500:
 *         description: Serverda ichki xatolik
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServerError'
 */
router.get("/", getAllStudents);

/**
 * @swagger
 * /api/students:
 *   post:
 *     tags:
 *       - Students
 *     summary: Yangi o'quvchi yaratish
 *     description: |
 *       Faqat tizimga kirgan (tokenli) foydalanuvchilar yarata oladi.
 *       
 *       **Talab qilinadigan maydonlar:** ism, age, role
 *       
 *       **Rol turlari:** frontend, backend, fullstack
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StudentInput'
 *           example:
 *             ism: "Ali"
 *             age: 20
 *             role: "frontend"
 *     responses:
 *       201:
 *         description: O'quvchi muvaffaqiyatli yaratildi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentSingleResponse'
 *             example:
 *               success: true
 *               message: "O'quvchi muvaffaqiyatli yaratildi"
 *               data:
 *                 _id: "60d5f484f1a2b3c4d5e6f789"
 *                 ism: "Ali"
 *                 age: 20
 *                 role: "frontend"
 *                 __v: 0
 *       400:
 *         description: Validatsiya xatosi (maydonlar majburiy yoki notog'ri)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         description: Token yo'q, ruxsat berilmaydi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/", protect, validateStudent, createStudent);

/**
 * @swagger
 * /api/students/{id}:
 *   put:
 *     tags:
 *       - Students
 *     summary: O'quvchini yangilash
 *     description: |
 *       Faqat tizimga kirgan foydalanuvchilar yangilay oladi.
 *       
 *       **id** — o'zgartiriladigan o'quvchining MongoDB ID si.
 *       
 *       Barcha maydonlar ixtiyoriy (kerakli maydonni tanlab yangilash mumkin).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: O'quvchining MongoDB ID si
 *         schema:
 *           type: string
 *           example: "60d5f484f1a2b3c4d5e6f789"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StudentUpdate'
 *           example:
 *             ism: "Vali"
 *             age: 22
 *             role: "fullstack"
 *     responses:
 *       200:
 *         description: O'quvchi muvaffaqiyatli yangilandi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentSingleResponse'
 *             example:
 *               success: true
 *               message: "O'quvchi muvaffaqiyatli yangilandi"
 *               data:
 *                 _id: "60d5f484f1a2b3c4d5e6f789"
 *                 ism: "Vali"
 *                 age: 22
 *                 role: "fullstack"
 *                 __v: 0
 *       401:
 *         description: Token yo'q, ruxsat berilmaydi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Bunday ID li o'quvchi topilmadi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
router.put("/:id", protect, updateStudent);

/**
 * @swagger
 * /api/students/{id}:
 *   delete:
 *     tags:
 *       - Students
 *     summary: O'quvchini o'chirish
 *     description: |
 *       Faqat tizimga kirgan foydalanuvchilar o'chira oladi.
 *       
 *       **id** — o'chiriladigan o'quvchining MongoDB ID si.
 *       
 *       O'chirilgandan so'ng o'chirilgan o'quvchi ma'lumoti qaytariladi.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: O'chiriladigan o'quvchining MongoDB ID si
 *         schema:
 *           type: string
 *           example: "60d5f484f1a2b3c4d5e6f789"
 *     responses:
 *       200:
 *         description: O'quvchi muvaffaqiyatli o'chirildi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentSingleResponse'
 *             example:
 *               success: true
 *               message: "O'quvchi muvaffaqiyatli o'chirildi"
 *               data:
 *                 _id: "60d5f484f1a2b3c4d5e6f789"
 *                 ism: "Ali"
 *                 age: 20
 *                 role: "frontend"
 *                 __v: 0
 *       401:
 *         description: Token yo'q, ruxsat berilmaydi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Bunday ID li o'quvchi topilmadi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
router.delete("/:id", protect, deleteStudent);

// ============================================================
// module.exports = router — Router'ni tashqariga chiqarish
// index.js da shunday ulanadi:
//   const studentRoutes = require("./routes/studentRoutes");
//   app.use("/api/students", studentRoutes);
// ============================================================
module.exports = router;
