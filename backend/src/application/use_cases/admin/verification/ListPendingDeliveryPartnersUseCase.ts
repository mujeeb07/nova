import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";

export class ListPendingDeliveryPartnersUseCase {
    constructor(private readonly _partnerRepo: IDeliveryPartnerRepository) {}

    async execute(page = 1, limit = 10, search = "") {
        const filter: Record<string, any> = { verificationStatus: "under_review" };
        if (search.trim()) {
            filter.$or = [
                { firstName: { $regex: search.trim(), $options: "i" } },
                { lastName: { $regex: search.trim(), $options: "i" } },
                { email: { $regex: search.trim(), $options: "i" } },
                { applicationId: { $regex: search.trim(), $options: "i" } },
            ];
        }

        const { items, total } = await this._partnerRepo.findPaginated(filter, page, limit, {
            updatedAt: -1,
        });

        return { items, total, page, limit };
    }
}