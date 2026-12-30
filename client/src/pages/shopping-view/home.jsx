/* eslint-disable react-hooks/set-state-in-effect */
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import {
  Airplay,
  BabyIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudLightning,
  Heater,
  Images,
  Shirt,
  ShirtIcon,
  ShoppingBasket,
  UmbrellaIcon,
  WashingMachine,
  WatchIcon,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchAllFilteredProducts,
  fetchProductDetails,
  setProductDetails,
} from "@/store/shop/products-slice";

import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";

import { getFeatureImages } from "@/store/common-slice";

import ShoppingProductTile from "@/components/shopping-view/product-tile";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import { toast } from "@/components/ui/toast";

// CATEGORY DATA
const categoriesWithIcon = [
  { id: "men", label: "Men", icon: ShirtIcon },
  { id: "women", label: "Women", icon: CloudLightning },
  { id: "kids", label: "Kids", icon: BabyIcon },
  { id: "accessories", label: "Accessories", icon: WatchIcon },
  { id: "footwear", label: "Footwear", icon: UmbrellaIcon },
];

// BRAND DATA
const brandsWithIcon = [
  { id: "nike", label: "Nike", icon: Shirt },
  { id: "adidas", label: "Adidas", icon: WashingMachine },
  { id: "puma", label: "Puma", icon: ShoppingBasket },
  { id: "levi", label: "Levi's", icon: Airplay },
  { id: "zara", label: "Zara", icon: Images },
  { id: "h&m", label: "H&M", icon: Heater },
];

function ShoppingHome() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // PRODUCT REDUX STATE
  const { productList, productDetails } = useSelector(
    (state) => state.shopProduct,
  );

  // AUTH REDUX STATE
  const { user } = useSelector((state) => state.auth);

  // FEATURE IMAGE REDUX STATE
  const { featureImageList, isLoading } = useSelector(
    (state) => state.commonFeature,
  );

  // FEATURE IMAGE URL LIST
  const slides = featureImageList.map((featureItem) => featureItem.image);

  const openDetailsDialog = productDetails !== null;

  // NAVIGATE TO LISTING PAGE
  function handleNavigateToListingPage(getCurrentItem, section) {
    sessionStorage.removeItem("filters");

    const currentFilter = {
      [section]: [getCurrentItem.id],
    };

    sessionStorage.setItem("filters", JSON.stringify(currentFilter));

    navigate("/shop/listing");
  }

  // GET PRODUCT DETAILS
  function handleGetProductDetails(getCurrentProductId) {
    dispatch(fetchProductDetails(getCurrentProductId));
  }

  // ADD PRODUCT TO CART
  async function handleAddToCart(getCurrentProductId) {
    try {
      await dispatch(
        addToCart({
          productId: getCurrentProductId,
          quantity: 1,
        }),
      ).unwrap();

      dispatch(fetchCartItems(user?.id));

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

  // FETCH FEATURE IMAGES
  useEffect(() => {
    dispatch(getFeatureImages());
  }, [dispatch]);

  // FETCH PRODUCTS
  useEffect(() => {
    dispatch(
      fetchAllFilteredProducts({
        filterParams: {},
        sortParams: "price-lowtohigh",
      }),
    );
  }, [dispatch]);

  // RESET SLIDE INDEX WHEN IMAGE LIST CHANGES
  useEffect(() => {
    if (currentSlide >= slides.length) {
      setCurrentSlide(0);
    }
  }, [slides.length, currentSlide]);

  // AUTOMATIC BANNER SLIDER
  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % slides.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [slides.length]);

  // PREVIOUS SLIDE
  function handlePreviousSlide() {
    setCurrentSlide(
      (prevSlide) => (prevSlide - 1 + slides.length) % slides.length,
    );
  }

  // NEXT SLIDE
  function handleNextSlide() {
    setCurrentSlide((prevSlide) => (prevSlide + 1) % slides.length);
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* ================= BANNER SECTION ================= */}

      <section className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-violet-100 shadow-xl shadow-violet-200/50 sm:h-[550px] lg:h-[650px]">
        {/* FEATURE IMAGES */}
        <div className="absolute inset-0">
          {slides.length > 0 ? (
            slides.map((slide, index) => (
              <img
                src={slide}
                key={featureImageList[index]._id}
                alt={`Banner ${index + 1}`}
                className={`absolute inset-0 h-full w-full object-cover object-[center_30%] transition-opacity duration-1000 ${
                  index === currentSlide ? "opacity-100" : "opacity-0"
                }`}
              />
            ))
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-200">
              <p className="text-gray-500">
                {isLoading
                  ? "Loading banners..."
                  : "No feature images available"}
              </p>
            </div>
          )}
        </div>

        {/* GRADIENT OVERLAY */}
        {slides.length > 0 && (
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/10 to-transparent" />
        )}

        {/* LEFT NAVIGATION */}
        {slides.length > 1 && (
          <Button
            variant="outline"
            size="icon"
            onClick={handlePreviousSlide}
            className="absolute left-4 top-1/2 z-10 h-11 w-11 -translate-y-1/2 rounded-full border-white/40 bg-white/20 text-white shadow-lg backdrop-blur-md transition-all hover:scale-110 hover:bg-white hover:text-black sm:left-7"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </Button>
        )}

        {/* RIGHT NAVIGATION */}
        {slides.length > 1 && (
          <Button
            variant="outline"
            size="icon"
            onClick={handleNextSlide}
            className="absolute right-4 top-1/2 z-10 h-11 w-11 -translate-y-1/2 rounded-full border-white/40 bg-white/20 text-white shadow-lg backdrop-blur-md transition-all hover:scale-110 hover:bg-white hover:text-black sm:right-7"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </Button>
        )}

        {/* SLIDE INDICATORS */}
        {slides.length > 1 && (
          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((_, index) => (
              <button
                key={featureImageList[index]._id}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to banner ${index + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentSlide === index
                    ? "w-9 bg-white"
                    : "w-2 bg-white/50 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* ================= CATEGORY SECTION ================= */}

      <section className="bg-gradient-to-b from-gray-50 to-white pb-10 pt-12 md:pb-12 md:pt-14">
        <div className="container mx-auto px-4">
          {/* SECTION HEADING */}
          <div className="mb-12 text-center">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Explore Our Collection
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Shop by Category
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              Discover our wide range of products and find your perfect style.
            </p>
          </div>

          {/* CATEGORY CARDS */}
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {categoriesWithIcon.map((categoryItem) => (
              <Card
                key={categoryItem.id}
                onClick={() =>
                  handleNavigateToListingPage(categoryItem, "category")
                }
                className="group cursor-pointer rounded-2xl border border-violet-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-100"
              >
                <CardContent className="flex min-h-[160px] flex-col items-center justify-center p-5">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 transition-all duration-300 group-hover:scale-110 group-hover:from-violet-600 group-hover:to-blue-600">
                    <categoryItem.icon className="h-8 w-8 text-violet-700 transition-colors duration-300 group-hover:text-white" />
                  </div>

                  <span className="text-center font-semibold text-gray-800 transition-colors group-hover:text-violet-700">
                    {categoryItem.label}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ================= BRAND SECTION ================= */}

      <section className="bg-gradient-to-b from-white to-gray-50 pb-16 pt-10 md:pb-20 md:pt-12">
        <div className="container mx-auto px-4">
          {/* SECTION HEADING */}
          <div className="mb-12 text-center">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-600">
              Top Brands
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Shop by Brand
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              Explore your favorite brands and discover quality products from
              the names you love.
            </p>
          </div>

          {/* BRAND CARDS */}
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {brandsWithIcon.map((brandItem) => (
              <Card
                key={brandItem.id}
                onClick={() => handleNavigateToListingPage(brandItem, "brand")}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100"
              >
                <CardContent className="flex min-h-[150px] flex-col items-center justify-center p-5">
                  {/* BRAND ICON */}
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 transition-all duration-300 group-hover:scale-110 group-hover:from-violet-600 group-hover:to-blue-600">
                    <brandItem.icon className="h-8 w-8 text-violet-700 transition-colors duration-300 group-hover:text-white" />
                  </div>

                  {/* BRAND NAME */}
                  <span className="text-center font-bold text-gray-800 transition-colors duration-300 group-hover:text-violet-700">
                    {brandItem.label}
                  </span>

                  <span className="mt-1 text-xs text-gray-400 transition-colors group-hover:text-violet-500">
                    Explore Collection →
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURE PRODUCTS SECTION ================= */}

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          {/* SECTION HEADING */}
          <h2 className="mb-8 text-center text-3xl font-bold">
            Feature Products
          </h2>

          {/* PRODUCT GRID */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {productList && productList.length > 0 ? (
              productList.map((productItem) => (
                <ShoppingProductTile
                  key={productItem._id}
                  product={productItem}
                  handleGetProductDetails={handleGetProductDetails}
                  handleAddToCart={handleAddToCart}
                />
              ))
            ) : (
              <p className="col-span-full py-8 text-center text-gray-500">
                No products available.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ================= PRODUCT DETAILS DIALOG ================= */}

      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={(open) => {
          if (!open) {
            dispatch(setProductDetails(null));
          }
        }}
        productDetails={productDetails}
      />
    </div>
  );
}

export default ShoppingHome;
