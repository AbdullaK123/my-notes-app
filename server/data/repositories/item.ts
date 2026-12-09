import { pool } from "@/server/infrastructure/db"
import { InfrastructureError } from "@/server/infrastructure/errors";
import { Item, Result } from "@/shared/types";

export async function upsert(
    id: string,
    workspaceId: string,
    userId: string,
    fields: Partial<Omit<Item, 'id' | 'workspace_id' | 'user_id'>>
): Promise<Result<Item, InfrastructureError>> {
    try {
        const result = await pool.query<Item>(
            `
            INSERT INTO items 
                (
                    id,
                    workspace_id,
                    user_id,
                    type,
                    title,
                    raw_content,
                    extracted_text,
                    category,
                    tags,
                    metadata
                )
            VALUES 
                (
                    $1,
                    $2,
                    $3,
                    $4,
                    $5,
                    $6,
                    $7,
                    $8,
                    $9,
                    $10
                )
            ON CONFLICT (id)
            DO UPDATE SET 
                title = COALESCE($5, title),
                raw_content = COALESCE($6, raw_content),
                extracted_text = COALESCE($7, extracted_text),
                category = COALESCE($8, category),
                tags = COALESCE($9, tags),
                metadata = metadata || COALESCE($10::jsonb, '{}'::jsonb),
                updated_at = NOW()
            RETURNING *
            `,
            [
                id, workspaceId, userId,
                fields.type, fields.title, fields.raw_content,
                fields.extracted_text, fields.category, fields.tags,
                fields.metadata
            ]
        )
        return { ok: true, value: result.rows[0] }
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

export async function deleteOne(id: string, userId: string): Promise<Result<boolean, InfrastructureError>> {
    try {
          const result = await pool.query(
            `
            DELETE FROM items WHERE id=$1 AND user_id=$2
            `,
            [id, userId]
        )
        return { ok: true, value: ((result.rowCount ?? 0) > 0) }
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


export async function getByWorkspaceId(workspaceId: string, userId: string): Promise<Result<Item[], InfrastructureError>> {
    try { 
        const result = await pool.query(
            `
            SELECT * FROM items WHERE workspace_id=$1 AND user_id=$2
            `,
            [workspaceId, userId]
        )
        return { ok: true, value: result.rows }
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



export async function fullTextSearch(query: string, workspaceId: string, userId: string): Promise<Result<Item[], InfrastructureError>> {
    try {
        const result = await pool.query(
            `
            SELECT *
            FROM items
            WHERE workspace_id=$1 
                AND user_id=$2 
                AND to_tsvector(
                    'english'::regconfig,
                    COALESCE(title, '') || ' ' || 
                    COALESCE(raw_content, '') || ' ' || 
                    COALESCE(extracted_text, '') || ' ' ||
                    COALESCE(category, '') || ' ' ||
                    ARRAY_TO_STRING(tags, ' ')
                ) @@ websearch_to_tsquery('english', $3::text)
            ORDER BY ts_rank_cd(
                to_tsvector(
                    'english'::regconfig, 
                    COALESCE(title, '') || ' ' || 
                    COALESCE(raw_content, '') || ' ' || 
                    COALESCE(extracted_text, '') || ' ' ||
                    COALESCE(category, '') || ' ' ||
                    ARRAY_TO_STRING(tags, ' ')
                ),
                websearch_to_tsquery('english', $3::text)
            ) DESC
            `,
            [workspaceId, userId, query]
        )
        return { ok: true, value: result.rows }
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