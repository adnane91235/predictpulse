import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface SortTabsProps {
  value: 'trending' | 'new' | 'ending' | 'popular' | 'default';
  onChange: (value: 'trending' | 'new' | 'ending' | 'popular' | 'default') => void;
}

export default function SortTabs({ value, onChange }: SortTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as any)} className="w-full">
      <TabsList className="w-full justify-start gap-2 bg-background border-b rounded-none h-auto p-0">
        <TabsTrigger value="trending" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          Trending
        </TabsTrigger>
        <TabsTrigger value="new" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          New
        </TabsTrigger>
        <TabsTrigger value="ending" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          Ending Soon
        </TabsTrigger>
        <TabsTrigger value="popular" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          Popular
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
