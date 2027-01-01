/* eslint-disable react-hooks/set-state-in-effect */
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Input } from "@base-ui/react";
import { toast } from "@/components/ui/toast";

import {
  getSearchResults,
  resetSearchResults,
} from "@/store/shop/search-slice";

import { fetchProductDetails } from "@/store/shop/products-slice";

import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";

function SearchProducts() {
  const [keyword, setKeyword] = useState("");
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);

  const [, setSearchParams] = useSearchParams();

  const dispatch = useDispatch();

  // Redux State
  const { searchResults, isLoading } = useSelector((state) => state.shopSearch);

  const { productDetails } = useSelector((state) => state.shopProduct);

  const { user } = useSelector((state) => state.auth);

  const { cartItems } = useSelector((state) => state.shopCart);

  // Search Products with Debounce
  useEffect(() => {
    const trimmedKeyword = keyword.trim();

    if (trimmedKeyword) {
      setSearchParams({ keyword: trimmedKeyword });
    } else {
      setSearchParams({});
    }

    if (trimmedKeyword.length < 3) {
      dispatch(resetSearchResults());
      return;
    }

    const timer = setTimeout(() => {
      dispatch(getSearchResults(trimmedKeyword));
    }, 1000);

    return () => clearTimeout(timer);
  }, [keyword, dispatch, setSearchParams]);

  // Get Product Details
  function handleGetProductDetails(productId) {
    dispatch(fetchProductDetails(productId));
  }

  // Add Product To Cart
  async function handleAddToCart(productId) {
    try {
      const currentCartItems = cartItems?.items || [];

      const existingItem = currentCartItems.find((item) => {
        const existingProductId =
          typeof item.productId === "object"
            ? item.productId?._id
            : item.productId;

        return existingProductId === productId;
      });

      if (existingItem) {
        const currentQuantity = Number(existingItem.quantity);

        // Find selected product stock
        const selectedProduct = searchResults.find(
          (product) => product._id === productId,
        );

        if (
          selectedProduct &&
          currentQuantity + 1 > Number(selectedProduct.totalStock)
        ) {
          toast.add({
            title: `Only ${selectedProduct.totalStock} items available in stock`,
            type: "error",
          });

          return;
        }
      }

      await dispatch(
        addToCart({
          productId,
          quantity: 1,
        }),
      ).unwrap();

      // Refresh Cart
      if (user?.id) {
        await dispatch(fetchCartItems(user.id));
      }

      toast.add({
        title: "Product is added to cart",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: String(error || "Failed to add product to cart"),
        type: "error",
      });
    }
  }

  // Open Product Details Dialog
  useEffect(() => {
    if (productDetails !== null) {
      setOpenDetailsDialog(true);
    }
  }, [productDetails]);

  return (
<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
  <div className="container mx-auto px-4 py-10 md:px-6 lg:py-14">

    {/* Page Header */}
    <div className="mb-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 shadow-md shadow-blue-100">
        <Search className="h-7 w-7" />
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl lg:text-5xl">
        Find Your Products
      </h1>

      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500 md:text-base">
        Discover your favorite products and explore our latest collections.
      </p>
    </div>

    {/* Search Input */}
    <div className="mx-auto mb-14 max-w-3xl">
      <div className="group relative rounded-2xl bg-white shadow-lg shadow-gray-200/70 transition-all duration-300 focus-within:shadow-xl focus-within:shadow-blue-100">
        <Input
          value={keyword}
          name="keyword"
          onChange={(event) => setKeyword(event.target.value)}
          className="h-16 w-full rounded-2xl border border-gray-200 bg-white pl-6 pr-14 text-base shadow-none transition-all duration-300 placeholder:text-gray-400 focus-visible:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-100"
          placeholder="Search products, brands..."
        />

        <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-blue-600 transition-transform duration-300 group-focus-within:scale-110">
          <Search className="h-6 w-6" />
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-gray-400">
        Search by product name or brand
      </p>
    </div>

    {/* Search Results Header */}
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
          Search Results
        </h2>

        <p className="mt-1.5 text-sm text-gray-500">
          Explore products matching your search.
        </p>
      </div>

      {!isLoading && searchResults?.length > 0 && (
        <div className="w-fit rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 shadow-sm">
          <span className="text-sm font-bold text-blue-700">
            {searchResults.length} Products Found
          </span>
        </div>
      )}
    </div>

    {/* Product Grid */}
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

      {isLoading ? (
        <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border bg-white py-24 shadow-md shadow-gray-200/40">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mt-5 text-sm font-semibold text-gray-600">
            Searching Products...
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Please wait a moment
          </p>
        </div>

      ) : searchResults?.length > 0 ? (

        searchResults.map((item) => (
          <div
            key={item._id}
            className="rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-200/70"
          >
            <ShoppingProductTile
              product={item}
              handleGetProductDetails={handleGetProductDetails}
              handleAddToCart={handleAddToCart}
            />
          </div>
        ))

      ) : (

        <div className="col-span-full overflow-hidden rounded-3xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center shadow-md shadow-gray-200/40">

          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-100 shadow-inner">
            <Search className="h-9 w-9 text-blue-500" />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
            No Results Found
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
            We couldn't find any products matching your search. Try another
            product name or brand to discover something amazing.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-gray-50 px-4 py-2 text-xs font-medium text-gray-500">
            <Search className="h-4 w-4" />
            Try searching with a different keyword
          </div>
        </div>
      )}
    </div>

    {/* Product Details Dialog */}
    <ProductDetailsDialog
      open={openDetailsDialog}
      setOpen={setOpenDetailsDialog}
      productDetails={productDetails}
    />

  </div>
</div>
  )
}

export default SearchProducts;
