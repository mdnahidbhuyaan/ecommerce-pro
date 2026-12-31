import { Route, Routes } from "react-router-dom";

import AuthLayout from "./components/auth/layout";
import AuthLogin from "./pages/auth/login";
import AuthRegister from "./pages/auth/register";

import AdminLayout from "./components/admin-view/layout";
import AdminDashboard from "./pages/admin-view/dashboard";
import AdminProduct from "./pages/admin-view/products";
import AdminOrders from "./pages/admin-view/orders";
import AdminFeatures from "./pages/admin-view/features";

import ShoppingLayout from "./components/shopping-view/layout";
import ShoppingHome from "./pages/shopping-view/home";
import ShoppingListing from "./pages/shopping-view/listing";
import ShoppingCheckout from "./pages/shopping-view/checkout";
import ShoppingAccount from "./pages/shopping-view/account";
import OrderSuccess from "./pages/shopping-view/order-success";
import ShoppingOrders from "./pages/shopping-view/orders";
import SearchProducts from "./pages/shopping-view/search";
import AiAssistant from "./pages/shopping-view/ai-assistant";

import NotFound from "./pages/not-found";
import UnauthPage from "./pages/unauth-page";

import CheckAuth from "./components/common/check-auth";

import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { checkAuth } from "./store/auth-slice";

import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "sonner";

const App = () => {
  const { user, isAuthenticated, isLoading } = useSelector(
    (state) => state.auth,
  );

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (isLoading) {
    return <Skeleton className="h-[600px] w-[800px] bg-slate-50" />;
  }

  return (
    <div className="flex flex-col overflow-hidden bg-white">
      <Toaster position="top-right" richColors />

      <Routes>
        {/* Root Route */}
        <Route
          path="/"
          element={<CheckAuth isAuthenticated={isAuthenticated} user={user} />}
        />

        {/* Authentication Routes */}
        <Route
          path="/auth"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <AuthLayout />
            </CheckAuth>
          }
        >
          <Route path="login" element={<AuthLogin />} />
          <Route path="register" element={<AuthRegister />} />
        </Route>

        {/* Admin Routes - Admin Only */}
        <Route
          path="/admin"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user} adminOnly>
              <AdminLayout />
            </CheckAuth>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProduct />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="features" element={<AdminFeatures />} />
        </Route>

        {/* Shopping Routes */}
        <Route path="/shop" element={<ShoppingLayout />}>
          {/* Public Routes */}
          <Route path="home" element={<ShoppingHome />} />
          <Route path="listing" element={<ShoppingListing />} />
          <Route path="search" element={<SearchProducts />} />

          {/* AI Shopping Assistant */}
          <Route path="ai-assistant" element={<AiAssistant />} />

          {/* Protected Customer Routes */}
          <Route
            path="checkout"
            element={
              <CheckAuth
                isAuthenticated={isAuthenticated}
                user={user}
                requireAuth
              >
                <ShoppingCheckout />
              </CheckAuth>
            }
          />

          <Route
            path="account"
            element={
              <CheckAuth
                isAuthenticated={isAuthenticated}
                user={user}
                requireAuth
              >
                <ShoppingAccount />
              </CheckAuth>
            }
          />

          <Route
            path="orders"
            element={
              <CheckAuth
                isAuthenticated={isAuthenticated}
                user={user}
                requireAuth
              >
                <ShoppingOrders />
              </CheckAuth>
            }
          />

          <Route
            path="order-success"
            element={
              <CheckAuth
                isAuthenticated={isAuthenticated}
                user={user}
                requireAuth
              >
                <OrderSuccess />
              </CheckAuth>
            }
          />
        </Route>

        {/* Other Routes */}
        <Route path="/unauth-page" element={<UnauthPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

export default App;
