import { Result } from "@/shared/types";
import { ServiceError } from "./errors";
import { WorkspaceRepository } from "@/server/data/repositories"
import { toWorkspaceGridItem, WorkspaceGridItem } from "@/server/data/types";



export async function create(
    userId: string,
    name?: string,
    description?: string
): Promise<Result<WorkspaceGridItem, ServiceError>> {
    
    const workspace = await WorkspaceRepository.getByName(
        name ?? "Untitled",
        userId
    )

    if (!workspace.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: workspace.error.message
            }
        }
    }

    if (workspace.value.some) {
        return {
            ok: false,
            error: {
                tag: "conflict",
                message: "A workspace with that name already exists"
            }
        }
    }

    const result = await WorkspaceRepository.create(
        userId,
        name ?? "Untitled",
        description ?? ""
    )

    if (!result.ok) {
         return {
            ok: false,
            error: {
                tag: "internal",
                message: result.error.message
            }
        }
    }

    return { ok: true, value: toWorkspaceGridItem(result.value)}
}


export async function update(
    id: string,
    userId: string,
    name?: string,
    description?: string
): Promise<Result<WorkspaceGridItem, ServiceError>> {

    const updated = await WorkspaceRepository.update(
        id,
        userId,
        name,
        description
    )

    if (!updated.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: updated.error.message
            }
        }
    }

    if (!updated.value.some) {
        return {
            ok: false,
            error: {
                tag: "not_found",
                message: "Workspace not found"
            }
        }
    }

    return {
        ok: true,
        value: toWorkspaceGridItem(updated.value.value)
    }
}

export async function getForUser(userId: string): Promise<Result<WorkspaceGridItem[], ServiceError>> {

    const result = await WorkspaceRepository.getByUserId(userId)

    if (!result.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: result.error.message
            }
        }
    }

    return {
        ok: true,
        value: result.value.map((workspace) => toWorkspaceGridItem(workspace))
    }
}

export async function deleteOne(
    id: string,
    userId: string
): Promise<Result<boolean, ServiceError>> {

    const result = await WorkspaceRepository.deleteOne(id, userId)

    if (!result.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: result.error.message
            }
        }
    }

    return {
        ok: true,
        value: result.value
    }
}