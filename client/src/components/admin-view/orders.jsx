/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";

import AdminOrdersDetailsView from "./order-details";

import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  resetOrderDetails,
} from "@/store/admin/order-slice";

// Order Status Badge Colors
const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
};

function AdminOrdersView() {
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const dispatch = useDispatch();

  const { orderList, isLoading } = useSelector((state) => state.adminOrder);

  // Fetch All Orders
  useEffect(() => {
    dispatch(getAllOrdersForAdmin());
  }, [dispatch]);

  // Open Order Details
  function handleViewDetails(orderId) {
    setSelectedOrderId(orderId);

    dispatch(resetOrderDetails());

    dispatch(getOrderDetailsForAdmin(orderId))
      .unwrap()
      .then((response) => {
        console.log("Complete Order Details:", response.data);
      })
      .catch((error) => {
        console.log("Failed to fetch Order Details:", error);
      });

    setOpenDetailsDialog(true);
  }

  // Close Dialog
  function handleCloseDialog(open) {
    setOpenDetailsDialog(open);

    if (!open) {
      setSelectedOrderId(null);
      dispatch(resetOrderDetails());
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl font-bold">All Orders</CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage and track all customer orders.
        </p>
      </CardHeader>

      <CardContent>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium">
            Total Orders: {orderList?.length || 0}
          </p>
        </div>

        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Order Price</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center">
                    Loading orders...
                  </TableCell>
                </TableRow>
              ) : orderList?.length > 0 ? (
                orderList.map((orderItem) => {
                  const firstProduct = orderItem.cartItems?.[0];

                  const totalQuantity =
                    orderItem.cartItems?.reduce(
                      (total, item) => total + Number(item.quantity || 0),
                      0,
                    ) || 0;

                  return (
                    <TableRow key={orderItem._id}>
                      {/* Order ID */}
                      <TableCell className="font-medium">
                        #{orderItem._id.slice(-8).toUpperCase()}
                      </TableCell>

                      {/* Product Information */}
                      <TableCell>
                        {firstProduct ? (
                          <div className="flex min-w-[180px] items-center gap-3">
                            <img
                              src={firstProduct.image}
                              alt={firstProduct.title}
                              className="h-12 w-12 rounded-md border object-cover"
                            />

                            <div className="max-w-[150px]">
                              <p className="truncate text-sm font-medium">
                                {firstProduct.title}
                              </p>

                              {orderItem.cartItems.length > 1 && (
                                <p className="text-xs text-muted-foreground">
                                  +{orderItem.cartItems.length - 1} more
                                  products
                                </p>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            No product
                          </span>
                        )}
                      </TableCell>

                      {/* Order Date */}
                      <TableCell className="whitespace-nowrap">
                        {orderItem.createdAt
                          ? new Date(orderItem.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "Date unavailable"}
                      </TableCell>

                      {/* Order Status */}
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            statusColors[orderItem.orderStatus] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {orderItem.orderStatus || "N/A"}
                        </span>
                      </TableCell>

                      {/* Total Quantity */}
                      <TableCell>{totalQuantity}</TableCell>

                      {/* Order Price */}
                      <TableCell className="whitespace-nowrap font-semibold">
                        ৳{Number(orderItem.totalAmount || 0).toFixed(2)}
                      </TableCell>

                      {/* Action */}
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          onClick={() => handleViewDetails(orderItem._id)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No orders found!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Order Details Dialog */}
        <Dialog open={openDetailsDialog} onOpenChange={handleCloseDialog}>
          <AdminOrdersDetailsView
            orderId={selectedOrderId}
            open={openDetailsDialog}
          />
        </Dialog>
      </CardContent>
    </Card>
  );
}

export default AdminOrdersView;
