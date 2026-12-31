/* eslint-disable no-unused-vars */

import {
  HousePlug,
  LogOut,
  Menu,
  ShoppingCart,
  UserCog,
  Bot,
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
import { Label } from "../ui/label";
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
    <nav className="flex flex-col mb-3 lg:mb-0 lg:items-center gap-5 lg:flex-row mt-5">
      {shoppingViewHeaderMenuItems.map((menuItem) => (
        <Label
          onClick={() => handleNavigate(menuItem)}
          key={menuItem.id}
          className="text-sm font-semibold cursor-pointer"
        >
          {menuItem.label}
        </Label>
      ))}

      {/* AI Shopping Assistant */}

      <Link
        to="/shop/ai-assistant"
        className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
          location.pathname === "/shop/ai-assistant"
            ? "text-blue-600"
            : "text-foreground hover:text-blue-600"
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

  // Authentication Debugging
  useEffect(() => {
    console.log("========== AUTH STATUS ==========");
    console.log("Is Authenticated:", isAuthenticated);
    console.log("User Information:", user);
    console.log("Username:", user?.userName);
    console.log("=================================");
  }, [isAuthenticated, user]);

  // Fetch Cart Only When Authenticated
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      console.log("Fetching Cart for User:", user.id);
      dispatch(fetchCartItems(user.id));
    } else {
      console.log("Cart Fetch Skipped: User Not Authenticated");
    }
  }, [dispatch, isAuthenticated, user?.id]);

  // Logout Function
  async function handleLogout() {
    try {
      console.log("========== LOGOUT STARTED ==========");

      const response = await dispatch(logoutUser()).unwrap();

      console.log("Logout API Response:", response);
      console.log("Logout Successful!");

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
          className="h-11 px-8 text-base font-bold rounded-lg shadow-sm"
        >
          Login
        </Button>
      </div>
    );
  }

  // ================= AUTHENTICATED USER =================

  return (
    <div className="flex lg:items-center lg:flex-row flex-col gap-4">
      {/* Shopping Cart */}

      <Sheet open={openCartSheet} onOpenChange={setOpenCartSheet}>
        <Button
          onClick={() => setOpenCartSheet(true)}
          variant="outline"
          className="relative w-10 h-10"
        >
          <ShoppingCart className="w-6 h-6" />

          <span className="absolute top-[-5px] right-[2px] text-sm">
            {cartItems?.items?.length || 0}
          </span>

          <span className="sr-only">User Cart</span>
        </Button>

        <UserCartWrapper
          setOpenCartSheet={setOpenCartSheet}
          cartItems={cartItems?.items?.length > 0 ? cartItems.items : []}
        />
      </Sheet>

      {/* User Avatar and Dropdown */}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="bg-black cursor-pointer">
            <AvatarFallback className="bg-black text-white font-extrabold">
              {user?.userName?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>

        <DropdownMenuContent side="right" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-sm font-semibold text-black">
              Logged in as {user?.userName}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={() => navigate("/shop/account")}>
              <UserCog className="mr-2 h-4 w-4" />
              Account
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={handleLogout}>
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

  useEffect(() => {
    console.log("========== SHOPPING HEADER ==========");
    console.log("Authentication:", isAuthenticated);
    console.log("Current User:", user);
    console.log("=====================================");
  }, [isAuthenticated, user]);

  return (
    <header className="fixed top-0 left-0 z-50 w-full shadow-md bg-background">
      <div className="relative flex h-16 items-center justify-between px-4 md:px-6">
        {/* Logo */}

        <Link to="/shop/home" className="flex items-center gap-2">
          <HousePlug className="h-6 w-6" />

          <span className="font-bold text-2xl">Ecommerce</span>
        </Link>

        {/* Mobile Menu */}

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="lg:hidden">
              <Menu className="h-6 w-6" />

              <span className="sr-only">Toggle header menu</span>
            </Button>
          </SheetTrigger>

          <SheetContent side="left" className="w-full max-w-xs px-5">
            <MenuItems />
            <HeaderRightContent />
          </SheetContent>
        </Sheet>

        {/* Desktop Navigation */}

        <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 -translate-y-3">
          <MenuItems />
        </div>

        {/* Desktop Right Content */}

        <div className="hidden lg:block">
          <HeaderRightContent />
        </div>
      </div>
    </header>
  );
}

export default ShoppingHeader;
