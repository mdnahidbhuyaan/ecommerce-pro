/* eslint-disable react-hooks/set-state-in-effect */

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

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import AdminOrdersDetailsView from "./order-details";

import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  resetOrderDetails,
} from "@/store/admin/order-slice";

// Order Status Badge Colors
const statusColors = {
  pending: "bg-black text-white",
  confirmed: "bg-green-100 text-green-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
};

function AdminOrdersView() {
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const { orderList, isLoading } = useSelector((state) => state.adminOrder);

  const dispatch = useDispatch();

  // Fetch All Orders
  useEffect(() => {
    dispatch(getAllOrdersForAdmin());
  }, [dispatch]);

  // Open Order Details
  function handleViewDetails(orderId) {
    setSelectedOrderId(orderId);

    // Previous Order Details Reset
    dispatch(resetOrderDetails());

    // Fetch Selected Order Details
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

  // Close Dialog and Reset Details
  function handleCloseDialog(open) {
    setOpenDetailsDialog(open);

    if (!open) {
      setSelectedOrderId(null);
      dispatch(resetOrderDetails());
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Orders</CardTitle>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Order Date</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead>Order Price</TableHead>
              <TableHead>
                <span className="sr-only">Details</span>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  Loading orders...
                </TableCell>
              </TableRow>
            ) : orderList?.length > 0 ? (
              orderList.map((orderItem) => (
                <TableRow key={orderItem._id}>
                  <TableCell>{orderItem._id}</TableCell>

                  <TableCell>
                    {orderItem.orderDate
                      ? new Date(orderItem.orderDate).toLocaleDateString()
                      : "N/A"}
                  </TableCell>

                  {/* Order Status Badge */}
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

                  <TableCell>
                    ৳{Number(orderItem.totalAmount || 0).toFixed(2)}
                  </TableCell>

                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => handleViewDetails(orderItem._id)}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No orders found!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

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
