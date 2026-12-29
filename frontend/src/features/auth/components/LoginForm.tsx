import React, { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import { PasswordField } from "./PasswordField";
import { useLogin } from "../hooks/useLogin";
import type { RoleConfig } from "../../../config/roleConfig";
import {
    standardLoginSchema,
    deliveryPartnerLoginSchema,
    type LoginFormState,
} from "../validations/login.schema";
import { validateWithZod } from "../../../utils/zodFormHelper";

interface LoginFormProps {
    config: RoleConfig;
    afterLogin: (data: any) => void;
    showForgotPassword?: boolean;
    showRegisterLink?: boolean;
    registerHref?: string;
    forgotPasswordHref?: string;
}

type FormErrors = Partial<Record<keyof LoginFormState, string>>;

export function LoginForm({
    config,
    afterLogin,
    showForgotPassword = true,
    showRegisterLink = true,
    registerHref = "/register",
    forgotPasswordHref = "/forgot-password",
}: LoginFormProps) {
    const [loginForm, setLoginForm] = useState<LoginFormState>({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState<FormErrors>({});

    const set = (k: keyof LoginFormState) => (v: string) => {
        setLoginForm((p) => ({ ...p, [k]: v }));
        if (errors[k]) {
            setErrors((p) => ({ ...p, [k]: "" }));
        }
    };

    const { mutate: login, isPending, error } = useLogin(config.apiBasePath);

    const isDeliveryPartner = config.role === "delivery_partner";

    const validateLoginForm = (): boolean => {
        const schema = isDeliveryPartner ? deliveryPartnerLoginSchema : standardLoginSchema;
        const result = validateWithZod(schema, loginForm);

        if (!result.success) {
            setErrors(result.errors);
            return false;
        }
        setErrors({});
        return true;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateLoginForm()) return;

        login(
            {
                email: loginForm.email.trim(),
                password: loginForm.password,
            },
            { onSuccess: (data) => afterLogin(data) }
        );
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isDeliveryPartner ? "Email Address or Phone Number" : "Email Address"}
                </label>
                <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type={isDeliveryPartner ? "text" : "email"}
                        value={loginForm.email}
                        onChange={(e) => set("email")(e.target.value)}
                        placeholder={isDeliveryPartner ? "you@example.com or 9847011223" : "you@example.com"}
                        style={{ ["--tw-ring-color" as string]: config.theme.ring }}
                        className="w-full pl-9 pr-3 py-2 text-md border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-all placeholder:text-slate-300"
                    />
                </div>
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
                <PasswordField
                    label="Password"
                    value={loginForm.password}
                    onChange={set("password")}
                    ringColor={config.theme.ring}
                />
                {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
            </div>

            {showForgotPassword && (
                <div className="text-right">
                    <a
                        href={forgotPasswordHref}
                        className="text-xs font-semibold hover:underline"
                        style={{ color: config.theme.primary }}
                    >
                        Forgot password?
                    </a>
                </div>
            )}

            {error && <p className="text-xs text-red-600">{(error as Error).message}</p>}

            <button
                type="submit"
                disabled={isPending}
                style={{ backgroundColor: config.theme.primary }}
                className="w-full text-white text-sm py-2.5 rounded-lg shadow-sm transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
                {isPending ? "Signing in..." : "Log In"} <ArrowRight size={16} />
            </button>

            {showRegisterLink && (
                <div className="text-center pt-2">
                    <span className="text-xs text-slate-400">
                        Don&apos;t have an account?{" "}
                        <a
                            href={registerHref}
                            className="font-medium hover:underline"
                            style={{ color: config.theme.primary }}
                        >
                            Sign Up
                        </a>
                    </span>
                </div>
            )}
        </form>
    );
}
