import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { getAllOrdersByUserId } from "@/store/shop/order-slice";

import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Dialog } from "../ui/dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import ShoppingOrderDetailsView from "./order-details";

function ShoppingOrders() {
  const dispatch = useDispatch();

  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const { orderList, isLoading } = useSelector((state) => state.shopOrder);

  const { user } = useSelector((state) => state.auth);

  // Fetch all user orders
  useEffect(() => {
    if (user?._id || user?.id) {
      dispatch(getAllOrdersByUserId());
    }
  }, [dispatch, user?._id, user?.id]);

  // Open order details
  function handleViewDetails(orderId) {
    setSelectedOrderId(orderId);
    setOpenDetailsDialog(true);
  }

  // Close order details dialog
  function handleCloseDialog(open) {
    setOpenDetailsDialog(open);

    if (!open) {
      setSelectedOrderId(null);
    }
  }

  // Order status design
  function getStatusStyle(status) {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-black text-white hover:bg-black";

      case "confirmed":
        return "bg-green-600 text-white hover:bg-green-700";

      case "shipped":
        return "bg-blue-600 text-white hover:bg-blue-700";

      case "delivered":
        return "bg-yellow-500 text-white hover:bg-yellow-700";

      case "cancelled":
        return "bg-red-600 text-white hover:bg-red-700";

      default:
        return "bg-gray-500 text-white";
    }
  }

  // Loading state
  if (isLoading) {
    return <div className="p-10 text-center">Loading your orders...</div>;
  }

  // Empty order state
  if (!orderList || orderList.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-bold">No Orders Found</h2>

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
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Order History</CardTitle>
      </CardHeader>

      <CardContent>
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
              {orderList.map((orderItem) => (
                <TableRow key={orderItem._id}>
                  {/* Order ID */}
                  <TableCell className="font-medium">
                    {orderItem._id.slice(-8)}
                  </TableCell>

                  {/* Order Date */}
                  <TableCell>
                    {orderItem.createdAt
                      ? new Date(orderItem.createdAt).toLocaleDateString(
                          "en-GB",
                        )
                      : orderItem.orderDate
                        ? new Date(orderItem.orderDate).toLocaleDateString(
                            "en-GB",
                          )
                        : "N/A"}
                  </TableCell>

                  {/* Order Status */}
                  <TableCell>
                    <Badge
                      className={`rounded-full border-0 px-4 py-1 capitalize ${getStatusStyle(
                        orderItem.orderStatus,
                      )}`}
                    >
                      {orderItem.orderStatus}
                    </Badge>
                  </TableCell>

                  {/* Order Price */}
                  <TableCell className="font-semibold">
                    ${Number(orderItem.totalAmount || 0).toFixed(2)}
                  </TableCell>

                  {/* View Details */}
                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      onClick={() => handleViewDetails(orderItem._id)}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Single reusable Dialog */}
      <Dialog open={openDetailsDialog} onOpenChange={handleCloseDialog}>
        <ShoppingOrderDetailsView
          orderId={selectedOrderId}
          open={openDetailsDialog}
        />
      </Dialog>
    </Card>
  );
}

export default ShoppingOrders;
