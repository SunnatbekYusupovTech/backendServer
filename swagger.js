const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "O'quvchilar (Students) API",
            version: "2.0.0",
            description: [
                "# O'quvchilar API hujjatlari",
                "",
                "Bu API o'quvchilar bilan ishlash uchun yaratilgan.",
                "",
                "## Asosiy imkoniyatlar",
                "",
                "- Auth: Royxatdan otish va tizimga kirish",
                "- Students: Oquvchilarni qoshish, oqish, yangilash, ochirish",
                "",
                "## Texnologiyalar",
                "",
                "- Backend: Node.js + Express",
                "- Malumotlar bazasi: MongoDB + Mongoose",
                "- Autentifikatsiya: JWT (JSON Web Token)",
                "- Validatsiya: Joi",
                "",
                "## Token olish",
                "",
                "1. POST /api/auth/register orqali royhatdan oting",
                "2. POST /api/auth/login orqali tizimga kiring va tokenni oling",
                "3. Token bilan sorov yuborish uchun Authorize tugmasini bosing",
            ].join("\n"),
            contact: {
                name: "Dasturchi",
                url: "https://github.com",
                email: "sunnatbek@example.com",
            },
            license: {
                name: "ISC",
                url: "https://opensource.org/licenses/ISC",
            },
        },
        servers: [
            {
                url: "http://localhost:8000",
                description: "Mahalliy (Development) server",
            },
            {
                url: "https://your-app.onrender.com",
                description: "Production (Render) server",
            },
        ],
        tags: [
            {
                name: "Auth",
                description: "Foydalanuvchini royhatdan otkazish va tizimga kiritish",
            },
            {
                name: "Students",
                description: "Oquvchilar bilan ishlash (CRUD: Create, Read, Update, Delete)",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: [
                        "JWT tokenni kiriting.",
                        "",
                        "Tokenni qanday olish mumkin:",
                        "1. POST /api/auth/register - royhatdan oting",
                        "2. POST /api/auth/login - tizimga kiring va token oling",
                    ].join("\n"),
                },
            },
            schemas: {
                Student: {
                    type: "object",
                    required: ["ism", "age", "role"],
                    properties: {
                        _id: {
                            type: "string",
                            description: "MongoDB avtomatik yaratgan unikal ID",
                            example: "60d5f484f1a2b3c4d5e6f789",
                        },
                        ism: {
                            type: "string",
                            description: "Oquvchining ismi (kamida 3 harf)",
                            minLength: 3,
                            maxLength: 30,
                            example: "Ali",
                        },
                        age: {
                            type: "number",
                            description: "Oquvchining yoshi (15 dan 70 gacha)",
                            minimum: 15,
                            maximum: 70,
                            example: 20,
                        },
                        role: {
                            type: "string",
                            description: "Oquvchining yonalishi",
                            enum: ["frontend", "backend", "fullstack"],
                            example: "frontend",
                        },
                        __v: {
                            type: "number",
                            description: "Mongoose versiya maydoni",
                            example: 0,
                        },
                    },
                },
                StudentInput: {
                    type: "object",
                    required: ["ism", "age", "role"],
                    properties: {
                        ism: {
                            type: "string",
                            description: "Oquvchining ismi",
                            minLength: 3,
                            maxLength: 30,
                            example: "Ali",
                        },
                        age: {
                            type: "number",
                            description: "Oquvchining yoshi",
                            minimum: 15,
                            maximum: 70,
                            example: 20,
                        },
                        role: {
                            type: "string",
                            description: "Oquvchining yonalishi",
                            enum: ["frontend", "backend", "fullstack"],
                            example: "frontend",
                        },
                    },
                },
                StudentUpdate: {
                    type: "object",
                    properties: {
                        ism: {
                            type: "string",
                            description: "Oquvchining yangi ismi",
                            minLength: 3,
                            maxLength: 30,
                            example: "Vali",
                        },
                        age: {
                            type: "number",
                            description: "Oquvchining yangi yoshi",
                            minimum: 15,
                            maximum: 70,
                            example: 22,
                        },
                        role: {
                            type: "string",
                            description: "Oquvchining yangi yonalishi",
                            enum: ["frontend", "backend", "fullstack"],
                            example: "fullstack",
                        },
                    },
                },
                UserInput: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: {
                            type: "string",
                            format: "email",
                            description: "Foydalanuvchining email manzili",
                            example: "ali@mail.com",
                        },
                        password: {
                            type: "string",
                            format: "password",
                            description: "Foydalanuvchining paroli",
                            minLength: 6,
                            example: "123456",
                        },
                    },
                },
                SuccessResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: true,
                        },
                        message: {
                            type: "string",
                            example: "Amaliyot muvaffaqiyatli bajarildi",
                        },
                    },
                },
                StudentListResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: true,
                        },
                        message: {
                            type: "string",
                            example: "Oquvchilar muvaffaqiyatli topildi",
                        },
                        data: {
                            type: "array",
                            description: "Oquvchilar royhati",
                            items: {
                                $ref: "#/components/schemas/Student",
                            },
                        },
                    },
                },
                StudentSingleResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: true,
                        },
                        message: {
                            type: "string",
                            example: "Oquvchi muvaffaqiyatli yaratildi",
                        },
                        data: {
                            $ref: "#/components/schemas/Student",
                        },
                    },
                },
                AuthResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: true,
                        },
                        token: {
                            type: "string",
                            description: "JWT token. Authorize tugmasi orqali kiriting",
                            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwZDVmNDg0ZjFhMmIzYzRkNWU2Zjc4OSIsImlhdCI6MTYyNDg5MzIwMCwiZXhwIjoxNjI0ODk2ODAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
                        },
                    },
                },
                RegisterResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: true,
                        },
                        message: {
                            type: "string",
                            example: "Foydalanuvchi yaratildi",
                        },
                    },
                },
                ErrorResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            description: "Muvaffaqiyatsizlik bayrog'i (ba'zi xatolarda bo'lmasligi mumkin)",
                            example: false,
                        },
                        message: {
                            type: "string",
                            description: "Xato haqida tushunarli xabar",
                            example: "Email yoki parol xato",
                        },
                    },
                },
                ServerError: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: false,
                        },
                        message: {
                            type: "string",
                            description: "Server ichki xatoligi sababi",
                            example: "Serverda ichki xatolik yuz berdi",
                        },
                        stack: {
                            type: "string",
                            description: "Xatolik qayerda sodir bo'lgani (faqat development rejimida)",
                            nullable: true,
                            example: null,
                        },
                    },
                },
                ValidationError: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: false,
                        },
                        message: {
                            type: "string",
                            example: "Validatsiya xatosi",
                        },
                        detail: {
                            type: "string",
                            description: "Aniq xato sababi",
                            example: '"age" 15 dan katta yoki teng bolishi kerak',
                        },
                    },
                },
                NotFoundError: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: false,
                        },
                        message: {
                            type: "string",
                            example: "Oquvchi topilmadi",
                        },
                    },
                },
            },
        },
        security: [],
    },
    apis: ["./src/routes/*.js"],
};

const specs = swaggerJsdoc(options);
module.exports = specs;