import React, { useState } from "react";
import { ArrowRight, Clock, PlusCircle, Shirt, Sparkles, Trash2 } from "lucide-react";
import type { PricingModel, VendorServiceItem, VendorSetupFormData } from "../types/onboarding.types";

interface Step3ServicesSetupProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step3ServicesSetup: React.FC<Step3ServicesSetupProps> = ({
  data,
  onChange,
  onNext,
  onBack,
}) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [pricingModel, setPricingModel] = useState<PricingModel>("PER_KG");
  const [price, setPrice] = useState("");
  const [estValue, setEstValue] = useState("24");
  const [estUnit, setEstUnit] = useState<"Hours" | "Days">("Hours");

  const handleAddService = () => {
    if (!name.trim() || !price) return;
    const newService: VendorServiceItem = {
      id: crypto.randomUUID(),
      name: name.trim().toUpperCase(),
      category: category || "General Laundry",
      pricingModel,
      price: Number(price),
      estCompletionValue: Number(estValue) || 24,
      estCompletionUnit: estUnit,
    };
    onChange({ services: [...data.services, newService] });
    setName("");
    setPrice("");
  };

  const handleRemoveService = (id: string) => {
    onChange({ services: data.services.filter((s) => s.id !== id) });
  };

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        What services do you provide?
      </h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        Add the laundry services customers can order from your store.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {data.services.map((service, idx) => (
          <div
            key={service.id}
            className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#0B5D51] flex items-center justify-center">
                  {idx % 2 === 0 ? (
                    <Shirt className="w-5 h-5" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{service.name}</h3>
                  <p className="text-xs text-slate-500">{service.category}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveService(service.id)}
                title="Remove service"
                className="text-slate-400 hover:text-red-500 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-end justify-between mt-5 pt-4 border-t border-slate-100">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Pricing
                </p>
                <p className="text-lg font-bold text-[#0B5D51]">
                  ₹{service.price}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    /{service.pricingModel === "PER_KG" ? "KG" : "ITEM"}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Est. Time
                </p>
                <p className="text-xs font-medium text-slate-700 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {service.estCompletionValue} {service.estCompletionUnit.toLowerCase()}
                </p>
              </div>
            </div>

            {service.tags && service.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {service.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-white border-2 border-dashed border-slate-300 rounded-xl p-6">
        <div className="flex items-center gap-2 font-semibold text-sm text-slate-800 mb-4">
          <PlusCircle className="w-4 h-4 text-[#0B5D51]" />
          <span>Add New Service</span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Service Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Steam Ironing, Shoe Cleaning"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0B5D51] focus:outline-none"
              >
                <option value="">Select category</option>
                <option value="Daily Wear & Linens">Daily Wear & Linens</option>
                <option value="Premium & Delicates">Premium & Delicates</option>
                <option value="Steam Ironing">Steam Ironing</option>
                <option value="Specialty Care">Specialty Care</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pricing Model *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPricingModel("PER_KG")}
                  className={`py-2.5 text-xs font-semibold rounded-lg border transition ${
                    pricingModel === "PER_KG"
                      ? "border-[#0B5D51] bg-emerald-50/70 text-[#0B5D51]"
                      : "border-slate-300 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Per KG
                </button>
                <button
                  type="button"
                  onClick={() => setPricingModel("PER_ITEM")}
                  className={`py-2.5 text-xs font-semibold rounded-lg border transition ${
                    pricingModel === "PER_ITEM"
                      ? "border-[#0B5D51] bg-emerald-50/70 text-[#0B5D51]"
                      : "border-slate-300 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Per Item
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-sm text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-slate-300 pl-8 pr-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Est. Completion Time
              </label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  value={estValue}
                  onChange={(e) => setEstValue(e.target.value)}
                  className="col-span-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
                />
                <select
                  value={estUnit}
                  onChange={(e) => setEstUnit(e.target.value as "Hours" | "Days")}
                  className="col-span-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-[#0B5D51] focus:outline-none"
                >
                  <option value="Hours">Hours</option>
                  <option value="Days">Days</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleAddService}
              className="border border-[#0B5D51] text-[#0B5D51] hover:bg-emerald-50 text-xs font-semibold px-4 py-2 rounded-lg transition"
            >
              + Add Service
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 bg-[#0B5D51] hover:bg-[#094a40] text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
        >
          Save &amp; Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};