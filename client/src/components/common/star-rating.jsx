import { StarIcon } from "lucide-react";
import { Button } from "../ui/button";

function StarRatingComponent({
  rating = 0,
  handleRatingChange,
  disabled = false,
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Button
          key={star}
          type="button"
          variant="outline"
          size="icon"
          disabled={disabled || !handleRatingChange}
          aria-label={`Rate ${star} out of 5 stars`}
          className={`rounded-full transition-colors ${
            star <= rating
              ? "text-yellow-500 hover:bg-black"
              : "text-black hover:bg-primary hover:text-primary-foreground"
          }`}
          onClick={() => handleRatingChange?.(star)}
        >
          <StarIcon
            className={`w-6 h-6 ${
              star <= rating ? "fill-yellow-500" : "fill-transparent"
            }`}
          />
        </Button>
      ))}
    </div>
  );
}

export default StarRatingComponent;
