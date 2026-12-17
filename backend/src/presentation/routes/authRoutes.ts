import { Router, Request, Response } from "express";
import { asyncHandlor } from "../../utils/errors/asyncHandlor";
import { COOKIE_CONFIG } from "../../config/cookie_config";
import { TokenService } from "../../infrastructure/integrations/TokenService";
import { RedisSessionStore } from "../../infrastructure/integrations/RedisSessionStore";
import { RefreshTokenUseCase } from "../../application/use_cases/shared/auth/RefreshTokenUseCase";
import { LogoutUseCase } from "../../application/use_cases/LogoutUseCase";
import { sendSuccess } from "../../utils/apiResponse";

import { auth } from "../middlewares/guards";
import { UserRepository } from "../../infrastructure/repository/users/UserRepository";
import { AdminRepository } from "../../infrastructure/repository/admin/AdminRepository";
import { VendorRepository } from "../../infrastructure/repository/vendors/VendorRepository";
import { DeliveryPartnerRepository } from "../../infrastructure/repository/deliveryPartner/DeliveryPartnerRepository";

const authRouter = Router();

const tokenService = new TokenService();
const sessionStore = new RedisSessionStore();
const refreshTokenUseCase = new RefreshTokenUseCase(tokenService, sessionStore);
const logoutUseCase = new LogoutUseCase(sessionStore);

const userRepository = new UserRepository();
const adminRepository = new AdminRepository();
const vendorRepository = new VendorRepository();
const deliveryPartnerRepository = new DeliveryPartnerRepository();

authRouter.get("/me", auth(), asyncHandlor(async (req: Request, res: Response) => {
    const accountId = req.accountId!;
    const role = (req.role ?? "user").toLocaleLowerCase();

    if (role === "vendor") {
        const vendor = await vendorRepository.findById(accountId);
        if (!vendor) {
            sendSuccess(res, { accountId, role }, "OK");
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
        return;
    }

    if (role === "admin") {
        const admin = await adminRepository.findById(accountId);
        if (!admin) {
            sendSuccess(res, { accountId, role }, "OK");
            return;
        }
        const resolvedRole = (admin.role?.toLowerCase() ?? role);
        sendSuccess(res, {
            accountId: admin.id,
            role: resolvedRole,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: resolvedRole,
            },
        }, "OK");
        return;
    }

    if (role === "delivery_partner") {
        const partner = await deliveryPartnerRepository.findById(accountId);
        if (!partner) {
            sendSuccess(res, { accountId, role: "delivery_partner" }, "OK");
            return;
        }
        sendSuccess(res, {
            accountId: partner.id,
            role: "delivery_partner",
            deliveryPartner: {
                id: partner.id,
                applicationId: partner.applicationId,
                firstName: partner.firstName,
                lastName: partner.lastName,
                name: `${partner.firstName} ${partner.lastName}`.trim(),
                email: partner.email,
                phone: partner.phone,
                profileImage: partner.profileImage ?? "",
                verificationStatus: partner.verificationStatus,
                verification: partner.verification,
                vehicle: partner.vehicle ?? null,
                submittedAt: partner.verification?.submittedAt ?? partner.updatedAt,
            },
        }, "OK");
        return;
    }

    // Default: user
    const user = await userRepository.findById(accountId);
    if (!user) {
        sendSuccess(res, { accountId, role: "user" }, "OK");
        return;
    }
    sendSuccess(res, {
        accountId: user.id,
        role: "user",
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            profileImage: user.profileImage ?? "",
        },
    }, "OK");

}));

authRouter.post("/refresh", asyncHandlor(async (req: Request, res: Response) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    const { accessToken, refreshToken } = await refreshTokenUseCase.execute(incomingRefreshToken);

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

    sendSuccess(res, { accessToken, refreshToken }, "Token refreshed");
}));

// POST /api/v1/auth/logout (Single shared logout for User, Vendor, Delivery Partner, Admin, Super Admin!)
authRouter.post("/logout", asyncHandlor(async (req: Request, res: Response) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    await logoutUseCase.execute(incomingRefreshToken);

    const clearOptions = {
        httpOnly: COOKIE_CONFIG.HTTP_ONLY,
        secure: COOKIE_CONFIG.SECURE,
        sameSite: COOKIE_CONFIG.SAME_SITE,
        path: COOKIE_CONFIG.PATH,
    };

    res.clearCookie("accessToken", clearOptions);
    res.clearCookie("refreshToken", clearOptions);

    sendSuccess(res, null, "Logged out successfully");
}));

export default authRouter;