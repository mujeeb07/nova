import { Router, Request, Response } from "express";
import { DeliveryPartnerRepository } from "../../../infrastructure/repository/deliveryPartner/DeliveryPartnerRepository";
import { DeliveryPartnerCredentialsRepository } from "../../../infrastructure/repository/deliveryPartner/DeliveryPartnerCredentialsRepository";
import { PasswordService } from "../../../infrastructure/integrations/password_services";
import { TokenService } from "../../../infrastructure/integrations/TokenService";
import { KeyValueRepository } from "../../../infrastructure/repository/redis/KeyValueRepository";
import { RedisSessionStore } from "../../../infrastructure/integrations/RedisSessionStore";
import { S3StorageService } from "../../../infrastructure/integrations/S3StorageService";
import { DeliveryPartnerRegisterUseCase } from "../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerRegisterUseCase";
import { DeliveryPartnerVerifyOtpUseCase } from "../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerVerifyOtpUseCase";
import { DeliveryPartnerLoginUseCase } from "../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerLoginUseCase";
import { ResendRegisterOtpUseCase } from "../../../application/use_cases/shared/auth/ResendRegisterOtpUseCase";
import { CompleteDeliveryPartnerOnboardingUseCase } from "../../../application/use_cases/deliveryPartner/CompleteDeliveryPartnerOnboardingUseCase";
import { DeliveryPartnerAuthController } from "../controllers/deliveryPartner/AuthController";
import { auth } from "../../middlewares/guards";
import { asyncHandlor } from "../../../utils/errors/asyncHandlor";
import { sendSuccess } from "../../../utils/apiResponse";
import { AppError } from "../../../utils/errors/AppError";
import { validateBody } from "../../middlewares/validateRequest";
import { deliveryPartnerOnboardingSchema, deliveryPartnerRegisterSchema, resendOtpSchema } from "../../validators/deliveryPartner.schema";
import { createNewPasswordSchema, deliveryPartnerLoginSchema, emailOnlySchema, verifyOtpSchema } from "../../validators/auth.schema";
import { ForgotPasswordController } from "../controllers/shared/ForgotPasswordController";
import { ForgotPasswordUseCase } from "../../../application/use_cases/shared/auth/ForgotPasswordUseCase";
import { VerifyForgotPasswordOtpUseCase } from "../../../application/use_cases/shared/auth/VerifyForgotPasswordOtpUseCase";
import { CreateNewPasswordUseCase } from "../../../application/use_cases/shared/auth/CreateNewPasswordUseCase";

const deliveryPartnerRouter = Router();

const partnerRepo = new DeliveryPartnerRepository();
const credentialsRepo = new DeliveryPartnerCredentialsRepository();
const passwordService = new PasswordService();
const tokenService = new TokenService();
const keyValueRepo = new KeyValueRepository();
const sessionStore = new RedisSessionStore();
const storageService = new S3StorageService();

const registerUseCase = new DeliveryPartnerRegisterUseCase(
    partnerRepo,
    passwordService,
    keyValueRepo
);

const verifyOtpUseCase = new DeliveryPartnerVerifyOtpUseCase(
    partnerRepo,
    credentialsRepo,
    keyValueRepo,
    tokenService,
    sessionStore
);

const loginUseCase = new DeliveryPartnerLoginUseCase(
    partnerRepo, 
    credentialsRepo, 
    passwordService, 
    tokenService, 
    sessionStore
);

const onboardingUseCase = new CompleteDeliveryPartnerOnboardingUseCase(partnerRepo)

// controllers
const authcontroller = new DeliveryPartnerAuthController(
    registerUseCase, 
    verifyOtpUseCase,
    loginUseCase, 
    onboardingUseCase
);


deliveryPartnerRouter.post("/register", validateBody(deliveryPartnerRegisterSchema), authcontroller.register);
deliveryPartnerRouter.post("/verify-otp", validateBody(verifyOtpSchema), authcontroller.verifyOtp);
deliveryPartnerRouter.post("/resend-otp", validateBody(resendOtpSchema),asyncHandlor(async (req: Request, res: Response) => {
        const result = await resendOtpUseCase.execute(req.body.email);
        sendSuccess(res, result, "OTP resent successfully");
    })
);
deliveryPartnerRouter.post("/login", validateBody(deliveryPartnerLoginSchema), authcontroller.login);


// forgot password.
const PREFIX = "forgot:partner";
const deliveryForgotPasswordController = new ForgotPasswordController(
    new ForgotPasswordUseCase(partnerRepo, keyValueRepo, PREFIX),
    new VerifyForgotPasswordOtpUseCase(keyValueRepo, PREFIX),
    new CreateNewPasswordUseCase(partnerRepo, keyValueRepo, passwordService, PREFIX)
)

deliveryPartnerRouter.post("/forgot-password", validateBody(emailOnlySchema), deliveryForgotPasswordController.sendOtp);
deliveryPartnerRouter.post("/forgot-password/verify", validateBody(verifyOtpSchema), deliveryForgotPasswordController.sendOtp);
deliveryPartnerRouter.post("/forgot-password/create", validateBody(createNewPasswordSchema), deliveryForgotPasswordController.sendOtp);

deliveryPartnerRouter.post(
    "/onboarding", 
    auth(["delivery_partner"]), 
    validateBody(deliveryPartnerOnboardingSchema), 
    authcontroller.completeOnboarding
);

// S3 Presigned URL for National ID, Driving License, RC Doc & Profile Photo
deliveryPartnerRouter.post(
    "/upload-url",
    auth(["delivery_partner"]),
    asyncHandlor(async (req: Request, res: Response) => {
        const { fileName, contentType } = req.body;
        if (!fileName || !contentType) {
            throw new AppError("fileName and contentType are required", 400);
        }
        const result = await storageService.generatePresignedUploadUrl({
            folder: `delivery-partners/${req.accountId}`,
            fileName,
            contentType,
        });
        sendSuccess(res, result, "Presigned URL generated");
    })
);





const resendOtpUseCase = new ResendRegisterOtpUseCase(
    keyValueRepo,
    "pending:register:delivery_partner"
);

export default deliveryPartnerRouter;