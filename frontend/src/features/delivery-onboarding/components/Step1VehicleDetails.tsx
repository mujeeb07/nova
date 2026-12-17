import React from "react";
import { ArrowRight, Bike, Car, Truck } from "lucide-react";
import type { DeliveryOnboardingFormData, VehicleType } from "../types/deliveryOnboarding.types";

interface Props {
    data: DeliveryOnboardingFormData;
    onChange: (patch: Partial<DeliveryOnboardingFormData>) => void;
    onNext: () => void;
    onBack: () => void;
}

const VEHICLE_OPTIONS: { type: VehicleType; label: string; desc: string; icon: React.ElementType }[] = [
    { type: "bicycle", label: "Bicycle", desc: "Short local drops • No license/RC needed", icon: Bike },
    { type: "scooter", label: "Scooter", desc: "Fast city navigation • DL & RC required", icon: Bike },
    { type: "bike", label: "Motorcycle", desc: "Standard deliveries • DL & RC required", icon: Bike },
    { type: "car", label: "Car", desc: "Multi-bag orders • DL & RC required", icon: Car },
    { type: "van", label: "Cargo Van", desc: "Bulk laundry loads • DL & RC required", icon: Truck },
];

export const Step1VehicleDetails: React.FC<Props> = ({ data, onChange, onNext, onBack }) => {
    const isMotorized = data.vehicleType !== "bicycle";
    const canContinue = !isMotorized || Boolean(data.registrationNumber.trim());

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900">Select your delivery vehicle</h1>
            <p className="text-sm text-slate-500 mt-1 mb-6">
                Choose the vehicle you will use to pick up and deliver laundry orders.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {VEHICLE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = data.vehicleType === opt.type;
                    return (
                        <button
                            key={opt.type}
                            type="button"
                            onClick={() => onChange({ vehicleType: opt.type })}
                            className={`p-4 rounded-xl border text-left transition ${
                                active
                                    ? "border-[#2563eb] bg-blue-50/70 ring-1 ring-[#2563eb]"
                                    : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                        >
                            <Icon className={`w-5 h-5 mb-2 ${active ? "text-[#2563eb]" : "text-slate-500"}`} />
                            <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                        </button>
                    );
                })}
            </div>

            {isMotorized && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-sm font-bold text-slate-800">Vehicle Registration Details</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Registration Number (Plate) *
                            </label>
                            <input
                                type="text"
                                value={data.registrationNumber}
                                onChange={(e) => onChange({ registrationNumber: e.target.value.toUpperCase() })}
                                placeholder="KL 07 CQ 4521"
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#2563eb] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Make / Brand</label>
                            <input
                                type="text"
                                value={data.make}
                                onChange={(e) => onChange({ make: e.target.value })}
                                placeholder="e.g. Honda, TVS"
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Model</label>
                            <input
                                type="text"
                                value={data.model}
                                onChange={(e) => onChange({ model: e.target.value })}
                                placeholder="e.g. Activa 6G, Shine"
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Color</label>
                            <input
                                type="text"
                                value={data.color}
                                onChange={(e) => onChange({ color: e.target.value })}
                                placeholder="e.g. Matte Black"
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between">
                <button type="button" onClick={onBack} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                    Back
                </button>
                <button
                    type="button"
                    disabled={!canContinue}
                    onClick={onNext}
                    className="inline-flex items-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
                >
                    Save & Continue <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};