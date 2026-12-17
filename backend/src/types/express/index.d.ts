import { AccountRole } from "../../application/integrations/ITokenService";

declare global {
    namespace Express {
        interface Request {
            accountId?: string;
            role?: string;
        }
    }
}

export {};