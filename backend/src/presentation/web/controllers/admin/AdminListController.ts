import { Request, Response } from "express";
import { ListVendorsUseCase } from "../../../../application/use_cases/admin/lists/ListVendorsUseCase";
import { ListUsersUseCase } from "../../../../application/use_cases/admin/lists/ListUsersUseCase";
import { asyncHandlor } from "../../../../utils/errors/asyncHandlor";
import { sendSuccess } from "../../../../utils/apiResponse";
import { parseListQuery } from "../../../../utils/listFilter";
import { UpdateUserStatusUseCase } from "../../../../application/use_cases/admin/lists/UpdateUserStatusUseCase";
import { UpdateStatusDTO } from "../../../../application/dtos/admin/list.dto";
import { UpdateVendorStatusUseCase } from "../../../../application/use_cases/admin/lists/UpdateVendorStatusUseCase";
import { ListDeliveryPartnersUseCase } from "../../../../application/use_cases/admin/lists/ListDeliveryPartnersUseCase";
import { UpdateDeliveryPartnerStatusUseCase } from "../../../../application/use_cases/admin/lists/UpdateDeliveryPartnerStatusUseCase";

export class AdminListController {
    constructor(
        private readonly _listUsers: ListUsersUseCase,
        private readonly _updateUserStatus: UpdateUserStatusUseCase,
        private readonly _listVendors: ListVendorsUseCase,
        private readonly _updateVendorStatus: UpdateVendorStatusUseCase,
        private readonly _listDeliveryPartners: ListDeliveryPartnersUseCase,
        private readonly _updateDeliveryPartnerStatus: UpdateDeliveryPartnerStatusUseCase,
    ){}

    vendors = asyncHandlor(async (req: Request, res: Response) =>
        sendSuccess(res, await this._listVendors.execute(parseListQuery(req.query)), "OK"));

    users = asyncHandlor(async (req: Request, res: Response) => 
        sendSuccess(res, await this._listUsers.execute(parseListQuery(req.query)), "OK" ));

    delvieryPartners = asyncHandlor(async (req: Request, res: Response) =>
        sendSuccess(res, await this._listDeliveryPartners.execute(parseListQuery(req.query)), "OK"));

    updateUserStatus = asyncHandlor(async (req: Request, res: Response) => {
        const dto: UpdateStatusDTO = {
            userId: req.params.userId as string,
            status: req.body.status
        }
        sendSuccess(res, await this._updateUserStatus.execute(dto), "OK");
    });

    updateVendorStatus = asyncHandlor(async (req: Request, res: Response) => {
        const dto: UpdateStatusDTO = {
            userId: req.params.vendorId as string,
            status: req.body.status
        }
        sendSuccess(res, await this._updateVendorStatus.execute(dto), "OK")
    });

    updateDeliveryPartnerStatus = asyncHandlor(async(req: Request, res: Response) => {
        const partnerId = req.params.partnerId as string;
        const status = req.body.status as boolean;
        sendSuccess(res, await this._updateDeliveryPartnerStatus.execute(partnerId, status), "OK");
    });
}