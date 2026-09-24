import type { PopularSearchTerm } from "@/types/domain";

export function buildPopularSearchHref(term: PopularSearchTerm) {
  const pathname = term.target === "FREELANCERS" ? "/freelancers" : "/services";
  const params = new URLSearchParams({ keyword: term.keyword });
  if (term.categoryCode) params.set("category", term.categoryCode);
  return `${pathname}?${params.toString()}`;
}
