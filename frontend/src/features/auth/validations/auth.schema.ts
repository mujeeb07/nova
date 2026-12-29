import { z } from "zod";

const passwordRule = z
    .string()
    .min(8, "Use 8+ characters with letters and numbers")
    .regex(/[A-Za-z]/, "Password must contain at least one letter")
    .regex(/\d/, "Password must contain at least one number");

const indianPhoneRule = z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");

// 1. User Registration
export const userRegisterSchema = z
    .object({
        name: z.string().trim().min(2, "Full name must be at least 2 characters"),
        email: z.string().trim().email("Enter a valid email address"),
        password: passwordRule,
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

// 2. Vendor Registration
export const vendorRegisterSchema = z
    .object({
        businessName: z.string().trim().min(2, "Business name must be at least 2 characters"),
        contactPerson: z.string().trim().min(2, "Contact person name is required"),
        email: z.string().trim().email("Enter a valid email address"),
        phone: indianPhoneRule,
        password: passwordRule,
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

// 3. Delivery Partner Registration (18+ DOB check)
export const deliveryRegisterSchema = z
    .object({
        firstName: z.string().trim().min(2, "First name must be at least 2 characters"),
        lastName: z.string().trim().min(1, "Last name is required"),
        dob: z.string().refine((val) => {
            if (!val) return false;
            const dob = new Date(val);
            if (Number.isNaN(dob.getTime())) return false;
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const m = today.getMonth() - dob.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
            return age >= 18;
        }, "You must be at least 18 years old to register"),
        email: z.string().trim().email("Enter a valid email address"),
        phone: indianPhoneRule,
        password: passwordRule,
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

// 4. OTP & Reset Password
export const otpVerifySchema = z.object({
    otp: z.string().trim().length(6, "Enter the 6-digit verification code"),
});

export const forgotPasswordEmailSchema = z.object({
    email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
    .object({
        newPassword: passwordRule,
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });