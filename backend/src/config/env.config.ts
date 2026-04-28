import { z } from 'zod';

export const envSchema = z.object({
  // 服务器配置
  PORT: z.string().default('3001'),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),

  // JWT配置
  JWT_SECRET: z.string().default('dev-secret-key'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // 通义千问API配置
  QWEN_API_KEY: z.string().default('dev-api-key'),
  QWEN_BASE_URL: z
    .string()
    .default('https://dashscope.aliyuncs.com/compatible-mode/v1'),

  // 文件上传配置
  UPLOAD_PATH: z.string().default('./uploads'),
  MAX_FILE_SIZE: z.string().default('10485760'),

  // 数据库配置
  DATABASE_URL: z.string().default('mysql://root:123456@localhost:3306/aiflow'),
});

export type EnvConfig = z.infer<typeof envSchema>;
