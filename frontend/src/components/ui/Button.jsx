import { cn } from "@/lib/utils.js";
import { Loader2 } from "lucide-react";

export default function Button({
  children, variant = "primary", size = "md",
  loading = false, disabled = false, className, ...props
}) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-500/20",
    secondary: "bg-surface-800 hover:bg-surface-700 text-surface-100 border border-surface-700",
    ghost: "hover:bg-surface-800 text-surface-300 hover:text-white",
    danger: "bg-red-600 hover:bg-red-500 text-white",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white",
    outline: "border border-primary-500 text-primary-400 hover:bg-primary-500/10",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
    icon: "w-9 h-9 p-0",
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
