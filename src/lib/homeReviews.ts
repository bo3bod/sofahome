import type { Product, Review } from "./data";

export function approvedHomeReviews(reviews: Review[], products: Product[]) {
  return reviews.filter((review) => review.approved).map((review) => ({
    review,
    product: products.find((product) => product.id === review.product_id),
  }));
}

export function homeReviewStatistics(reviews: Review[]) {
  const approved = reviews.filter((review) => review.approved);
  const count = approved.length;
  return {
    count,
    average: count ? approved.reduce((sum, review) => sum + review.rating, 0) / count : null,
    verifiedCount: approved.filter((review) => Boolean(review.order_id)).length,
    distribution: [5, 4, 3, 2, 1].map((rating) => {
      const total = approved.filter((review) => review.rating === rating).length;
      return { rating, count: total, percent: count ? Math.round(total / count * 100) : 0 };
    }),
  };
}