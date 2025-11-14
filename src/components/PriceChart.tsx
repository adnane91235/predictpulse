import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import logo from "@/assets/logo.png";

const data = Array.from({length:48}).map((_,i)=>({ 
  t: i, 
  yes: 0.70+Math.sin(i/4)/15 + (Math.random()-0.5)/40,
  no: 0.30-Math.sin(i/5)/20 + (Math.random()-0.5)/40
}));

const timeRanges = ["1H", "6H", "1D", "1W", "1M", "ALL"];

export default function PriceChart({ outcomeKey, marketId }: { outcomeKey?: string; marketId?: string }){
  const [activeRange, setActiveRange] = React.useState("ALL");
  
  return (
    <div className="card" style={{padding:0,display:"flex",flexDirection:"column"}}>
      <div style={{flex:1,padding:"20px 20px 12px 20px",position:"relative"}}>
        <div style={{
          position:"absolute",
          inset:0,
          display:"flex",
          alignItems:"center",
          justifyContent:"center",
          opacity:0.08,
          pointerEvents:"none",
          zIndex:0
        }}>
          <img 
            src={logo} 
            alt="" 
            style={{
              width:"200px",
              height:"auto",
              filter:"grayscale(100%)",
              mixBlendMode:"multiply"
            }}
          />
        </div>
        <ResponsiveContainer width="100%" height={300} style={{position:"relative",zIndex:1}}>
          <LineChart data={data} margin={{top:8,right:50,left:0,bottom:8}}>
            <XAxis dataKey="t" hide />
            <YAxis 
              domain={[0,1]} 
              tickFormatter={(v)=> (v*100).toFixed(0)+"%"} 
              width={50}
              orientation="right"
              tick={{fill:"var(--pp-text-secondary)",fontSize:12}}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              formatter={(v)=>[(v as number*100).toFixed(1)+"%"]} 
              labelFormatter={(v)=>""}
              contentStyle={{
                background:"var(--pp-surface)",
                border:"1px solid var(--pp-line)",
                borderRadius:"6px",
                padding:"8px 12px",
                fontSize:"13px"
              }}
              cursor={{stroke:"var(--pp-line)",strokeWidth:1}}
            />
            <Line 
              type="monotone" 
              dataKey="yes" 
              name="Yes"
              dot={false} 
              strokeWidth={2.5} 
              stroke="var(--pp-positive)" 
              activeDot={{r:5,fill:"var(--pp-positive)"}}
            />
            <Line 
              type="monotone" 
              dataKey="no" 
              name="No"
              dot={false} 
              strokeWidth={2.5} 
              stroke="var(--pp-negative)"
              activeDot={{r:5,fill:"var(--pp-negative)"}}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{
        display:"flex",
        gap:"6px",
        padding:"12px 20px",
        borderTop:"1px solid var(--pp-line)"
      }}>
        {timeRanges.map(range => (
          <button
            key={range}
            onClick={() => setActiveRange(range)}
            style={{
              padding:"6px 12px",
              fontSize:"12px",
              fontWeight:500,
              background: activeRange === range ? "var(--pp-chip)" : "transparent",
              color: activeRange === range ? "var(--pp-text)" : "var(--pp-text-secondary)",
              border:"none",
              borderRadius:"4px",
              cursor:"pointer",
              transition:"all 0.2s"
            }}
          >
            {range}
          </button>
        ))}
      </div>
    </div>
  );
}
