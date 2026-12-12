import { ItemType, Result, Item } from "@/shared/types";
import { ItemSidebarEntry, toItemSidebarEntry } from "@/server/data/types";
import { ServiceError } from "./errors";
import { ItemRepository } from "@/server/data/repositories";


export async function create(
    userId: string,
    workspaceId: string,
    type: ItemType,
    title: string,
    rawContent?: string
): Promise<Result<ItemSidebarEntry, ServiceError>> {

    const item = await ItemRepository.getByTitle(workspaceId, userId, title)

    if (!item.ok) {
        return {
            ok: false,
            error: {
                tag: "internal",
                message: item.error.message
            }
        }
    }

    if (item.value.some) {
        return {
            ok: false,
            error: {
                tag: "conflict",
                message: "An item with this name already exists in this workspace"
            }
        }
    }

    const result = await ItemRepository.create(
        workspaceId,
        userId,
        type,
        title,
        rawContent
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

    return { ok: true, value: toItemSidebarEntry(result.value) }
}

export async function fullTextSearch(
    userId: string,
    workspaceId: string,
    query: string
): Promise<Result<ItemSidebarEntry[], ServiceError>> {
    const result = await ItemRepository.fullTextSearch(
        query,
        workspaceId,
        userId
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
    return {
        ok: true,
        value: result.value.map((item) => toItemSidebarEntry(item))
    }
}

export async function getForWorkspace(
    userId: string,
    workspaceId: string
): Promise<Result<ItemSidebarEntry[], ServiceError>> {
    const result = await ItemRepository.getByWorkspaceId(
        workspaceId,
        userId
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
    return {
        ok: true,
        value: result.value.map((item) => toItemSidebarEntry(item))
    }
}

export async function deleteOne(
    id: string,
    userId: string
): Promise<Result<boolean, ServiceError>> {
    const result = await ItemRepository.deleteOne(
        id,
        userId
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
    return {
        ok: true,
        value: result.value
    }
}

export async function update(
    id: string,
    userId: string,
    fields: { title?: string, raw_content?: string, category?: string, tags?: string[] }
): Promise<Result<Item, ServiceError>> {

    const result = await ItemRepository.update(
        id,
        userId,
        fields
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

    if (!result.value.some) {
        return {
            ok: false,
            error: {
                tag: "not_found",
                message: "Item not found"
            }
        }
    }

    return {
        ok: true,
        value: result.value.value
    }
}