import { IService, PricingModel } from "../../entities/services/IService";

export interface CreateServiceData {
    vendorId: string;
    name: string;
    category: string;
    pricingModel: PricingModel;
    price: number;
    estimatedHours: number;
    tags?: string[];
}

export interface IServiceRepository {
    createMany(services: CreateServiceData[]): Promise<IService[]>;
    deleteByVendorId(vendorId: string): Promise<void>;
    findByVendorId(vendorId: string): Promise<IService[]>;
}