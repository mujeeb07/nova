import { z } from "zod";

export const deliveryRegisterFormSchema = z
    .object({
        firstName: z.string().trim().min(2, "First name must be at least 2 characters"),
        lastName: z.string().trim().min(1, "Last name is required"),
        dob: z.string().refine((val) => {
            const dob = new Date(val);
            if (Number.isNaN(dob.getTime())) return false;
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const m = today.getMonth() - dob.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
            return age >= 18;
        }, "You must be at least 18 years old to register"),
        email: z.string().trim().email("Enter a valid email address"),
        phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
        password: z
            .string()
            .min(8, "Use 8+ characters with letters and numbers")
            .regex(/[A-Za-z]/, "Include at least one letter")
            .regex(/\d/, "Include at least one number"),
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type DeliveryRegisterFormValues = z.infer<typeof deliveryRegisterFormSchema>;
