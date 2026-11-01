import type { Product, Review } from "./data";

export function approvedHomeReviews(reviews: Review[], products: Product[]) {
  return reviews.filter((review) => review.approved).map((review) => ({
    review,
    product: products.find((product) => product.id === review.product_id),
  }));
}