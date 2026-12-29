import { z } from "zod";

const sectionStateSchema = z.enum(["pending", "verified", "needs_update"]);

export const verifyVendorActionSchema = z
    .object({
        action: z.enum(["approve", "reject"]),
        rejectionReason: z.string().trim().optional(),
    })
    .refine(
        (data) => data.action === "approve" || Boolean(data.rejectionReason?.length),
        { message: "Rejection reason is required", path: ["rejectionReason"] }
    );

export const verifyPartnerActionSchema = z
    .object({
        action: z.enum(["approve", "reject"]),
        rejectionTitle: z.string().trim().optional(),
        rejectionReason: z.string().trim().optional(),
        sections: z
            .object({
                personalInfo: sectionStateSchema.optional(),
                contactInfo: sectionStateSchema.optional(),
                vehicleInfo: sectionStateSchema.optional(),
                vehicleDocument: sectionStateSchema.optional(),
            })
            .optional(),
    })
    .refine(
        (data) => data.action === "approve" || Boolean(data.rejectionReason?.length),
        { message: "Rejection reason is required", path: ["rejectionReason"] }
    );
