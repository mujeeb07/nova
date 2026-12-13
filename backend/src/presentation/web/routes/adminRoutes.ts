import { Request, Response, Router } from "express";
import { AuthController } from "../controllers/admin/AdminController";
import { AdminRepository } from "../../../infrastructure/repository/admin/AdminRepository";
import { AdminLoginUseCase } from "../../../application/use_cases/admin/auth/AdminLoginUseCase";
import { PasswordService } from "../../../infrastructure/integrations/password_services";
import { TokenService } from "../../../infrastructure/integrations/TokenService";
import { ForgotPasswordController } from "../controllers/shared/ForgotPasswordController";
import { ForgotPasswordUseCase } from "../../../application/use_cases/shared/auth/ForgotPasswordUseCase";
import { KeyValueRepository } from "../../../infrastructure/repository/redis/KeyValueRepository";
import { sendOtpEmail } from "../../../infrastructure/integrations/otp_service";
import { VerifyForgotPasswordOtpUseCase } from "../../../application/use_cases/shared/auth/VerifyForgotPasswordOtpUseCase";
import { CreateNewPasswordUseCase } from "../../../application/use_cases/shared/auth/CreateNewPasswordUseCase";
import { sendSuccess } from "../../../utils/apiResponse";
import { auth } from "../../middlewares/guards";
import rateLimit from "express-rate-limit";
// import { invitationController } from "./adminInvitationRoutes";
import { RedisSessionStore } from "../../../infrastructure/integrations/RedisSessionStore";

const adminRouter = Router();
const adminRepository = new AdminRepository();
const passworService = new PasswordService();
const tokenService = new TokenService();
const keyValueRepository = new KeyValueRepository();
const sessionStore = new RedisSessionStore();

const loginAdminUseCase = new AdminLoginUseCase(adminRepository, passworService, tokenService, sessionStore);
const adminController = new AuthController(loginAdminUseCase);

// forgot-password
const PREFIX = "forgot:admin";
const adminForgotPasswordController = new ForgotPasswordController(
    new ForgotPasswordUseCase(adminRepository, keyValueRepository, sendOtpEmail, PREFIX),
    new VerifyForgotPasswordOtpUseCase(keyValueRepository, PREFIX),
    new CreateNewPasswordUseCase(adminRepository, keyValueRepository, passworService, PREFIX)
);

adminRouter.post("/login", adminController.login);

adminRouter.get("/me", auth(["admin"]), async (req: Request, res: Response) => {
    const admin = await adminRepository.findById(req.accountId!);
    if (!admin) {
        sendSuccess(res, { accountId: req.accountId, role: req.role }, "OK");
        return;
    }
    const role = (admin.role?.toLowerCase() ?? req.role);
    sendSuccess(res, { 
        accountId: admin.id, 
        role,
        admin: {
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role,
        }
    }, "OK");
});
 
adminRouter.post("/forgot-password", adminForgotPasswordController.sendOtp);
adminRouter.post("/forgot-password/verify", adminForgotPasswordController.verifyOtp);
adminRouter.post("/forgot-password/create", adminForgotPasswordController.createPassword);

// const invitationLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
// adminRouter.post("/invitations/validate", invitationLimiter, invitationController.validate);
// adminRouter.post("/invitations/accept", invitationLimiter, invitationController.accept);

export { adminRouter };
