import { IBaseRepository } from "../IBaseRepository";
import { IPasswordResettable } from "../shared/IPasswordResettable";
import { AdminProps } from "../../entities/admin/Admin";

export interface IAdminRepository extends IBaseRepository<AdminProps>, IPasswordResettable {
    updateLastLogin(id: string): Promise<void>;
}