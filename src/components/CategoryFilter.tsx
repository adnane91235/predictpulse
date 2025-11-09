import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";

const CategoryFilter = () => {
  const filters = ["Trending", "New", "Closing soon", "High volume"];

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {filters.map((filter) => (
          <Button
            key={filter}
            variant={filter === "Trending" ? "default" : "outline"}
            size="sm"
          >
            {filter}
          </Button>
        ))}
      </div>
      <Button variant="outline" size="sm" className="gap-2">
        <SlidersHorizontal className="h-4 w-4" />
        Filters
      </Button>
    </div>
  );
};

export default CategoryFilter;
