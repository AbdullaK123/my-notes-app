import { Item } from "@/shared/types";



export type ItemSidebarEntry = Omit<Item, "workspace_id" | "user_id" | "raw_content" | "extracted_text" | "metadata" | "created_at"> 

export function toItemSidebarEntry(item: Item): ItemSidebarEntry {
    return {
        ...item
    }
}