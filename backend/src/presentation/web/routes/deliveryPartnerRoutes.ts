import { Router, Request, Response } from "express";
import { DeliveryPartnerRepository } from "../../../infrastructure/repository/deliveryPartner/DeliveryPartnerRepository";
import { DeliveryPartnerCredentialsRepository } from "../../../infrastructure/repository/deliveryPartner/DeliveryPartnerCredentialsRepository";
import { PasswordService } from "../../../infrastructure/integrations/password_services";
import { TokenService } from "../../../infrastructure/integrations/TokenService";
import { KeyValueRepository } from "../../../infrastructure/repository/redis/KeyValueRepository";
import { RedisSessionStore } from "../../../infrastructure/integrations/RedisSessionStore";
import { S3StorageService } from "../../../infrastructure/integrations/S3StorageService";
import { sendOtpEmail } from "../../../infrastructure/integrations/otp_service";
import { DeliveryPartnerRegisterUseCase } from "../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerRegisterUseCase";
import { DeliveryPartnerVerifyOtpUseCase } from "../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerVerifyOtpUseCase";
import { DeliveryPartnerLoginUseCase } from "../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerLoginUseCase";
import { CompleteDeliveryPartnerOnboardingUseCase } from "../../../application/use_cases/deliveryPartner/CompleteDeliveryPartnerOnboardingUseCase";
import { DeliveryPartnerAuthController } from "../controllers/deliveryPartner/DeliveryPartnerAuthController";
import { auth } from "../../middlewares/guards";
import { asyncHandlor } from "../../../utils/errors/asyncHandlor";
import { sendSuccess } from "../../../utils/apiResponse";
import { AppError } from "../../../utils/errors/AppError";

const deliveryPartnerRouter = Router();

const partnerRepo = new DeliveryPartnerRepository();
const credentialsRepo = new DeliveryPartnerCredentialsRepository();
const passwordService = new PasswordService();
const tokenService = new TokenService();
const keyValueRepo = new KeyValueRepository();
const sessionStore = new RedisSessionStore();
const storageService = new S3StorageService();

const controller = new DeliveryPartnerAuthController(
    new DeliveryPartnerRegisterUseCase(partnerRepo, passwordService, keyValueRepo, sendOtpEmail),
    new DeliveryPartnerVerifyOtpUseCase(partnerRepo, credentialsRepo, keyValueRepo, tokenService, sessionStore),
    new DeliveryPartnerLoginUseCase(partnerRepo, credentialsRepo, passwordService, tokenService, sessionStore),
    new CompleteDeliveryPartnerOnboardingUseCase(partnerRepo)
);

deliveryPartnerRouter.post("/register", controller.register);
deliveryPartnerRouter.post("/verify-otp", controller.verifyOtp);
deliveryPartnerRouter.post("/login", controller.login);
deliveryPartnerRouter.post("/onboarding", auth(["delivery_partner"]), controller.completeOnboarding);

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

export default deliveryPartnerRouter;