import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Bike,
    Calendar,
    ChevronDown,
    Headphones,
    Package,
    ShieldCheck,
    Smartphone,
    UserPlus,
    Wallet,
} from "lucide-react";
import { BrandLogo } from "../../features/auth/components/BrandLogo";
import { ProfileAvatar } from "../../features/common_components/ProfileAvatar";
import { LogoutButton } from "../../features/auth/components/LogoutButton";
import { useAuthStore } from "../../store/authStore";
import { HERO_IMG } from "./deliveryImgs";

export const DeliveryLandingPage: React.FC = () => {
    const navigate = useNavigate();
    const session = useAuthStore((s) => s.session);

    const getPrimaryCta = () => {
        if (!session) {
            return {
                label: "Sign Up to Deliver",
                action: () => navigate("/delivery/register"),
            };
        }
        switch (session.verificationStatus) {
            case "under_review":
                return {
                    label: "Check Verification Status",
                    action: () => navigate("/delivery/onboarding"),
                };
            case "rejected":
                return {
                    label: "Update & Resubmit Application",
                    action: () => navigate("/delivery/onboarding"),
                };
            case "verified":
                return {
                    label: "Go to Delivery Dashboard",
                    action: () => navigate("/delivery/dashboard"),
                };
            default:
                return {
                    label: "Complete Partner Setup",
                    action: () => navigate("/delivery/onboarding"),
                };
        }
    };

    const cta = getPrimaryCta();

    const benefits = [
        {
            title: "Flexibility",
            desc: "Your Schedule, Your Rules",
            icon: Calendar,
            iconBg: "bg-blue-100/80 text-[#2563eb]",
        },
        {
            title: "Earnings",
            desc: "Competitive Payouts & Bonuses",
            icon: Wallet,
            iconBg: "bg-amber-100/80 text-amber-500",
        },
        {
            title: "Easy Web App",
            desc: "Seamless Order Management",
            icon: Smartphone,
            iconBg: "bg-blue-100/80 text-[#2563eb]",
        },
        {
            title: "Support",
            desc: "Dedicated Partner Support 24/7",
            icon: Headphones,
            iconBg: "bg-emerald-100/80 text-emerald-500",
        },
    ];

    const steps = [
        {
            num: 1,
            title: "Register Online",
            icon: UserPlus,
            badgeBg: "bg-[#2563eb] text-white",
            iconColor: "text-[#2563eb]",
            cardBorder: "border-slate-200/80",
        },
        {
            num: 2,
            title: "Get Verified",
            icon: ShieldCheck,
            badgeBg: "bg-[#2563eb] text-white",
            iconColor: "text-emerald-600",
            cardBorder: "border-slate-200/80",
        },
        {
            num: 3,
            title: "Download App",
            icon: Smartphone,
            badgeBg: "bg-[#2563eb] text-white",
            iconColor: "text-[#2563eb]",
            cardBorder: "border-slate-200/80",
        },
        {
            num: 4,
            title: "Start Delivering",
            icon: Bike,
            badgeBg: "bg-amber-500 text-white",
            iconColor: "text-amber-500",
            cardBorder: "border-amber-200",
        },
    ];

    const testimonials = [
        {
            quote:
                '"Nova Logistics completely changed my income! The flexibility allows me to work when it suits my family life."',
            name: "David M.",
            location: "Chicago, IL",
            bannerImg:
                "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=600&q=80",
            avatarImg:
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
        },
        {
            quote:
                '"Great flexibility for my family! I can earn extra money for vacations without committing to a rigid schedule."',
            name: "Sarah K.",
            location: "New York, NY",
            bannerImg:
                "https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=600&q=80",
            avatarImg:
                "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
        },
    ];

    return (
        <div className="min-h-auto flex flex-col bg-[#F4F6F9] text-[#181C23] font-['Plus_Jakarta_Sans',sans-serif] antialiased">
            {/* 1. Top Header Navigation */}
            <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 px-6 md:px-12 py-3.5 flex items-center justify-between">
                <BrandLogo name="nova Delivery" color="#2563eb" className="mb-2" />

                <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-600">
                    <a href="#how-it-works" className="hover:text-[#2563eb] transition-colors">
                        How It Works
                    </a>
                    <a href="#benefits" className="hover:text-[#2563eb] transition-colors">
                        Benefits
                    </a>
                    <a href="#testimonials" className="hover:text-[#2563eb] transition-colors">
                        Earnings
                    </a>
                    <a href="#cta" className="hover:text-[#2563eb] transition-colors">
                        FAQ
                    </a>
                    <a href="#footer" className="hover:text-[#2563eb] transition-colors">
                        Help Center
                    </a>
                </nav>

                <div className="flex items-center gap-5">
                    {session ? (
                        <div className="relative group">
                            <button type="button" className="flex items-center gap-2 cursor-pointer">
                                <ProfileAvatar
                                    src={session.profileImage}
                                    name={session.name}
                                    role="delivery_partner"
                                    size="sm"
                                />
                                <ChevronDown className="w-3.5 h-3.5 text-slate-500 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                            </button>

                            <div className="absolute right-0 top-full pt-2 hidden group-hover:block group-focus-within:block z-50">
                                <div className="w-48 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                                    <div className="px-4 py-3 border-b border-slate-100">
                                        <p className="text-xs font-bold text-slate-900 truncate">
                                            {session.name || "Delivery Partner"}
                                        </p>
                                        <p className="text-[10px] text-slate-400">
                                            {session.applicationId ?? "Delivery Partner"}
                                        </p>
                                    </div>
                                    <LogoutButton
                                        role="delivery_partner"
                                        showLabel
                                        className="w-full px-4 py-2.5 text-left cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <Link
                                to="/delivery/login"
                                className="text-xs font-semibold text-slate-700 hover:text-[#2563eb] transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/delivery/register"
                                className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors"
                            >
                                Sign Up to Deliver
                            </Link>
                        </>
                    )}
                </div>
            </header>

            {/* 2. Hero Section */}
            <section className="relative min-h-[430px] flex items-center overflow-hidden bg-slate-50">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url(${HERO_IMG})`,
                    }}
                />
                {/* <div className="absolute inset-0" /> */}

                <div className="relative z-10 max-w-6xl mx-auto sm:px-12 py-14 w-full">
                    <div className="max-w-lg bg-white/50 backdrop-blur-sm border border-white/70 rounded-2xl p-7 sm:p-9 shadow-sm space-y-4">
                        <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 leading-[1.25] tracking-tight">
                            #Drive with Nova Logistics: Earn on Your Own Schedule, Own Your Future
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Join thousands of delivery partners earning reliable income with flexible hours.
                        </p>
                        <div className="pt-1 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={cta.action}
                                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-6 py-3 rounded-lg shadow-xs transition cursor-pointer"
                            >
                                {cta.label}
                            </button>

                            {session?.verificationStatus === "under_review" && (
                                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-3 py-1.5 rounded-full">
                                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Application Under Review
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Why Partner with Nova? */}
            <section id="benefits" className="max-w-5xl mx-auto w-full px-6 md:px-10 pt-14 pb-10">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-center mb-8">
                    Why Partner with Nova?
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {benefits.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.title}
                                className="bg-white border border-slate-200/80 rounded-xl p-6 text-center flex flex-col items-center shadow-2xs hover:shadow-sm transition-shadow"
                            >
                                <div
                                    className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center mb-3.5`}
                                >
                                    <Icon className="w-5 h-5" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 4. Simple Steps to Start Earning */}
            <section id="how-it-works" className="max-w-5xl mx-auto w-full px-6 md:px-10 py-10">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-center mb-9">
                    Simple Steps to Start Earning
                </h2>

                <div className="relative">
                    {/* Horizontal progress track on desktop */}
                    <div
                        aria-hidden="true"
                        className="hidden md:block absolute top-4 left-[12.5%] right-[12.5%] h-[2px] bg-slate-200"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {steps.map((step) => {
                            const Icon = step.icon;
                            return (
                                <div key={step.num} className="relative flex flex-col items-center">
                                    <div
                                        className={`relative z-10 w-8 h-8 rounded-full ${step.badgeBg} text-xs font-bold flex items-center justify-center shadow-xs mb-4`}
                                    >
                                        {step.num}
                                    </div>

                                    <div
                                        className={`w-full bg-white border ${step.cardBorder} rounded-xl py-5 px-4 flex flex-col items-center justify-center gap-2 shadow-2xs`}
                                    >
                                        <Icon className={`w-5 h-5 ${step.iconColor}`} />
                                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                                            {step.title}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 5. What Our Partners Say */}
            <section id="testimonials" className="max-w-4xl mx-auto w-full px-6 md:px-10 py-10">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-center mb-8">
                    What Our Partners Say
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {testimonials.map((item) => (
                        <div
                            key={item.name}
                            className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs grid grid-cols-1 sm:grid-cols-12"
                        >
                            <div className="sm:col-span-6 h-52 sm:h-auto bg-slate-100">
                                <img
                                    src={item.bannerImg}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div className="sm:col-span-6 p-5 flex flex-col justify-between gap-4">
                                <p className="text-xs text-slate-600 leading-relaxed">{item.quote}</p>

                                <div className="flex items-center gap-2.5 pt-2">
                                    <img
                                        src={item.avatarImg}
                                        alt={item.name}
                                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                                    />
                                    <div>
                                        <p className="text-xs font-bold text-slate-900 leading-tight">
                                            {item.name}
                                        </p>
                                        <p className="text-[11px] text-slate-400">{item.location}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. Ready to Earn? CTA Section */}
            <section id="cta" className="max-w-xl mx-auto w-full px-6 pt-8 pb-16 text-center">
                <div className="w-44 h-24 mx-auto mb-5 bg-white border border-slate-200/80 rounded-xl shadow-2xs flex items-center justify-center gap-3 px-4">
                    <div className="text-left">
                        <p className="text-[10px] font-bold text-[#2563eb] leading-tight">
                            Nova Delivery
                            <br />
                            Partner
                        </p>
                        <span className="mt-1.5 inline-block w-8 h-2 rounded-full bg-[#2563eb]" />
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-amber-100/80 text-amber-700 flex items-center justify-center">
                        <Package className="w-6 h-6" />
                    </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Ready to Earn?</h2>
                <p className="text-xs text-slate-500 mt-1.5">
                    Sign up today and start your journey as a Nova Delivery Partner.
                </p>

                <div className="mt-5">
                    <button
                        type="button"
                        onClick={cta.action}
                        className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold px-7 py-3 rounded-lg shadow-xs transition cursor-pointer"
                    >
                        {session ? cta.label : "Get Started Now"}
                    </button>
                </div>
            </section>

            {/* 7. Multi-Column Footer */}
            <footer
                id="footer"
                className="mt-auto bg-[#EAEFF5] border-t border-slate-200 px-6 md:px-12 py-10 text-xs text-slate-500"
            >
                <div className="max-w-6xl mx-auto space-y-6">
                    <BrandLogo name="nova Delivery" color="#2563eb" className="mb-2" />

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="grid grid-cols-3 gap-10 sm:gap-16">
                            <div className="space-y-2">
                                <p className="font-bold text-slate-800">Company</p>
                                <ul className="space-y-1.5">
                                    <li>
                                        <a href="#benefits" className="hover:text-slate-800 transition-colors">
                                            About Us
                                        </a>
                                    </li>
                                    <li>
                                        <Link
                                            to="/delivery/register"
                                            className="hover:text-slate-800 transition-colors"
                                        >
                                            Drive with Nova
                                        </Link>
                                    </li>
                                    <li>
                                        <a href="#how-it-works" className="hover:text-slate-800 transition-colors">
                                            Resources
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <p className="font-bold text-slate-800">Legal</p>
                                <ul className="space-y-1.5">
                                    <li>
                                        <Link
                                            to="/privacy"
                                            className="hover:text-slate-800 transition-colors"
                                        >
                                            Privacy Policy
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            to="/terms"
                                            className="hover:text-slate-800 transition-colors"
                                        >
                                            Terms of Service
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <p className="font-bold text-slate-800">Support</p>
                                <ul className="space-y-1.5">
                                    <li>
                                        <a href="#footer" className="hover:text-slate-800 transition-colors">
                                            Contact Support
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#cta" className="hover:text-slate-800 transition-colors">
                                            Help Center
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <p className="text-[11px] text-slate-400">
                            © {new Date().getFullYear()} Nova Delivery. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default DeliveryLandingPage;