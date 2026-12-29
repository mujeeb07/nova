import { z } from "zod";

export const standardLoginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

export const deliveryPartnerLoginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Email or phone number is required")
        .refine(
            (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[6-9]\d{9}$/.test(val),
            "Enter a valid email address or 10-digit mobile number"
        ),
    password: z.string().min(1, "Password is required"),
});

export type LoginFormState = z.infer<typeof standardLoginSchema>;