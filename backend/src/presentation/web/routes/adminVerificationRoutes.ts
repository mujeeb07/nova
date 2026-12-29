import { Router } from "express";
import { VendorRepository } from "../../../infrastructure/repository/vendors/VendorRepository";
import { ServiceRepository } from "../../../infrastructure/repository/services/ServiceRepository";
import { VendorPayoutAccountRepository } from "../../../infrastructure/repository/vendors/VendorPayoutAccountRepository";
import { DeliveryPartnerRepository } from "../../../infrastructure/repository/deliveryPartner/DeliveryPartnerRepository";
import { ListPendingVendorsUseCase } from "../../../application/use_cases/admin/verification/ListPendingVendorsUseCase";
import { VerifyVendorUseCase } from "../../../application/use_cases/admin/verification/VerifyVendorUseCase";
import { ListPendingDeliveryPartnersUseCase } from "../../../application/use_cases/admin/verification/ListPendingDeliveryPartnersUseCase";
import { VerifyDeliveryPartnerUseCase } from "../../../application/use_cases/admin/verification/VerifyDeliveryPartnerUseCase";
import { AdminVerificationController } from "../controllers/admin/AdminVerificationController";
import { auth } from "../../middlewares/guards";
import { validateBody } from "../../middlewares/validateRequest";
import {
    verifyPartnerActionSchema,
    verifyVendorActionSchema,
} from "../../validators/adminVerification.schema";

const adminVerificationRouter = Router();

const vendorRepo = new VendorRepository();
const serviceRepo = new ServiceRepository();
const payoutRepo = new VendorPayoutAccountRepository();
const partnerRepo = new DeliveryPartnerRepository();

const controller = new AdminVerificationController(
    new ListPendingVendorsUseCase(vendorRepo, serviceRepo, payoutRepo),
    new VerifyVendorUseCase(vendorRepo),
    new ListPendingDeliveryPartnersUseCase(partnerRepo),
    new VerifyDeliveryPartnerUseCase(partnerRepo)
);

adminVerificationRouter.use(auth(["admin"]));

adminVerificationRouter.get("/vendors", controller.getPendingVendors);
adminVerificationRouter.patch("/vendors/:vendorId", validateBody(verifyVendorActionSchema), controller.verifyVendor);

adminVerificationRouter.get("/delivery-partners", controller.getPendingPartners);
adminVerificationRouter.patch("/delivery-partners/:partnerId", validateBody(verifyPartnerActionSchema), controller.verifyPartner);

export default adminVerificationRouter;