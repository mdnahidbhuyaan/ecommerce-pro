import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";

import StarRatingComponent from "../common/star-rating";

import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";

import { addReview, getReviews } from "@/store/shop/review-slice";

import { toast } from "@/components/ui/toast";
import { setProductDetails } from "@/store/shop/products-slice";

function ProductDetailsDialog({ open, setOpen, productDetails }) {
  const dispatch = useDispatch();

  // Redux State
  const { user } = useSelector((state) => state.auth);

  const { reviews = [], isLoading: isReviewLoading } = useSelector(
    (state) => state.review || {},
  );

  // Local State
  const [rating, setRating] = useState(0);
  const [reviewMessage, setReviewMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Product Information
  const productId = productDetails?._id;
  const averageRating = Number(productDetails?.averageReview || 0);
  const isOutOfStock = productDetails?.totalStock <= 0;

  // Fetch Product Reviews
  useEffect(() => {
    if (open && productId) {
      dispatch(getReviews(productId));
    }
  }, [open, productId, dispatch]);

  // Add Product to Cart
  async function handleAddToCart() {
    if (!user) {
      toast.add({
        title: "Please login to add product to cart",
      });
      return;
    }

    if (isOutOfStock) {
      toast.add({
        title: "Product is out of stock!",
      });
      return;
    }

    try {
      setIsAddingToCart(true);

      const result = await dispatch(
        addToCart({
          productId,
          quantity: 1,
        }),
      ).unwrap();

      if (result.success) {
        dispatch(fetchCartItems(user?.id));

        toast.add({
          title: "Product added to cart successfully",
        });
      }
    } catch (error) {
      toast.add({
        title:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to add product to cart",
      });
    } finally {
      setIsAddingToCart(false);
    }
  }

  // Submit Product Review
  async function handleSubmitReview(e) {
    e.preventDefault();

    if (!user) {
      toast.add({
        title: "Please login to submit a review",
      });
      return;
    }

    if (!rating) {
      toast.add({
        title: "Please select a star rating",
      });
      return;
    }

    if (!reviewMessage.trim()) {
      toast.add({
        title: "Please write your review",
      });
      return;
    }

    if (!productId) return;

    try {
      setIsSubmitting(true);

      const result = await dispatch(
        addReview({
          productId,
          reviewMessage: reviewMessage.trim(),
          reviewValue: rating,
        }),
      ).unwrap();

      if (result.success) {
        toast.add({
          title: "Review added successfully",
        });

        setRating(0);
        setReviewMessage("");

        // Refresh Reviews from Database
        await dispatch(getReviews(productId));
      }
    } catch (error) {
      console.log("REVIEW ERROR:", error);
      console.log("SERVER RESPONSE:", error?.response?.data);

      toast.add({
        title:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to submit review",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  // Close Dialog
  function handleDialogClose(nextOpen) {
    setOpen(nextOpen);

    if (!nextOpen) {
      dispatch(setProductDetails());

      setRating(0);
      setReviewMessage("");
    }
  }

  // Format Review Date
  function formatReviewDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:p-12 max-w-[90vw] sm:max-w-[80vw] lg:max-w-[70vw] max-h-[90vh] overflow-y-auto">
        {/* Product Image */}
        <div className="relative overflow-hidden rounded-lg">
          <img
            src={productDetails?.image}
            alt={productDetails?.title || "Product"}
            width={600}
            height={600}
            className="aspect-square w-full object-cover"
          />
        </div>

        <div className="min-w-0">
          {/* Product Information */}
          <div>
            <h1 className="text-3xl font-extrabold">{productDetails?.title}</h1>

            <p className="text-muted-foreground text-xl mb-5 mt-4">
              {productDetails?.description}
            </p>
          </div>

          {/* Product Price */}
          <div className="flex items-center justify-between gap-4">
            <p
              className={`text-3xl font-bold text-primary ${
                productDetails?.salePrice > 0 ? "line-through" : ""
              }`}
            >
              ${productDetails?.price}
            </p>

            {productDetails?.salePrice > 0 && (
              <p className="text-2xl font-bold text-muted-foreground">
                ${productDetails?.salePrice}
              </p>
            )}
          </div>

          {/* Product Stock */}
          <div className="mt-3">
            {isOutOfStock ? (
              <span className="text-sm font-semibold text-red-600">
                Out of Stock
              </span>
            ) : (
              <span className="text-sm font-semibold text-green-600">
                In Stock ({productDetails?.totalStock} available)
              </span>
            )}
          </div>

          {/* Dynamic Product Rating */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <StarRatingComponent rating={averageRating} disabled />

            <span className="text-sm text-muted-foreground">
              {averageRating.toFixed(1)} ({reviews.length} Reviews)
            </span>
          </div>

          {/* Add to Cart */}
          <div className="mt-5 mb-5">
            <Button
              className="w-full py-5 rounded-sm"
              disabled={isOutOfStock || isAddingToCart}
              onClick={handleAddToCart}
            >
              {isAddingToCart
                ? "Adding..."
                : isOutOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}
            </Button>
          </div>

          <Separator />

          {/* Customer Reviews */}
          <div className="mt-4">
            <h2 className="text-xl font-bold mb-4">
              Customer Reviews ({reviews.length})
            </h2>

            {isReviewLoading ? (
              <p className="text-muted-foreground">Loading reviews...</p>
            ) : reviews.length > 0 ? (
              <div className="max-h-[350px] overflow-y-auto grid gap-5 pr-2">
                {reviews.map((review) => (
                  <div className="flex gap-4 border-b pb-4" key={review._id}>
                    {/* Customer Avatar */}
                    <Avatar className="w-10 h-10 border shrink-0">
                      <AvatarFallback>
                        {review.userName?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>

                    {/* Customer Review Information */}
                    <div className="flex-1 min-w-0 grid gap-2">
                      <div>
                        <h3 className="font-semibold">
                          {review.userName || "Customer"}
                        </h3>

                        <span className="text-xs text-muted-foreground">
                          {formatReviewDate(review.createdAt)}
                        </span>
                      </div>

                      {/* Review Rating */}
                      <StarRatingComponent
                        rating={review.reviewValue}
                        disabled
                      />

                      {/* Review Message */}
                      <p className="text-sm text-muted-foreground break-words">
                        {review.reviewMessage}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">
                No reviews yet. Be the first to review this product!
              </p>
            )}
          </div>

          <Separator className="my-4" />

          {/* Add Review Form */}
          <form onSubmit={handleSubmitReview} className="grid gap-3">
            <h3 className="font-bold text-lg">Write a Review</h3>

            {/* Select Star Rating */}
            <StarRatingComponent
              rating={rating}
              handleRatingChange={setRating}
            />

            {/* Review Message */}
            <Input
              placeholder="Write your review..."
              value={reviewMessage}
              onChange={(e) => setReviewMessage(e.target.value)}
              maxLength={1000}
            />

            <p className="text-xs text-muted-foreground">
              {reviewMessage.length}/1000 characters
            </p>

            {/* Submit Review */}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ProductDetailsDialog;
