import type { IVendorRepository } from "../../../../domain/repositories/vendors/IVendorRepository";
import { AppError } from "../../../../utils/errors/AppError";

export interface VerifyVendorInputDTO {
    vendorId: string;
    adminId: string;
    action: "approve" | "reject";
    rejectionReason?: string;
}

export class VerifyVendorUseCase {
    constructor(private readonly _vendorRepo: IVendorRepository) {}

    async execute(input: VerifyVendorInputDTO) {
        const vendor = await this._vendorRepo.findById(input.vendorId);
        if (!vendor) throw new AppError("Vendor not found", 404);

        if (input.action === "reject" && !input.rejectionReason?.trim()) {
            throw new AppError("Rejection reason is required when rejecting a vendor", 400);
        }

        const isApprove = input.action === "approve";
        const updated = await this._vendorRepo.update(input.vendorId, {
            verificationStatus: isApprove ? "verified" : "rejected",
            status: isApprove ? true : vendor.status,
            rejectionReason: isApprove ? null : input.rejectionReason!.trim(),
            reviewedBy: input.adminId,
            reviewedAt: new Date(),
        });

        if (!updated) throw new AppError("Failed to update vendor verification", 500);
        return updated;
    }
}