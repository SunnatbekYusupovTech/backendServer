// ============================================================
// require("mongoose") — MongoDB bilan ishlash uchun kerak
// Bu kutubxona orqali biz ma'lumotlarning "qolipi"ni (schema)
// yaratamiz va ularni bazaga saqlaymiz
// ============================================================
const mongoose = require("mongoose");

// ============================================================
// Yangi mongoose.Schema(...) — o'quvchi uchun QOLIP yaratish
// Bu qolip (schema) orqali MongoDB'ga yoziladigan har bir
// o'quvchi qanday ma'lumotlardan iborat ekanligini belgilaymiz
// ============================================================
const studentSchema = new mongoose.Schema({
    // ism — o'quvchining ismi (masalan: "Ali", "Zaynab", "Vali")
    ism: {
        // type: String — bu yerda MATN (harflar) saqlanadi
        // Agar son yozilsa (123), MongoDB xato qaytaradi
        type: String,

        // required: true — BU MAJBURIY! Ismsiz o'quvchi bo'lmaydi
        // Agar ism yozilmasa, bazaga saqlab bo'lmaydi
        required: true,
    },

    // age — o'quvchining yoshi (masalan: 15, 17, 20, 25)
    age: {
        // type: Number — bu yerda SON saqlanadi (10, 15, 20)
        // Agar matn yozilsa ("yigirma"), xato qaytadi
        type: Number,

        // required: true — yosh ham majburiy
        // Yoshsiz o'quvchi qo'shib bo'lmaydi
        required: true,
    },

    // role — o'quvchining roli yoki yo'nalishi
    // Masalan: "student" (oddiy o'quvchi), "leader" (sardor)
    role: {
        // type: String — matn bo'lishi shart
        type: String,

        // required: true — rol ham majburiy maydon
        required: true,
    },
});

// ============================================================
// mongoose.model("Student", studentSchema) — "Student" modelini yaratish
// - "Student" — model nomi (bosh harf katta)
// - studentSchema — yuqoridagi qolip
//
// MongoDB'da bu avtomatik "students" kolleksiyasi bo'ladi
// (ko'plikda, kichik harfda)
//
// module.exports — bu modelni boshqa fayllarda ishlatish uchun
// Masalan: const Student = require("./models/studentModels");
//          Student.find()  — hamma o'quvchilarni olish
//          Student.create() — yangi o'quvchi qo'shish
// ============================================================
module.exports = mongoose.model("Student", studentSchema);
