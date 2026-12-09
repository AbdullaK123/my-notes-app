import { UserRepository, SessionRepository } from "@/server/data/repositories"
import { Result } from "@/shared/types";
import { fromUser, UserResponse } from "@/server/data/types";
import { ServiceError } from "../errors";
import { hashPassword, verifyPassword } from "./hashing";
import { tokenUrlSafe } from "./session";


export async function getUser(sessionId: string): Promise<Result<UserResponse, ServiceError>> {

    const session = await SessionRepository.getById(sessionId)

    if (!session.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: session.error.message
            }
        }
    }

    if (!session.value.some) {
        return {
            ok: false,
            error: {
                tag: "auth",
                message: "Session expired"
            }
        }
    }

    const user = await UserRepository.getById(session.value.value.user_id)

    if (!user.ok) {
          return {
            ok: false,
            error: {
                tag: "internal",
                message: user.error.message
            }
        }
    } 

    if (!user.value.some) {
        return {
            ok: false,
            error: {
                tag: "not_found",
                message: "User no longer exists"
            }
        }
    }

    return { ok: true, value: fromUser(user.value.value)}
}


export async function login(
    email: string,
    password: string
): Promise<Result<[string, UserResponse], ServiceError>> {

    const user = await UserRepository.getByEmail(email)

    if (!user.ok) {
          return {
            ok: false,
            error: {
                tag: "internal",
                message: user.error.message
            }
        }
    } 

    if (!user.value.some) {
        return {
            ok: false,
            error: {
                tag: "not_found",
                message: "User not found"
            }
        }
    }

    const passwordMatch = await verifyPassword(user.value.value.password_hash, password)

    if (!passwordMatch.ok) {
        return { ok: false, error: passwordMatch.error }
    }

    if (!passwordMatch.value) {
        return {
            ok: false,
            error: {
                tag: "auth",
                message: "Invalid credentials"
            }
        }
    }

    const sessionId = tokenUrlSafe()

    const session = await SessionRepository.create(
        sessionId,
        user.value.value.id,
        new Date(Date.now() + 24 * 60 * 60 * 1000)
    )

    if (!session.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: session.error.message
            }
        }
    }

    return {ok: true,  value: [session.value.id, fromUser(user.value.value)] as const}
}

export async function logout(userId: string, sessionId: string): Promise<Result<boolean, ServiceError>> {

    const result = await SessionRepository.deleteOne(sessionId, userId)

    if (!result.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: result.error.message
            }
        }
    }

    return { ok: true, value: result.value }
}


export async function signup(
    username: string,
    email: string,
    password: string
): Promise<Result<UserResponse, ServiceError>> {
    
    const user = await UserRepository.getByEmail(email)

    if (!user.ok) {
          return {
            ok: false,
            error: {
                tag: "internal",
                message: user.error.message
            }
        }
    }   

    if (user.value.some) {
        return {
            ok: false,
            error: {
                tag: "conflict",
                message: "A user with that email already exists"
            }
        }
    }

    const hashedPassword = await hashPassword(password)

    if (!hashedPassword.ok) {
        return {
            ok: false,
            error: hashedPassword.error
        }
    }

    const newUser = await UserRepository.create(username, email, hashedPassword.value)

    if (!newUser.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: newUser.error.message
            }
        }
    }

    return { ok: true, value: fromUser(newUser.value) }
}