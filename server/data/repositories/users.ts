import { pool } from "@/server/infrastructure/db"
import { User } from "@/shared/types/user";

export async function create(
    username: string,
    email: string,
    password_hash: string
): Promise<User> {
    const result = await pool.query<User>(
        `
        INSERT INTO users (username, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [username, email, password_hash]
    )
    return result.rows[0]
}

export async function getByEmail(email: string): Promise<User | null> {
    const result = await pool.query<User>(
        `
        SELECT * FROM users WHERE email = $1
        `,
        [email]
    )
    return result.rows[0] ?? null
}

export async function getById(id: string): Promise<User | null> {
    const result = await pool.query<User>(
        `
        SELECT * FROM users WHERE id = $1
        `,
        [id]
    )
    return result.rows[0] ?? null
}