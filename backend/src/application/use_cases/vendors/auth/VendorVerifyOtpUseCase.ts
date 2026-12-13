import type { IVendorRepository } from "../../../../domain/repositories/vendors/IVendorRepository";
import type { IVendorCredentialsRepository } from "../../../../domain/repositories/vendors/IVendorCredentialRepository";
import type { IVendorVerifyOtpUseCase } from "../../../interfaces/vendors/IVendorUseCase";
import type { VendorVerifyOtpInputDTO, VendorVerifyOtpOutputDTO } from "../../../dtos/vendors/vendor.dto";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import { ITokenPayload, ITokenService } from "../../../integrations/ITokenService";
import { AppError } from "../../../../utils/errors/AppError";
import { ISessionStore } from "../../../interfaces/ISessionStore";

export class VendorVerifyOtpUseCase implements IVendorVerifyOtpUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds.
    constructor(
        private readonly _vendorRepository: IVendorRepository,
        private readonly _credentialsRepository: IVendorCredentialsRepository,
        private readonly _keyValueService: IKeyValueRepository,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore,
    ){}

    async execute(input: VendorVerifyOtpInputDTO): Promise<VendorVerifyOtpOutputDTO> {
        const { email, otp } = input;

        const cacheKey = `pending:register:vendor:${email}`;

        const cachedData = await this._keyValueService.get(cacheKey);
        if(!cachedData) throw new AppError("Invalid or Expired OTP", 400);

        const pending = JSON.parse(cachedData);
        if(pending.otp !== otp) throw new AppError("Invalid or Expired OTP", 400);

        const existing = await this._vendorRepository.findByEmail(email);
        if(existing) {
            await this._keyValueService.del(cacheKey);
            throw new AppError("An account with this email already exists. Please login.", 409);
        }

        const vendor = await this._vendorRepository.create({
            shopName: pending.shopName,
            ownerName: pending.ownerName,
            email: pending.email,
            phone: pending.phone,
            shopImages: [],
            addresses: [],
            serviceIds: [],
            workingHours: null,
            dailyOrderCapacity: 0,
            currentSubscriptionId: null,
            status: true ,
            verificationStatus: "unsubmitted",
            verificationDocuments: [],
            rejectionReason: null,
            reviewedBy: null,
            reviewedAt: null,
            isFeatured: false,
            ratingSummary: {
                average: 0,
                totalReviews: 0,
                sumOfRatings: 0,
                distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
            },
        });

        await this._credentialsRepository.create({
            vendorId: vendor.id,
            passwordHash: pending.password,
            verifiedAt: new Date(),
        });

        await this._keyValueService.del(cacheKey);

        const payload: ITokenPayload = { accountId: vendor.id, role: "vendor"};
        const accessToken = this._tokenService.signAccessToken(payload);
        const refreshToken = this._tokenService.signRefreshToken(payload);

        await this._sessionStore.saveRefreshToken(refreshToken, payload, this.REFRESH_TOKEN_TTL);

        return {
            vendor: {
                id: vendor.id,
                shopName: vendor.shopName,
                ownerName: vendor.ownerName,
                email: vendor.email,
                phone: vendor.phone,
                logoUrl: vendor.logoUrl ?? "",
            },
            accessToken,
            refreshToken,
        };
    }
}