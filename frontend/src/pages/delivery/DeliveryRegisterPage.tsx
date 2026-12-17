import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Phone, Calendar } from "lucide-react";
import { IconInput } from "../../features/auth/components/IconInput";
import { PasswordField } from "../../features/auth/components/PasswordField";
import { BrandLogo } from "../../features/auth/components/BrandLogo";
import { useRegister } from "../../features/auth/hooks/useRegister";
import { roleConfigs } from "../../config/roleConfig";
import {
    validateRequired,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
    validatePhone,
} from "../../features/auth/validations/common.rules";

type FormState = {
    firstName: string;
    lastName: string;
    dob: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const getMaxDobFor18Plus = (): string => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().split("T")[0];
};

const validateDob18Plus = (dobValue: string): string => {
    if (!dobValue) return "Date of birth is required";
    const dob = new Date(dobValue);
    if (Number.isNaN(dob.getTime())) return "Please enter a valid date of birth";

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
    }

    if (age < 18) return "You must be at least 18 years old to register";
    return "";
};

export function DeliveryRegisterPage() {
    const config = roleConfigs.delivery_partner;
    const navigate = useNavigate();
    const { mutate: register, isPending, error } = useRegister(config.apiBasePath);

    const [form, setForm] = useState<FormState>({
        firstName: "",
        lastName: "",
        dob: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [agreed, setAgreed] = useState(false);

    const set = (k: keyof FormState) => (v: string) => {
        setForm((p) => ({ ...p, [k]: v }));
        if (errors[k]) {
            setErrors((p) => ({ ...p, [k]: "" }));
        }
    };

    const validateForm = (): boolean => {
        const nextErrors: FormErrors = {
            firstName: validateRequired(form.firstName, "First name"),
            lastName: validateRequired(form.lastName, "Last name"),
            dob: validateDob18Plus(form.dob),
            email: validateEmail(form.email),
            phone: validatePhone(form.phone),
            password: validatePassword(form.password),
            confirmPassword: validateConfirmPassword(form.password, form.confirmPassword),
        };

        setErrors(nextErrors);
        return !Object.values(nextErrors).some(Boolean);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!agreed || !validateForm()) return;

        register(
            {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                dob: form.dob,
                email: form.email.trim(),
                phone: form.phone.trim(),
                password: form.password,
            },
            {
                onSuccess: () =>
                    navigate("/delivery/verify-otp", {
                        state: { email: form.email.trim() },
                    }),
            }
        );
    };

    return (
        <div
            style={{ backgroundColor: config.theme.bg }}
            className="min-h-screen flex items-center justify-center px-4 py-10"
        >
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
                <BrandLogo
                    name={config.brandName}
                    color={config.theme.primary}
                    className="mb-6"
                />
                <h1 className="text-2xl font-bold text-slate-900 mb-1">
                    Become a Nova Delivery Partner
                </h1>
                <p className="text-xs text-slate-500 mb-6">
                    Deliver freshness on your own schedule. Applicants must be 18 or older.
                </p>

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <IconInput
                                label="First Name"
                                icon={User}
                                value={form.firstName}
                                onChange={set("firstName")}
                                ringColor={config.theme.ring}
                            />
                            {errors.firstName && (
                                <p className="text-xs text-red-600 mt-1">{errors.firstName}</p>
                            )}
                        </div>

                        <div>
                            <IconInput
                                label="Last Name"
                                icon={User}
                                value={form.lastName}
                                onChange={set("lastName")}
                                ringColor={config.theme.ring}
                            />
                            {errors.lastName && (
                                <p className="text-xs text-red-600 mt-1">{errors.lastName}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Date of Birth (18+ required)
                        </label>
                        <div className="relative">
                            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                            <input
                                type="date"
                                max={getMaxDobFor18Plus()}
                                value={form.dob}
                                onChange={(e) => set("dob")(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2"
                                style={{ ["--tw-ring-color" as string]: config.theme.ring }}
                            />
                        </div>
                        {errors.dob && (
                            <p className="text-xs text-red-600 mt-1">{errors.dob}</p>
                        )}
                    </div>

                    <div>
                        <IconInput
                            label="Email"
                            icon={Mail}
                            type="email"
                            value={form.email}
                            onChange={set("email")}
                            ringColor={config.theme.ring}
                        />
                        {errors.email && (
                            <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <IconInput
                            label="Phone Number"
                            icon={Phone}
                            type="tel"
                            value={form.phone}
                            onChange={set("phone")}
                            ringColor={config.theme.ring}
                        />
                        {errors.phone && (
                            <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                        )}
                    </div>

                    <div>
                        <PasswordField
                            label="Password"
                            value={form.password}
                            onChange={set("password")}
                            ringColor={config.theme.ring}
                            hint="Use 8+ characters with letters and numbers."
                        />
                        {errors.password && (
                            <p className="text-xs text-red-600 mt-1">{errors.password}</p>
                        )}
                    </div>

                    <div>
                        <PasswordField
                            label="Confirm Password"
                            value={form.confirmPassword}
                            onChange={set("confirmPassword")}
                            ringColor={config.theme.ring}
                        />
                        {errors.confirmPassword && (
                            <p className="text-xs text-red-600 mt-1">
                                {errors.confirmPassword}
                            </p>
                        )}
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => setAgreed(e.target.checked)}
                        />
                        I agree to the Terms of Service and Privacy Policy
                    </label>

                    {error && (
                        <p className="text-xs text-red-600">{(error as Error).message}</p>
                    )}

                    <button
                        type="submit"
                        disabled={isPending || !agreed}
                        style={{ backgroundColor: config.theme.primary }}
                        className="w-full text-white text-sm font-semibold py-3 rounded-lg disabled:opacity-60 transition cursor-pointer"
                    >
                        {isPending ? "Creating Account..." : "Create Partner Account"}
                    </button>

                    <p className="text-xs text-slate-500 pt-3 border-t border-slate-100 text-center">
                        Already registered?{" "}
                        <Link
                            to="/delivery/login"
                            style={{ color: config.theme.primary }}
                            className="font-semibold hover:underline"
                        >
                            Log in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}