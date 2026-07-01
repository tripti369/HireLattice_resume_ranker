import { cn } from "@/lib/utils.js";
import { X } from "lucide-react";
import { useEffect } from "react";

export function Card({ children, className, ...props }) {
  return (
    <div className={cn("card p-5", className)} {...props}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, trend, color = "primary" }) {
  const colors = {
    primary: { bg: "bg-primary-500/10", text: "text-primary-400", border: "border-primary-500/20" },
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
    amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
    rose: { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20" },
  };
  const c = colors[color] || colors.primary;

  return (
    <div className={cn("card p-5 border", c.border)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-surface-400 mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {trend && <p className="text-xs text-surface-500 mt-1">{trend}</p>}
        </div>
        {Icon && (
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", c.bg)}>
            <Icon className={cn("w-5 h-5", c.text)} />
          </div>
        )}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = "md" }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;
  const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("relative w-full card animate-slide-up shadow-2xl", sizes[size])}>
        <div className="flex items-center justify-between p-5 border-b border-surface-800">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-800 text-surface-400 hover:text-white transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn("shimmer", className)} />;
}

export function Badge({ children, variant = "primary" }) {
  const classes = {
    primary: "badge-primary",
    success: "badge-success",
    warning: "badge-warning",
    danger: "badge-danger",
    gray: "badge-gray",
  };
  return <span className={classes[variant] || "badge-gray"}>{children}</span>;
}

export function ScoreBar({ label, score, color }) {
  const pct = Math.round((score || 0) * 100);
  const barColor = color || (pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : pct >= 40 ? "bg-orange-500" : "bg-red-500");
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-surface-400">{label}</span>
        <span className="text-surface-300 font-medium">{pct}%</span>
      </div>
      <div className="score-bar-track">
        <div className={cn("score-bar-fill", barColor)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && (
        <div className="w-16 h-16 bg-surface-800 rounded-2xl flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-surface-500" />
        </div>
      )}
      <p className="text-lg font-semibold text-surface-300 mb-1">{title}</p>
      {description && <p className="text-sm text-surface-500 mb-4 max-w-sm">{description}</p>}
      {action}
    </div>
  );
}
