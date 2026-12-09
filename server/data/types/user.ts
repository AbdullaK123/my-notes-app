import { User } from "@/shared/types";


export type UserResponse = Omit<User, "password_hash">

export function fromUser(user: User): UserResponse {
    return {
        ...user
    }
}