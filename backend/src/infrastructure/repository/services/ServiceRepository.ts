import { Types } from "mongoose";
import { IService } from "../../../domain/entities/services/IService";
import { CreateServiceData, IServiceRepository } from "../../../domain/repositories/services/IServiceRepository";
import { ServiceModel, IServiceDocument } from "./model/serviceModel";

export class ServiceRepository implements IServiceRepository {
    private toEntity(doc: IServiceDocument): IService {
        return {
            id: doc._id.toString(),
            vendorId: doc.vendorId.toString(),
            name: doc.name,
            category: doc.category,
            pricingModel: doc.pricingModel,
            price: doc.price,
            estimatedHours: doc.estimatedHours,
            tags: doc.tags,
            isActive: doc.isActive,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    async createMany(services: CreateServiceData[]): Promise<IService[]> {
        if (!services.length) return [];

        const docs = await ServiceModel.insertMany(
            services.map((s) => ({
                vendorId: new Types.ObjectId(s.vendorId),
                name: s.name,
                category: s.category,
                pricingModel: s.pricingModel,
                price: s.price,
                estimatedHours: s.estimatedHours,
                tags: s.tags ?? [],
                isActive: true,
            }))
        );

        return docs.map((doc) => this.toEntity(doc as unknown as IServiceDocument));
    }

    async deleteByVendorId(vendorId: string): Promise<void> {
        await ServiceModel.deleteMany({ vendorId: new Types.ObjectId(vendorId) });
    }

    async findByVendorId(vendorId: string): Promise<IService[]> {
        const docs = await ServiceModel.find({ vendorId: new Types.ObjectId(vendorId), isActive: true });
        return docs.map((doc) => this.toEntity(doc));
    }
}