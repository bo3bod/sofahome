export type ReviewAlert = { id: string; created_at: string; name: string };

const key = (userId: string) => `reviews-seen-at:${userId}`;
export function getReviewsSeen(userId: string): string {
  try { return localStorage.getItem(key(userId)) ?? new Date(0).toISOString(); }
  catch { return new Date(0).toISOString(); }
}

// Acknowledge only fetched reviews, never newer reviews that have not arrived yet.
export function markReviewsSeen(userId: string, reviews: ReviewAlert[]): string {
  const previous = getReviewsSeen(userId);
  const latest = reviews.reduce((date, review) => review.created_at > date ? review.created_at : date, previous);
  try { localStorage.setItem(key(userId), latest); } catch { /* Storage unavailable. */ }
  return latest;
}