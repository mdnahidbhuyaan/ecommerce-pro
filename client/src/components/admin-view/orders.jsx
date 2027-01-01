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
  <div className="w-full space-y-7 pb-8">

    {/* Page Heading */}
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          Order Management
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage, monitor and track all customer orders.
        </p>
      </div>

      <div className="w-fit rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
        Store Orders
      </div>
    </div>

    {/* Order Statistics */}
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div className="rounded-2xl border bg-white p-6 shadow-md shadow-gray-200/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <p className="text-sm font-medium text-gray-500">
          Total Orders
        </p>

        <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
          {orderList?.length || 0}
        </h2>

        <p className="mt-2 text-xs font-medium text-blue-600">
          All customer orders
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <p className="text-sm font-medium text-blue-100">
          Order Management
        </p>

        <h2 className="mt-3 text-2xl font-extrabold">
          Store Overview
        </h2>

        <p className="mt-2 text-xs text-blue-100">
          Keep track of your store activities.
        </p>
      </div>
    </div>

    {/* Orders Table Card */}
    <Card className="overflow-hidden rounded-2xl border bg-white shadow-lg shadow-gray-200/50">

      <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-white px-6 py-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-gray-900">
              All Orders
            </CardTitle>

            <p className="mt-1 text-sm text-muted-foreground">
              View customer purchases and order details.
            </p>
          </div>

          <span className="w-fit rounded-lg bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
            {orderList?.length || 0} Orders
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-0">

        <div className="overflow-x-auto">
          <Table>

            <TableHeader className="bg-gray-50">
              <TableRow className="hover:bg-gray-50">
                <TableHead className="whitespace-nowrap px-5 py-4 font-bold text-gray-700">
                  Order ID
                </TableHead>

                <TableHead className="font-bold text-gray-700">
                  Product
                </TableHead>

                <TableHead className="whitespace-nowrap font-bold text-gray-700">
                  Order Date
                </TableHead>

                <TableHead className="font-bold text-gray-700">
                  Status
                </TableHead>

                <TableHead className="font-bold text-gray-700">
                  Quantity
                </TableHead>

                <TableHead className="whitespace-nowrap font-bold text-gray-700">
                  Order Price
                </TableHead>

                <TableHead className="text-center font-bold text-gray-700">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>

              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-16 text-center">
                    <p className="font-medium text-gray-500">
                      Loading orders...
                    </p>
                  </TableCell>
                </TableRow>
              ) : orderList?.length > 0 ? (

                orderList.map((orderItem) => {
                  const firstProduct = orderItem.cartItems?.[0];

                  const totalQuantity =
                    orderItem.cartItems?.reduce(
                      (total, item) => total + Number(item.quantity || 0),
                      0
                    ) || 0;

                  return (
                    <TableRow
                      key={orderItem._id}
                      className="transition-colors duration-200 hover:bg-blue-50/40"
                    >

                      {/* Order ID */}
                      <TableCell className="px-5 py-5">
                        <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700">
                          #{orderItem._id.slice(-8).toUpperCase()}
                        </span>
                      </TableCell>

                      {/* Product */}
                      <TableCell>
                        {firstProduct ? (
                          <div className="flex min-w-[190px] items-center gap-3">
                            <div className="overflow-hidden rounded-xl border bg-gray-50 shadow-sm">
                              <img
                                src={firstProduct.image}
                                alt={firstProduct.title}
                                className="h-14 w-14 object-cover transition-transform duration-300 hover:scale-110"
                              />
                            </div>

                            <div className="max-w-[160px]">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {firstProduct.title}
                              </p>

                              {orderItem.cartItems.length > 1 && (
                                <p className="mt-1 text-xs font-medium text-blue-600">
                                  +{orderItem.cartItems.length - 1} more products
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

                      {/* Date */}
                      <TableCell className="whitespace-nowrap text-sm font-medium text-gray-600">
                        {orderItem.createdAt
                          ? new Date(orderItem.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Date unavailable"}
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                            statusColors[orderItem.orderStatus] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {orderItem.orderStatus || "N/A"}
                        </span>
                      </TableCell>

                      {/* Quantity */}
                      <TableCell>
                        <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-gray-100 px-2 text-sm font-bold text-gray-700">
                          {totalQuantity}
                        </span>
                      </TableCell>

                      {/* Price */}
                      <TableCell className="whitespace-nowrap">
                        <span className="text-sm font-extrabold text-gray-900">
                          ৳{Number(orderItem.totalAmount || 0).toFixed(2)}
                        </span>
                      </TableCell>

                      {/* Action */}
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          onClick={() => handleViewDetails(orderItem._id)}
                          className="rounded-lg bg-blue-600 font-semibold shadow-md shadow-blue-600/20 transition-all duration-300 hover:bg-blue-700 hover:shadow-lg"
                        >
                          View Details
                        </Button>
                      </TableCell>

                    </TableRow>
                  );
                })

              ) : (

                <TableRow>
                  <TableCell colSpan={7} className="py-16">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-3xl">
                        📦
                      </div>

                      <h3 className="font-bold text-gray-900">
                        No Orders Found
                      </h3>

                      <p className="mt-2 text-sm text-muted-foreground">
                        Customer orders will appear here.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>

              )}

            </TableBody>
          </Table>
        </div>

        {/* Order Details Dialog */}
        <Dialog
          open={openDetailsDialog}
          onOpenChange={handleCloseDialog}
        >
          <AdminOrdersDetailsView
            orderId={selectedOrderId}
            open={openDetailsDialog}
          />
        </Dialog>

      </CardContent>
    </Card>
  </div>
);

}

export default AdminOrdersView;
