import mongoose, { Schema, Types } from "mongoose";
import { IDeliveryPartnerCredentials } from "../../../../domain/entities/delivery_partner/IDeliveryPartner";

export interface IDeliveryPartnerCredentialsDocument
    extends Omit<IDeliveryPartnerCredentials, "id" | "deliveryPartnerId"> {
    _id: Types.ObjectId;
    deliveryPartnerId: Types.ObjectId;
}

const deliveryPartnerCredentialsSchema = new Schema<IDeliveryPartnerCredentialsDocument>(
    {
        deliveryPartnerId: {
            type: Schema.Types.ObjectId,
            ref: "DeliveryPartner",
            required: true,
            unique: true,
        },
        passwordHash: { type: String, required: true },
        verifiedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

export const DeliveryPartnerCredentialsModel = mongoose.model<IDeliveryPartnerCredentialsDocument>(
    "DeliveryPartnerCredential",
    deliveryPartnerCredentialsSchema
);