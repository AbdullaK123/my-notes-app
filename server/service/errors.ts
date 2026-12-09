

export type ServiceError = 
| { tag: "not_found", message: string }
| { tag: "conflict", message: string }
| { tag: "internal", message: string }
| { tag: "validation", message: string }
| { tag: "auth", message: string }
| { tag: "forbidden", message: string }