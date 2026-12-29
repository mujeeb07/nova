import type { IVendorRepository } from "../../../../domain/repositories/vendors/IVendorRepository";
import type { IServiceRepository } from "../../../../domain/repositories/services/IServiceRepository";
import type { IVendorPayoutAccountRepository } from "../../../../domain/repositories/vendors/IVendorPayoutAccountRepository";

export class ListPendingVendorsUseCase {
    constructor(
        private readonly _vendorRepo: IVendorRepository,
        private readonly _serviceRepo: IServiceRepository,
        private readonly _payoutRepo: IVendorPayoutAccountRepository
    ) {}

    async execute(page = 1, limit = 10, search = "") {
        const filter: Record<string, any> = { verificationStatus: "under_review" };
        if (search.trim()) {
            filter.$or = [
                { shopName: { $regex: search.trim(), $options: "i" } },
                { ownerName: { $regex: search.trim(), $options: "i" } },
                { email: { $regex: search.trim(), $options: "i" } },
            ];
        }

        const { items, total } = await this._vendorRepo.findPaginated(filter, page, limit, {
            updatedAt: -1,
        });

        const enriched = await Promise.all(
            items.map(async (vendor) => {
                const [services, payoutAccount] = await Promise.all([
                    this._serviceRepo.findByVendorId(vendor.id),
                    this._payoutRepo.findByVendorId(vendor.id),
                ]);
                return {
                    ...vendor,
                    services,
                    bankDetails: payoutAccount?.bankDetails ?? null,
                };
            })
        );

        return { items: enriched, total, page, limit };
    }
}