/* eslint-disable no-unused-vars */

import {
  BadgeCheck,
  ChartNoAxesCombined,
  LayoutDashboard,
  ShoppingBasket,
  X,
} from "lucide-react";
import { Fragment } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";

const adminSidebarMenuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "products",
    label: "Products",
    path: "/admin/products",
    icon: ShoppingBasket,
  },
  {
    id: "orders",
    label: "Orders",
    path: "/admin/orders",
    icon: BadgeCheck,
  },
];

function MenuItems({ setOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="mt-8 flex flex-col gap-2">
      <p className="mb-2 px-4 text-xs font-semibold uppercase tracking-[2px] text-slate-400">
        Main Menu
      </p>

      {adminSidebarMenuItems.map((menuItem) => {
        const Icon = menuItem.icon;
        const isActive = location.pathname === menuItem.path;

        return (
          <button
            key={menuItem.id}
            onClick={() => {
              navigate(menuItem.path);
              setOpen?.(false);
            }}
            className={`group relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-300 ${
              isActive
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon
              size={20}
              strokeWidth={2}
              className={`transition-transform duration-300 ${
                isActive ? "text-white" : "text-slate-400 group-hover:scale-110 group-hover:text-blue-400"
              }`}
            />

            <span>{menuItem.label}</span>

            {isActive && (
              <span className="ml-auto h-2 w-2 rounded-full bg-white" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

function SidebarContent({ setOpen }) {
  return (
    <div className="flex h-full flex-col bg-[#111827] px-5 py-6 text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-slate-700/70 pb-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
          <ChartNoAxesCombined size={25} strokeWidth={2.5} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-wide">
            Admin Panel
          </h1>
          <p className="mt-1 text-xs font-medium tracking-wider text-slate-400">
            MANAGEMENT SYSTEM
          </p>
        </div>
      </div>

      {/* Navigation */}
      <MenuItems setOpen={setOpen} />

      {/* Bottom Section */}
      <div className="mt-auto rounded-xl border border-slate-700 bg-slate-800/70 p-4">
        <p className="text-sm font-semibold text-white">
          E-Commerce Admin
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Manage your store efficiently.
        </p>
      </div>
    </div>
  );
}

function AdminSidebar({ open, setOpen }) {
  return (
    <Fragment>
      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="w-72 border-r-0 bg-[#111827] p-0 text-white"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Admin Navigation</SheetTitle>
          </SheetHeader>

          <SidebarContent setOpen={setOpen} />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen w-72 flex-col lg:flex">
        <SidebarContent />
      </aside>
    </Fragment>
  );
}

export default AdminSidebar;
