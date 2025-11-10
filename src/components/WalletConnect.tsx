import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet, ExternalLink } from "lucide-react";

export default function WalletConnect() {
  const { user, isConnecting, connectWallet } = useAuth();

  if (user) return null;

  return (
    <div className="container section" style={{ maxWidth: 600, margin: '0 auto' }}>
      <Card className="p-8 text-center">
        <div style={{ marginBottom: 24 }}>
          <Wallet className="mx-auto h-16 w-16 opacity-50" />
        </div>
        <h2 style={{ margin: '0 0 12px 0' }}>Connect Your Wallet</h2>
        <p style={{ opacity: 0.8, marginBottom: 24 }}>
          Connect your Solana wallet to start trading on prediction markets
        </p>
        <Button 
          onClick={connectWallet} 
          disabled={isConnecting}
          size="lg"
          className="w-full"
        >
          <Wallet className="mr-2 h-5 w-5" />
          {isConnecting ? 'Connecting...' : 'Connect Phantom Wallet'}
        </Button>
        <div style={{ marginTop: 16, fontSize: 13, opacity: 0.6 }}>
          Don't have Phantom?{' '}
          <a 
            href="https://phantom.app/" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: 'var(--pp-primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
          >
            Download here <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </Card>
    </div>
  );
}