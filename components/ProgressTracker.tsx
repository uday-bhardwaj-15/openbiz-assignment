import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgressTrackerProps {
  currentStep: number;
  steps: string[];
}

export const ProgressTracker = ({ currentStep, steps }: ProgressTrackerProps) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <div className="flex items-center justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 w-full h-0.5 bg-gray-200 -z-10" />
        <div 
          className="absolute top-6 left-0 h-0.5 bg-primary transition-all duration-500 -z-10"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />
        
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isUpcoming = stepNumber > currentStep;
          
          return (
            <div 
              key={index} 
              className="flex flex-col items-center relative bg-background"
            >
              {/* Step Circle */}
              <div
                className={cn(
                  "w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                  {
                    "bg-primary border-primary text-primary-foreground": isCompleted,
                    "bg-primary border-primary text-primary-foreground ring-4 ring-primary/20": isCurrent,
                    "bg-background border-gray-300 text-gray-400": isUpcoming,
                  }
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6" />
                ) : (
                  <span className="text-xs sm:text-sm font-semibold">{stepNumber}</span>
                )}
              </div>

              {/* Step Label */}
              <div className="mt-2 sm:mt-3 text-center max-w-24 sm:max-w-32">
                <p
                  className={cn(
                    "text-xs sm:text-sm font-medium transition-colors",
                    {
                      "text-primary": isCompleted || isCurrent,
                      "text-gray-500": isUpcoming,
                    }
                  )}
                >
                  Step {stepNumber}
                </p>
                <p
                  className={cn(
                    "text-xs mt-1 transition-colors leading-tight",
                    {
                      "text-gray-700": isCompleted || isCurrent,
                      "text-gray-400": isUpcoming,
                    }
                  )}
                >
                  {step}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
