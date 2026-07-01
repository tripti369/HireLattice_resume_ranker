import { cn } from "@/lib/utils.js";
import { forwardRef } from "react";

export const Input = forwardRef(function Input({ label, error, className, ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <input ref={ref} className={cn("input", error && "border-red-500 focus:ring-red-500/50", className)} {...props} />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, className, rows = 4, ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={cn("input resize-none", error && "border-red-500", className)}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select({ label, error, children, className, ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <select
        ref={ref}
        className={cn("input", error && "border-red-500", className)}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});
