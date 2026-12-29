import { Request, Response, Router } from "express";
import { AuthController } from "../controllers/users/AuthController";
import { UserRepository } from "../../../infrastructure/repository/users/UserRepository";
import { PasswordService } from "../../../infrastructure/integrations/password_services";
import { KeyValueRepository } from "../../../infrastructure/repository/redis/KeyValueRepository";

import { UserRegisterUseCase } from "../../../application/use_cases/users/auth/RegisterUseCase";
import { LoginUserUseCase } from "../../../application/use_cases/users/auth/LoginUseCase";
import { UserVerifyOtpUseCase } from "../../../application/use_cases/users/auth/UserVerifyOTPUseCase";

import { ForgotPasswordController } from "../controllers/shared/ForgotPasswordController";
import { ForgotPasswordUseCase } from "../../../application/use_cases/shared/auth/ForgotPasswordUseCase";
import { VerifyForgotPasswordOtpUseCase } from "../../../application/use_cases/shared/auth/VerifyForgotPasswordOtpUseCase";
import { CreateNewPasswordUseCase } from "../../../application/use_cases/shared/auth/CreateNewPasswordUseCase";
import { UserGoogleLoginUseCase } from "../../../application/use_cases/users/auth/UserGoogleLoginUseCase";
import { GoogleAuthService } from "../../../infrastructure/integrations/GoogleAuthService";
import { TokenService } from "../../../infrastructure/integrations/TokenService";
import { RedisSessionStore } from "../../../infrastructure/integrations/RedisSessionStore";
import { auth } from "../../middlewares/guards";
import { sendSuccess } from "../../../utils/apiResponse";
import { ResendRegisterOtpUseCase } from "../../../application/use_cases/shared/auth/ResendRegisterOtpUseCase";
import { asyncHandlor } from "../../../utils/errors/asyncHandlor";
import { validateBody } from "../../middlewares/validateRequest";
import { userGoogleLoginSchema, userRegisterSchema } from "../../validators/user.schema";
import { createNewPasswordSchema, emailLoginSchema, emailOnlySchema, verifyOtpSchema } from "../../validators/auth.schema";

const userRouter = Router();

const userRepository = new UserRepository();
const passwordService = new PasswordService();
const keyValueRepository = new KeyValueRepository();
const googleAuthService = new GoogleAuthService();
const tokenService = new TokenService();
const sessionStore = new RedisSessionStore();

const userRegisterUseCase = new UserRegisterUseCase(userRepository, passwordService, keyValueRepository);
const userLoginUseCase = new LoginUserUseCase(userRepository, passwordService, tokenService, sessionStore);
const userVerifyOTPUseCase = new UserVerifyOtpUseCase(userRepository, keyValueRepository);
const userGoogleLoginUseCase = new UserGoogleLoginUseCase(userRepository, googleAuthService, tokenService, sessionStore);
const userResendRegisterOtpUseCase = new ResendRegisterOtpUseCase(keyValueRepository, "otp:register:user");

const userController = new AuthController(
    userRegisterUseCase, 
    userLoginUseCase, 
    userVerifyOTPUseCase,
    userGoogleLoginUseCase
);

// forgot-password.
const PREFIX = "forgot:user";
const userForgotPasswordController = new ForgotPasswordController(
    new ForgotPasswordUseCase(userRepository, keyValueRepository, PREFIX),
    new VerifyForgotPasswordOtpUseCase(keyValueRepository, PREFIX),
    new CreateNewPasswordUseCase(userRepository, keyValueRepository, passwordService, PREFIX)
);

userRouter.post("/register", validateBody(userRegisterSchema), userController.register);
userRouter.post("/verify-otp", validateBody(verifyOtpSchema), userController.verify);
userRouter.post("/resend-otp", validateBody(emailOnlySchema), asyncHandlor(async (req: Request, res: Response) => {
        const result = await userResendRegisterOtpUseCase.execute(req.body.email);
        sendSuccess(res, result, "OTP resent successfully");
}));
userRouter.post("/login", validateBody(emailLoginSchema), userController.login);
userRouter.post("/google", validateBody(userGoogleLoginSchema), userController.googleLogin);
userRouter.post("/forgot-password", validateBody(emailOnlySchema), userForgotPasswordController.sendOtp);
userRouter.post("/forgot-password/verify", validateBody(verifyOtpSchema), userForgotPasswordController.verifyOtp);
userRouter.post("/forgot-password/create", validateBody(createNewPasswordSchema), userForgotPasswordController.createPassword);

userRouter.get("/me", auth(["user"]), async (req: Request, res: Response) => {
    const user = await userRepository.findById(req.accountId!);
    if (!user) {
        sendSuccess(res, { accountId: req.accountId, role: req.role }, "OK");
        return;
    }
    sendSuccess(res, {
        accountId: user.id,
        role: "user",
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            profileImage: user.profileImage ?? "",
        },
    }, "OK");
});

export default userRouter;
