import { Button } from "@/components/ui/button";

const Navigation = () => {
  const categories = [
    "All",
    "Politics",
    "Crypto",
    "Sports",
    "Pop culture",
    "Business",
    "Science",
  ];

  return (
    <nav className="border-b border-border bg-background">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 py-3 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category}
              variant={category === "All" ? "default" : "ghost"}
              size="sm"
              className={category === "All" ? "bg-primary text-primary-foreground" : ""}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
