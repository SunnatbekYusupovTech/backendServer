/**
 * Global xatolarni boshqaruvchi Middleware
 * Bu funksiya Express'dagi barcha xatolarni markaziy joyda qabul qiladi
 * @param {Error} err - Tutilgan xatolik obyekti
 * @param {Object} req - So'rov obyekti
 * @param {Object} res - Javob obyekti
 * @param {Function} next - Keyingi middleware'ga o'tish funksiyasi
 */
const errorHandler = (err, req, res, next) => {
    
    // 1. Agar res.statusCode 200 (muvaffaqiyat) bo'lsa, uni 500 (server xatosi) ga o'zgartiramiz
    // Chunki xatolik yuz berganda status 200 bo'lishi mumkin emas
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    // 2. Javobni JSON formatida qaytaramiz
    res.status(statusCode).json({
        success: false, // Frontend uchun muvaffaqiyatsizlik bayrog'i
        message: err.message || "Serverda ichki xatolik yuz berdi", // Xato matni yoki standart xabar
        
        // 3. Faqat 'development' (ishlab chiqish) muhitida xatolik qayerdaligini ko'rsatamiz
        // Production (real loyiha) muhitida stack'ni yashiramiz, xavfsizlik uchun!
        stack: process.env.NODE_ENV === 'development' ? err.stack : null
    });
};

// Middleware'ni eksport qilamiz, index.js da ishlatish uchun
module.exports = errorHandler