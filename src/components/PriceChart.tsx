import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const data = Array.from({length:24}).map((_,i)=>({ 
  t: i, 
  yes: 0.45+Math.sin(i/3)/20 + (Math.random()-0.5)/50,
  no: 0.55-Math.sin(i/3)/20 + (Math.random()-0.5)/50
}));

export default function PriceChart(){
  return (
    <div className="card" style={{height:280,padding:16,display:"grid"}}>
      <div style={{opacity:.8}}>Price / Probability</div>
      <div style={{flex:1}}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{top:8,right:8,left:8,bottom:8}}>
            <XAxis dataKey="t" hide />
            <YAxis domain={[0,1]} tickFormatter={(v)=> (v*100).toFixed(0)+"%"} width={40} />
            <Tooltip 
              formatter={(v)=>[(v as number*100).toFixed(1)+"%"]} 
              labelFormatter={(v)=>"Time: "+v}
              contentStyle={{background:"var(--pp-surface-elevated)",border:"1px solid var(--pp-line)",borderRadius:"8px"}}
            />
            <Legend 
              wrapperStyle={{fontSize:"12px",fontWeight:600}}
              iconType="line"
            />
            <Line type="monotone" dataKey="yes" name="Yes" dot={false} strokeWidth={2.5} stroke="var(--pp-positive)" />
            <Line type="monotone" dataKey="no" name="No" dot={false} strokeWidth={2.5} stroke="var(--pp-negative)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
