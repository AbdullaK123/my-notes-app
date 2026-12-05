import { z } from "zod"

const envSchema = z.object({
    DATABASE_URL: z.url(),
    OPENROUTER_API_KEY: z.string().min(1),
    NODE_ENV: z.enum(["dev", "staging", "prod"]).default("dev")
})

export const env = envSchema.parse(process.env)