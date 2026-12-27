import { useEffect,  } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getOrderDetails, resetOrderDetails } from "@/store/shop/order-slice";

import { DialogContent } from "../ui/dialog";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";

function ShoppingOrderDetailsView({ orderId, open }) {
  const dispatch = useDispatch();

  const { orderDetails, isOrderDetailsLoading } = useSelector(
    (state) => state.shopOrder,
  );

  // Fetch selected order details
  useEffect(() => {
    if (open && orderId) {
      dispatch(resetOrderDetails());
      dispatch(getOrderDetails(orderId));
    }

    return () => {
      if (!open) {
        dispatch(resetOrderDetails());
      }
    };
  }, [dispatch, orderId, open]);

  // Prevent showing previous order data
  const order = orderDetails?._id === orderId ? orderDetails : null;

  return (
    <DialogContent className="sm:max-w-[600px]">
      <div className="grid max-h-[80vh] gap-6 overflow-y-auto p-1">
        {isOrderDetailsLoading && !order ? (
          <p className="py-10 text-center">Loading order details...</p>
        ) : !order ? (
          <p className="py-10 text-center text-muted-foreground">
            Order details not found!
          </p>
        ) : (
          <>
            {/* Order Information */}
            <div className="grid gap-3">
              <h2 className="text-lg font-semibold">Order Information</h2>

              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">Order ID</p>
                <Label className="break-all">{order._id}</Label>
              </div>

              <div className="flex items-center justify-between">
                <p className="font-medium">Order Date</p>
                <Label>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("en-GB")
                    : order.orderDate
                      ? new Date(order.orderDate).toLocaleDateString("en-GB")
                      : "N/A"}
                </Label>
              </div>

              <div className="flex items-center justify-between">
                <p className="font-medium">Order Price</p>
                <Label>${Number(order.totalAmount || 0).toFixed(2)}</Label>
              </div>

              <div className="flex items-center justify-between">
                <p className="font-medium">Order Status</p>
                <Label className="capitalize">{order.orderStatus}</Label>
              </div>
            </div>

            <Separator />

            {/* Order Products */}
            <div className="grid gap-4">
              <h2 className="font-semibold">Order Details</h2>

              <div className="grid grid-cols-1 gap-4">
                {order.cartItems?.map((item, index) => (
                  <div
                    key={item.productId || index}
                    className="grid gap-3 rounded-lg border p-4"
                  >
                    {/* Product Image */}
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-40 w-full rounded-md object-cover"
                    />

                    {/* Product Title */}
                    <h3 className="font-semibold">{item.title}</h3>

                    {/* Product Price */}
                    <p className="text-sm text-muted-foreground">
                      Price: ${Number(item.price || 0).toFixed(2)}
                    </p>

                    {/* Product Quantity */}
                    <p className="text-sm text-muted-foreground">
                      Quantity: {item.quantity}
                    </p>

                    <Separator />

                    {/* Product Subtotal */}
                    <p className="font-semibold">
                      Subtotal: $
                      {(
                        Number(item.price || 0) * Number(item.quantity || 0)
                      ).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Shipping Information */}
            <div className="grid gap-3">
              <h2 className="font-semibold">Shipping Information</h2>

              <div className="grid gap-1 text-sm text-muted-foreground">
                <span>{order.addressInfo?.address}</span>

                <span>{order.addressInfo?.city}</span>

                <span>Postcode: {order.addressInfo?.pincode}</span>

                <span>Phone: {order.addressInfo?.phone}</span>

                {order.addressInfo?.notes && (
                  <span>Notes: {order.addressInfo.notes}</span>
                )}
              </div>
            </div>

            <Separator />

            {/* Payment Information */}
            <div className="grid gap-3">
              <h2 className="font-semibold">Payment Information</h2>

              <div className="flex justify-between">
                <span>Payment Method</span>
                <Label className="uppercase">{order.paymentMethod}</Label>
              </div>

              <div className="flex justify-between">
                <span>Payment Status</span>
                <Label className="capitalize">{order.paymentStatus}</Label>
              </div>
            </div>
          </>
        )}
      </div>
    </DialogContent>
  );
}

export default ShoppingOrderDetailsView;
