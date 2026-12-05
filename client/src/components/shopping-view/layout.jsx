import { Outlet } from "react-router-dom";
import ShoppingHeader from "./header";

function ShoppingLayout() {
return (
  <div className="flex flex-col bg-slate-100">
    <ShoppingHeader />

    <main className="flex flex-col w-full pt-16">
      <Outlet />
    </main>
  </div>
);
}

export default ShoppingLayout;
