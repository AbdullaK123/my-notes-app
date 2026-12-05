import { z } from "zod"

export const ChunkSchema = z.object({
  id: z.uuidv7(),
  item_id: z.uuidv7(),
  chunk_index: z.number().int(),
  content: z.string(),
  embedding: z.array(z.number()).nullable(),
  token_count: z.number().int().nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  created_at: z.coerce.date(),
})

export type Chunk = z.infer<typeof ChunkSchema>