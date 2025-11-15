import React from "react";
import {useSearchParams, useNavigate} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import PullToRefresh from "../components/PullToRefresh";
import CategoryFilter from "../components/CategoryFilter";
import {fetchMarkets, fetchCategories} from "../lib/apiClient";
import {useInfiniteScroll} from "../hooks/useInfiniteScroll";

const BATCH_SIZE = 50;

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [offset, setOffset] = React.useState(0);
  const [hasMore, setHasMore] = React.useState(true);
  const [categories, setCategories] = React.useState<{category: string; count: number}[]>([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const category = searchParams.get("category");
  const sort = (searchParams.get("sort") as 'trending' | 'new' | 'ending' | 'popular' | 'default') || 'trending';
  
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
    fetchCategories().then(setCategories);
  }, []);

  const handleCategorySelect = (cat: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (cat) {
      params.set("category", cat);
    } else {
      params.delete("category");
    }
    navigate(`/?${params.toString()}`);
  };
  
  return (
    <PullToRefresh onRefresh={loadInitialMarkets}>
      <div className="container py-4">
        <CategoryFilter 
          categories={categories}
          selected={category}
          onSelect={handleCategorySelect}
        />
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
