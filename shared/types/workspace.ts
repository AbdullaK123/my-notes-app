import { z } from 'zod'


export const WorkspaceSchema = z.object({
  id: z.uuidv7(),
  user_id: z.uuidv7(),
  name: z.string(),
  description: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type Workspace = z.infer<typeof WorkspaceSchema>