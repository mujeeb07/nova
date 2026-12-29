import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import { AppError } from "../../../../utils/errors/AppError";

export class UpdateDeliveryPartnerStatusUseCase {
    constructor(private readonly _partnerRepo: IDeliveryPartnerRepository) {}

    async execute(partnerId: string, status: boolean) {
        if (typeof status !== "boolean") {
            throw new AppError("Status must be a boolean", 400);
        }
        const updated = await this._partnerRepo.updateStatus(partnerId, status);
        if (!updated) {
            throw new AppError("Delivery partner not found", 404);
        }
        return updated;
    }
}