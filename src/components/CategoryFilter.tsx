import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface Category {
  category: string;
  count: number;
}

interface CategoryFilterProps {
  categories: Category[];
  selected: string | null;
  onSelect: (category: string | null) => void;
}

export default function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 flex-wrap items-center py-4">
      <Button
        variant={selected === null ? "default" : "outline"}
        size="sm"
        onClick={() => onSelect(null)}
      >
        All
      </Button>
      {categories.map((cat) => (
        <Button
          key={cat.category}
          variant={selected === cat.category ? "default" : "outline"}
          size="sm"
          onClick={() => onSelect(cat.category)}
        >
          {cat.category} ({cat.count})
        </Button>
      ))}
      {selected && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSelect(null)}
        >
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}
