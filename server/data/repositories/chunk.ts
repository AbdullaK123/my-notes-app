import { pool } from "@/server/infrastructure/db"
import { InfrastructureError } from "@/server/infrastructure/errors";
import { Chunk, Result } from "@/shared/types"

export async function insertBatch(chunks: Chunk[]): Promise<Result<number, InfrastructureError>> {
    try {

        if (chunks.length === 0) {
            return { ok: true, value: 0 }
        }

        const result = await pool.query(
            `
            INSERT INTO chunks (id, item_id, chunk_index, content, embedding, token_count, metadata)
            SELECT * FROM UNNEST(
                $1::uuid[],
                $2::uuid[],
                $3::integer[],
                $4::text[],
                $5::vector[],
                $6::integer[],
                $7::jsonb[]
            )
            `,
            [
                chunks.map(chunk => chunk.id),
                chunks.map(chunk => chunk.item_id),
                chunks.map(chunk => chunk.chunk_index),
                chunks.map(chunk => chunk.content),
                chunks.map(chunk => `[${chunk.embedding}]`),
                chunks.map(chunk => chunk.token_count),
                chunks.map(chunk => chunk.metadata)
            ]
        )

        return { ok: true, value: result.rowCount ?? 0}
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database exception"
            }
        }
    }
}

export async function search(
    userId: string,
    workspaceId: string,
    query: string,
    queryEmbedding: number[],
    category?: string,
    tags?: string[],
    maxDistance: number = 0.5,
    k: number = 5
): Promise<Result<Chunk[], InfrastructureError>> {
    try {
        const result = await pool.query<Chunk>(
            `
            WITH fts AS (
                SELECT
                    c.id AS id,
                    c.item_id AS item_id,
                    c.chunk_index AS chunk_index,
                    c.content AS content,
                    c.embedding AS embedding,
                    c.token_count AS token_count,
                    c.metadata AS metadata,
                    c.created_at AS created_at,
                    ROW_NUMBER() OVER (
                        ORDER BY ts_rank_cd(
                            to_tsvector(
                                'english'::regconfig,
                                c.content
                            ),
                            websearch_to_tsquery('english', $5::text)
                        ) DESC
                    ) AS rank
                FROM items i
                JOIN chunks c ON (i.id = c.item_id)
                WHERE i.workspace_id = $1 
                    AND i.user_id = $2
                    AND ($3::text IS NULL OR i.category = $3::text)
                    AND ($4::text[] IS NULL OR i.tags @> $4::text[])
                    AND to_tsvector('english', c.content) @@ websearch_to_tsquery('english', $5::text)
                ORDER BY ts_rank_cd(
                    to_tsvector(
                        'english'::regconfig,
                        c.content
                    ),
                    websearch_to_tsquery('english', $5::text)
                ) DESC
                LIMIT $8
            ),
            vector AS (
                SELECT
                    c.id AS id,
                    c.item_id AS item_id,
                    c.chunk_index AS chunk_index,
                    c.content AS content,
                    c.embedding AS embedding,
                    c.token_count AS token_count,
                    c.metadata AS metadata,
                    c.created_at AS created_at,
                    ROW_NUMBER() OVER (ORDER BY c.embedding <=> $6::vector) AS rank
                FROM items i
                JOIN chunks c ON (i.id = c.item_id)
                WHERE i.workspace_id = $1 
                    AND i.user_id = $2
                    AND ($3::text IS NULL OR i.category = $3::text)
                    AND ($4::text[] IS NULL OR i.tags @> $4::text[])
                    AND (c.embedding IS NOT NULL)
                    AND (c.embedding <=> $6::vector < $7)
                ORDER BY c.embedding <=> $6::vector
                LIMIT $8
            ),
            ranked AS (
                SELECT
                    COALESCE(f.id, v.id) AS id,
                    COALESCE(1.0 / (5.0 + f.rank), 0)
                    + COALESCE(1.0 / (5.0 + v.rank), 0) AS score
                FROM fts f FULL OUTER JOIN vector v USING (id)
                ORDER BY score DESC
                LIMIT $8
            )
            SELECT
                c.id AS id,
                c.item_id AS item_id,
                c.chunk_index AS chunk_index,
                c.content AS content,
                c.embedding AS embedding,
                c.token_count AS token_count,
                c.metadata AS metadata,
                c.created_at AS created_at,
                r.score
            FROM ranked r
            JOIN chunks c USING (id)
            ORDER BY r.score DESC
            `,
            [
                workspaceId,
                userId,
                category,
                tags,
                query,
                `[${queryEmbedding}]`,
                maxDistance,
                k
            ]
        )
        return { ok: true, value: result.rows}
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database exception"
            }
        }
    }
}