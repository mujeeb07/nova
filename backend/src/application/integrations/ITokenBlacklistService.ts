export interface ITokenBlacklistService {
    blacklist(token: string): Promise<void>;
    isBlacklisted(token: string): Promise<boolean>;
}