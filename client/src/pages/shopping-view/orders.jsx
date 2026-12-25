import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersByUserId } from "@/store/shop/order-slice";

import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Dialog } from "@/components/ui/dialog";

import ShoppingOrderDetailsView from "./order-details-view";
function ShoppingOrders() {
  const dispatch = useDispatch();

  const [openDetails, setOpenDetails] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const { orderList, isLoading } = useSelector((state) => state.shopOrder);

  useEffect(() => {
    dispatch(getAllOrdersByUserId());
  }, [dispatch]);

  // Open Order Details Dialog
  function handleViewDetails(orderId) {
    setSelectedOrderId(orderId);
    setOpenDetails(true);
  }

  if (isLoading) {
    return <div className="p-10 text-center">Loading your orders...</div>;
  }

  if (!orderList || orderList.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">No Orders Found</h2>

        <p className="text-muted-foreground">
          You haven't placed any orders yet.
        </p>

        <Button asChild>
          <Link to="/shop/home">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-5">
      <h1 className="text-2xl font-bold">My Orders</h1>

      {/* Order List */}
      {orderList.map((order) => (
        <div
          key={order._id}
          className="space-y-4 rounded-xl border p-5 shadow-sm"
        >
          {/* Order Information */}
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Order ID</p>

              <p className="break-all font-semibold">{order._id}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Order Status</p>

              <p className="font-semibold capitalize">{order.orderStatus}</p>
            </div>
          </div>

          {/* Order Products */}
          <div className="space-y-3">
            {order.cartItems?.map((item, index) => (
              <div
                key={item.productId || index}
                className="flex items-center gap-4"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-16 w-16 rounded-md object-cover"
                />

                <div className="flex-1">
                  <p className="font-semibold">{item.title}</p>

                  <p className="text-sm text-muted-foreground">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="font-semibold">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Payment Information */}
          <div className="flex flex-wrap justify-between gap-3 border-t pt-4">
            <div>
              <p className="text-sm text-muted-foreground">Payment Method</p>

              <p className="font-semibold uppercase">{order.paymentMethod}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>

              <p className="font-bold">${order.totalAmount?.toFixed(2)}</p>
            </div>
          </div>

          {/* View Order Details */}
          <div className="flex justify-end border-t pt-4">
            <Button
              onClick={() => handleViewDetails(order._id)}
              className="bg-violet-600 hover:bg-violet-700"
            >
              View Details
            </Button>
          </div>
        </div>
      ))}

      {/* Order Details Dialog */}
      <Dialog open={openDetails} onOpenChange={setOpenDetails}>
        <ShoppingOrderDetailsView
          orderId={selectedOrderId}
          open={openDetails}
        />
      </Dialog>
    </div>
  );
}

export default ShoppingOrders;
