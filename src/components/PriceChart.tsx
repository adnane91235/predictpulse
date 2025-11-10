import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = Array.from({length:48}).map((_,i)=>({ 
  t: i, 
  yes: 0.70+Math.sin(i/4)/15 + (Math.random()-0.5)/40,
  no: 0.30-Math.sin(i/5)/20 + (Math.random()-0.5)/40
}));

const timeRanges = ["1H", "6H", "1D", "1W", "1M", "ALL"];

export default function PriceChart(){
  const [activeRange, setActiveRange] = React.useState("ALL");
  
  return (
    <div className="card" style={{padding:0,display:"flex",flexDirection:"column"}}>
      <div style={{flex:1,padding:"16px 16px 8px 16px"}}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{top:8,right:45,left:0,bottom:8}}>
            <XAxis dataKey="t" hide />
            <YAxis 
              domain={[0,1]} 
              tickFormatter={(v)=> (v*100).toFixed(0)+"%"} 
              width={45}
              orientation="right"
              tick={{fill:"var(--pp-text-secondary)",fontSize:12}}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              formatter={(v)=>[(v as number*100).toFixed(1)+"%"]} 
              labelFormatter={(v)=>""}
              contentStyle={{
                background:"var(--pp-surface-elevated)",
                border:"1px solid var(--pp-line)",
                borderRadius:"8px",
                padding:"8px 12px"
              }}
              cursor={{stroke:"var(--pp-line)",strokeWidth:1}}
            />
            <Line 
              type="monotone" 
              dataKey="yes" 
              name="Yes"
              dot={false} 
              strokeWidth={2} 
              stroke="#16a34a" 
              activeDot={{r:4}}
            />
            <Line 
              type="monotone" 
              dataKey="no" 
              name="No"
              dot={false} 
              strokeWidth={2} 
              stroke="#dc2626"
              activeDot={{r:4}}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{
        display:"flex",
        gap:"4px",
        padding:"8px 16px 12px 16px",
        borderTop:"1px solid var(--pp-line)"
      }}>
        {timeRanges.map(range => (
          <button
            key={range}
            onClick={() => setActiveRange(range)}
            style={{
              padding:"6px 12px",
              fontSize:"13px",
              fontWeight:600,
              background: activeRange === range ? "var(--pp-surface-elevated)" : "transparent",
              color: activeRange === range ? "var(--pp-text)" : "var(--pp-text-secondary)",
              border:"none",
              borderRadius:"6px",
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
