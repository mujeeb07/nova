import { Request, Response } from "express";
import { DeliveryPartnerRegisterUseCase } from "../../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerRegisterUseCase";
import { DeliveryPartnerVerifyOtpUseCase } from "../../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerVerifyOtpUseCase";
import { DeliveryPartnerLoginUseCase } from "../../../../application/use_cases/deliveryPartner/auth/DeliveryPartnerLoginUseCase";
import { CompleteDeliveryPartnerOnboardingUseCase } from "../../../../application/use_cases/deliveryPartner/CompleteDeliveryPartnerOnboardingUseCase";
import { asyncHandlor } from "../../../../utils/errors/asyncHandlor";
import { sendSuccess } from "../../../../utils/apiResponse";
import { COOKIE_CONFIG } from "../../../../config/cookie_config";
import { AppError } from "../../../../utils/errors/AppError";

export class DeliveryPartnerAuthController {
    constructor(
        private readonly _registerUseCase: DeliveryPartnerRegisterUseCase,
        private readonly _verifyOtpUseCase: DeliveryPartnerVerifyOtpUseCase,
        private readonly _loginUseCase: DeliveryPartnerLoginUseCase,
        private readonly _onboardingUseCase: CompleteDeliveryPartnerOnboardingUseCase
    ) {}

    private setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
        res.cookie("accessToken", accessToken, {
            httpOnly: COOKIE_CONFIG.HTTP_ONLY,
            secure: COOKIE_CONFIG.SECURE,
            sameSite: COOKIE_CONFIG.SAME_SITE,
            maxAge: COOKIE_CONFIG.ACCESS_TOKEN_MAX_AGE,
            path: COOKIE_CONFIG.PATH,
        });
        res.cookie("refreshToken", refreshToken, {
            httpOnly: COOKIE_CONFIG.HTTP_ONLY,
            secure: COOKIE_CONFIG.SECURE,
            sameSite: COOKIE_CONFIG.SAME_SITE,
            maxAge: COOKIE_CONFIG.REFRESH_TOKEN_MAX_AGE,
            path: COOKIE_CONFIG.PATH,
        });
    }

    register = asyncHandlor(async (req: Request, res: Response) => {
        const result = await this._registerUseCase.execute(req.body);
        sendSuccess(res, result, "OTP sent to email", 201);
    });

    verifyOtp = asyncHandlor(async (req: Request, res: Response) => {
        const result = await this._verifyOtpUseCase.execute(req.body);
        this.setAuthCookies(res, result.accessToken, result.refreshToken);
        sendSuccess(res, result, "Account verified successfully");
    });

    login = asyncHandlor(async (req: Request, res: Response) => {
        const result = await this._loginUseCase.execute(req.body);
        this.setAuthCookies(res, result.accessToken, result.refreshToken);
        sendSuccess(res, result, "Login successful");
    });

    completeOnboarding = asyncHandlor(async (req: Request, res: Response) => {
        const deliveryPartnerId = req.accountId;
        if (!deliveryPartnerId) throw new AppError("Unauthorized", 401);

        const result = await this._onboardingUseCase.execute({
            ...req.body,
            deliveryPartnerId,
        });
        sendSuccess(res, result, "Application submitted for verification");
    });
}