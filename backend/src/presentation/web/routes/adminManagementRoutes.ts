import { Router } from "express";
import { AdminListController } from "../controllers/admin/AdminListController";
import { ListVendorsUseCase } from "../../../application/use_cases/admin/lists/ListVendorsUseCase";
import { VendorRepository } from "../../../infrastructure/repository/vendors/VendorRepository";
import { ListUsersUseCase } from "../../../application/use_cases/admin/lists/ListUsersUseCase";
import { UserRepository } from "../../../infrastructure/repository/users/UserRepository";
import { auth } from "../../middlewares/guards";
import { UpdateUserStatusUseCase } from "../../../application/use_cases/admin/lists/UpdateUserStatusUseCase";
import { UpdateVendorStatusUseCase } from "../../../application/use_cases/admin/lists/UpdateVendorStatusUseCase";
import { ListDeliveryPartnersUseCase } from "../../../application/use_cases/admin/lists/ListDeliveryPartnersUseCase";
import { DeliveryPartnerRepository } from "../../../infrastructure/repository/deliveryPartner/DeliveryPartnerRepository";
import { UpdateDeliveryPartnerStatusUseCase } from "../../../application/use_cases/admin/lists/UpdateDeliveryPartnerStatusUseCase";

const router = Router();

const controller = new AdminListController(
    new ListUsersUseCase(new UserRepository()),
    new UpdateUserStatusUseCase(new UserRepository()),
    new ListVendorsUseCase(new VendorRepository()),
    new UpdateVendorStatusUseCase(new VendorRepository()),
    new ListDeliveryPartnersUseCase(new DeliveryPartnerRepository()),
    new UpdateDeliveryPartnerStatusUseCase(new DeliveryPartnerRepository())

);

router.get("/vendors", auth(["admin"]), controller.vendors);
router.patch("/vendors/:vendorId/status", auth(["admin"]), controller.updateVendorStatus);

router.get("/users", auth(["admin"]), controller.users);
router.patch("/users/:userId/status", auth(["admin"]), controller.updateUserStatus);

router.get("/delivery-partners", auth(["admin"]), controller.delvieryPartners);
router.patch("/delivery-partners/:partnerId/status", auth(["admin"]), controller.updateDeliveryPartnerStatus);

export { router as adminManagementRouter }