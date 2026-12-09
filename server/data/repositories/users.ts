import { pool } from "@/server/infrastructure/db"
import { InfrastructureError } from "@/server/infrastructure/errors";
import { User, Result, Option } from "@/shared/types";

export async function create(
    username: string,
    email: string,
    password_hash: string
): Promise<Result<User, InfrastructureError>> {
    try {
        const result = await pool.query<User>(
            `
            INSERT INTO users (username, email, password_hash)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [username, email, password_hash]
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

export async function getByEmail(email: string): Promise<Result<Option<User>, InfrastructureError>> {
    try {
        const result = await pool.query<User>(
            `
            SELECT * FROM users WHERE email = $1
            `,
            [email]
        )
        return (result.rowCount ?? 0 > 0) ? { ok: true, value: { some: true, value: result.rows[0]}} : { ok: true, value: {some: false}}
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

export async function getById(id: string): Promise<Result<Option<User>, InfrastructureError>> {
    try {
         const result = await pool.query<User>(
            `
            SELECT * FROM users WHERE id = $1
            `,
            [id]
        )
        return (result.rowCount ?? 0 > 0) ? { ok: true, value: { some: true, value: result.rows[0]}} : { ok: true, value: {some: false}}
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