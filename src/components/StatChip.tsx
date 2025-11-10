export default function StatChip({label,value}:{label:string;value:string}){
  return <span style={{background:"var(--pp-chip)",padding:"6px 10px",borderRadius:"var(--pp-radius-pill)",fontSize:12,opacity:.9}}>{label}: <strong>{value}</strong></span>
}
