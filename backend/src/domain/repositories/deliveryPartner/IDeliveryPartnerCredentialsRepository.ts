import { IDeliveryPartnerCredentials } from "../../entities/delivery_partner/IDeliveryPartner";

export interface IDeliveryPartnerCredentialsRepository {
    create(data: {
        deliveryPartnerId: string;
        passwordHash: string;
        verifiedAt: Date | null;
    }): Promise<IDeliveryPartnerCredentials>;
    findByPartnerId(deliveryPartnerId: string): Promise<IDeliveryPartnerCredentials | null>;
    updatePasswordHash(deliveryPartnerId: string, passwordHash: string): Promise<void>;
}