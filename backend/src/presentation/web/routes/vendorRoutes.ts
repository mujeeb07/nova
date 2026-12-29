import { Request, Response, Router } from "express";
import { AuthController } from "../controllers/vendor/AuthController";
import { VendorOnboardingController } from "../controllers/vendor/VendorOnboardingController";
import { VendorRepository } from "../../../infrastructure/repository/vendors/VendorRepository";
import { VendorPayoutAccountRepository } from "../../../infrastructure/repository/vendors/VendorPayoutAccountRepository";
import { VendorCredentialsRepository } from "../../../infrastructure/repository/vendorCredentials/VendorCredentialsRrepository";
import { PasswordService } from "../../../infrastructure/integrations/password_services";
import { KeyValueRepository } from "../../../infrastructure/repository/redis/KeyValueRepository";
import { TokenService } from "../../../infrastructure/integrations/TokenService";

import { VendorLoginUseCase } from "../../../application/use_cases/vendors/auth/VendorLoginUseCase";
import { VendorRegisterUseCase } from "../../../application/use_cases/vendors/auth/VendorRegisterUseCase";
import { VendorVerifyOtpUseCase } from "../../../application/use_cases/vendors/auth/VendorVerifyOtpUseCase";
import { VendorCompleteOnboardingUseCase } from "../../../application/use_cases/vendors/VendorCompleteOnboardingUseCase";
import { ForgotPasswordUseCase } from "../../../application/use_cases/shared/auth/ForgotPasswordUseCase";
import { VerifyForgotPasswordOtpUseCase } from "../../../application/use_cases/shared/auth/VerifyForgotPasswordOtpUseCase";
import { CreateNewPasswordUseCase } from "../../../application/use_cases/shared/auth/CreateNewPasswordUseCase";
import { ForgotPasswordController } from "../controllers/shared/ForgotPasswordController";
import { RedisSessionStore } from "../../../infrastructure/integrations/RedisSessionStore";

import { auth } from "../../middlewares/guards";
import { sendSuccess } from "../../../utils/apiResponse";
import { ServiceRepository } from "../../../infrastructure/repository/services/ServiceRepository";

import { S3StorageService } from "../../../infrastructure/integrations/S3StorageService";
import { asyncHandlor } from "../../../utils/errors/asyncHandlor";
import { AppError } from "../../../utils/errors/AppError";
import { ResendRegisterOtpUseCase } from "../../../application/use_cases/shared/auth/ResendRegisterOtpUseCase";
import { vendorOnboardingSchema, vendorRegisterSchema } from "../../validators/vendor.schema";
import { validateBody } from "../../middlewares/validateRequest";
import { createNewPasswordSchema, emailLoginSchema, emailOnlySchema, verifyOtpSchema } from "../../validators/auth.schema";

const vendorRouter = Router();

const DEFAULT_COMMISSION_RATE = 0.15;

// repositories & services.
const vendorRepository = new VendorRepository();
const vendorCredentialsRepository = new VendorCredentialsRepository();
const serviceRepository = new ServiceRepository();
const vendorPayoutRepository = new VendorPayoutAccountRepository();
const passwordService = new PasswordService();
const keyValueService = new KeyValueRepository();
const tokenService = new TokenService();
const sessionStore = new RedisSessionStore();
const storageService = new S3StorageService();


// login.
const loginUseCase = new VendorLoginUseCase(
    vendorRepository,
    vendorCredentialsRepository,
    passwordService,
    tokenService,
    sessionStore
);

// register.
const registerUseCase = new VendorRegisterUseCase(
    vendorRepository,
    passwordService,
    keyValueService
);

// verify-otp.
const verifyOtpUseCase = new VendorVerifyOtpUseCase(
    vendorRepository,
    vendorCredentialsRepository,
    keyValueService,
    tokenService,
    sessionStore
);

// forgot-password.
const PREFIX = "forgot:vendor";
const vendorForgotPasswordController = new ForgotPasswordController(
    new ForgotPasswordUseCase(vendorCredentialsRepository, keyValueService, PREFIX),
    new VerifyForgotPasswordOtpUseCase(keyValueService, PREFIX),
    new CreateNewPasswordUseCase(vendorCredentialsRepository, keyValueService, passwordService, PREFIX)
);

// onboarding (store setup).
const completeOnboardingUseCase = new VendorCompleteOnboardingUseCase(
    vendorRepository,
    vendorPayoutRepository,
    serviceRepository,
    DEFAULT_COMMISSION_RATE
);

// resend register otp.
const vendorResendRegisterOtpUseCase = new ResendRegisterOtpUseCase(keyValueService, "otp:register:vendor")

// controllers.
const authController = new AuthController(loginUseCase, registerUseCase, verifyOtpUseCase);
const vendorOnboardingController = new VendorOnboardingController(completeOnboardingUseCase);

// auth routes.
vendorRouter.post("/register", validateBody(vendorRegisterSchema), authController.register);
vendorRouter.post("/verify-otp", validateBody(verifyOtpSchema), authController.verifyOtp);
vendorRouter.post("/resend-otp", validateBody(emailOnlySchema), asyncHandlor(async (req:Request, res: Response) => {
    const result = await vendorResendRegisterOtpUseCase.execute(req.body.email);
    sendSuccess(res, result, "OTP resend successfully")
}));
vendorRouter.post("/login", validateBody(emailLoginSchema), authController.login);

vendorRouter.post("/forgot-password", validateBody(emailOnlySchema), vendorForgotPasswordController.sendOtp);
vendorRouter.post("/forgot-password/verify", validateBody(verifyOtpSchema), vendorForgotPasswordController.verifyOtp);
vendorRouter.post("/forgot-password/create", validateBody(createNewPasswordSchema), vendorForgotPasswordController.createPassword);


// onboarding route (protected).
vendorRouter.post("/onboarding", auth(["vendor"]), validateBody(vendorOnboardingSchema), vendorOnboardingController.complete);

vendorRouter.post("/upload-url", auth(['vendor']), asyncHandlor(async (req: Request, res: Response) => {
    const { fileName, contentType, folder = "vendors/onboarding" } = req.body;
        if (!fileName || !contentType) {
            throw new AppError("fileName and contentType are required", 400);
        }

        const result = await storageService.generatePresignedUploadUrl({
            folder: `${folder}/${req.accountId}`,
            fileName,
            contentType,
        });

        sendSuccess(res, result, "Presigned URL generated");
}))

vendorRouter.get("/me", auth(["vendor"]), async (req: Request, res: Response) => {
    const vendor = await vendorRepository.findById(req.accountId!);
    if (!vendor) {
        sendSuccess(res, { accountId: req.accountId, role: req.role }, "OK");
        return;
    }
    sendSuccess(res, {
        accountId: vendor.id,
        role: "vendor",
        vendor: {
            id: vendor.id,
            shopName: vendor.shopName,
            ownerName: vendor.ownerName,
            email: vendor.email,
            phone: vendor.phone,
            logoUrl: vendor.logoUrl ?? "",
            verificationStatus: vendor.verificationStatus,
            rejectionReason: vendor.rejectionReason ?? null,
            submittedAt: vendor.updatedAt,
        },
    }, "OK");
});

export default vendorRouter;
