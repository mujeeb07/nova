import { z } from "zod";

export const userRegisterSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Za-z]/, "Password must contain at least one letter")
        .regex(/\d/, "Password must contain at least one number"),
});

export const userGoogleLoginSchema = z.object({
    googleAccessToken: z.string().min(1, "Google access token is required"),
});