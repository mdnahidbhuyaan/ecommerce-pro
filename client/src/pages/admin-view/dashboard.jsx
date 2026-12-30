/* eslint-disable no-unused-vars */
import ProductImageUpload from "@/components/admin-view/image-upload";
import { Button } from "@/components/ui/button";
import { addFeatureImage, getFeatureImages } from "@/store/common-slice";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function AdminDashboard() {
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const dispatch = useDispatch();

  const { featureImageList, isLoading } = useSelector(
    (state) => state.commonFeature,
  );

  // Fetch all feature images
  useEffect(() => {
    dispatch(getFeatureImages());
  }, [dispatch]);

  // Save feature image
async function handleUploadFeatureImage() {
  if (!uploadedImageUrl) {
    console.log("Image URL not found!");
    return;
  }

  const result = await dispatch(addFeatureImage(uploadedImageUrl));

  console.log("Add Feature Image Response:", result);

  if (result?.payload?.success) {
    await dispatch(getFeatureImages());

    setImageFile(null);
    setUploadedImageUrl("");
  }
}
console.log("Image File:", imageFile);
console.log("Uploaded Image URL:", uploadedImageUrl);
console.log("Image Loading:", imageLoadingState);
  return (
    <div className="w-full space-y-6">
      {/* Dashboard Heading */}
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your store's feature images.
        </p>
      </div>

      {/* Feature Image Upload Section */}
      <div className="border rounded-lg p-5">
        <h2 className="text-lg font-semibold mb-4">Upload Feature Image</h2>

        <ProductImageUpload
          imageFile={imageFile}
          setImageFile={setImageFile}
          uploadedImageUrl={uploadedImageUrl}
          setUploadedImageUrl={setUploadedImageUrl}
          setImageLoadingState={setImageLoadingState}
          imageLoadingState={imageLoadingState}
          isCustomStyling={true}
        />

        <Button
          onClick={handleUploadFeatureImage}
          disabled={!uploadedImageUrl || imageLoadingState || isSaving}
          className="mt-5 w-full"
        >
          {isSaving ? "Saving..." : "Upload Feature Image"}
        </Button>
      </div>

      {/* Uploaded Feature Images */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Uploaded Feature Images</h2>

        {isLoading ? (
          <p className="text-muted-foreground">Loading feature images...</p>
        ) : featureImageList?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {featureImageList.map((featureImgItem) => (
              <div
                key={featureImgItem._id}
                className="overflow-hidden rounded-lg border"
              >
                <img
                  src={featureImgItem.image}
                  alt="Feature banner"
                  className="w-full h-[450px] object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No feature images found.</p>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
