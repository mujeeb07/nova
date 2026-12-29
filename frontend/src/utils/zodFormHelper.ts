import type { ZodSchema } from "zod";

export function validateWithZod<T extends Record<string, any>>(
    schema: ZodSchema<T>,
    data: unknown
): { success: true; data: T } | { success: false; errors: Partial<Record<keyof T, string>> } {
    const result = schema.safeParse(data);
    if (result.success) {
        return { success: true, data: result.data };
    }

    const errors: Partial<Record<keyof T, string>> = {};
    for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof T | undefined;
        if (field && !errors[field]) {
            errors[field] = issue.message;
        }
    }
    return { success: false, errors };
}
