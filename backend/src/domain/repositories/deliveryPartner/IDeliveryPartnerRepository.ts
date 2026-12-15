import { IDeliveryPartner } from "../../entities/delivery_partner/IDeliveryPartner";
import { IBaseRepository } from "../IBaseRepository";

export interface IDeliveryPartnerRepository extends IBaseRepository<IDeliveryPartner> {
    findByPhone(phone: string): Promise<IDeliveryPartner | null>;
}