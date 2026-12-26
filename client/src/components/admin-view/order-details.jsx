
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import CommonForm from "../common/form";
import { DialogContent } from "../ui/dialog";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";

import { updateOrderStatus } from "@/store/admin/order-slice";

const initialFormData = {
  status: "",
};

function AdminOrdersDetailsView({ orderId }) {
  const [formData, setFormData] = useState(initialFormData);

  const dispatch = useDispatch();

  const { orderDetails, isLoading } = useSelector(
    (state) => state.adminOrder
  );

  // Order Date
  const orderDate =
    orderDetails?.orderDate || orderDetails?.createdAt;

  // Set Order Status
  useEffect(() => {
    if (orderDetails) {
      setFormData({
        status: orderDetails.orderStatus || "",
      });
    }
  }, [orderDetails]);

  // Update Order Status API
  async function handleUpdateStatus(event) {
    event.preventDefault();

    if (!orderId || !formData.status) {
      return;
    }

    try {
      await dispatch(
        updateOrderStatus({
          id: orderId,
          orderStatus: formData.status,
        })
      ).unwrap();
    } catch (error) {
      console.log("Order status update failed:", error);
    }
  }

  if (isLoading && !orderDetails) {
    return (
      <DialogContent className="sm:max-w-[600px]">
        <p className="text-center py-8">
          Loading order details...
        </p>
      </DialogContent>
    );
  }

  if (!orderDetails) {
    return (
      <DialogContent className="sm:max-w-[600px]">
        <p className="text-center py-8">
          Order details not found!
        </p>
      </DialogContent>
    );
  }

  const { cartItems, addressInfo } = orderDetails;

  return (
    <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
      <div className="grid gap-6">

        {/* Order Information */}
        <div className="grid gap-2">

          <div className="flex mt-6 items-center justify-between">
            <p className="font-medium">Order ID</p>
            <Label>{orderDetails._id}</Label>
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
            <Label>৳{orderDetails.totalAmount}</Label>
          </div>

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">Order Status</p>
            <Label className="capitalize">
              {orderDetails.orderStatus}
            </Label>
          </div>

        </div>

        <Separator />

        {/* Product Details */}
        <div className="grid gap-4">

          <div className="font-medium">Order Details</div>

          <ul className="grid gap-4">

            {cartItems?.map((item, index) => (
              <li
                key={item.productId || index}
                className="flex items-center justify-between gap-4"
              >

                {/* Product Image and Information */}
                <div className="flex items-center gap-3">

                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-16 rounded-md object-cover border"
                  />

                  <div>
                    <p className="font-medium">
                      {item.title}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Quantity: {item.quantity}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Price: ৳{item.price}
                    </p>
                  </div>

                </div>

                <span className="font-medium">
                  ৳{item.price * item.quantity}
                </span>

              </li>
            ))}

          </ul>
        </div>

        <Separator />

        {/* Shipping Information */}
        <div className="grid gap-4">

          <div className="font-medium">Shipping Info</div>

          <div className="grid gap-1 text-muted-foreground">
            <span>
              Address: {addressInfo?.address || "N/A"}
            </span>

            <span>
              City: {addressInfo?.city || "N/A"}
            </span>

            <span>
              Pincode: {addressInfo?.pincode || "N/A"}
            </span>

            <span>
              Phone: {addressInfo?.phone || "N/A"}
            </span>

            <span>
              Notes: {addressInfo?.notes || "N/A"}
            </span>
          </div>

        </div>

        <Separator />

        {/* Update Order Status */}
        <div>

          <CommonForm
            formControls={[
              {
                label: "Order Status",
                name: "status",
                componentType: "select",
                options: [
                  { id: "pending", label: "Pending" },
                  { id: "confirmed", label: "Confirmed" },
                  { id: "shipped", label: "Shipped" },
                  { id: "delivered", label: "Delivered" },
                  { id: "cancelled", label: "Cancelled" },
                ],
              },
            ]}
            formData={formData}
            setFormData={setFormData}
            buttonText="Update Order Status"
            onSubmit={handleUpdateStatus}
          />

        </div>

      </div>
    </DialogContent>
  );
}

export default AdminOrdersDetailsView;

