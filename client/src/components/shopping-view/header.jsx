/* eslint-disable no-unused-vars */

import {
  HousePlug,
  LogOut,
  Menu,
  ShoppingCart,
  UserCog,
  Bot,
  X,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { Sheet, SheetTrigger, SheetContent } from "../ui/sheet";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { shoppingViewHeaderMenuItems } from "@/config";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "../ui/dropdown-menu";

import { Avatar, AvatarFallback } from "../ui/avatar";

import { logoutUser } from "@/store/auth-slice";
import UserCartWrapper from "./cart-wrapper";

import { useEffect, useState } from "react";
import { fetchCartItems } from "@/store/shop/cart-slice";
import { toast } from "sonner";

// ================= MENU ITEMS =================

function MenuItems() {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchParams, setSearchParams] = useSearchParams();

  function handleNavigate(getCurrentMenuItems) {
    sessionStorage.removeItem("filters");

    const currentFilters =
      getCurrentMenuItems.id !== "home" &&
      getCurrentMenuItems.id !== "products" &&
      getCurrentMenuItems.id !== "search"
        ? {
            category: [getCurrentMenuItems.id],
          }
        : null;

    sessionStorage.setItem("filters", JSON.stringify(currentFilters));

    location.pathname.includes("listing") && currentFilters !== null
      ? setSearchParams(
          new URLSearchParams(`?category=${getCurrentMenuItems.id}`),
        )
      : navigate(getCurrentMenuItems.path);
  }

  return (
    <nav className="mt-5 flex flex-col gap-2 lg:mt-0 lg:flex-row lg:items-center lg:gap-1">
      {/* HOME, PRODUCTS, SEARCH */}

      {shoppingViewHeaderMenuItems.map((menuItem) => {
const isActive =
  menuItem.id === "home"
    ? location.pathname === "/shop/home" || location.pathname === "/shop"
    : menuItem.id === "products"
      ? location.pathname === "/shop/listing" && !searchParams.has("category")
      : menuItem.id === "search"
        ? location.pathname === menuItem.path
        : location.pathname.includes("/shop/listing") &&
          searchParams.get("category") === menuItem.id;

        return (
          <button
            key={menuItem.id}
            onClick={() => handleNavigate(menuItem)}
            className={`rounded-xl px-4 py-2.5 text-left text-sm font-bold transition-all duration-300 lg:py-2 ${
              isActive
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
                : "bg-transparent text-gray-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            {menuItem.label}
          </button>
        );
      })}

      {/* AI SHOPPING ASSISTANT */}

      <Link
        to="/shop/ai-assistant"
        className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 ${
          location.pathname === "/shop/ai-assistant"
            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
            : "bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 hover:from-blue-600 hover:to-indigo-600 hover:text-white"
        }`}
      >
        <Bot className="h-4 w-4" />
        AI Assistant
      </Link>
    </nav>
  );
}

// ================= HEADER RIGHT CONTENT =================

function HeaderRightContent() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const { cartItems } = useSelector((state) => state.shopCart);

  const [openCartSheet, setOpenCartSheet] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Fetch Cart Only When Authenticated

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      dispatch(fetchCartItems(user.id));
    }
  }, [dispatch, isAuthenticated, user?.id]);

  // Logout Function

  async function handleLogout() {
    try {
      await dispatch(logoutUser()).unwrap();

      toast.success("Logout successful!");

      setOpenCartSheet(false);

      navigate("/shop/home", { replace: true });
    } catch (error) {
      console.error("Logout Failed:", error);

      toast.error(error?.message || "Logout failed!");
    }
  }

  // ================= LOGIN BUTTON =================

  if (!isAuthenticated) {
    return (
      <div className="flex items-center">
        <Button
          onClick={() => navigate("/auth/login")}
          className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg sm:h-11 sm:px-8 sm:text-base"
        >
          Login
        </Button>
      </div>
    );
  }

  // ================= AUTHENTICATED USER =================

  return (
    <div className="flex items-center gap-3">
      {/* SHOPPING CART */}

      <Sheet open={openCartSheet} onOpenChange={setOpenCartSheet}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            className="relative h-10 w-10 rounded-xl border-gray-200 bg-white text-gray-700 shadow-sm transition-all duration-300 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 sm:h-11 sm:w-11"
          >
            <ShoppingCart className="h-5 w-5" />

            {cartItems?.items?.length > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-1 text-[10px] font-bold text-white shadow-md">
                {cartItems.items.length}
              </span>
            )}

            <span className="sr-only">User Cart</span>
          </Button>
        </SheetTrigger>

        <UserCartWrapper
          setOpenCartSheet={setOpenCartSheet}
          cartItems={cartItems?.items?.length > 0 ? cartItems.items : []}
        />
      </Sheet>

      {/* USER AVATAR AND DROPDOWN */}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="rounded-full outline-none ring-offset-2 transition-all duration-300 hover:ring-2 hover:ring-blue-400 focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Open user menu"
          >
            <Avatar className="h-10 w-10 cursor-pointer border-2 border-blue-100 bg-gradient-to-br from-blue-600 to-indigo-600 sm:h-11 sm:w-11">
              <AvatarFallback className="bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white">
                {user?.userName?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="bottom"
          align="end"
          className="mt-2 w-60 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-3 py-3">
              <p className="text-xs font-medium text-gray-400">Logged in as</p>

              <p className="mt-1 truncate text-sm font-bold text-gray-800">
                {user?.userName}
              </p>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => navigate("/shop/account")}
              className="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 focus:bg-blue-50 focus:text-blue-700"
            >
              <UserCog className="mr-2 h-4 w-4" />
              My Account
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 focus:bg-red-50 focus:text-red-700"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// ================= SHOPPING HEADER =================

function ShoppingHeader() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [openMobileMenu, setOpenMobileMenu] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-[100] w-full border-b border-gray-100 bg-white/95 shadow-md backdrop-blur-xl">
      {" "}
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-3 sm:h-[72px] sm:px-5 lg:px-8">
        {/* LOGO */}

        <Link
          to="/shop/home"
          className="group flex shrink-0 items-center gap-2 sm:gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 transition-all duration-300 group-hover:scale-110 sm:h-11 sm:w-11">
            <HousePlug className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>

          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-gray-900 sm:text-xl">
              Ecommerce
            </span>

            <span className="-mt-1 hidden text-[9px] font-bold uppercase tracking-[0.2em] text-blue-600 sm:block">
              Your Shopping Partner
            </span>
          </div>
        </Link>

        {/* MOBILE MENU */}

        <div className="flex items-center gap-2 lg:hidden">
          <Sheet open={openMobileMenu} onOpenChange={setOpenMobileMenu}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl border-gray-200 bg-white text-gray-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle header menu</span>
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-[85%] max-w-[320px] border-r border-gray-100 bg-white px-5"
            >
              {/* MOBILE LOGO */}

              <Link
                to="/shop/home"
                onClick={() => setOpenMobileMenu(false)}
                className="mt-5 flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                  <HousePlug className="h-5 w-5" />
                </div>

                <span className="text-xl font-extrabold text-gray-900">
                  Ecommerce
                </span>
              </Link>

              <div className="my-5 h-px bg-gray-100" />

              {/* MOBILE NAVIGATION */}

              <div onClick={() => setOpenMobileMenu(false)}>
                <MenuItems />
              </div>

              <div className="my-5 h-px bg-gray-100" />

              {/* MOBILE USER CONTENT */}

              <HeaderRightContent />
            </SheetContent>
          </Sheet>
        </div>

        {/* DESKTOP NAVIGATION */}

        <div className="hidden lg:block">
          <MenuItems />
        </div>

        {/* DESKTOP RIGHT CONTENT */}

        <div className="hidden lg:block">
          <HeaderRightContent />
        </div>
      </div>
    </header>
  );
}

export default ShoppingHeader;
