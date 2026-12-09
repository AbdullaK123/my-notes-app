import { pool } from "@/server/infrastructure/db"
import { InfrastructureError } from "@/server/infrastructure/errors";
import { Session, Result, Option } from "@/shared/types";

export async function create(
    id: string,
    userId: string,
    expiresAt: Date
): Promise<Result<Session, InfrastructureError>> {
    try {
        const result = await pool.query<Session>(
            `
            INSERT INTO sessions (id, user_id, expires_at)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [id, userId, expiresAt]
        )
        return { ok: true, value: result.rows[0] }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error."
            }
        }
    }

}

export async function getById(id: string): Promise<Result<Option<Session>, InfrastructureError>> {
    try {
        const result = await pool.query<Session>(
            `SELECT * FROM sessions WHERE id = $1`,
            [id]
        )
        return {
            ok: true,
            value: (result.rowCount ?? 0 > 0) ? { some: true, value: result.rows[0] } : { some: false }
        }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error."
            }
        }
    }
}

export async function deleteOne(id: string,  userId: string): Promise<Result<boolean, InfrastructureError>> {
    try {
        const result = await pool.query(
            `DELETE FROM sessions WHERE id = $1 AND user_id = $2`,
            [id, userId]
        )
        return { ok: true, value: ((result.rowCount ?? 0) > 0) }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error."
            }
        }
    }
}

export async function deleteExpired(): Promise<Result<number, InfrastructureError>> {
    try {
        const result = await pool.query(
            `DELETE FROM sessions WHERE expires_at < NOW()`
        )
        return { ok: true, value: result.rowCount ?? 0 }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error."
            }
        }
    }
}