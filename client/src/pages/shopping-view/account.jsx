import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import accImg from "../../assets/account.jpg";
import Address from "@/components/shopping-view/address";
import ShoppingOrders from "@/components/shopping-view/orders";

function ShoppingAccount() {
  return (
    <div className="flex min-w-0 flex-col">
      {/* Account Banner */}
      <div className="relative w-full overflow-hidden">
        <img src={accImg} className="block h-auto w-full" alt="Account" />
      </div>

      {/* Account Content */}
      <div className="container mx-auto w-full min-w-0 py-8">
        <div className="w-full min-w-0 rounded-lg border bg-background p-4 shadow-sm sm:p-6">
          <Tabs defaultValue="orders" className="w-full min-w-0">
            <TabsList>
              <TabsTrigger value="orders">Orders</TabsTrigger>

              <TabsTrigger value="address">Address</TabsTrigger>
            </TabsList>

            {/* Order History */}
            <TabsContent value="orders" className="w-full min-w-0">
              <div className="w-full min-w-0">
                <ShoppingOrders />
              </div>
            </TabsContent>

            {/* Address Management */}
            <TabsContent value="address" className="w-full min-w-0">
              <Address />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default ShoppingAccount;
