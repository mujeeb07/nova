import { Router } from "express";
import { AdminListController } from "../controllers/admin/AdminListController";
import { ListVendorsUseCase } from "../../../application/use_cases/admin/lists/ListVendorsUseCase";
import { VendorRepository } from "../../../infrastructure/repository/vendors/VendorRepository";
import { ListUsersUseCase } from "../../../application/use_cases/admin/lists/ListUsersUseCase";
import { UserRepository } from "../../../infrastructure/repository/users/UserRepository";
import { auth } from "../../middlewares/guards";
// import rateLimit from "express-rate-limit";
// import { invitationController } from "./adminInvitationRoutes";
import { UpdateUserStatusUseCase } from "../../../application/use_cases/admin/lists/UpdateUserStatusUseCase";
import { UpdateVendorStatusUseCase } from "../../../application/use_cases/admin/lists/UpdateVendorStatusUseCase";

const router = Router();

const controller = new AdminListController(
    new ListVendorsUseCase(new VendorRepository()),
    new ListUsersUseCase(new UserRepository()),
    new UpdateUserStatusUseCase(new UserRepository()),
    new UpdateVendorStatusUseCase(new VendorRepository()),
);

router.get("/vendors", auth(["admin"]), controller.vendors);
router.patch("/vendors/:vendorId/status", auth(["admin"]), controller.updateVendorStatus);

router.get("/users", auth(["admin"]), controller.users);
router.patch("/users/:userId/status", auth(["admin"]), controller.updateUserStatus);

// const inviteLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
// router.post("/admins/invite", auth, inviteLimiter, invitationController.invite);
// router.get("/admins/verify", auth, invitationController.validate);
// router.post("admins/accept", auth, invitationController.accept);

export { router as adminManagementRouter }