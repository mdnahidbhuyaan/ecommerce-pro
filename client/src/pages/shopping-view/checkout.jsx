import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useSelector, useDispatch } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { createNewOrder, getAllOrdersByUserId } from "@/store/shop/order-slice";

function ShoppingCheckout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();



  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);

 const { cartItems } = useSelector((state) => state.shopCart);

 const { isLoading } = useSelector((state) => state.shopOrder);


  // Calculate Cart Total
  const totalCartAmount =
    cartItems?.items?.length > 0
      ? cartItems.items.reduce(
          (sum, currentItem) =>
            sum +
            (currentItem?.salePrice > 0
              ? currentItem.salePrice
              : currentItem.price) *
              currentItem.quantity,
          0,
        )
      : 0;

  // Create COD Order


async function handleCreateOrder() {
  try {
    // Check cart
    if (!cartItems?.items?.length) {
      toast.error("Your cart is empty!");
      return;
    }

    // Check selected address
    if (!currentSelectedAddress?._id) {
      toast.error("Please select a delivery address!");
      return;
    }

    // Prepare order data
    const orderData = {
      addressId: currentSelectedAddress._id,
    };

    // Create order
    const response = await dispatch(createNewOrder(orderData)).unwrap();

    if (response.success) {
      // Refresh customer order list
      await dispatch(getAllOrdersByUserId()).unwrap();

      toast.success("Order placed successfully!");

      navigate("/shop/order-success");
    }
  } catch (error) {
    console.error("Order Creation Error:", error);

    toast.error(error?.message || "Failed to place order!");
  }
}


  return (
    <div className="flex flex-col">
      {/* Checkout Banner */}
      <div className="relative h-[400px] w-full overflow-hidden">
        <img
          src={img}
          alt="Checkout banner"
          className="h-full w-full object-cover object-center"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
        {/* Address Section */}
        <Address
          setCurrentSelectedAddress={setCurrentSelectedAddress}
          currentSelectedAddress={currentSelectedAddress}
        />

        {/* Order Summary */}
        <div className="flex flex-col gap-4">
          {cartItems?.items?.length > 0 ? (
            cartItems.items.map((item) => (
              <UserCartItemsContent
                key={item.productId?._id || item.productId}
                cartItem={item}
              />
            ))
          ) : (
            <p className="text-center text-muted-foreground">
              Your cart is empty!
            </p>
          )}

          {/* Total Amount */}
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="font-bold">Total</span>

              <span className="font-bold">${totalCartAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Place Order Button */}
          <div className="mt-4 w-full">
            <Button
              onClick={handleCreateOrder}
              disabled={
                isLoading ||
                !cartItems?.items?.length ||
                !currentSelectedAddress?._id
              }
              className="w-full"
            >
              {isLoading
                ? "Placing Order..."
                : "Place Order (Cash on Delivery)"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShoppingCheckout;
