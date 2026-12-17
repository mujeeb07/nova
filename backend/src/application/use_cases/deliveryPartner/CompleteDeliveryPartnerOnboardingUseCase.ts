import type { IDeliveryPartnerRepository } from "../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import type { CompleteDeliveryPartnerOnboardingInputDTO } from "../../dtos/delivery_partner/deliveryPartner.dto";
import { AppError } from "../../../utils/errors/AppError";

export class CompleteDeliveryPartnerOnboardingUseCase {
    constructor(private readonly _partnerRepo: IDeliveryPartnerRepository) {}

    async execute(input: CompleteDeliveryPartnerOnboardingInputDTO) {
        const partner = await this._partnerRepo.findById(input.deliveryPartnerId);
        if (!partner) throw new AppError("Delivery partner not found", 404);
        if (partner.verificationStatus === "verified") {
            throw new AppError("Your account is already verified", 409);
        }
        if (partner.verificationStatus === "under_review") {
            throw new AppError("Your application is already under review", 409);
        }

        if (!input.documents?.nationalIdUrl) {
            throw new AppError("National ID (Aadhaar, Passport, or Voter ID) is required", 400);
        }

        const isMotorized = input.vehicle.type !== "bicycle";
        if (isMotorized && !input.vehicle.registrationNumber) {
            throw new AppError("Vehicle registration number is required", 400);
        }

        const updated = await this._partnerRepo.update(input.deliveryPartnerId, {
            vehicle: input.vehicle,
            documents: input.documents,
            bankDetails: input.bankDetails,
            verificationStatus: "under_review",
            verification: {
                ...partner.verification,
                isVerified: false,
                submittedAt: new Date(),
                rejectionTitle: null,
                rejectionReason: null,
                sections: {
                    personalInfo:
                        partner.verification.sections.personalInfo === "verified"
                            ? "verified"
                            : "pending",
                    contactInfo:
                        partner.verification.sections.contactInfo === "verified"
                            ? "verified"
                            : "pending",
                    vehicleInfo:
                        partner.verification.sections.vehicleInfo === "verified"
                            ? "verified"
                            : "pending",
                    vehicleDocument:
                        partner.verification.sections.vehicleDocument === "verified"
                            ? "verified"
                            : "pending",
                },
            },
        });

        if (!updated) throw new AppError("Failed to update delivery partner", 500);

        return {
            id: updated.id,
            applicationId: updated.applicationId,
            verificationStatus: updated.verificationStatus,
            submittedAt: updated.verification.submittedAt,
        };
    }
}