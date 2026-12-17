import { randomInt } from "node:crypto";
import { IDeliveryPartner } from "../../../domain/entities/delivery_partner/IDeliveryPartner";
import { IDeliveryPartnerRepository } from "../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import { BaseRepository } from "../shared/BaseRepository";
import { 
    DeliveryPartnerModel,
    IDeliveryPartnerDocument
} from "./model/deliveryPartnerModel";
import { AppError } from "../../../utils/errors/AppError";

const toDeliveryPartnerDomain = (doc: IDeliveryPartnerDocument): IDeliveryPartner => ({
    id: doc._id.toString(),
    applicationId: doc.applicationId,
    firstName: doc.firstName,
    lastName: doc.lastName,
    dob: doc.dob,
    email: doc.email,
    countryCode: doc.countryCode,
    phone: doc.phone,
    isPhoneVerified: doc.isPhoneVerified,
    profileImage: doc.profileImage ?? "",
    vehicle: doc.vehicle ?? null,
    documents: doc.documents ?? null,
    verificationStatus: doc.verificationStatus,
    verification: doc.verification,
    currentLocation: doc.currentLocation,
    availabilityStatus: doc.availabilityStatus,
    commissionRate: doc.commissionRate,
    rating: doc.rating,
    totalDeliveries: doc.totalDeliveries,
    bankDetails: doc.bankDetails ?? null,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
});

export class DeliveryPartnerRepository
    extends BaseRepository<IDeliveryPartner, IDeliveryPartnerDocument>
    implements IDeliveryPartnerRepository
{
    constructor() {
        super(DeliveryPartnerModel, toDeliveryPartnerDomain);
    }

    private generateApplicationId(): string {
        return `NV-DLV-${randomInt(1000, 99999)}`;
    }

    override async create(item: Partial<IDeliveryPartner>): Promise<IDeliveryPartner> {
        const doc = await DeliveryPartnerModel.create({
            ...item,
            applicationId: item.applicationId ?? this.generateApplicationId(),
        });
        return this.mapper(doc);
    }

    async findByPhone(phone: string): Promise<IDeliveryPartner | null> {
        const doc = await DeliveryPartnerModel.findOne({ phone: phone.trim() }).lean();
        return doc ? this.mapper(doc) : null;
    }

    override async updateStatus(id: string, status: boolean): Promise<IDeliveryPartner | null> {
        const mappedStatus = status ? "active" : "suspended";
        const doc = await DeliveryPartnerModel.findByIdAndUpdate(
            id,
            { $set: { status: mappedStatus } },
            { new: true }
        );
        if (!doc) throw new AppError("Delivery partner not found", 404);
        return this.mapper(doc);
    }
}