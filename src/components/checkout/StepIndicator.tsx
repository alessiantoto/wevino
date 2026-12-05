"use client";

import { motion } from "framer-motion";
import { Check, User, Truck, CreditCard, Package } from "lucide-react";
import { useTranslations } from "next-intl";

interface StepIndicatorProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  isStep1Valid: boolean;
  isStep2Valid: boolean;
}

export function StepIndicator({ 
  currentStep, 
  setCurrentStep, 
  isStep1Valid, 
  isStep2Valid 
}: StepIndicatorProps) {
  const t = useTranslations("Checkout");

  const steps = [
    { id: 1, name: t('step_info'), icon: User },
    { id: 2, name: t('step_shipping'), icon: Truck },
    { id: 3, name: t('step_options') || 'Opțiuni', icon: Package },
    { id: 4, name: t('step_payment'), icon: CreditCard },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-[26px] left-[12%] right-[12%] h-[3px] bg-zinc-300 -z-0">
          <motion.div 
            className="h-full bg-[#4A5D23]"
            initial={{ width: "0%" }}
            animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>

        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          
          // Navigation logic: can go back anytime, can go forward only if previous is valid
          let isClickable = false;
          if (step.id === 1) isClickable = true;
          if (step.id === 2) isClickable = isStep1Valid;
          if (step.id === 3) isClickable = isStep1Valid && isStep2Valid;
          if (step.id === 4) isClickable = isStep1Valid && isStep2Valid; // Assuming step 3 is always valid
          
          const Icon = step.icon;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2.5">
              <motion.button
                type="button"
                onClick={() => isClickable && setCurrentStep(step.id)}
                initial={false}
                animate={{
                  backgroundColor: isCompleted || isActive ? "#4A5D23" : "#ffffff",
                  borderColor: isCompleted || isActive ? "#4A5D23" : "#d4d4d8",
                  color: isCompleted || isActive ? "#ffffff" : "#27272a",
                  scale: isClickable ? 1 : 0.95,
                  opacity: isClickable ? 1 : 0.6,
                }}
                whileHover={isClickable ? { scale: 1.08 } : {}}
                whileTap={isClickable ? { scale: 0.92 } : {}}
                className={`w-13 h-13 md:w-14 md:h-14 rounded-2xl border-2 flex items-center justify-center shadow-md transition-all focus:outline-none ${isClickable ? 'cursor-pointer ring-offset-2 hover:ring-2 hover:ring-[#4A5D23]/30' : 'cursor-not-allowed'}`}
                title={!isClickable ? t('step_info_valid') : ""}
              >
                {isCompleted ? (
                  <Check className="w-6 h-6 stroke-[3]" />
                ) : (
                  <Icon className="w-6 h-6 stroke-[2.5]" />
                )}
              </motion.button>
              <span className={`text-xs md:text-sm font-bold transition-colors text-center ${isActive ? "text-[#4A5D23] font-black" : isCompleted ? "text-zinc-950 font-black" : "text-zinc-600 font-semibold"}`}>
                {step.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
