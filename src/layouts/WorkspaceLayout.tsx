import { Link, NavLink, Outlet } from "react-router";
import { FiBookOpen, FiFileText, FiGrid, FiLogOut } from "react-icons/fi";
import { MdAutoGraph } from "react-icons/md";
import { TbMathIntegralX } from "react-icons/tb";
import { clearAuthSession } from "../services/authApi";

const navItems = [
  { to: "/dashboard", label: "Painel", icon: FiGrid },
  { to: "/solver", label: "Solver", icon: TbMathIntegralX },
  { to: "/examples", label: "Modelos", icon: MdAutoGraph },
  { to: "/methodology", label: "Metodologia", icon: FiBookOpen },
  { to: "/report", label: "Entrega", icon: FiFileText },
];

export const WorkspaceLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className="lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 bg-white border-r border-slate-200 z-20">
        <div className="flex items-center justify-between gap-3 px-6 py-5 border-b border-slate-100">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo Quinta-Feira" className="h-11 w-11 rounded-xl object-contain" />
            <div>
              <p className="font-bold text-lg leading-none">Quinta-Feira</p>
              <p className="text-xs text-slate-400 mt-1">Simplex Lab</p>
            </div>
          </Link>
          <Link to="/" onClick={clearAuthSession} className="lg:hidden text-sm text-slate-400 hover:text-slate-700">
            Sair
          </Link>
        </div>

        <nav className="px-4 py-5 flex gap-2 overflow-x-auto lg:block lg:space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-purple-50 text-purple-800 border border-purple-100"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden lg:block absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100">
          <Link
            to="/"
            onClick={clearAuthSession}
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
          >
            <FiLogOut size={16} />
            Sair da área do projeto
          </Link>
        </div>
      </aside>

      <div className="flex-1 lg:pl-72">
        <Outlet />
      </div>
    </div>
  );
};
