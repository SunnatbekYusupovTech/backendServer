// ============================================================
// 1-QADAM: Kerakli kutubxonalarni chaqirish
// ============================================================

// require("mongoose") — MongoDB bilan gaplashish uchun kerak
// Mongoose orqali: model yaratamiz, ma'lumot qo'shamiz, o'chiramiz
const mongoose = require("mongoose");

// require("bcrypt") — parollarni maxfiy kodga (hash) aylantirish
// NEGA KERAK? Agar bazaga parolni oddiy matnda saqlasak,
// kimdir bazani o'g'irlasa, hamma parollarni bilib oladi!
// Hash — parolni "123456" dan "$2b$10$...uL7y" ga aylantiradi
const bcrypt = require("bcrypt");

// ============================================================
// 2-QADAM: Foydalanuvchi sxemasini (schema) yaratish
// Schema — bu "qolip" degani.
// Xuddi muzqaymoq tayyorlash uchun qolip kerak bo'lganidek,
// MongoDB'ga ma'lumot yozish uchun ham qolip (schema) kerak
// ============================================================
const userSchema = new mongoose.Schema({
    // EMAIL — foydalanuvchining elektron pochtasi
    // Masalan: "ali@mail.com", "vali@gmail.com"
    email: {
        // type: String — bu maydon MATN bo'lishi shart
        // Agar son yuborilsa (masalan 123), xato qaytadi
        type: String,

        // required: true — bu maydon MAJBURIY
        // Bo'sh qoldirib bo'lmaydi! Email kiritilishi shart
        required: true,

        // unique: true — har bir email FAQAT 1 marta bo'lishi mumkin
        // Agar "ali@mail.com" allaqachon bazada bo'lsa,
        // yana bir "ali@mail.com" qo'shib bo'lmaydi!
        // Bu ikki foydalanuvchi bir emailga ega bo'lmasligi uchun
        unique: true
    },

    // PASSWORD — foydalanuvchining maxfiy paroli
    password: {
        // type: String — parol ham matn bo'lishi shart
        type: String,

        // required: true — parol majburiy
        // Parolsiz foydalanuvchi yaratib bo'lmaydi
        required: true
    }
});

// ============================================================
// 3-QADAM: "pre('save')" — YOZISHDAN OLDIN ISHLAYDI
// pre — "oldin" degan ma'noni anglatadi (before)
// Bu funksiya: har safar .save() yoki .create() chaqirilganda,
// ma'lumot BAZAGA YOZILISHIDAN OLDIN ishga tushadi
// ============================================================
userSchema.pre("save", async function(next) {
    // this — hozir saqlanmoqchi bo'lgan foydalanuvchi
    // this.isModified("password") — parol o'zgartirilganmi?
    // Agar YO'Q bo'lsa (masalan, faqat email o'zgaryapti),
    // parolni qayta hash'lamaymiz (vaqt va quvvat tejaymiz)
    if (!this.isModified("password")) {
        // next() — "davom et, hech narsa qilma" degani
        // return — funksiyani shu yerda to'xtatib, pastga o'tkazmaydi
        return next();
    }

    // this.password = ... — foydalanuvchining parolini HASH'LANGAN
    // yangi qiymat bilan almashtiramiz
    //
    // await bcrypt.hash(this.password, 10) — parolni hash'laymiz:
    //   - this.password — foydalanuvchi yozgan oddiy parol (masalan "123456")
    //   - 10 — "salt rounds". 10 qancha katta bo'lsa, hash shuncha
    //     murakkab va buzish qiyin. Lekin juda katta bo'lsa,
    //     server sekin ishlaydi. 10 — o'rtacha, yaxshi qiymat
    this.password = await bcrypt.hash(this.password, 10);

    // next() — hamma ish tugadi, endi ma'lumotni bazaga yozishga ruxsat
    next();
});

// ============================================================
// 4-QADAM: Sxemadan MODEL yaratish va tashqariga chiqarish
// mongoose.model("User", userSchema) — "User" nomli model
// NEGA MODEL KERAK? Model orqali bazaga so'rov yuboramiz:
//   - User.find() — hamma foydalanuvchilarni olish
//   - User.create() — yangi foydalanuvchi qo'shish
//   - User.findOne() — bitta foydalanuvchini topish
//
// MongoDB da bu model "users" nomli kolleksiya (jadval) bo'ladi
// (avtomatik ravishda kichik harf va ko'plikda yoziladi)
// ============================================================
module.exports = mongoose.model("User", userSchema);
