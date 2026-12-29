import { useState } from "react";
import type { RoleConfig } from "../../config/roleConfig";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useCreateNewPassword } from "../../features/auth/hooks/useCreateNewPassword";
import { AuthCard } from "../../features/auth/components/AuthCard";
import { PasswordField } from "../../features/auth/components/PasswordField";
import { resetPasswordSchema } from "../../features/auth/validations/auth.schema";
import { validateWithZod } from "../../utils/zodFormHelper";

type FormErrors = Partial<Record<"newPassword" | "confirmPassword", string>>;

export function ForgotPasswordCreatePage({
    config,
    routeBase,
    loginPath,
}: {
    config: RoleConfig;
    routeBase: string;
    loginPath: string;
}) {
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<FormErrors>({});

    const navigate = useNavigate();
    const state = useLocation().state as { email?: string; resetToken?: string } | null;
    const { mutate, isPending, error } = useCreateNewPassword(config.apiBasePath);

    if (!state?.email || !state?.resetToken) return <Navigate to={routeBase} replace />;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        const result = validateWithZod(resetPasswordSchema, {
            newPassword,
            confirmPassword,
        });

        if (!result.success) {
            setErrors(result.errors);
            return;
        }
        setErrors({});

        mutate(
            {
                email: state.email!,
                resetToken: state.resetToken!,
                newPassword: result.data.newPassword,
                confirmPassword: result.data.confirmPassword,
            },
            { onSuccess: () => navigate(loginPath, { replace: true }) }
        );
    };

    return (
        <AuthCard theme={config.theme} brandName={config.brandName} tagline={config.tagline}>
            <h2 className="text-xl font-bold text-slate-800 text-center mb-6">
                Create new password
            </h2>
            <form onSubmit={submit} noValidate className="space-y-4">
                <div>
                    <PasswordField
                        label="New password"
                        value={newPassword}
                        onChange={(v) => {
                            setNewPassword(v);
                            if (errors.newPassword) setErrors((p) => ({ ...p, newPassword: "" }));
                        }}
                        ringColor={config.theme.ring}
                        hint="Use 8+ characters with letters and numbers."
                    />
                    {errors.newPassword && (
                        <p className="text-xs text-red-600 mt-1">{errors.newPassword}</p>
                    )}
                </div>

                <div>
                    <PasswordField
                        label="Confirm password"
                        value={confirmPassword}
                        onChange={(v) => {
                            setConfirmPassword(v);
                            if (errors.confirmPassword) {
                                setErrors((p) => ({ ...p, confirmPassword: "" }));
                            }
                        }}
                        ringColor={config.theme.ring}
                    />
                    {errors.confirmPassword && (
                        <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>
                    )}
                </div>

                {error && <p className="text-xs text-red-600">{(error as Error).message}</p>}

                <button
                    type="submit"
                    disabled={isPending}
                    style={{ backgroundColor: config.theme.primary }}
                    className="w-full text-white text-sm font-semibold py-2.5 rounded-lg disabled:opacity-60 cursor-pointer"
                >
                    {isPending ? "Saving..." : "Update password"}
                </button>
            </form>
        </AuthCard>
    );
}
