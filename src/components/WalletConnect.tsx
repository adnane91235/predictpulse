import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Wallet } from "lucide-react";

export default function WalletConnect() {
  const { user } = useAuth();

  if (user) return null;

  return (
    <div className="container section" style={{ maxWidth: 600, margin: '0 auto' }}>
      <Card className="p-8">
        <div style={{ marginBottom: 24, textAlign: 'center' }}>
          <Wallet className="mx-auto h-16 w-16 opacity-50" />
        </div>
        <h2 style={{ margin: '0 0 12px 0', textAlign: 'center' }}>Connect Your Wallet</h2>
        <p style={{ opacity: 0.8, textAlign: 'center' }}>
          Please connect your wallet to access your profile and start trading on prediction markets.
        </p>
      </Card>
    </div>
  );
}