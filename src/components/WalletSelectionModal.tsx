import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import phantomLogo from "@/assets/wallets/phantom.png";
import solflareLogo from "@/assets/wallets/solflare.png";
import backpackLogo from "@/assets/wallets/backpack.png";
import coinbaseLogo from "@/assets/wallets/coinbase.png";

interface WalletSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectWallet: (walletName: string) => void;
  isConnecting: boolean;
}

const wallets = [
  {
    name: "phantom",
    displayName: "Phantom",
    description: "A friendly Solana wallet",
    logo: phantomLogo,
    website: "https://phantom.app/",
  },
  {
    name: "solflare",
    displayName: "Solflare",
    description: "Solflare Wallet",
    logo: solflareLogo,
    website: "https://solflare.com/",
  },
  {
    name: "backpack",
    displayName: "Backpack",
    description: "Backpack Wallet",
    logo: backpackLogo,
    website: "https://backpack.app/",
  },
  {
    name: "coinbase",
    displayName: "Coinbase Wallet",
    description: "Coinbase Wallet",
    logo: coinbaseLogo,
    website: "https://www.coinbase.com/wallet",
  },
];

export default function WalletSelectionModal({
  open,
  onOpenChange,
  onSelectWallet,
  isConnecting,
}: WalletSelectionModalProps) {
  const [installedWallets, setInstalledWallets] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Detect installed wallets when modal opens
    if (open) {
      const windowAny = window as any;
      const installed = new Set<string>();

      if (windowAny.solana?.isPhantom) installed.add("phantom");
      if (windowAny.solflare?.isSolflare) installed.add("solflare");
      if (windowAny.backpack) installed.add("backpack");
      if (windowAny.coinbaseSolana) installed.add("coinbase");

      setInstalledWallets(installed);
    }
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg border-0 bg-gradient-to-b from-background to-background/95 p-0 overflow-hidden">
        <div className="relative p-6 pb-4">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
          <DialogHeader className="relative">
            <DialogTitle className="text-center text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Connect Wallet
            </DialogTitle>
            <DialogDescription className="text-center text-base opacity-60 mt-3">
              Select your Solana wallet to get started
            </DialogDescription>
          </DialogHeader>
        </div>
        
        <div className="px-6 pb-6 space-y-3">
          {wallets
            .sort((a, b) => {
              const aInstalled = installedWallets.has(a.name);
              const bInstalled = installedWallets.has(b.name);
              if (aInstalled && !bInstalled) return -1;
              if (!aInstalled && bInstalled) return 1;
              return 0;
            })
            .map((wallet) => {
            const isInstalled = installedWallets.has(wallet.name);
            
            return (
              <button
                key={wallet.name}
                onClick={() => isInstalled ? onSelectWallet(wallet.name) : window.open(wallet.website, '_blank')}
                disabled={isConnecting && isInstalled}
                className="group relative w-full p-4 rounded-xl border-2 border-border/50 bg-card hover:border-primary/50 hover:bg-accent/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-background shadow-md ring-2 ring-border/50 group-hover:ring-primary/50 transition-all">
                      <img
                        src={wallet.logo}
                        alt={wallet.displayName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {isInstalled && (
                      <div className="absolute -top-1.5 -right-1.5 bg-green-500 rounded-full p-1 shadow-lg ring-2 ring-background">
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-lg">{wallet.displayName}</span>
                      {isInstalled && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-600 font-semibold border border-green-500/20">
                          Ready
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{wallet.description}</p>
                  </div>
                  
                  <div className="shrink-0 flex items-center gap-2">
                    {isInstalled ? (
                      <>
                        {isConnecting ? (
                          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="font-semibold text-sm">Connecting...</span>
                          </div>
                        ) : (
                          <div className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm group-hover:bg-primary/90 transition-colors shadow-md">
                            Connect
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-border/50 group-hover:border-primary/50 transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="font-semibold text-sm">Install</span>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-6 pb-6 pt-2">
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <p className="text-xs text-center text-muted-foreground leading-relaxed">
              🔒 Your wallet credentials stay secure. We only request a signature to verify ownership.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
