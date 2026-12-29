import { email, z } from "zod";


// shared login schema (user, vendor, admin).
export const emailLoginSchema = z.object({
    email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

// delivery partner login schema (can accept registered 10 digit phone number or email).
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


// OTP verification & resend .
export const verifyOtpSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    otp: z.string().trim().length(6, "OTP must be 6 digits"),
});

export const emailOnlySchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
});

// forgot password -> create new password.
export const createNewPasswordSchema = z
    .object({
        email: z.string().trim().toLowerCase().email("Invalid email address"),
        resetToken: z.string().min(1, "Reset token is required"),
        newPassword: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .regex(/[A-Za-z]/, "Password must contain at least one letter")
            .regex(/\d/, "Password must contain at least one number"),
        confirmPassword: z.string().min(1, "Confirm password is required"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });