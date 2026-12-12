import { pool } from "@/server/infrastructure/db"
import { InfrastructureError } from "@/server/infrastructure/errors";
import { Workspace, Result, Option } from "@/shared/types";
import { WorkspaceStats } from "../types/workspace";

export async function create(
    userId: string,
    name: string,
    description: string
): Promise<Result<Workspace, InfrastructureError>> {
    try {
         const result = await pool.query<Workspace>(
            `
            INSERT INTO workspaces (user_id, name, description)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [userId, name, description]
        )
        return {ok: true, value: result.rows[0]}
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error"
            }
        }
    }
}


export async function getByName(name: string, userId: string): Promise<Result<Option<Workspace>, InfrastructureError>> {
    try {
        const result = await pool.query<Workspace>(
            `
            SELECT * 
            FROM workspaces
            WHERE name=$1 AND user_id=$2
            `,
            [
                name,
                userId
            ]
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
                message: (e instanceof Error) ? e.message : "Uncaught database error"
            }
        }
    }
}

export async function getById(id: string, userId: string): Promise<Result<Option<Workspace>, InfrastructureError>> {
    try {
          const result = await pool.query<Workspace>(
            `
            SELECT *
            FROM workspaces
            WHERE id=$1 AND user_id=$2
            `,
            [id, userId]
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
                message: (e instanceof Error) ? e.message : "Uncaught database error"
            }
        }
    }
}

export async function getByUserId(userId: string): Promise<Result<Workspace[], InfrastructureError>> {
    try {
        const result = await pool.query<Workspace>(
            `
            SELECT *
            FROM workspaces
            WHERE user_id=$1
            `,
            [userId]
        )
        return { ok: true, value: result.rows }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error"
            }
        }
    }

}

export async function update(id: string, userId: string, name?: string, description?: string): Promise<Result<Option<Workspace>, InfrastructureError>> {
    try {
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
        return {
            ok: true,
            value: (result.rowCount ?? 0 > 0 ) ? { some: true, value: result.rows[0] } : { some: false }
        }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error"
            }
        }
    }
}

export async function deleteOne(id: string, userId: string): Promise<Result<boolean, InfrastructureError>> {
    try {
        const result = await pool.query(
            `DELETE FROM workspaces WHERE id=$1 AND user_id=$2`,
            [id, userId]
        )
        return { ok: true, value: ((result.rowCount ?? 0) > 0) }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "database",
                message: (e instanceof Error) ? e.message : "Uncaught database error"
            }
        }
    }
}