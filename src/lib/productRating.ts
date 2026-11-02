type RatingReview = { product_id: string; approved: boolean; rating: number };

export function productRating(reviews: readonly RatingReview[], productId: string) {
  const approved = reviews.filter((review) => review.product_id === productId && review.approved);
  const count = approved.length;
  return { count, avg: count ? approved.reduce((sum, review) => sum + review.rating, 0) / count : 0 };
}