/** Display metadata only; native and backend identifiers remain unchanged. */
export const STORE_NAME = "SOFAHOME";
export const MANAGER_NAME = "SOFAHOME Manager";
export const WEBSITE_URL = "https://sofahome.ma";

export function managerHead(page: string, description: string) {
  const title = `${page} — ${MANAGER_NAME}`;
  return { meta: [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] };
}