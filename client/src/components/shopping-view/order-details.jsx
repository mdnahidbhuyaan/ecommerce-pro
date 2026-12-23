import { DialogContent } from "../ui/dialog";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";


function ShoppingOrderDetailsView() {
    return (
      <DialogContent className="sm:max-w-[600px]">
        <div className="grid gap-6">
          <div className="grid gap-2">
            <div className="flex mt-6 items-center justify-between">
              <p className="font-medium">Order ID</p>
              <Label>12356</Label>
            </div>
            <div className="flex mt-2 items-center justify-between">
              <p className="font-medium">Order Date</p>
              <Label>23/12/2026</Label>
            </div>
            <div className="flex mt-2 items-center justify-between">
              <p className="font-medium">Order price</p>
              <Label>$500</Label>
            </div>
            <div className="flex mt-2 items-center justify-between">
              <p className="font-medium">Order status</p>
              <Label>In Process</Label>
            </div>
          </div>
          <Separator />
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="font-medium">Order Details</div>
              <ul className="grid gap-3">
                <li className="flex items-center justify-between">
                  <span>product one</span>
                  <span>$500</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="font-medium">Shipping Info</div>
              <div className="grid gap-0.5 text-muted-foreground">
                <span>John do</span>
                <span>Address</span>
                <span>City</span>
                <span>Pinecode</span>
                <span>Phone</span>
                <span>Notes</span>
              </div>
            </div>
          </div>
     
        </div>
      </DialogContent>
    );
}

export default ShoppingOrderDetailsView;