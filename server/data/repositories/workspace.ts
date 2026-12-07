import { pool } from "@/server/infrastructure/db"
import { Workspace } from "@/shared/types";

export async function create(
    userId: string,
    name: string,
    description: string
): Promise<Workspace> {
    const result = await pool.query<Workspace>(
        `
        INSERT INTO workspaces (user_id, name, description)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [userId, name, description]
    )
    return result.rows[0]
}

export async function getById(id: string, userId: string): Promise<Workspace | null> {
    const result = await pool.query<Workspace>(
        `
        SELECT *
        FROM workspaces
        WHERE id=$1 AND user_id=$2
        `,
        [id, userId]
    )
    return result.rows[0] ?? null
}

export async function getByUserId(userId: string): Promise<Workspace[]> {
    const result = await pool.query<Workspace>(
        `
        SELECT *
        FROM workspaces
        WHERE user_id=$1
        `,
        [userId]
    )
    return result.rows
}

export async function update(id: string, userId: string, name?: string, description?: string): Promise<Workspace | null> {
    const result = await pool.query<Workspace>(
        `
        UPDATE workspaces
        SET 
            name = COALESCE($3, name),
            description = COALESCE($4, description),
            updated_at = NOW()
        WHERE
            id=$1 AND user_id=$2
        RETURNING *
        `,
        [id, userId, name, description]
    )
    return result.rows[0] ?? null
}

export async function deleteOne(id: string, userId: string): Promise<boolean> {
    const result = await pool.query(
        `DELETE FROM workspaces WHERE id=$1 AND user_id=$2`,
        [id, userId]
    )
    return ((result.rowCount ?? 0) > 0)
}