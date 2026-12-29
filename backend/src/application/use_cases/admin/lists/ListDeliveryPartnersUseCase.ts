import { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import { ListQueryDTO, DeliveryPartnerRowDTO, PagedResultDTO } from "../../../dtos/admin/list.dto";
import { escapeRegex } from "../../../../utils/listFilter";

export class ListDeliveryPartnersUseCase {
    constructor( private readonly _deliveryPartnerRepo: IDeliveryPartnerRepository) {}

    async execute(q: ListQueryDTO): Promise<PagedResultDTO<DeliveryPartnerRowDTO>> {
        const filter: Record<string, any> = {
            verificationStatus: q.verificationStatus ?? "verified",
        };

        if (q.search) {
            const rx = new RegExp(escapeRegex(q.search), "i");
            filter.$or = [
                { firstName: rx },
                { lastName: rx },
                { email: rx },
                { phone: rx },
                { applicationId: rx },
            ];
        }

        const dir: 1 | -1 = q.order === "desc" ? -1 : 1;
        const sort: Record<string, 1 | -1> = q.sort === "email" ? { email: dir } : { firstName: dir };
        
        const { items, total} = await this._deliveryPartnerRepo.findPaginated(
            filter, 
            q.page, 
            q.limit, 
            sort
        );
        
        return {
            items: items.map((p) => ({
                id: p.id,
                applicationId: p.applicationId,
                name: `${p.firstName} ${p.lastName}`.trim(),
                email: p.email,
                phone: p.phone,
                vehicleType: p.vehicle?.type ?? "-",
                vehicleNumber: p.vehicle?.registrationNumber ?? "-",
                rating: p.rating,
                totalDeliveries: p.totalDeliveries,
                status: p.status,
                verificationStatus: p.verificationStatus,
            })),
            total,
            page: q.page,
            totalPages: Math.ceil(total / q.limit),
        };
    }
}