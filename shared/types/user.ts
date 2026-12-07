import { z } from "zod"


export const UserSchema = z.object({
    id: z.uuidv7(),
    username: z.string(),
    email: z.email(),
    password_hash: z.string(),
    settings: z.record(z.string(), z.unknown()),
    created_at: z.coerce.date(),
    updated_at: z.coerce.date()
})

export type User = z.infer<typeof UserSchema>