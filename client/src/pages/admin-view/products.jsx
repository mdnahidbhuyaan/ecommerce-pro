/* eslint-disable no-unused-vars */
import ProductImageUpload from "@/components/admin-view/image-upload";
import CommonForm from "@/components/common/form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { addProductFormElements } from "@/config";
import {
  addNewProduct,
  deleteProduct,
  editProduct,
  fetchAllProducts,
} from "@/store/admin/product-slice";
import { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "@/components/ui/toast";
import AdminProductTile from "@/components/admin-view/product-tile";

const initialFormData = {
  image: null,
  title: "",
  description: "",
  category: "",
  brand: "",
  price: "",
  salePrice: "",
  totalStock: "",
  averageReview: 0,
};

function AdminProduct() {
  const [openCreateProductsDialog, setOpenCreateProductsDialog] =
    useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const { productList } = useSelector((state) => state.adminProduct);

  const dispatch = useDispatch();

  function onSubmit(event) {
    event.preventDefault();
    currentEditedId !== null
      ? dispatch(
          editProduct({
            id: currentEditedId,
            formData,
          }),
        ).then((data) => {
          console.log(data, "edit");
          if (data?.payload?.success) {
            dispatch(fetchAllProducts());
            setFormData(initialFormData);
            setOpenCreateProductsDialog(false);
            setCurrentEditedId(null);
          }
        })
      : dispatch(
          addNewProduct({
            ...formData,
            image: uploadedImageUrl,
          }),
        ).then((data) => {
          if (data?.payload?.success) {
            setOpenCreateProductsDialog(false);
            dispatch(fetchAllProducts());
            setImageFile(null);
            setFormData(initialFormData);
            toast.add({
              title: "product added successfully",
            });
          }
        });
  }
  function handleDelete(getCurrentProductId) {
    dispatch(deleteProduct(getCurrentProductId)).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllProducts());
      }
    });
  }
  function isFormValid() {
    return Object.keys(formData)
      .filter((currentKey) => currentKey !== "averageReview")
      .map((key) => formData[key] !== "")
      .every((item) => item);
  }
  useEffect(() => {
    dispatch(fetchAllProducts());
  }, [dispatch]);
  console.log(formData, "formData");

return (
  <Fragment>
    <div className="w-full space-y-7 pb-8">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Product Management
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your store products, inventory and product information.
          </p>
        </div>

        <Button
          onClick={() => setOpenCreateProductsDialog(true)}
          className="h-12 rounded-md bg-blue-600 px-6 font-semibold shadow-lg shadow-blue-600/25 transition-all duration-300 hover:bg-blue-700 hover:shadow-blue-600/40"
        >
          {currentEditedId !== null ? "Edit Product" : "+ Add New Product"}
        </Button>
      </div>

      {/* Product Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-md shadow-gray-200/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <p className="text-sm font-medium text-gray-500">
            Total Products
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            {productList?.length || 0}
          </h2>
          <p className="mt-1 text-xs text-blue-600">
            Products in your store
          </p>
        </div>

        <div className="rounded-2xl border bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <p className="text-sm font-medium text-blue-100">
            Store Inventory
          </p>
          <h2 className="mt-2 text-2xl font-extrabold">
            Product Management
          </h2>
          <p className="mt-1 text-xs text-blue-100">
            Manage your products efficiently
          </p>
        </div>
      </div>

      {/* Product List Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            All Products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage your available products.
          </p>
        </div>

        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-600">
          {productList?.length || 0} Items
        </span>
      </div>

      {/* Product Grid */}
      {productList && productList.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {productList.map((productItem) => (
            <div
              key={productItem._id}
              className="rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <AdminProductTile
                setFormData={setFormData}
                setOpenCreateProductsDialog={setOpenCreateProductsDialog}
                setCurrentEditedId={setCurrentEditedId}
                product={productItem}
                handleDelete={handleDelete}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-white px-5 py-16 text-center shadow-md shadow-gray-200/50">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-3xl">
            🛍️
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            No Products Found
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Start adding products to your store.
          </p>

          <Button
            onClick={() => setOpenCreateProductsDialog(true)}
            className="mt-5 rounded-xl bg-blue-600 shadow-md hover:bg-blue-700"
          >
            + Add Your First Product
          </Button>
        </div>
      )}

      {/* Create / Edit Product Sheet */}
      <Sheet
        open={openCreateProductsDialog}
        onOpenChange={(open) => {
          setOpenCreateProductsDialog(open);

          if (!open) {
            setCurrentEditedId(null);
            setFormData(initialFormData);
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-auto border-l bg-white shadow-2xl sm:max-w-xl"
        >
          <SheetHeader className="border-b bg-gradient-to-r from-blue-50 to-white px-6 py-5">
            <SheetTitle className="text-xl font-bold text-gray-900">
              {currentEditedId !== null
                ? "Edit Product"
                : "Add New Product"}
            </SheetTitle>
            <p className="text-sm text-muted-foreground">
              Enter product details and upload product images.
            </p>
          </SheetHeader>

          <div className="space-y-6 p-6">
            <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-4">
              <ProductImageUpload
                className=""
                imageFile={imageFile}
                setImageFile={setImageFile}
                uploadedImageUrl={uploadedImageUrl}
                setUploadedImageUrl={setUploadedImageUrl}
                setImageLoadingState={setImageLoadingState}
                imageLoadingState={imageLoadingState}
                isEditMode={currentEditedId !== null}
              />
            </div>

            <div className="rounded-xl border bg-white p-4 shadow-sm">
              <CommonForm
                onSubmit={onSubmit}
                formData={formData}
                setFormData={setFormData}
                buttonText={currentEditedId !== null ? "Edit" : "Add"}
                formControls={addProductFormElements}
                isBtnDisabled={!isFormValid()}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  </Fragment>
);

}

export default AdminProduct;
