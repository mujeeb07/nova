import { z } from "zod";

const isAtLeast18 = (dobStr: string): boolean => {
    const dob = new Date(dobStr);
    if (Number.isNaN(dob.getTime())) return false;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age >= 18;
};

export const deliveryPartnerRegisterSchema = z.object({
    firstName: z.string().trim().min(2, "First name must be at least 2 characters"),
    lastName: z.string().trim().min(1, "Last name is required"),
    dob: z.string().refine(isAtLeast18, "You must be at least 18 years old to register"),
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    countryCode: z.string().default("+91"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Za-z]/, "Password must contain at least one letter")
        .regex(/\d/, "Password must contain at least one number"),
});

export const verifyOtpSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    otp: z.string().trim().length(6, "OTP must be 6 digits"),
});

export const resendOtpSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
});

export const deliveryPartnerOnboardingSchema = z.object({
    vehicle: z
        .object({
            type: z.enum(["bicycle", "scooter", "bike", "car", "van"]),
            registrationNumber: z.string().trim().toUpperCase().optional(),
            make: z.string().trim().optional(),
            model: z.string().trim().optional(),
            color: z.string().trim().optional(),
            rcDocUrl: z.string().url("Invalid RC document URL").optional(),
        })
        .refine(
            (v) => v.type === "bicycle" || Boolean(v.registrationNumber?.trim()),
            { message: "Registration number is required for motorized vehicles", path: ["registrationNumber"] }
        ),
    documents: z.object({
        nationalIdType: z.enum(["Aadhaar Card", "Passport", "Voter ID"]),
        nationalIdUrl: z.string().url("Government ID document is required"),
        drivingLicenseUrl: z.string().url("Invalid Driving License URL").optional(),
    }),
    bankDetails: z.object({
        accountHolderName: z.string().trim().min(2, "Account holder name is required"),
        accountNumber: z.string().trim().regex(/^\d{9,18}$/, "Account number must be 9 to 18 digits"),
        ifscCode: z
            .string()
            .trim()
            .toUpperCase()
            .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid 11-character IFSC code"),
        bankName: z.string().trim().min(2, "Bank name is required"),
        branchName: z.string().trim().optional().default(""),
        upiId: z
            .string()
            .trim()
            .regex(/^[\w.-]+@[\w.-]+$/, "Enter a valid UPI ID")
            .optional()
            .or(z.literal("")),
    }),
});