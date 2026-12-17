import { 
    AdminForgotPasswordInputDTO, 
    AdminLgoutInputDTO, 
    AdminLoginInputDTO, 
    AdminLoginOutputDTO 
} from "../../dtos/admin/admin.dto";
import { IUseCase } from "../IUseCase";

export type IAdminLoginUseCase = IUseCase<AdminLoginInputDTO, AdminLoginOutputDTO>
export type IAdminLogoutUseCase = IUseCase<AdminLgoutInputDTO, boolean>
export type IAdminForgotPasswordUseCase = IUseCase<AdminForgotPasswordInputDTO, void>

