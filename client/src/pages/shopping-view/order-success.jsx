import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { clearCart } from "@/store/shop/cart-slice";

function OrderSuccess() {
  const dispatch = useDispatch();

  const { orderDetails } = useSelector((state) => state.shopOrder);

  // CLEAR REDUX CART AFTER SUCCESSFUL ORDER
  useEffect(() => {
    if (orderDetails?._id) {
      dispatch(clearCart());
    }
  }, [orderDetails?._id, dispatch]);

  if (!orderDetails) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 p-5">
        <h2 className="text-xl font-bold">Order Information Not Found</h2>

        <Button asChild>
          <Link to="/shop/home">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-[500px] items-center justify-center p-5">
      <div className="w-full max-w-2xl space-y-6 rounded-xl border p-6 text-center shadow-sm">
        <CheckCircle className="mx-auto h-16 w-16 text-green-600" />

        <h1 className="text-2xl font-bold">Order Placed Successfully!</h1>

        <p className="text-muted-foreground">
          Thank you for your purchase. Your order has been received.
        </p>

        <div className="space-y-3 rounded-lg bg-muted p-5 text-left">
          <div className="flex justify-between gap-3">
            <span>Order ID</span>
            <span className="break-all font-semibold">{orderDetails._id}</span>
          </div>

          <div className="flex justify-between">
            <span>Total Amount</span>
            <span className="font-semibold">
              ${orderDetails.totalAmount?.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Payment Method</span>
            <span className="font-semibold uppercase">
              {orderDetails.paymentMethod}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Payment Status</span>
            <span className="font-semibold capitalize">
              {orderDetails.paymentStatus}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Order Status</span>
            <span className="font-semibold capitalize">
              {orderDetails.orderStatus}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild className="flex-1">
            <Link to="/shop/account">View Details</Link>
          </Button>

          <Button asChild variant="outline" className="flex-1">
            <Link to="/shop/home">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
