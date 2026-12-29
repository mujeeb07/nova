import { Request, Response, Router } from "express";
import { AuthController } from "../controllers/admin/AdminController";
import { AdminRepository } from "../../../infrastructure/repository/admin/AdminRepository";
import { AdminLoginUseCase } from "../../../application/use_cases/admin/auth/AdminLoginUseCase";
import { PasswordService } from "../../../infrastructure/integrations/password_services";
import { TokenService } from "../../../infrastructure/integrations/TokenService";
import { ForgotPasswordController } from "../controllers/shared/ForgotPasswordController";
import { ForgotPasswordUseCase } from "../../../application/use_cases/shared/auth/ForgotPasswordUseCase";
import { KeyValueRepository } from "../../../infrastructure/repository/redis/KeyValueRepository";
import { VerifyForgotPasswordOtpUseCase } from "../../../application/use_cases/shared/auth/VerifyForgotPasswordOtpUseCase";
import { CreateNewPasswordUseCase } from "../../../application/use_cases/shared/auth/CreateNewPasswordUseCase";
import { sendSuccess } from "../../../utils/apiResponse";
import { auth } from "../../middlewares/guards";
import { RedisSessionStore } from "../../../infrastructure/integrations/RedisSessionStore";
import { validateBody } from "../../middlewares/validateRequest";
import { createNewPasswordSchema, emailLoginSchema, emailOnlySchema, verifyOtpSchema } from "../../validators/auth.schema";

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
    new ForgotPasswordUseCase(adminRepository, keyValueRepository, PREFIX),
    new VerifyForgotPasswordOtpUseCase(keyValueRepository, PREFIX),
    new CreateNewPasswordUseCase(adminRepository, keyValueRepository, passworService, PREFIX)
);

adminRouter.post("/login", validateBody(emailLoginSchema), adminController.login);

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
 
adminRouter.post("/forgot-password", validateBody(emailOnlySchema), adminForgotPasswordController.sendOtp);
adminRouter.post("/forgot-password/verify", validateBody(verifyOtpSchema), adminForgotPasswordController.verifyOtp);
adminRouter.post("/forgot-password/create", validateBody(createNewPasswordSchema), adminForgotPasswordController.createPassword);

export { adminRouter };
