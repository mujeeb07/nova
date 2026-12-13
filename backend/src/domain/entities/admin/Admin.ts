import { AppError } from "../../../utils/errors/AppError";

export interface AdminProps {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: string;
    status: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export class Admin {
    private constructor(private props: AdminProps) {};
    static create(input: {
        id: string; 
        name: string; 
        email: string; 
        passwordHash: string;
        role: string;  
        now?: Date; }): Admin {
            const now = input.now ?? new Date();
            if (!input.name.trim()) throw new AppError("Name is required", 400);
            if (!input.email.includes("@")) throw new AppError("Invalid email",400);

            return new Admin({
                id: input.id,
                name: input.name.trim(),
                email: input.email.toLowerCase(),
                passwordHash: input.passwordHash,
                role: input.role,
                status: false,
                lastLoginAt: null,
                createdAt: now,
                updatedAt: now,
            });
    }

    // ---- Queries ----
    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get email() { return this.props.email; }
    get passwordHash() { return this.props.passwordHash; }
    get role() { return this.props.role; }
    get status() { return this.props.status; }
    get lastLoginAt() { return this.props.lastLoginAt; }

    // isSuspended() { return this.props.status; }
    isAdmin() { return this.props.role; }


    recordLogin(now: Date = new Date()): void {
        this.props.lastLoginAt = now;
        this.props.updatedAt = now;
    }

    changePasswordHash(newHash: string, now = new Date()): void {
        this.props.passwordHash = newHash;
        this.props.updatedAt = now;
    }
}