import { randomUUID } from "node:crypto";
import type { IVendorRepository } from "../../../domain/repositories/vendors/IVendorRepository";
import type { IVendorPayoutAccountRepository } from "../../../domain/repositories/vendors/IVendorPayoutAccountRepository";
import type { IServiceRepository } from "../../../domain/repositories/services/IServiceRepository";
import type { IVendorCompleteOnboardingUseCase } from "../../interfaces/vendors/IVendorUseCase";
import type {
    VendorCompleteOnboardingInputDTO,
    VendorCompleteOnboardingOutputDTO,
} from "../../dtos/vendors/vendor.dto";
import { AppError } from "../../../utils/errors/AppError";

export class VendorCompleteOnboardingUseCase implements IVendorCompleteOnboardingUseCase {
    constructor(
        private readonly _vendorRepository: IVendorRepository,
        private readonly _payoutRepository: IVendorPayoutAccountRepository,
        private readonly _serviceRepository: IServiceRepository,
        private readonly _defaultCommissionRate: number,
    ) {}

    async execute(input: VendorCompleteOnboardingInputDTO): Promise<VendorCompleteOnboardingOutputDTO> {
        // console.log("1. Finding vendor:", input.vendorId);
        const vendor = await this._vendorRepository.findById(input.vendorId);
        if (!vendor) throw new AppError("Vendor not found", 404);
        if (vendor.verificationStatus === "verified") throw new AppError("Vendor is already verified", 409);
        if (vendor.verificationStatus === "under_review") throw new AppError("Your application is already under review", 409);
        
        // bank payout details.
        // console.log("2. Upserting payout details...");
        await this._payoutRepository.upsert(
            input.vendorId,
            input.bankDetails,
            this._defaultCommissionRate,
        );

        // create vendor services.
        // console.log("3. Creating services...", input.services?.length);
        await this._serviceRepository.deleteByVendorId(input.vendorId);
        const createdServices = await this._serviceRepository.createMany(
            (input.services ?? []).map((s) => ({
                vendorId: input.vendorId,
                name: s.name,
                category: s.category,
                pricingModel: s.pricingModel,
                price: s.price,
                estimatedHours: s.estimatedHours,
                tags: s.tags ?? [],
            }))
        );
        const serviceIds = createdServices.map((s) => s.id);

        // console.log("4. Updating vendor document...");
        const updated = await this._vendorRepository.update(input.vendorId, {
            shopName: input.shopName,
            businessType: input.businessType,
            phone: input.phone,
            email: input.email,
            description: input.description,
            logoUrl: input.logoUrl,
            shopImages: input.shopImages,
            addresses: [{ ...input.address, id: randomUUID() }],
            serviceIds,
            dailyOrderCapacity: input.dailyOrderCapacity,
            dailyItemCapacity: input.dailyItemCapacity,
            autoPauseWhenFull: input.autoPauseWhenFull,
            workingHours: input.workingHours,
            verificationDocuments: input.verificationDocuments ?? [],
            verificationStatus: "under_review",
            rejectionReason: null,
        });
        if (!updated) throw new AppError("Vendor not found", 404);

        // console.log("5. Onboarding complete!");
        return {
            vendorId: input.vendorId,
            shopName: updated.shopName,
            email: updated.email,
            verificationStatus: "under_review",
            submittedAt: updated.updatedAt,
        };
    }
}