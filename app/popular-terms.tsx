import type { PopularSearchTerm } from "@/types/domain";

export function PopularTerms({ terms, onSelect }: { terms: PopularSearchTerm[]; onSelect: (term: PopularSearchTerm) => void }) {
  return (
    <div className="popular-terms">
      <span>지금 많이 찾아요</span>
      {terms.map((term) => (
        <button key={term.id} onClick={() => onSelect(term)}>{term.label}</button>
      ))}
    </div>
  );
}
