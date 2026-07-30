// ============================================================
// require("../models/studentModels") — Student modelini chaqiramiz
// Bu model orqali MongoDB'dagi "students" kolleksiyasi bilan
// ishlaymiz: o'quvchilarni olish, qo'shish, yangilash, o'chirish
// ============================================================
const studentModel = require("../models/studentModels");

// ============================================================
// getAllStudents — BARCHA O'QUVCHILARNI OLISH
// QACHON ISHLAYDI: GET /api/students
// VAZIFASI: Bazadagi hamma o'quvchilarni olib, qaytarish
// NATIJA: O'quvchilar ro'yxati (massiv)
// ============================================================
const getAllStudents = async (req, res, next) => {
    // try/catch — xatolik bo'lsa dastur to'xtab qolmasligi uchun
    try {
        // studentModel.find() — MongoDB'dagi "students" kolleksiyasidan
        // BARCHA o'quvchilarni oladi. Hech qanday shart berilmagan,
        // shuning uchun HAMMASI keladi
        //
        // await — bu so'rov vaqt oladi (bazaga borish kerak),
        // shuning uchun natijani KUTAMIZ
        const students = await studentModel.find();

        // 200 — "OK" = "Muvaffaqiyatli"
        // .json() — javobni JSON formatida qaytaramiz
        res.status(200).json({
            // message — foydalanuvchiga tushunarli xabar
            message: "Oquvchilar muvaffaqiyatli topildi",

            // success — frontend uchun: so'rov muvaffaqiyatli bo'ldi
            success: true,

            // data — bazadan kelgan o'quvchilar ro'yxati (massiv)
            data: students,
        });

    } catch (error) {
        // next(error) — xatoni errorHandler'ga yuborish
        // // BU XATO: next(error) dan keyin return qo'yilmagan!
        // // Aslida catch blokida next(error) dan keyin hech qanday
        // // kod yo'q, shuning uchun bu yerda return shart emas.
        // // Lekin odat va xavfsizlik uchun return qo'yish yaxshi.
        // // ESLATMA: Agar catch da next(error) dan keyin kod qolsa,
        // // u kod ham ishlaydi va ikkita javob ketishi mumkin!
        next(error);
    }
};

// ============================================================
// createStudent — YANGI O'QUVCHI YARATISH
// QACHON ISHLAYDI: POST /api/students
// KELGAN MA'LUMOT: { "ism": "Ali", "age": 20, "role": "frontend" }
// NATIJA: Yangi yaratilgan o'quvchi ma'lumoti
// ============================================================
const createStudent = async (req, res, next) => {
    // try/catch — bazaga yozishda xatolik bo'lsa dastur to'xtab qolmasligi uchun
    try {
        // req.body — foydalanuvchi yuborgan JSON ma'lumot
        // Sxema bo'yicha: { ism: "Ali", age: 20, role: "frontend" }
        const { ism, age, role } = req.body;

        // *** OGOHLANTIRISH ***
        // Bu yerda qo'lda tekshirish (if !ism || !age || !role)
        // QO'SHIMCHA XAVFSIZLIK. Aslida validateStudent middleware'i
        // buni oldin tekshirib bo'lgan. Lekin qo'shimcha tekshirish
        // hech qachon zarar qilmaydi — "ikki marta o'lchab, bir marta kes"
        if (!ism || !age || !role) {
            // 400 — "Bad Request" — foydalanuvchi xato ma'lumot yubordi
            return res.status(400).json({
                message: "ism, age va role maydonlari majburiy",
                success: false,
            });
        }

        // studentModel.create({ ism, age, role }) — MongoDB'ga
        // yangi o'quvchi qo'shish. create() 2 ish qiladi:
        //   1) Ma'lumotni bazaga yozadi
        //   2) Yaratilgan hujjatni (yangi o'quvchini) qaytaradi
        //
        // { ism, age, role } — bu { ism: ism, age: age, role: role }
        // deb yozishning QISQA SHAKLI (ES6 destructuring)
        const newStudent = await studentModel.create({ ism, age, role });

        // 201 — "Created" = "Muvaffaqiyatli yaratildi"
        // 200 dan farqi: yangi narsa yaratilganda 201 ishlatiladi
        res.status(201).json({
            message: "O'quvchi muvaffaqiyatli yaratildi",
            success: true,
            data: newStudent  // Yangi o'quvchi (endi _id va boshqa maydonlar bilan)
        });

    } catch (error) {
        // next(error) — xatoni errorHandler'ga yuborish
        next(error);
    }
};

// ============================================================
// updateStudent — O'QUVCHI MA'LUMOTINI YANGILASH
// QACHON ISHLAYDI: PUT /api/students/:id
// :id — URL ichidagi o'zgaruvchan qism (o'quvchining ID si)
// KELGAN MA'LUMOT: { "ism": "Ali", "age": 21, "role": "fullstack" }
// NATIJA: Yangilangan o'quvchi ma'lumoti
// ============================================================
const updateStudent = async (req, res, next) => {
    // try/catch — bazada xatolik bo'lsa dastur qulab tushmasligi uchun
    try {
        // req.params — URL ichidagi parametrlar
        // Masalan: PUT /api/students/abc123
        // req.params.id = "abc123" (MongoDB ID si)
        const { id } = req.params;

        // req.body — foydalanuvchi yuborgan YANGI ma'lumot
        // Masalan: { "ism": "Ali", "age": 21, "role": "fullstack" }
        const updateData = req.body;

        // studentModel.findByIdAndUpdate(id, updateData, options)
        //   — BAZADAN QIDIRIB, YANGILAYDI
        //   1-parametr: id — qaysi o'quvchini yangilash
        //   2-parametr: updateData — yangi ma'lumot
        //   3-parametr: options — sozlamalar
        //
        // options:
        //   new: true — yangilangandan KEYINGI holatni qaytar
        //     (new: false bo'lsa, ESKI ma'lumot qaytadi)
        //   runValidators: true — schema qoidalarini (required,
        //     type, min, max) yangilashda ham tekshir
        const editStudent = await studentModel.findByIdAndUpdate(id, updateData, {
            new: true,              // Yangi ma'lumotni qaytar
            runValidators: true,    // Qoidalarni tekshir
        });

        // TEKSHIRISH: Agar bunday ID li o'quvchi TOPILMASA
        // findByIdAndUpdate topilmasa null qaytaradi
        if (!editStudent) {
            // 404 — "Not Found" = "Topilmadi"
            // Bunday ID li o'quvchi mavjud emas
            return res.status(404).json({
                success: false,
                message: "O'quvchi topilmadi"
            });
        }

        // 200 — "OK" = "Muvaffaqiyatli"
        res.status(200).json({
            success: true,                    // So'rov muvaffaqiyatli
            message: "O'quvchi muvaffaqiyatli yangilandi",
            data: editStudent,                // Yangilangan o'quvchi
        });

    } catch (error) {
        // next(error) — xatoni errorHandler'ga yuborish
        // Eslatma: agar ID noto'g'ri formatda bo'lsa (masalan "abc"),
        // Mongoose xato qaytaradi va bu catch ushlab oladi
        next(error);
    }
};

// ============================================================
// deleteStudent — O'QUVCHINI O'CHIRISH
// QACHON ISHLAYDI: DELETE /api/students/:id
// :id — o'chiriladigan o'quvchining ID si
// NATIJA: O'chirilgan o'quvchining ma'lumoti
// ============================================================
const deleteStudent = async (req, res, next) => {
    // try/catch — bazada xatolik bo'lsa dastur qulab tushmasligi uchun
    try {
        // req.params.id — URL dan olingan o'quvchi ID si
        // Masalan: DELETE /api/students/abc123
        // req.params.id = "abc123"
        const { id } = req.params;

        // studentModel.findByIdAndDelete(id) — berilgan ID li
        // o'quvchini BAZADAN TOPIB O'CHIRADI
        // Natija:
        //   - agar topilsa — o'chirilgan o'quvchi ma'lumoti (null emas)
        //   - agar topilmasa — null
        const deleteStudent = await studentModel.findByIdAndDelete(id);

        // TEKSHIRISH: Agar bunday ID li o'quvchi topilmasa
        if (!deleteStudent) {
            // 404 — "Not Found" = "Topilmadi"
            // MUHIM: return qo'yilgan! Aks holda kod pastdagi
            // 200 javobga ham o'tib, ikkita javob yuboriladi!
            return res.status(404).json({
                message: "Bunday ID li o'quvchi topilmadi",
                success: false
            });
        }

        // 200 — "OK" = "Muvaffaqiyatli"
        res.status(200).json({
            message: "O'quvchi muvaffaqiyatli o'chirildi",
            success: true,
            data: deleteStudent  // O'chirilgan o'quvchi (eski ma'lumot)
        });

    } catch (error) {
        // next(error) — xatoni errorHandler'ga yuborish
        // Masalan: ID formati noto'g'ri bo'lsa (juda qisqa yoki maxsus belgilar)
        next(error);
    }
};

// ============================================================
// module.exports — funksiyalarni tashqariga chiqarish
// studentRoutes.js da ishlatiladi:
//   const { getAllStudents, createStudent, updateStudent, deleteStudent }
//     = require("../controllers/studentControllers");
// ============================================================
module.exports = {
    getAllStudents,
    createStudent,
    deleteStudent,
    updateStudent,
};
