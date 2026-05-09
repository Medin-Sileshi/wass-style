/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    runtime: {
      env: {
        DB: D1Database;
        ADMIN_JWT_SECRET: string;
        TELEGRAM_BOT_TOKEN: string;
        IMAGES_BUCKET: R2Bucket;
        R2_PUBLIC_URL: string;
      };
      ctx: ExecutionContext;
    };
    user?: Record<string, any>;
  }
}
