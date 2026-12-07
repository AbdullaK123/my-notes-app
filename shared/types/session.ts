import { z } from "zod"


export const SessionSchema = z.object({
    id: z.string(),
    user_id: z.uuidv7(),
    expires_at: z.coerce.date(),
    created_at: z.coerce.date()
})

export type Session = z.infer<typeof SessionSchema>