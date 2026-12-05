import { z } from "zod"

export const ItemTypeEnum = z.enum(['pdf', 'image', 'markdown', 'code'])

export const ItemSchema = z.object({
  id: z.uuidv7(),
  workspace_id: z.uuidv7(),
  type: ItemTypeEnum,
  title: z.string(),
  raw_content: z.string().nullable(),
  extracted_text: z.string().nullable(),
  category: z.string().nullable(),
  tags: z.array(z.string()).nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type Item = z.infer<typeof ItemSchema>
export type ItemType = z.infer<typeof ItemTypeEnum>