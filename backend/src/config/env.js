const path = require('path');
const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    HOST: z.string().default('0.0.0.0'),
    PORT: z.coerce.number().int().positive().default(4000),
    APP_URL: z.string().url().default('http://localhost:3000'),
    API_BASE_URL: z.string().url().default('http://localhost:4000/api/v1'),
    CORS_ORIGIN: z.string().default('http://localhost:3000'),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    SESSION_SECRET: z.string().min(16, 'SESSION_SECRET must be at least 16 characters'),
    SESSION_COOKIE_NAME: z.string().default('rangyul_admin_sid'),
    SESSION_TTL_HOURS: z.coerce.number().int().positive().default(12),
    COOKIE_SECURE: z
        .enum(['true', 'false'])
        .optional()
        .transform((val) => val === 'true'),
    STORAGE_PROVIDER: z.enum(['local']).default('local'),
    STORAGE_ROOT: z.string().default('../storage'),
    MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().max(25).default(10),
    ADMIN_EMAIL: z
        .string()
        .optional()
        .transform((v) => (v && v.trim() ? v.trim().toLowerCase() : undefined)),
    ADMIN_NAME: z
        .string()
        .optional()
        .transform((v) => (v && v.trim() ? v.trim() : 'Rangyul Admin')),
    ADMIN_PASSWORD: z
        .string()
        .optional()
        .transform((v) => (v && v.length > 0 ? v : undefined))
});

function loadEnv() {
    const parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
        console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
        throw new Error('Environment validation failed');
    }
    const data = parsed.data;
    return {
        ...data,
        IS_PROD: data.NODE_ENV === 'production',
        COOKIE_SECURE: data.COOKIE_SECURE ?? data.NODE_ENV === 'production',
        STORAGE_ABS_ROOT: path.resolve(__dirname, '../../', data.STORAGE_ROOT),
        MAX_UPLOAD_BYTES: data.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    };
}

module.exports = loadEnv();
