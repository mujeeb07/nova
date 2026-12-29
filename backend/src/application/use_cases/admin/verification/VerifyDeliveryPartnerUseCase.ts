import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import type { IPartnerVerificationSections } from "../../../../domain/entities/delivery_partner/IDeliveryPartner";
import { AppError } from "../../../../utils/errors/AppError";

export interface VerifyDeliveryPartnerInputDTO {
    partnerId: string;
    adminId: string;
    action: "approve" | "reject";
    rejectionTitle?: string;
    rejectionReason?: string;
    sections?: Partial<IPartnerVerificationSections>;
}

export class VerifyDeliveryPartnerUseCase {
    constructor(private readonly _partnerRepo: IDeliveryPartnerRepository) {}

    async execute(input: VerifyDeliveryPartnerInputDTO) {
        const partner = await this._partnerRepo.findById(input.partnerId);
        if (!partner) throw new AppError("Delivery partner not found", 404);

        if (input.action === "reject" && !input.rejectionReason?.trim()) {
            throw new AppError("Rejection reason is required", 400);
        }

        const isApprove = input.action === "approve";
        const updated = await this._partnerRepo.update(input.partnerId, {
            verificationStatus: isApprove ? "verified" : "rejected",
            status: isApprove ? "active" : "pending",
            verification: {
                ...partner.verification,
                isVerified: isApprove,
                reviewedAt: new Date(),
                verifiedAt: isApprove ? new Date() : null,
                reviewedBy: input.adminId,
                rejectionTitle: isApprove
                    ? null
                    : (input.rejectionTitle?.trim() || "Verification needs attention"),
                rejectionReason: isApprove ? null : input.rejectionReason!.trim(),
                sections: isApprove
                    ? {
                          personalInfo: "verified",
                          contactInfo: "verified",
                          vehicleInfo: "verified",
                          vehicleDocument: "verified",
                      }
                    : {
                          ...partner.verification.sections,
                          ...input.sections,
                      },
            },
        });

        if (!updated) throw new AppError("Failed to update delivery partner", 500);
        return updated;
    }
}