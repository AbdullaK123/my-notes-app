import { pool } from "@/server/infrastructure/db"
import { InfrastructureError } from "@/server/infrastructure/errors";
import { Item, Result, Option } from "@/shared/types";

export async function create(
    workspaceId: string,
    userId: string,
    type: string,
    title: string,
    rawContent?: string
): Promise<Result<Item, InfrastructureError>> {
    try {
        const result = await pool.query<Item>(
            `
            INSERT INTO items (workspace_id, user_id, type, title, raw_content)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
            `,
            [workspaceId, userId, type, title, rawContent ?? null]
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

export async function update(
    id: string,
    userId: string,
    fields: { title?: string, raw_content?: string, category?: string, tags?: string[] }
): Promise<Result<Option<Item>, InfrastructureError>> {
    try {
        const result = await pool.query<Item>(
            `
            UPDATE items SET
                title = COALESCE($3, title),
                raw_content = COALESCE($4, raw_content),
                category = COALESCE($5, category),
                tags = COALESCE($6, tags),
                updated_at = NOW()
            WHERE id = $1 AND user_id = $2
            RETURNING *
            `,
            [id, userId, fields.title, fields.raw_content, fields.category, fields.tags]
        )
        return {
            ok: true,
            value: (result.rowCount ?? 0) > 0
                ? { some: true, value: result.rows[0] }
                : { some: false }
        }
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

export async function getByTitle(workspaceId: string, userId: string, title: string): Promise<Result<Option<Item>, InfrastructureError>> {
    try {
        const result = await pool.query<Item>(
            `
            SELECT * FROM items WHERE workspace_id=$1 AND user_id=$2 AND title=$3
            `,
            [workspaceId, userId, title]
        )
        return {
            ok: true,
            value: ((result.rowCount ?? 0 > 0) ? { some: true, value: result.rows[0] } : { some: false })
        }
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

export async function getById(id: string, userId: string): Promise<Result<Option<Item>, InfrastructureError>> {
    try {
        const result = await pool.query<Item>(
            `
            SELECT * FROM items WHERE id=$1 AND user_id=$2
            `,
            [id, userId]
        )
        return {
            ok: true,
            value: ((result.rowCount ?? 0 > 0) ? { some: true, value: result.rows[0] } : { some: false })
        }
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