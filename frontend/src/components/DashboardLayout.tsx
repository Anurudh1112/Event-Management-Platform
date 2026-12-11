
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  LogOut,
  Menu,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
  const { organization, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Events", icon: CalendarDays, path: "/events" },
    { label: "Participants", icon: Users, path: "/participants" },
  ];

  const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
    <>
      <div
        className={`flex h-20 shrink-0 items-center border-b border-slate-800 ${
          collapsed ? "justify-center px-2" : "gap-3 px-6"
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
          <CalendarDays size={22} />
        </div>

        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold text-white">EventFlow</h1>
            <p className="text-xs text-slate-400">Event Management</p>
          </div>
        )}
      </div>

      <div className={`py-7 ${collapsed ? "px-3" : "px-4"}`}>
        {!collapsed && (
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
        )}

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.path}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center rounded-xl py-3 text-sm font-medium transition ${
                    collapsed ? "justify-center px-3" : "gap-3 px-3"
                  } ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} className="shrink-0" />
                {!collapsed && (
                  <>
                    <span>{item.label}</span>
                    <ChevronRight className="ml-auto" size={16} />
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-4">
        <div
          className={`mb-4 flex items-center ${
            collapsed ? "justify-center" : "gap-3 px-2"
          }`}
          title={collapsed ? organization?.organizationName : undefined}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/20 font-semibold text-blue-300">
            {organization?.organizationName?.charAt(0).toUpperCase() || "O"}
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {organization?.organizationName}
              </p>
              <p className="truncate text-xs text-slate-400">
                {organization?.email}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          title={collapsed ? "Sign out" : undefined}
          className={`flex w-full items-center rounded-xl py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 ${
            collapsed ? "justify-center px-3" : "gap-3 px-3"
          }`}
        >
          <LogOut size={18} />
          {!collapsed && "Sign out"}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col overflow-hidden bg-slate-950 transition-[width] duration-300 lg:flex ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        <SidebarContent collapsed={sidebarCollapsed} />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />

          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-slate-950">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 z-10 rounded-lg p-2 text-slate-300 hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>

            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div
        className={`dashboard-main-wrapper min-h-screen min-w-0 ${
          sidebarCollapsed ? "sidebar-collapsed" : ""
        }`}
      >
        <header className="sticky top-0 z-20 flex h-16 min-w-0 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <button
              onClick={() => setSidebarCollapsed((previous) => !previous)}
              className="hidden rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:block"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={21} />
              ) : (
                <PanelLeftClose size={21} />
              )}
            </button>

            <p className="truncate text-sm font-medium text-slate-500">
              Organization Workspace
            </p>
          </div>

          <div className="ml-3 flex shrink-0 items-center gap-2 text-sm text-slate-600">
            <span className="hidden sm:inline">Welcome,</span>
            <span className="max-w-40 truncate font-semibold text-slate-900">
              {organization?.organizationName}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
