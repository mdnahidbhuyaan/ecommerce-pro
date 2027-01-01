import { Outlet } from "react-router-dom";
import ShoppingHeader from "./header";
import Footer from "./footer";

function ShoppingLayout() {
  return (
    <>
      <ShoppingHeader />

      <main className="pt-16">
        <Outlet />
      </main>
<div>
  <Footer/>
</div>

     
    </>
  );
}

export default ShoppingLayout;
