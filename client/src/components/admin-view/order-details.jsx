/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

import CommonForm from "../common/form";
import { DialogContent } from "../ui/dialog";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";

import { updateOrderStatus } from "@/store/admin/order-slice";

const initialFormData = {
  status: "",
};

const statusOptions = [
  {
    name: "status",
    label: "Order Status",
    componentType: "select",
    options: [
      { id: "pending", label: "Pending" },
      { id: "confirmed", label: "Confirmed" },
      { id: "shipped", label: "Shipped" },
      { id: "delivered", label: "Delivered" },
      { id: "cancelled", label: "Cancelled" },
    ],
  },
];

// Order Status Badge Colors
const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
};

function AdminOrdersDetailsView({ orderId }) {
  const [formData, setFormData] = useState(initialFormData);

  const dispatch = useDispatch();

  const { orderDetails, isLoading } = useSelector((state) => state.adminOrder);

  // Prevent showing another order's details
  const order = orderDetails?._id === orderId ? orderDetails : null;

  // Order Date
  const orderDate = order?.orderDate || order?.createdAt;

  // Set current order status in form
  useEffect(() => {
    if (order) {
      setFormData({
        status: order.orderStatus || "",
      });
    }
  }, [order]);

  // Update Order Status
  async function handleUpdateStatus(event) {
    event.preventDefault();

    if (!orderId || !formData.status || !order) {
      toast.error("Please select an order status!");
      return;
    }

    if (formData.status === order.orderStatus) {
      toast.info("Please select a new order status!");
      return;
    }

    try {
      const result = await dispatch(
        updateOrderStatus({
          id: orderId,
          orderStatus: formData.status,
        }),
      ).unwrap();

      toast.success(result?.message || "Order status updated successfully!");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Failed to update order status!",
      );

      console.error("Order status update failed:", error);
    }
  }

  if (isLoading && !order) {
    return (
      <DialogContent className="sm:max-w-[600px]">
        <p className="py-8 text-center">Loading order details...</p>
      </DialogContent>
    );
  }

  if (!order) {
    return (
      <DialogContent className="sm:max-w-[600px]">
        <p className="py-8 text-center text-muted-foreground">
          Order details not found!
        </p>
      </DialogContent>
    );
  }

  const { cartItems, addressInfo } = order;

  return (
    <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
      <div className="grid gap-6">
        {/* Order Information */}
        <div className="grid gap-2">
          <h2 className="text-lg font-semibold">Order Information</h2>

          <div className="flex mt-2 items-center justify-between gap-3">
            <p className="font-medium">Order ID</p>
            <Label className="break-all">{order._id}</Label>
          </div>

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">Order Date</p>
            <Label>
              {orderDate
                ? new Date(orderDate).toLocaleString("en-GB")
                : "Date unavailable"}
            </Label>
          </div>

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">Order Price</p>
            <Label>৳{Number(order.totalAmount || 0).toFixed(2)}</Label>
          </div>

          {/* Order Status Badge */}
          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">Order Status</p>

            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                statusColors[order.orderStatus] || "bg-gray-100 text-gray-700"
              }`}
            >
              {order.orderStatus || "N/A"}
            </span>
          </div>
        </div>

        <Separator />

        {/* Product Details */}
        <div className="grid gap-4">
          <h2 className="font-semibold">Order Details</h2>

          <ul className="grid gap-4">
            {cartItems?.map((item, index) => (
              <li
                key={item.productId || index}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-16 rounded-md object-cover border"
                  />

                  <div>
                    <p className="font-medium">{item.title}</p>

                    <p className="text-sm text-muted-foreground">
                      Quantity: {item.quantity}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Price: ৳{Number(item.price || 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                <span className="font-medium">
                  ৳
                  {(
                    Number(item.price || 0) * Number(item.quantity || 0)
                  ).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        {/* Shipping Information */}
        <div className="grid gap-4">
          <h2 className="font-semibold">Shipping Information</h2>

          <div className="grid gap-1 text-sm text-muted-foreground">
            <span>Address: {addressInfo?.address || "N/A"}</span>

            <span>City: {addressInfo?.city || "N/A"}</span>

            <span>Pincode: {addressInfo?.pincode || "N/A"}</span>

            <span>Phone: {addressInfo?.phone || "N/A"}</span>

            <span>Notes: {addressInfo?.notes || "N/A"}</span>
          </div>
        </div>

        <Separator />

        {/* Payment Information */}
        <div className="grid gap-3">
          <h2 className="font-semibold">Payment Information</h2>

          <div className="flex justify-between">
            <span>Payment Method</span>
            <Label className="uppercase">{order.paymentMethod || "N/A"}</Label>
          </div>

          <div className="flex justify-between">
            <span>Payment Status</span>
            <Label className="capitalize">{order.paymentStatus || "N/A"}</Label>
          </div>
        </div>

        <Separator />

        {/* Admin Update Order Status */}
        <div className="grid gap-3">
          <h2 className="font-semibold">Update Order Status</h2>

          <CommonForm
            formControls={statusOptions}
            buttonText="Update Order Status"
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleUpdateStatus}
            isLoading={isLoading}
            isBtnDisabled={
              !formData.status || formData.status === order.orderStatus
            }
          />
        </div>
      </div>
    </DialogContent>
  );
}

export default AdminOrdersDetailsView;
