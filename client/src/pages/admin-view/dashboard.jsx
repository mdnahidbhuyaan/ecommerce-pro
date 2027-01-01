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


return (
  <div className="w-full space-y-8 pb-8">
    {/* Dashboard Heading */}
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage your store's feature images and content.
        </p>
      </div>

      <div className="w-fit rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
        Store Management
      </div>
    </div>

    {/* Upload Feature Image */}
    <div className="overflow-hidden rounded-2xl border bg-white shadow-lg shadow-gray-200/60 transition-all duration-300 hover:shadow-xl">
      <div className="border-b bg-gradient-to-r from-blue-50 to-white px-6 py-5">
        <h2 className="text-xl font-bold text-gray-900">
          Upload Feature Image
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Add promotional banners to your online store.
        </p>
      </div>

      <div className="p-6">
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/70 p-4 transition-colors hover:border-blue-300">
          <ProductImageUpload
            imageFile={imageFile}
            setImageFile={setImageFile}
            uploadedImageUrl={uploadedImageUrl}
            setUploadedImageUrl={setUploadedImageUrl}
            setImageLoadingState={setImageLoadingState}
            imageLoadingState={imageLoadingState}
            isCustomStyling={true}
          />
        </div>

        <Button
          onClick={handleUploadFeatureImage}
          disabled={!uploadedImageUrl || imageLoadingState || isSaving}
          className="mt-6 h-12 w-full rounded-xl bg-blue-600 font-semibold shadow-lg shadow-blue-600/20 transition-all duration-300 hover:bg-blue-700 hover:shadow-blue-600/40 sm:w-auto sm:min-w-52"
        >
          {isSaving ? "Saving..." : "Upload Feature Image"}
        </Button>
      </div>
    </div>

    {/* Uploaded Feature Images */}
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Uploaded Feature Images
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your existing store banners.
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-600">
          {featureImageList?.length || 0} Images
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border bg-white p-10 text-center shadow-md">
          <p className="text-sm text-muted-foreground">
            Loading feature images...
          </p>
        </div>
      ) : featureImageList?.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {featureImageList.map((featureImgItem, index) => (
            <div
              key={featureImgItem._id}
              className="group overflow-hidden rounded-2xl border bg-white shadow-md shadow-gray-200/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative overflow-hidden">
                <img
                  src={featureImgItem.image}
                  alt={`Feature banner ${index + 1}`}
                  className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-80"
                />

                <div className="absolute left-4 top-4 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-700 shadow-md backdrop-blur">
                  Banner {index + 1}
                </div>
              </div>

              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold text-gray-900">
                    Feature Banner
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Store promotional image
                  </p>
                </div>

                <div className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-600">
                  Uploaded
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-white px-5 py-16 text-center shadow-md shadow-gray-200/50">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-2xl">
            🖼️
          </div>
          <h3 className="font-bold text-gray-900">
            No Feature Images Found
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload your first promotional banner to get started.
          </p>
        </div>
      )}
    </div>
  </div>
);

}

export default AdminDashboard;
