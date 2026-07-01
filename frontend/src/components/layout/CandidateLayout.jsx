import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useClerk, useUser } from "@/lib/clerk.jsx";
import { LayoutDashboard, User, FileText, ClipboardList, LogOut, ChevronRight, Zap } from "lucide-react";
import { cn, getInitials } from "@/lib/utils.js";

const navItems = [
  { to: "/candidate/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/candidate/profile", icon: User, label: "My Profile" },
  { to: "/candidate/resume", icon: FileText, label: "My Resume" },
  { to: "/candidate/applications", icon: ClipboardList, label: "Applications" },
];

export default function CandidateLayout() {
  const { signOut } = useClerk();
  const { user } = useUser();
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      <aside className="w-64 flex-shrink-0 bg-surface-900 border-r border-surface-800 flex flex-col">
        <div className="p-6 border-b border-surface-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-base leading-none">HireLattice</p>
              <p className="text-xs text-emerald-400 mt-0.5">Candidate Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
                  isActive
                    ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30"
                    : "text-surface-400 hover:text-white hover:bg-surface-800"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn("w-4 h-4", isActive ? "text-emerald-400" : "text-surface-500 group-hover:text-surface-300")} />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-500" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-surface-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {getInitials(user?.firstName, user?.lastName)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-surface-500 truncate">Candidate</p>
            </div>
          </div>
          <button
            onClick={() => signOut(() => navigate("/"))}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-surface-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
