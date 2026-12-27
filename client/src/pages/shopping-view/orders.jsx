import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersByUserId } from "@/store/shop/order-slice";

import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Dialog } from "@/components/ui/dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import ShoppingOrderDetailsView from "./order-details-view";

function ShoppingOrders() {
  const dispatch = useDispatch();

  const [openDetails, setOpenDetails] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const { orderList, isLoading } = useSelector((state) => state.shopOrder);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user?._id || user?.id) {
      dispatch(getAllOrdersByUserId());
    }
  }, [dispatch, user?._id, user?.id]);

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

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-5">
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <h1 className="mb-6 text-xl font-semibold">Order History</h1>

        <p className="mb-3 text-red-500">Total Orders: {orderList.length}</p>

        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Order Status</TableHead>
                <TableHead>Order Price</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orderList.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-medium">
                    {order._id.slice(-8)}
                  </TableCell>

                  <TableCell>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString("en-GB")
                      : "N/A"}
                  </TableCell>

                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusColors[order.orderStatus] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.orderStatus || "N/A"}
                    </span>
                  </TableCell>

                  <TableCell className="font-semibold">
                    ${Number(order.totalAmount || 0).toFixed(2)}
                  </TableCell>

                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      onClick={() => handleViewDetails(order._id)}
                      className="bg-black text-white hover:bg-gray-800"
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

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
