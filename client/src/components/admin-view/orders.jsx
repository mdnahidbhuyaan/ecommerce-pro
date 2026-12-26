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
import AdminOrdersDetailsView from "./order-details";
import { useDispatch, useSelector } from "react-redux";

import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  resetOrderDetails,
} from "@/store/admin/order-slice";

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

                  <TableCell>
                    <span className="capitalize">{orderItem.orderStatus}</span>
                  </TableCell>

                  <TableCell>৳{orderItem.totalAmount}</TableCell>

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
