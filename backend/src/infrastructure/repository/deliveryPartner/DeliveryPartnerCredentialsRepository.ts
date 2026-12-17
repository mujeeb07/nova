import { Types } from "mongoose";
import { IDeliveryPartnerCredentials } from "../../../domain/entities/delivery_partner/IDeliveryPartner";
import { IDeliveryPartnerCredentialsRepository } from "../../../domain/repositories/deliveryPartner/IDeliveryPartnerCredentialsRepository";
import {
    DeliveryPartnerCredentialsModel,
    IDeliveryPartnerCredentialsDocument,
} from "./model/deliveryPartnerCredentialsModel";

export class DeliveryPartnerCredentialsRepository
    implements IDeliveryPartnerCredentialsRepository
{
    private toEntity(doc: IDeliveryPartnerCredentialsDocument): IDeliveryPartnerCredentials {
        return {
            id: doc._id.toString(),
            deliveryPartnerId: doc.deliveryPartnerId.toString(),
            passwordHash: doc.passwordHash,
            verifiedAt: doc.verifiedAt,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    async create(data: {
        deliveryPartnerId: string;
        passwordHash: string;
        verifiedAt: Date | null;
    }): Promise<IDeliveryPartnerCredentials> {
        const doc = await DeliveryPartnerCredentialsModel.create({
            deliveryPartnerId: new Types.ObjectId(data.deliveryPartnerId),
            passwordHash: data.passwordHash,
            verifiedAt: data.verifiedAt,
        });
        return this.toEntity(doc);
    }

    async findByPartnerId(
        deliveryPartnerId: string
    ): Promise<IDeliveryPartnerCredentials | null> {
        const doc = await DeliveryPartnerCredentialsModel.findOne({
            deliveryPartnerId: new Types.ObjectId(deliveryPartnerId),
        });
        return doc ? this.toEntity(doc) : null;
    }

    async updatePasswordHash(
        deliveryPartnerId: string,
        passwordHash: string
    ): Promise<void> {
        await DeliveryPartnerCredentialsModel.updateOne(
            { deliveryPartnerId: new Types.ObjectId(deliveryPartnerId) },
            { $set: { passwordHash } }
        );
    }
}