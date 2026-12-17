import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import type { IDeliveryPartnerCredentialsRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerCredentialsRepository";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import type { ITokenPayload, ITokenService } from "../../../integrations/ITokenService";
import type { ISessionStore } from "../../../interfaces/ISessionStore";
import type {
    DeliveryPartnerAuthOutputDTO,
    DeliveryPartnerVerifyOtpInputDTO,
} from "../../../dtos/delivery_partner/deliveryPartner.dto";
import { AppError } from "../../../../utils/errors/AppError";

export class DeliveryPartnerVerifyOtpUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60;

    constructor(
        private readonly _partnerRepo: IDeliveryPartnerRepository,
        private readonly _credentialsRepo: IDeliveryPartnerCredentialsRepository,
        private readonly _keyValueRepo: IKeyValueRepository,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore
    ) {}

    async execute(input: DeliveryPartnerVerifyOtpInputDTO): Promise<DeliveryPartnerAuthOutputDTO> {
        const email = input.email.toLowerCase().trim();
        const cacheKey = `pending:register:delivery_partner:${email}`;

        const raw = await this._keyValueRepo.get(cacheKey);
        if (!raw) throw new AppError("Invalid or expired OTP", 400);

        const pending = JSON.parse(raw);
        if (pending.otp !== input.otp) throw new AppError("Invalid or expired OTP", 400);

        const partner = await this._partnerRepo.create({
            firstName: pending.firstName,
            lastName: pending.lastName,
            dob: new Date(pending.dob),
            email: pending.email,
            countryCode: pending.countryCode,
            phone: pending.phone,
            isPhoneVerified: false,
            profileImage: "",
            vehicle: null,
            documents: null,
            verificationStatus: "unsubmitted",
            verification: {
                isVerified: false,
                sections: {
                    personalInfo: "pending",
                    contactInfo: "pending",
                    vehicleInfo: "pending",
                    vehicleDocument: "pending",
                },
            },
            currentLocation: { type: "Point", coordinates: [0, 0] },
            availabilityStatus: "offline",
            commissionRate: 2.0,
            rating: 0,
            totalDeliveries: 0,
            bankDetails: null,
            status: "pending",
        });

        await this._credentialsRepo.create({
            deliveryPartnerId: partner.id,
            passwordHash: pending.passwordHash,
            verifiedAt: new Date(),
        });

        await this._keyValueRepo.del(cacheKey);

        const payload: ITokenPayload = { accountId: partner.id, role: "delivery_partner" };
        const accessToken = this._tokenService.signAccessToken(payload);
        const refreshToken = this._tokenService.signRefreshToken(payload);

        await this._sessionStore.saveRefreshToken(refreshToken, payload, this.REFRESH_TOKEN_TTL);

        return {
            accessToken,
            refreshToken,
            deliveryPartner: {
                id: partner.id,
                applicationId: partner.applicationId,
                firstName: partner.firstName,
                lastName: partner.lastName,
                name: `${partner.firstName} ${partner.lastName}`.trim(),
                email: partner.email,
                phone: partner.phone,
                profileImage: partner.profileImage,
                verificationStatus: partner.verificationStatus,
                verification: partner.verification,
                vehicle: partner.vehicle,
            },
        };
    }
}