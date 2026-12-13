import React from "react";
import { HelpCircle, LogOut } from "lucide-react";

interface SetupLayoutProps {
  currentStep: number;
  stepSubtitle?: string;
  onSaveAndExit?: () => void;
  children: React.ReactNode;
}

export const SetupLayout: React.FC<SetupLayoutProps> = ({
  currentStep,
  stepSubtitle,
  onSaveAndExit,
  children,
}) => {
  const totalSteps = 7;

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 md:px-10 h-16 flex items-center justify-between sticky top-0 z-20">
        <span className="text-xl font-bold tracking-tight text-[#0B5D51]">
          nova Vendor
        </span>

        {onSaveAndExit ? (
          <button
            type="button"
            onClick={onSaveAndExit}
            className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Save & Exit <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Need help?</span>
          </button>
        )}
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider mb-2">
            <span className="text-[#0B5D51]">
              Step {currentStep} of {totalSteps}
              {stepSubtitle && currentStep === 1 ? `: ${stepSubtitle}` : ""}
            </span>
            {stepSubtitle && currentStep > 1 && (
              <span className="text-slate-500 capitalize font-medium">
                {stepSubtitle}
              </span>
            )}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-colors ${
                  idx < currentStep ? "bg-[#0B5D51]" : "bg-slate-200"
                }`}
              />
            ))}
          </div>
        </div>

        {children}
      </main>
    </div>
  );
};