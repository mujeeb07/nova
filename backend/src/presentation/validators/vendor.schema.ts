import { z } from "zod";

export const vendorRegisterSchema = z.object({
    shopName: z.string().trim().min(2, "Business name must be at least 2 characters"),
    ownerName: z.string().trim().min(2, "Contact person name is required"),
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Za-z]/, "Password must contain at least one letter")
        .regex(/\d/, "Password must contain at least one number"),
});

const dayScheduleSchema = z.object({
    day: z.enum([
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
    ]),
    isOpen: z.boolean(),
    openTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid open time format (HH:MM)"),
    closeTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid close time format (HH:MM)"),
});

const onboardingServiceSchema = z.object({
    name: z.string().trim().min(2, "Service name is required"),
    category: z.string().trim().min(1, "Service category is required"),
    pricingModel: z.enum(["PER_KG", "PER_ITEM"]),
    price: z.number().min(1, "Service price must be greater than 0"),
    estimatedHours: z.number().int().min(1, "Estimated completion time must be at least 1 hour"),
    tags: z.array(z.string()).optional().default([]),
});

export const vendorOnboardingSchema = z.object({
    // Step 1: Business Profile
    shopName: z.string().trim().min(2, "Store name is required"),
    businessType: z.string().trim().min(1, "Business type is required"),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number"),
    email: z.string().trim().toLowerCase().email("Invalid business email"),
    description: z.string().max(300, "Description cannot exceed 300 characters").optional().default(""),
    logoUrl: z.string().url("Invalid logo URL").optional().or(z.literal("")),
    shopImages: z.array(z.string().url("Invalid shop image URL")).default([]),

    // Step 2: Location Setup
    address: z.object({
        label: z.string().trim().default("Primary Store"),
        street: z.string().trim().min(2, "Address Line 1 is required"),
        street2: z.string().trim().optional().default(""),
        city: z.string().trim().min(2, "City is required"),
        district: z.string().trim().min(2, "District is required"),
        state: z.string().trim().min(2, "State is required"),
        zipCode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
        location: z.object({
            type: z.literal("Point"),
            coordinates: z.tuple([
                z.number().min(-180).max(180), // longitude
                z.number().min(-90).max(90),   // latitude
            ]),
        }),
    }),

    // Step 3: Services Setup
    services: z.array(onboardingServiceSchema).min(1, "Add at least one laundry service"),

    // Step 4: Capacity Setup
    dailyOrderCapacity: z.number().min(1, "Daily laundry capacity must be at least 1 KG"),
    dailyItemCapacity: z.number().min(1, "Daily item capacity must be at least 1 item"),
    autoPauseWhenFull: z.boolean().default(true),

    // Step 5: Operating Hours
    workingHours: z.object({
        schedule: z.array(dayScheduleSchema).length(7, "All 7 days of the week must be configured"),
        specialClosures: z.array(z.string()).default([]),
    }),

    // Step 6: Bank Payout Details
    bankDetails: z.object({
        accountHolderName: z.string().trim().min(2, "Account holder name is required"),
        accountNumber: z.string().trim().regex(/^\d{9,18}$/, "Account number must be 9 to 18 digits"),
        ifscCode: z
            .string()
            .trim()
            .toUpperCase()
            .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid 11-character IFSC code (e.g., FDRL0001660)"),
        bankName: z.string().trim().min(2, "Bank name is required"),
        branchName: z.string().trim().min(2, "Branch name is required"),
        upiId: z
            .string()
            .trim()
            .regex(/^[\w.-]+@[\w.-]+$/, "Enter a valid UPI ID")
            .optional()
            .or(z.literal("")),
    }),

    verificationDocuments: z.array(z.string().url()).optional().default([]),
});