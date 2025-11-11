export default function MarketDetailSkeleton() {
  return (
    <div className="container" style={{paddingTop:24,paddingBottom:48}}>
      {/* Header skeleton */}
      <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:4}}>
          <div style={{
            background:"var(--pp-chip)",
            width:"120px",
            height:"26px",
            borderRadius:"6px",
            animation:"pulse 1.5s ease-in-out infinite"
          }} />
        </div>
        <div style={{
          background:"var(--pp-chip)",
          width:"80%",
          height:"36px",
          borderRadius:"8px",
          animation:"pulse 1.5s ease-in-out infinite",
          marginBottom:"8px"
        }} />
        <div style={{display:"flex",gap:16,alignItems:"center",marginTop:8}}>
          <div style={{
            background:"var(--pp-chip)",
            width:"100px",
            height:"16px",
            borderRadius:"4px",
            animation:"pulse 1.5s ease-in-out infinite"
          }} />
          <div style={{
            background:"var(--pp-chip)",
            width:"100px",
            height:"16px",
            borderRadius:"4px",
            animation:"pulse 1.5s ease-in-out infinite",
            animationDelay:"0.1s"
          }} />
        </div>
      </div>
      
      <div style={{display:"grid",gridTemplateColumns:"1fr 380px",gap:20}}>
        <div style={{display:"flex",flexDirection:"column",gap:20}}>
          {/* Chart skeleton */}
          <div className="card" style={{padding:0,display:"flex",flexDirection:"column"}}>
            <div style={{
              height:"340px",
              background:"var(--pp-chip)",
              animation:"pulse 1.5s ease-in-out infinite",
              borderRadius:"8px"
            }} />
          </div>
          
          {/* Order book skeleton */}
          <div className="card" style={{padding:20}}>
            <div style={{
              background:"var(--pp-chip)",
              width:"120px",
              height:"20px",
              borderRadius:"4px",
              marginBottom:16,
              animation:"pulse 1.5s ease-in-out infinite"
            }} />
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              {/* Bids */}
              <div>
                <div style={{
                  background:"var(--pp-chip)",
                  width:"60px",
                  height:"16px",
                  borderRadius:"4px",
                  marginBottom:8,
                  animation:"pulse 1.5s ease-in-out infinite"
                }} />
                {[1,2,3].map(i => (
                  <div key={i} style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                    <div style={{
                      background:"var(--pp-chip)",
                      width:"50px",
                      height:"14px",
                      borderRadius:"4px",
                      animation:"pulse 1.5s ease-in-out infinite",
                      animationDelay:`${i * 0.1}s`
                    }} />
                    <div style={{
                      background:"var(--pp-chip)",
                      width:"60px",
                      height:"14px",
                      borderRadius:"4px",
                      animation:"pulse 1.5s ease-in-out infinite",
                      animationDelay:`${i * 0.1}s`
                    }} />
                  </div>
                ))}
              </div>
              {/* Asks */}
              <div>
                <div style={{
                  background:"var(--pp-chip)",
                  width:"60px",
                  height:"16px",
                  borderRadius:"4px",
                  marginBottom:8,
                  animation:"pulse 1.5s ease-in-out infinite",
                  animationDelay:"0.2s"
                }} />
                {[1,2,3].map(i => (
                  <div key={i} style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                    <div style={{
                      background:"var(--pp-chip)",
                      width:"50px",
                      height:"14px",
                      borderRadius:"4px",
                      animation:"pulse 1.5s ease-in-out infinite",
                      animationDelay:`${(i + 3) * 0.1}s`
                    }} />
                    <div style={{
                      background:"var(--pp-chip)",
                      width:"60px",
                      height:"14px",
                      borderRadius:"4px",
                      animation:"pulse 1.5s ease-in-out infinite",
                      animationDelay:`${(i + 3) * 0.1}s`
                    }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* About section skeleton */}
          <div className="card" style={{padding:20}}>
            <div style={{
              background:"var(--pp-chip)",
              width:"150px",
              height:"20px",
              borderRadius:"4px",
              marginBottom:12,
              animation:"pulse 1.5s ease-in-out infinite"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"100%",
              height:"14px",
              borderRadius:"4px",
              marginBottom:8,
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.1s"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"95%",
              height:"14px",
              borderRadius:"4px",
              marginBottom:8,
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.15s"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"85%",
              height:"14px",
              borderRadius:"4px",
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.2s"
            }} />
          </div>
          
          {/* Comments skeleton */}
          <div className="card" style={{padding:20}}>
            <div style={{
              background:"var(--pp-chip)",
              width:"100px",
              height:"20px",
              borderRadius:"4px",
              marginBottom:16,
              animation:"pulse 1.5s ease-in-out infinite"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"100%",
              height:"80px",
              borderRadius:"8px",
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.1s"
            }} />
          </div>
        </div>
        
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {/* Trade ticket skeleton */}
          <div className="card" style={{padding:20}}>
            <div style={{
              background:"var(--pp-chip)",
              width:"120px",
              height:"20px",
              borderRadius:"4px",
              marginBottom:16,
              animation:"pulse 1.5s ease-in-out infinite"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"100%",
              height:"40px",
              borderRadius:"6px",
              marginBottom:12,
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.1s"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"100%",
              height:"40px",
              borderRadius:"6px",
              marginBottom:16,
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.15s"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"100%",
              height:"44px",
              borderRadius:"8px",
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.2s"
            }} />
          </div>
          
          {/* Your position skeleton */}
          <div className="card" style={{padding:16}}>
            <div style={{
              background:"var(--pp-chip)",
              width:"100px",
              height:"18px",
              borderRadius:"4px",
              marginBottom:12,
              animation:"pulse 1.5s ease-in-out infinite"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"90%",
              height:"14px",
              borderRadius:"4px",
              marginBottom:6,
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.1s"
            }} />
            <div style={{
              background:"var(--pp-chip)",
              width:"70%",
              height:"14px",
              borderRadius:"4px",
              animation:"pulse 1.5s ease-in-out infinite",
              animationDelay:"0.15s"
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}
