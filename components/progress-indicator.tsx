"use client"

interface ProgressIndicatorProps {
  currentStep: "camera" | "preview" | "editor" | "form" | "success"
}

const steps = [
  { id: "camera", label: "Foto", order: 1 },
  { id: "preview", label: "Deteksi", order: 2 },
  { id: "editor", label: "Edit", order: 3 },
  { id: "form", label: "Info", order: 4 },
  { id: "success", label: "Selesai", order: 5 },
]

export default function ProgressIndicator({ currentStep }: ProgressIndicatorProps) {
  const currentOrder = steps.find((s) => s.id === currentStep)?.order || 1
  const progress = (currentOrder / steps.length) * 100

  return (
    <div className="w-full max-w-md mb-6">
      {/* Progress Bar */}
      <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-smooth"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step Indicators */}
      <div className="flex justify-between mt-4">
        {steps.map((step) => {
          const isActive = step.order <= currentOrder
          const isCurrent = step.id === currentStep

          return (
            <div key={step.id} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-smooth ${
                  isCurrent
                    ? "bg-blue-600 text-white scale-110"
                    : isActive
                      ? "bg-blue-100 text-blue-600"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {step.order}
              </div>
              <p
                className={`text-xs mt-2 text-center ${isCurrent ? "font-semibold text-slate-900" : "text-slate-600"}`}
              >
                {step.label}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
