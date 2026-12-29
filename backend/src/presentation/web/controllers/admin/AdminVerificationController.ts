import { Request, Response } from "express";
import { ListPendingVendorsUseCase } from "../../../../application/use_cases/admin/verification/ListPendingVendorsUseCase";
import { VerifyVendorUseCase } from "../../../../application/use_cases/admin/verification/VerifyVendorUseCase";
import { ListPendingDeliveryPartnersUseCase } from "../../../../application/use_cases/admin/verification/ListPendingDeliveryPartnersUseCase";
import { VerifyDeliveryPartnerUseCase } from "../../../../application/use_cases/admin/verification/VerifyDeliveryPartnerUseCase";
import { asyncHandlor } from "../../../../utils/errors/asyncHandlor";
import { sendSuccess } from "../../../../utils/apiResponse";
import { AppError } from "../../../../utils/errors/AppError";

export class AdminVerificationController {
    constructor(
        private readonly _listVendors: ListPendingVendorsUseCase,
        private readonly _verifyVendor: VerifyVendorUseCase,
        private readonly _listPartners: ListPendingDeliveryPartnersUseCase,
        private readonly _verifyPartner: VerifyDeliveryPartnerUseCase
    ) {}

    getPendingVendors = asyncHandlor(async (req: Request, res: Response) => {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const search = String(req.query.search ?? "");
        const result = await this._listVendors.execute(page, limit, search);
        sendSuccess(res, result, "Pending vendors fetched");
    });

    verifyVendor = asyncHandlor(async (req: Request, res: Response) => {
        const adminId = req.accountId;
        if (!adminId) throw new AppError("Unauthorized", 401);

        const result = await this._verifyVendor.execute({
            vendorId: String(req.params.vendorId),
            adminId,
            action: req.body.action,
            rejectionReason: req.body.rejectionReason,
        });
        sendSuccess(res, result, `Vendor ${req.body.action}d successfully`);
    });

    getPendingPartners = asyncHandlor(async (req: Request, res: Response) => {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const search = String(req.query.search ?? "");
        const result = await this._listPartners.execute(page, limit, search);
        sendSuccess(res, result, "Pending delivery partners fetched");
    });

    verifyPartner = asyncHandlor(async (req: Request, res: Response) => {
        const adminId = req.accountId;
        if (!adminId) throw new AppError("Unauthorized", 401);

        const result = await this._verifyPartner.execute({
            partnerId: String(req.params.partnerId),
            adminId,
            action: req.body.action,
            rejectionTitle: req.body.rejectionTitle,
            rejectionReason: req.body.rejectionReason,
            sections: req.body.sections,
        });
        sendSuccess(res, result, `Delivery partner ${req.body.action}d successfully`);
    });
}
