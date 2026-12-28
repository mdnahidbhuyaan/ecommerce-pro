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

    if (trimmedKeyword.length <= 3) {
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
    <div className="min-h-screen bg-gray-50/70">
      <div className="container mx-auto md:px-6 px-4 py-10">
        {/* Page Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Find Your Products
          </h1>
          <p className="text-sm text-muted-foreground mt-3">
            Search and discover products from our collection.
          </p>
        </div>

        {/* Search Input */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Input
              value={keyword}
              name="keyword"
              onChange={(event) => setKeyword(event.target.value)}
              className="h-14 w-full rounded-xl  bg-white pl-5 pr-12 shadow-sm focus-visible:ring-2 focus-visible:ring-black"
              placeholder="Search products, brands..."
            />

            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Search className="h-5 w-5 " />
            </div>
          </div>
        </div>

        {/* Search Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-bold">Search Results</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Explore products matching your search.
            </p>
          </div>

          {!isLoading && searchResults?.length > 0 && (
            <span className="rounded-full bg-black text-white px-4 py-2 text-xs font-semibold">
              {searchResults.length} Products Found
            </span>
          )}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {isLoading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
              <p className="mt-4 text-sm font-medium text-muted-foreground">
                Searching Products...
              </p>
            </div>
          ) : searchResults?.length > 0 ? (
            searchResults.map((item) => (
              <ShoppingProductTile
                key={item._id}
                product={item}
                handleGetProductDetails={handleGetProductDetails}
                handleAddToCart={handleAddToCart}
              />
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-20 px-4 rounded-2xl border border-dashed border-gray-300 bg-white">
              <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>

              <h1 className="text-2xl font-bold">No Results Found</h1>

              <p className="text-sm text-muted-foreground text-center mt-2 max-w-md">
                We couldn't find any products matching your search. Try another
                product name or brand.
              </p>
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
  );
}

export default SearchProducts;
