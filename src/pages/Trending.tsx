import React from "react";
import MarketGrid from "../components/MarketGrid";
import PullToRefresh from "../components/PullToRefresh";
import {fetchMarkets} from "../lib/apiClient";
import {useInfiniteScroll} from "../hooks/useInfiniteScroll";

const BATCH_SIZE = 50;

export default function Trending(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [offset, setOffset] = React.useState(0);
  const [hasMore, setHasMore] = React.useState(true);
  
  const filterHotAndSurging = (markets: any[]) => {
    return markets.filter(m => {
      const volChange = m.volumeChange24h || 0;
      const trending = m.trendingScore || 0;
      
      // Hot: high momentum
      const isHot = trending > 1000 && volChange > 20;
      // Surging: big volume increase
      const isSurging = volChange > 50;
      
      return isHot || isSurging;
    }).sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
  };
  
  const loadInitialMarkets = React.useCallback(async () => {
    setLoading(true);
    setOffset(0);
    setHasMore(true);
    try {
      // Fetch more markets than needed since we're filtering
      const data = await fetchMarkets({ 
        status: 'open', 
        limit: BATCH_SIZE * 3,
        offset: 0,
        sort: 'trending'
      });
      
      const filtered = filterHotAndSurging(data);
      
      // Deduplicate by ID
      const seen = new Set();
      const unique = filtered.filter((m: any) => {
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      });
      
      setItems(unique);
      setOffset(BATCH_SIZE * 3);
      setHasMore(data.length === BATCH_SIZE * 3);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMoreMarkets = React.useCallback(async () => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    try {
      const data = await fetchMarkets({ 
        status: 'open', 
        limit: BATCH_SIZE * 3,
        offset,
        sort: 'trending'
      });
      
      const filtered = filterHotAndSurging(data);
      
      // Deduplicate new data
      const seen = new Set(items.map((m: any) => m.id));
      const unique = filtered.filter((m: any) => {
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      });
      
      setItems(prev => [...prev, ...unique]);
      setOffset(prev => prev + (BATCH_SIZE * 3));
      setHasMore(data.length === BATCH_SIZE * 3);
    } finally {
      setLoadingMore(false);
    }
  }, [offset, loadingMore, hasMore, items]);

  const loadMoreRef = useInfiniteScroll({
    onLoadMore: loadMoreMarkets,
    hasMore,
    loading: loadingMore
  });

  React.useEffect(() => { 
    loadInitialMarkets();
  }, [loadInitialMarkets]);
  
  return (
    <PullToRefresh onRefresh={loadInitialMarkets}>
      <div style={{padding:"16px 0"}}>
        <div className="container mx-auto px-4">
          <div style={{marginBottom:"24px"}}>
            <h1 style={{
              fontSize:"28px",
              fontWeight:800,
              color:"var(--pp-text)",
              marginBottom:"8px",
              display:"flex",
              alignItems:"center",
              gap:"8px"
            }}>
              🔥 Trending Markets
            </h1>
            <p style={{
              fontSize:"14px",
              color:"var(--pp-text-secondary)"
            }}>
              Hot and surging markets with high momentum
            </p>
          </div>
          
          {items.length === 0 && !loading ? (
            <div style={{
              textAlign:"center",
              padding:"60px 20px",
              color:"var(--pp-text-secondary)"
            }}>
              <div style={{fontSize:"48px",marginBottom:"16px"}}>📊</div>
              <p style={{fontSize:"16px",fontWeight:600}}>No trending markets right now</p>
              <p style={{fontSize:"14px",marginTop:"8px"}}>Check back later for hot markets!</p>
            </div>
          ) : (
            <MarketGrid 
              items={items} 
              loading={loading}
              loadingMore={loadingMore}
              hasMore={hasMore}
              loadMoreRef={loadMoreRef}
            />
          )}
        </div>
      </div>
    </PullToRefresh>
  );
}
