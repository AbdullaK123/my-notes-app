import { pool } from "@/server/infrastructure/db"
import { Session } from "@/shared/types/session";

export async function create(
    id: string,
    userId: string,
    expiresAt: Date
): Promise<Session> {
    const result = await pool.query<Session>(
        `
        INSERT INTO sessions (id, user_id, expires_at)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [id, userId, expiresAt]
    )
    return result.rows[0]
}

export async function getById(id: string): Promise<Session | null> {
    const result = await pool.query<Session>(
        `SELECT * FROM sessions WHERE id = $1`,
        [id]
    )
    return result.rows[0] ?? null
}

export async function deleteOne(id: string,  userId: string): Promise<boolean> {
    const result = await pool.query(
        `DELETE FROM sessions WHERE id = $1 AND user_id = $2`,
        [id, userId]
    )
    return ((result.rowCount ?? 0) > 0)
}

export async function deleteExpired(): Promise<number> {
    const result = await pool.query(
        `DELETE FROM sessions WHERE expires_at < NOW()`
    )
    return result.rowCount ?? 0
}