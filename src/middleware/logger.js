// ============================================================
// Logger — bu "kundalik" degani.
// Vazifasi: serverga kelgan HAR BIR so'rovni konsolga yozib borish
// Bu server nima ish qilayotganini ko'rish uchun kerak
// ============================================================
const logger = (req, res, next) => {
    // console.log() — konsolga (terminalga) matn chiqarish
    //
    // new Date().toLocaleString() — hozirgi vaqtni o'zbekcha formatda
    // chiqaradi. Masalan: "28.07.2026, 15:30:00"
    //
    // req.method — so'rov turi. Masalan: GET, POST, PUT, DELETE
    //
    // req.url — so'ralgan manzil. Masalan: /api/students, /api/auth/login
    //
    // NATIJA: "28.07.2026, 15:30:00 - GET /api/students"
    console.log(`${new Date().toLocaleString()} - ${req.method} ${req.url}`);

    // next() — "keyingi bosqichga o't" degani.
    // Agar next() ni chaqirmasak, so'rov shu yerda "qotib" qoladi!
    // Brauzer javobni abadiy kutadi — bu yomon!
    // next() ni chaqirish ORQALI so'rov route -> controller ga o'tadi
    next();
};

// ============================================================
// module.exports = logger — bu funksiyani tashqariga chiqarish
// index.js da: app.use(logger) — shunday ishlatiladi
// ============================================================
module.exports = logger;
