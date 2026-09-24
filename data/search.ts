import { freelancers, services } from "./marketplace";
import type { CategoryCode } from "@/types/domain";

export type FreelancerSort = "RECOMMENDED" | "RATING" | "MOST_ORDERS" | "LOWEST_PRICE";
export type ServiceSort = "RECOMMENDED" | "RATING" | "LOWEST_PRICE" | "NEWEST";

export function getFreelancerResults(query: string, category: CategoryCode | "ALL", available: boolean, minRating: number | undefined, sort: FreelancerSort) {
  const keyword = query.trim().toLowerCase();
  const items = freelancers.filter((item) =>
    (category === "ALL" || item.categoryCode === category) &&
    (!available || item.available) &&
    (minRating === undefined || item.rating >= minRating) &&
    (!keyword || `${item.name} ${item.headline} ${item.skills.join(" ")}`.toLowerCase().includes(keyword))
  ).sort((a, b) =>
    sort === "RATING" ? b.rating - a.rating :
    sort === "MOST_ORDERS" ? b.completedOrderCount - a.completedOrderCount :
    sort === "LOWEST_PRICE" ? a.startingPrice - b.startingPrice :
    Number(b.available) - Number(a.available) || b.rating - a.rating
  );
  return { items, totalElements: items.length };
}

export function getServiceResults(query: string, category: CategoryCode | "ALL", sort: ServiceSort) {
  const keyword = query.trim().toLowerCase();
  const items = services.filter((item) =>
    (category === "ALL" || item.categoryCode === category) &&
    (!keyword || `${item.title} ${item.summary}`.toLowerCase().includes(keyword))
  ).sort((a, b) =>
    sort === "RATING" ? b.rating - a.rating :
    sort === "LOWEST_PRICE" ? a.startingPrice - b.startingPrice :
    sort === "NEWEST" ? b.id.localeCompare(a.id) : b.rating - a.rating
  );
  return { items, totalElements: items.length };
}
