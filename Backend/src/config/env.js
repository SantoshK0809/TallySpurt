const path = require("path");
const dotenv = require("dotenv");
const { z } = require("zod");
const ENVIRONMENTS = require("../constants");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const isValidHttpUrl = (value) => {
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
};

const envSchema = z
    .object({
        NODE_ENV: z
            .enum([
                ENVIRONMENTS.DEVELOPMENT,
                ENVIRONMENTS.PRODUCTION,
                ENVIRONMENTS.TEST,
            ])
            .default(ENVIRONMENTS.DEVELOPMENT),
        PORT: z.coerce
            .number()
            .int()
            .positive("PORT must be a positive integer")
            .default(5000),
        CLIENT_URL: z
            .string({ error: "CLIENT_URL is required" })
            .trim()
            .min(1, "CLIENT_URL is required")
            .refine(
                (raw) =>
                    raw
                        .split(",")
                        .map((origin) => origin.trim())
                        .filter(Boolean)
                        .every(isValidHttpUrl),
                "CLIENT_URL must contain valid http(s) URL(s), comma-separated if multiple"
            ),
        DATABASE_URL: z
            .string({ error: "DATABASE_URL is required" })
            .trim()
            .min(1, "DATABASE_URL is required"),
        JWT_SECRET: z
            .string({ error: "JWT_SECRET is required" })
            .trim()
            .min(1, "JWT_SECRET is required"),
        JWT_EXPIRES_IN: z
            .string()
            .trim()
            .min(1, "JWT_EXPIRES_IN cannot be empty")
            .default("7d"),
        JWT_ISSUER: z
            .string()
            .trim()
            .min(1, "JWT_ISSUER cannot be empty")
            .default("tallyspurt-api"),
        JWT_AUDIENCE: z
            .string()
            .trim()
            .min(1, "JWT_AUDIENCE cannot be empty")
            .default("tallyspurt-app"),
        COOKIE_SECRET: z.string().trim().optional().default(""),
        SMTP_HOST: z.string().trim().optional().default(""),
        SMTP_PORT: z.coerce.number().int().positive().optional(),
        SMTP_SECURE: z.string().trim().optional().default("false"),
        SMTP_USER: z.string().trim().optional().default(""),
        SMTP_PASS: z.string().optional().default(""),
        SMTP_FROM: z.string().trim().optional().default(""),
        REDIS_URL: z.string().trim().optional().default(""),
        EMAIL_ENCRYPTION_KEY: z
            .string()
            .trim()
            .optional()
            .default("")
            .refine(
                (val) => val === "" || /^[0-9a-fA-F]{64}$/.test(val),
                "EMAIL_ENCRYPTION_KEY must be a 64-character hex string (32 bytes for AES-256-GCM)"
            ),
        CLOUDINARY_CLOUD_NAME: z.string().trim().optional().default(""),
        CLOUDINARY_API_KEY: z.string().trim().optional().default(""),
        CLOUDINARY_API_SECRET: z.string().trim().optional().default(""),
    })
    .superRefine((values, ctx) => {
        if (
            values.NODE_ENV === ENVIRONMENTS.PRODUCTION &&
            values.JWT_SECRET.length < 32
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["JWT_SECRET"],
                message:
                    "JWT_SECRET must be at least 32 characters in production",
            });
        }
    });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const details = parsed.error.issues
        .map((issue) => `  - ${issue.path.join(".") || "ENV"}: ${issue.message}`)
        .join("\n");

    throw new Error(
        `Invalid or missing environment configuration:\n${details}\nCheck your .env file.`
    );
}

const data = parsed.data;

const allowedOrigins = Object.freeze(
    data.CLIENT_URL.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
);

const isCloudinaryConfigured = Boolean(
    data.CLOUDINARY_CLOUD_NAME &&
        data.CLOUDINARY_API_KEY &&
        data.CLOUDINARY_API_SECRET
);

const isSmtpConfigured = Boolean(
    data.SMTP_HOST && data.SMTP_PORT && data.SMTP_USER && data.SMTP_PASS
);

const env = Object.freeze({
    nodeEnv: data.NODE_ENV,
    isDevelopment: data.NODE_ENV === ENVIRONMENTS.DEVELOPMENT,
    isProduction: data.NODE_ENV === ENVIRONMENTS.PRODUCTION,
    isTest: data.NODE_ENV === ENVIRONMENTS.TEST,
    port: data.PORT,
    clientUrl: data.CLIENT_URL,
    frontendUrl: allowedOrigins[0],
    allowedOrigins,
    databaseUrl: data.DATABASE_URL,
    jwt: Object.freeze({
        secret: data.JWT_SECRET,
        expiresIn: data.JWT_EXPIRES_IN,
        issuer: data.JWT_ISSUER,
        audience: data.JWT_AUDIENCE,
        algorithm: "HS256",
    }),
    cookieSecret: data.COOKIE_SECRET,
    smtp: Object.freeze({
        host: data.SMTP_HOST,
        port: data.SMTP_PORT ?? null,
        secure: data.SMTP_SECURE === "true",
        user: data.SMTP_USER,
        pass: data.SMTP_PASS,
        from: data.SMTP_FROM || data.SMTP_USER,
        isConfigured: isSmtpConfigured,
    }),
    redisUrl: data.REDIS_URL,
    emailEncryptionKey: data.EMAIL_ENCRYPTION_KEY,
    cloudinary: Object.freeze({
        cloudName: data.CLOUDINARY_CLOUD_NAME,
        apiKey: data.CLOUDINARY_API_KEY,
        apiSecret: data.CLOUDINARY_API_SECRET,
        isConfigured: isCloudinaryConfigured,
    }),
});

module.exports = env;
