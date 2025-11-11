import React from "react";
import {useSearchParams} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import PullToRefresh from "../components/PullToRefresh";
import {Button} from "../components/ui/button";
import {X} from "lucide-react";
import {fetchMarkets, fetchCategories} from "../lib/apiClient";
import {useInfiniteScroll} from "../hooks/useInfiniteScroll";

const BATCH_SIZE = 50;

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [offset, setOffset] = React.useState(0);
  const [hasMore, setHasMore] = React.useState(true);
  const [categories, setCategories] = React.useState<{ category: string; count: number }[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category");
  const sort = (searchParams.get("sort") as 'trending' | 'new' | 'ending' | 'popular' | 'default') || 'trending';
  
  const setSort = React.useCallback((s: 'trending' | 'new' | 'ending' | 'popular' | 'default') => {
    const next = new URLSearchParams(searchParams);
    next.set('sort', s);
    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  const setCategory = React.useCallback((cat: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (cat) {
      next.set('category', cat);
    } else {
      next.delete('category');
    }
    setSearchParams(next);
  }, [searchParams, setSearchParams]);
  
  const loadInitialMarkets = React.useCallback(async () => {
    setLoading(true);
    setOffset(0);
    setHasMore(true);
    try {
      const data = await fetchMarkets({ 
        status: 'open', 
        limit: BATCH_SIZE,
        offset: 0,
        category: category || undefined,
        sort
      });
      // Deduplicate by ID to prevent any duplicates
      const seen = new Set();
      const unique = data.filter((m: any) => {
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      });
      setItems(unique);
      setOffset(BATCH_SIZE);
      setHasMore(data.length === BATCH_SIZE);
    } finally {
      setLoading(false);
    }
  }, [category, sort]);

  const loadMoreMarkets = React.useCallback(async () => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    try {
      const data = await fetchMarkets({ 
        status: 'open', 
        limit: BATCH_SIZE,
        offset,
        category: category || undefined,
        sort
      });
      
      // Deduplicate new data
      const seen = new Set(items.map((m: any) => m.id));
      const unique = data.filter((m: any) => {
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      });
      
      setItems(prev => [...prev, ...unique]);
      setOffset(prev => prev + BATCH_SIZE);
      setHasMore(data.length === BATCH_SIZE);
    } finally {
      setLoadingMore(false);
    }
  }, [offset, loadingMore, hasMore, category, items]);

  const loadMoreRef = useInfiniteScroll({
    onLoadMore: loadMoreMarkets,
    hasMore,
    loading: loadingMore
  });

  React.useEffect(() => { 
    loadInitialMarkets();
  }, [loadInitialMarkets]);

  React.useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);
  
  return (
    <PullToRefresh onRefresh={loadInitialMarkets}>
      <div className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Button
            variant={sort === 'trending' ? "default" : "outline"}
            size="sm"
            onClick={() => setSort('trending')}
          >
            Trending
          </Button>
          <Button
            variant={sort === 'new' ? "default" : "outline"}
            size="sm"
            onClick={() => setSort('new')}
          >
            New
          </Button>
          <Button
            variant={sort === 'ending' ? "default" : "outline"}
            size="sm"
            onClick={() => setSort('ending')}
          >
            Ending Soon
          </Button>
          <Button
            variant={sort === 'popular' ? "default" : "outline"}
            size="sm"
            onClick={() => setSort('popular')}
          >
            Popular
          </Button>
          <div className="h-6 w-px bg-border mx-2" />
          <Button
            variant={category === null ? "default" : "outline"}
            size="sm"
            onClick={() => setCategory(null)}
          >
            All Markets
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.category}
              variant={category === cat.category ? "default" : "outline"}
              size="sm"
              onClick={() => setCategory(cat.category)}
            >
              {cat.category} ({cat.count})
            </Button>
          ))}
          {category && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCategory(null)}
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
        <div className="text-sm text-muted-foreground px-4">
          Showing {items.length} markets
        </div>
        <MarketGrid 
          items={items} 
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          loadMoreRef={loadMoreRef}
        />
      </div>
    </PullToRefresh>
  );
}
