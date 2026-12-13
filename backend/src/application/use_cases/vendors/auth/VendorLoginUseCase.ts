import type { IVendorRepository } from "../../../../domain/repositories/vendors/IVendorRepository";
import type { IVendorCredentialsRepository } from "../../../../domain/repositories/vendors/IVendorCredentialRepository";
import type { IVendorLoginUseCase } from "../../../interfaces/vendors/IVendorUseCase";
import type { VendorLoginInputDTO, VendorLoginOutputDTO } from "../../../dtos/vendors/vendor.dto";
import type { PasswordService } from "../../../../infrastructure/integrations/password_services";
import type { ITokenPayload, ITokenService } from "../../../integrations/ITokenService";
import { AppError } from "../../../../utils/errors/AppError";
import { ISessionStore } from "../../../interfaces/ISessionStore";


export class VendorLoginUseCase implements IVendorLoginUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days.
    constructor(
        private readonly _vendorRepository: IVendorRepository,
        private readonly _credentialsRepository: IVendorCredentialsRepository,
        private readonly _passwordService: PasswordService,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore,
    ) {}

    async execute(input: VendorLoginInputDTO): Promise<VendorLoginOutputDTO> {
        const { email, password } = input;

        if(!email || !password) throw new AppError("Mail and Password are required", 400)

        const vendor = await this._vendorRepository.findByEmail(email);
        if(!vendor) throw new AppError("Invalid email or password", 401);

        const credentials = await this._credentialsRepository.findByVendorId(vendor.id);
        if(!credentials) throw new AppError("Invalid email or password", 401);

        const isMatch = await this._passwordService.compare(password, credentials.passwordHash);
        if(!isMatch) throw new AppError("Invalid email or password", 401);

        if(!vendor.status) {
            throw new AppError("Your account has been suspended. Contact support.", 401);
        }

        const payload: ITokenPayload = { accountId: vendor.id, role: "vendor" };
        const accessToken = this._tokenService.signAccessToken(payload);
        const refreshToken = this._tokenService.signRefreshToken(payload);

        // save refresh-token to redis.
        await this._sessionStore.saveRefreshToken(refreshToken, payload, this.REFRESH_TOKEN_TTL)

        return {
            vendor: {
                id: vendor.id,
                shopName: vendor.shopName,
                ownerName: vendor.ownerName,
                email: vendor.email,
                phone: vendor.phone,
                logoUrl: vendor.logoUrl ?? "",
            },
            status: vendor.status,
            verificationStatus: vendor.verificationStatus,
            accessToken,
            refreshToken
        };
    }
}