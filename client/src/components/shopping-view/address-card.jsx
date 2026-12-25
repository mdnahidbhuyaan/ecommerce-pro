import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Label } from "../ui/label";

function AddressCard({
  addressInfo,
  handleDeleteAddress,
  handleEditAddress,
  setCurrentSelectedAddress,
  currentSelectedAddress,
}) {
  const isSelected = currentSelectedAddress?._id === addressInfo?._id;

  return (
    <Card
      className={`cursor-pointer transition-all ${
        isSelected
          ? "border-2 border-violet-600 bg-violet-50"
          : "border hover:border-violet-300"
      }`}
      onClick={() => setCurrentSelectedAddress(addressInfo)}
    >
      <CardContent className="grid gap-4 p-4">
        <Label>Address: {addressInfo?.address}</Label>
        <Label>City: {addressInfo?.city}</Label>
        <Label>Pincode: {addressInfo?.pincode}</Label>
        <Label>Phone: {addressInfo?.phone}</Label>
        <Label>Notes: {addressInfo?.notes}</Label>

        <Button
          type="button"
          variant={isSelected ? "default" : "outline"}
          onClick={(event) => {
            event.stopPropagation();
            setCurrentSelectedAddress(addressInfo);
          }}
        >
          {isSelected ? "Selected" : "Select Address"}
        </Button>
      </CardContent>

      <CardFooter className="flex justify-between p-3">
        <Button
          type="button"
          variant="outline"
          onClick={(event) => {
            event.stopPropagation();
            handleEditAddress(addressInfo);
          }}
        >
          Edit
        </Button>

        <Button
          type="button"
          variant="destructive"
          onClick={(event) => {
            event.stopPropagation();
            handleDeleteAddress(addressInfo);
          }}
        >
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}

export default AddressCard;
