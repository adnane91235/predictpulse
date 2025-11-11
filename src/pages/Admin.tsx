import React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sparkles, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MarketToGenerate {
  id: string;
  title: string;
  category: string;
}

export default function Admin() {
  const [markets, setMarkets] = React.useState<MarketToGenerate[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [generating, setGenerating] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [completed, setCompleted] = React.useState(0);
  const [failed, setFailed] = React.useState(0);
  const [logs, setLogs] = React.useState<string[]>([]);
  const { toast } = useToast();

  React.useEffect(() => {
    loadMarketsWithoutThumbnails();
  }, []);

  const loadMarketsWithoutThumbnails = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/markets?status=open&limit=2000`
      );
      const data = await response.json();
      
      // Filter markets without thumbnails
      const withoutThumbnails = data.filter((m: any) => !m.thumbnailUrl);
      setMarkets(withoutThumbnails);
      addLog(`Found ${withoutThumbnails.length} markets without thumbnails`);
    } catch (error) {
      console.error('Error loading markets:', error);
      toast({
        title: "Error",
        description: "Failed to load markets",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 100));
  };

  const generateThumbnails = async () => {
    if (markets.length === 0) return;
    
    setGenerating(true);
    setProgress(0);
    setCurrentIndex(0);
    setCompleted(0);
    setFailed(0);
    addLog('Starting batch thumbnail generation...');

    for (let i = 0; i < markets.length; i++) {
      if (!generating) break; // Allow stopping
      
      const market = markets[i];
      setCurrentIndex(i + 1);
      setProgress(((i + 1) / markets.length) * 100);
      
      try {
        addLog(`Generating thumbnail for: ${market.title.substring(0, 50)}...`);
        
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-thumbnail`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`
            },
            body: JSON.stringify({
              marketId: market.id,
              title: market.title,
              category: market.category
            })
          }
        );

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Generation failed');
        }

        setCompleted(prev => prev + 1);
        addLog(`✓ Success: ${market.title.substring(0, 50)}...`);
        
        // Small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        setFailed(prev => prev + 1);
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        addLog(`✗ Failed: ${market.title.substring(0, 50)}... - ${errorMsg}`);
        
        // If rate limited, show toast and pause
        if (errorMsg.includes('rate limit') || errorMsg.includes('429')) {
          toast({
            title: "Rate Limited",
            description: "Pausing for 60 seconds...",
            variant: "destructive"
          });
          await new Promise(resolve => setTimeout(resolve, 60000));
        }
      }
    }

    setGenerating(false);
    addLog(`Batch complete! ${completed} succeeded, ${failed} failed`);
    toast({
      title: "Generation Complete",
      description: `${completed} thumbnails generated, ${failed} failed`,
    });
    
    // Reload markets to update the list
    loadMarketsWithoutThumbnails();
  };

  const stopGeneration = () => {
    setGenerating(false);
    addLog('Generation stopped by user');
  };

  return (
    <div className="container section" style={{maxWidth: 1200}}>
      <div style={{marginBottom: 32}}>
        <h1 style={{
          fontSize: 32,
          fontWeight: 700,
          color: "var(--pp-text)",
          marginBottom: 8
        }}>
          <Sparkles style={{display: "inline", marginRight: 8}} size={32} />
          Thumbnail Generator
        </h1>
        <p style={{color: "var(--pp-text-secondary)", fontSize: 16}}>
          Batch generate AI thumbnails for existing markets (new markets get thumbnails automatically)
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 16,
        marginBottom: 24
      }}>
        <div className="card" style={{padding: 20}}>
          <div style={{fontSize: 14, color: "var(--pp-text-secondary)", marginBottom: 4}}>
            Pending
          </div>
          <div style={{fontSize: 32, fontWeight: 700, color: "var(--pp-text)"}}>
            {loading ? "..." : markets.length}
          </div>
        </div>
        
        <div className="card" style={{padding: 20}}>
          <div style={{fontSize: 14, color: "var(--pp-text-secondary)", marginBottom: 4}}>
            Completed
          </div>
          <div style={{fontSize: 32, fontWeight: 700, color: "var(--pp-success)"}}>
            {completed}
          </div>
        </div>
        
        <div className="card" style={{padding: 20}}>
          <div style={{fontSize: 14, color: "var(--pp-text-secondary)", marginBottom: 4}}>
            Failed
          </div>
          <div style={{fontSize: 32, fontWeight: 700, color: "var(--pp-error)"}}>
            {failed}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card" style={{padding: 24, marginBottom: 24}}>
        {generating ? (
          <div>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12
            }}>
              <span style={{fontSize: 14, color: "var(--pp-text-secondary)"}}>
                Processing {currentIndex} of {markets.length}
              </span>
              <span style={{fontSize: 14, fontWeight: 600, color: "var(--pp-text)"}}>
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="mb-4" />
            <Button 
              onClick={stopGeneration}
              variant="destructive"
              size="lg"
              style={{width: "100%"}}
            >
              Stop Generation
            </Button>
          </div>
        ) : (
          <Button 
            onClick={generateThumbnails}
            disabled={loading || markets.length === 0}
            size="lg"
            style={{
              width: "100%",
              background: "linear-gradient(135deg, var(--pp-primary) 0%, #5B8CFF 100%)",
              border: "none",
              color: "#fff"
            }}
          >
            <Sparkles style={{marginRight: 8}} size={20} />
            Generate {markets.length} Thumbnails
          </Button>
        )}
      </div>

      {/* Logs */}
      <div className="card" style={{padding: 24}}>
        <h3 style={{
          fontSize: 18,
          fontWeight: 600,
          color: "var(--pp-text)",
          marginBottom: 16
        }}>
          Generation Log
        </h3>
        <div style={{
          background: "var(--pp-surface)",
          borderRadius: 12,
          padding: 16,
          maxHeight: 400,
          overflowY: "auto",
          fontFamily: "monospace",
          fontSize: 13
        }}>
          {logs.length === 0 ? (
            <div style={{color: "var(--pp-text-secondary)", textAlign: "center", padding: 20}}>
              No activity yet. Click "Generate Thumbnails" to start.
            </div>
          ) : (
            logs.map((log, i) => (
              <div 
                key={i} 
                style={{
                  padding: "4px 0",
                  color: log.includes('✓') 
                    ? "var(--pp-success)" 
                    : log.includes('✗') 
                    ? "var(--pp-error)" 
                    : "var(--pp-text-secondary)",
                  borderBottom: i < logs.length - 1 ? "1px solid var(--pp-line)" : "none"
                }}
              >
                {log}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Info Box */}
      <div style={{
        marginTop: 24,
        padding: 16,
        background: "var(--pp-chip)",
        borderRadius: 12,
        display: "flex",
        gap: 12,
        alignItems: "flex-start"
      }}>
        <AlertCircle size={20} style={{color: "var(--pp-primary)", flexShrink: 0, marginTop: 2}} />
        <div style={{fontSize: 14, color: "var(--pp-text-secondary)"}}>
          <strong style={{color: "var(--pp-text)"}}>Automatic Generation:</strong> All new markets synced from Polymarket 
          automatically get AI-generated thumbnails. This page is only for backfilling existing markets that were created 
          before thumbnail generation was enabled. Generation includes a 1-second delay to avoid rate limits.
        </div>
      </div>
    </div>
  );
}
