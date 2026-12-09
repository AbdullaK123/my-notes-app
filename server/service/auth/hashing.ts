import { Result } from "@/shared/types";
import argon2 from "argon2"
import { ServiceError } from "../errors";


export async function hashPassword(password: string): Promise<Result<string, ServiceError>> {
    try {
        const hash = await argon2.hash(password)
        return { ok: true, value: hash }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: (e instanceof Error) ? e.message : "Failed to hash password."
            }
        }
    }
}

export async function verifyPassword(hashedPassword: string, password: string): Promise<Result<boolean, ServiceError>> {
    try {
        const isMatch = await argon2.verify(hashedPassword, password)
        return { ok: true, value: isMatch }
    } catch (e) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: (e instanceof Error) ? e.message : "Failed to verify password against hash."
            }
        }
    }
}