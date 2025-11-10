import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = Array.from({length:24}).map((_,i)=>({ t: i, y: 0.45+Math.sin(i/3)/20 + (Math.random()-0.5)/50 }));

export default function PriceChart(){
  return (
    <div className="card" style={{height:280,padding:16,display:"grid"}}>
      <div style={{opacity:.8}}>Price / Probability (Yes)</div>
      <div style={{flex:1}}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{top:8,right:8,left:8,bottom:8}}>
            <XAxis dataKey="t" hide />
            <YAxis domain={[0,1]} tickFormatter={(v)=> (v*100).toFixed(0)+"%"} width={40} />
            <Tooltip formatter={(v)=>[(v as number*100).toFixed(1)+"%","Prob"]} labelFormatter={(v)=>"t="+v} />
            <Line type="monotone" dataKey="y" dot={false} strokeWidth={2} stroke="var(--pp-primary)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
