
function ProductStockBadge({ product }) {
  const stock = Number(product?.totalStock);

  if (stock === 0) {
    return (
      <span className="absolute top-2 left-2 z-10 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
        Out Of Stock
      </span>
    );
  }

  if (stock > 0 && stock < 10) {
    return (
      <span className="absolute top-2 left-2 z-10 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
        {`Only ${stock} items left`}
      </span>
    );
  }

  if (product?.salePrice > 0) {
    return (
      <span className="absolute top-2 left-2 z-10 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
        Sale
      </span>
    );
  }

  return null;
}

export default ProductStockBadge;
