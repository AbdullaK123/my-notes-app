import { Workspace } from "@/shared/types";

export type WorkspaceGridItem = Omit<Workspace, "created_at">

export function toWorkspaceGridItem(workspace: Workspace): WorkspaceGridItem {
    return {
        ...workspace
    }
}   