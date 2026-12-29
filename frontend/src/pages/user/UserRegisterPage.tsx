import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail } from "lucide-react";
import { AuthCard } from "../../features/auth/components/AuthCard";
import { IconInput } from "../../features/auth/components/IconInput";
import { PasswordField } from "../../features/auth/components/PasswordField";
import { useRegister } from "../../features/auth/hooks/useRegister";
import { roleConfigs } from "../../config/roleConfig";
import { userRegisterSchema } from "../../features/auth/validations/auth.schema";
import { validateWithZod } from "../../utils/zodFormHelper";

type FormState = {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

export function UserRegisterPage() {
    const config = roleConfigs.user;
    const navigate = useNavigate();
    const { mutate: register, isPending, error } = useRegister(config.apiBasePath);

    const [form, setForm] = useState<FormState>({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [agreed, setAgreed] = useState(false);

    const set = (k: keyof FormState) => (v: string) => {
        setForm((p) => ({ ...p, [k]: v }));
        if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!agreed) return;

        const result = validateWithZod(userRegisterSchema, form);
        if (!result.success) {
            setErrors(result.errors);
            return;
        }
        setErrors({});

        register(
            {
                name: result.data.name,
                email: result.data.email.toLowerCase(),
                password: result.data.password,
            },
            { onSuccess: () => navigate("/user/verify-otp", { state: { email: result.data.email } }) }
        );
    };

    return (
        <AuthCard theme={config.theme} brandName={config.brandName} tagline={config.tagline}>
            <h2 className="text-xl font-bold text-slate-800 text-center mb-6">Create an Account</h2>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                    <IconInput
                        label="Full Name"
                        icon={User}
                        value={form.name}
                        onChange={set("name")}
                        placeholder="John Doe"
                        ringColor={config.theme.ring}
                    />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                </div>

                <div>
                    <IconInput
                        label="Email Address"
                        icon={Mail}
                        type="email"
                        value={form.email}
                        onChange={set("email")}
                        placeholder="john@example.com"
                        ringColor={config.theme.ring}
                    />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                    <PasswordField
                        label="Password"
                        value={form.password}
                        onChange={set("password")}
                        ringColor={config.theme.ring}
                        hint="Use 8+ characters with letters and numbers."
                    />
                    {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
                </div>

                <div>
                    <PasswordField
                        label="Confirm Password"
                        value={form.confirmPassword}
                        onChange={set("confirmPassword")}
                        ringColor={config.theme.ring}
                    />
                    {errors.confirmPassword && (
                        <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>
                    )}
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 cursor-pointer"
                    />
                    <span>
                        I agree to the{" "}
                        <a href="#terms" style={{ color: config.theme.primary }} className="hover:underline">
                            Terms of Service
                        </a>{" "}
                        and{" "}
                        <a href="#privacy" style={{ color: config.theme.primary }} className="hover:underline">
                            Privacy Policy
                        </a>
                    </span>
                </label>

                {error && <p className="text-xs text-red-600">{(error as Error).message}</p>}

                <button
                    type="submit"
                    disabled={isPending || !agreed}
                    style={{ backgroundColor: config.theme.primary }}
                    className="w-full text-white text-sm font-semibold py-2.5 rounded-lg shadow-sm disabled:opacity-60 cursor-pointer"
                >
                    {isPending ? "Creating account..." : "Create Account"}
                </button>

                <p className="text-center text-xs text-slate-400">
                    Already have an account?{" "}
                    <a href="/user/login" style={{ color: config.theme.primary }} className="font-medium hover:underline">
                        Sign In
                    </a>
                </p>
            </form>
        </AuthCard>
    );
}
