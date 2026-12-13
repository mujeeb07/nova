import type { IAdminRepository } from "../../../../domain/repositories/admin/IAdminRepository";
import type { IPasswordService } from "../../../integrations/IPasswordService";
import type { ITokenService } from "../../../integrations/ITokenService";
import type { IAdminLoginUseCase } from "../../../interfaces/admin/IAdminUseCase";
import type { AdminLoginInputDTO, AdminLoginOutputDTO } from "../../../dtos/admin/admin.dto";
import { AppError } from "../../../../utils/errors/AppError";
import { ISessionStore } from "../../../interfaces/ISessionStore";

export class AdminLoginUseCase implements IAdminLoginUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60;
    constructor(
        private readonly _adminRepository: IAdminRepository,
        private readonly _passwordService: IPasswordService,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore
    ) {}

    async execute(input: AdminLoginInputDTO): Promise<AdminLoginOutputDTO> {

        const admin = await this._adminRepository.findByEmail(input.email);

        if (!admin) throw new AppError("Invalid Email or password", 400);

        const isPasswordValid = await this._passwordService.compare(input.password, admin.passwordHash);

        if (!isPasswordValid) throw new AppError("Invalid Email or password", 400);

        await this._adminRepository.update(admin.id, { lastLoginAt: new Date()} );

        
        const payload = { accountId: admin.id, role: admin.role };
        const accessToken = this._tokenService.signAccessToken(payload);
        const refreshToken = this._tokenService.signRefreshToken(payload);

        // Store refreshToken in Redis
        await this._sessionStore.saveRefreshToken(refreshToken, payload, this.REFRESH_TOKEN_TTL);

        // Strip passwordHash before returning
        const { passwordHash, ...safeAdmin } = admin;

        return { accessToken, refreshToken, admin: safeAdmin };
    }
}