import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import type { IDeliveryPartnerCredentialsRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerCredentialsRepository";
import type { IPasswordService } from "../../../integrations/IPasswordService";
import type { ITokenPayload, ITokenService } from "../../../integrations/ITokenService";
import type { ISessionStore } from "../../../interfaces/ISessionStore";
import type {
    DeliveryPartnerAuthOutputDTO,
    DeliveryPartnerLoginInputDTO,
} from "../../../dtos/delivery_partner/deliveryPartner.dto";
import { AppError } from "../../../../utils/errors/AppError";

export class DeliveryPartnerLoginUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60;

    constructor(
        private readonly _partnerRepo: IDeliveryPartnerRepository,
        private readonly _credentialsRepo: IDeliveryPartnerCredentialsRepository,
        private readonly _passwordService: IPasswordService,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore
    ) {}

    async execute(input: DeliveryPartnerLoginInputDTO): Promise<DeliveryPartnerAuthOutputDTO> {
        const identifier = input.email.trim();
        const partner = identifier.includes("@")
            ? await this._partnerRepo.findByEmail(identifier)
            : await this._partnerRepo.findByPhone(identifier);

        if (!partner) throw new AppError("Invalid credentials", 401);

        const credentials = await this._credentialsRepo.findByPartnerId(partner.id);
        if (!credentials) throw new AppError("Invalid credentials", 401);

        const isMatch = await this._passwordService.compare(
            input.password,
            credentials.passwordHash
        );
        if (!isMatch) throw new AppError("Invalid credentials", 401);

        if (partner.status === "suspended") {
            throw new AppError("Your account has been suspended. Contact support.", 403);
        }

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