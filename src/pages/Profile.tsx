import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import AvatarUpload from "@/components/AvatarUpload";

export default function Profile(){
  const { user } = useAuth();

  return (
    <div className="container section" style={{display:"flex",flexDirection:"column",gap:"24px",maxWidth:"600px",margin:"0 auto"}}>
      <h2 style={{margin:0,fontSize:"24px",fontWeight:700}}>Profile Settings</h2>
      
      <div className="card" style={{padding:"32px",display:"flex",flexDirection:"column",gap:"24px"}}>
        <div>
          <h3 style={{margin:"0 0 16px 0",fontSize:"18px",fontWeight:600}}>Profile Picture</h3>
          <AvatarUpload />
        </div>

        <div style={{borderTop:"1px solid var(--pp-line)",paddingTop:"24px"}}>
          <h3 style={{margin:"0 0 12px 0",fontSize:"18px",fontWeight:600}}>Account Info</h3>
          <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
            <div>
              <label style={{fontSize:"12px",color:"var(--pp-text-secondary)",fontWeight:500}}>Username</label>
              <p style={{margin:"4px 0 0 0",fontSize:"14px",fontWeight:600}}>{user?.username || "Not set"}</p>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"var(--pp-text-secondary)",fontWeight:500}}>Wallet Address</label>
              <p style={{margin:"4px 0 0 0",fontSize:"12px",fontFamily:"monospace",color:"var(--pp-text-secondary)"}}>{user?.walletAddress || "Not connected"}</p>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"var(--pp-text-secondary)",fontWeight:500}}>Balance</label>
              <p style={{margin:"4px 0 0 0",fontSize:"14px",fontWeight:600,color:"var(--pp-positive)"}}>${user?.balanceUsd?.toFixed(2) || "0.00"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
