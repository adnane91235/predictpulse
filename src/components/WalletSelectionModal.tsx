import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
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
  },
  {
    name: "solflare",
    displayName: "Solflare",
    description: "Solflare Wallet",
    logo: solflareLogo,
  },
  {
    name: "backpack",
    displayName: "Backpack",
    description: "Backpack Wallet",
    logo: backpackLogo,
  },
  {
    name: "coinbase",
    displayName: "Coinbase Wallet",
    description: "Coinbase Wallet",
    logo: coinbaseLogo,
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Connect Your Wallet
          </DialogTitle>
          <p className="text-center text-sm opacity-70 mt-2">
            Choose your preferred Solana wallet to continue
          </p>
        </DialogHeader>
        
        <div className="grid gap-3 py-4">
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
              <Button
                key={wallet.name}
                variant="outline"
                className="h-auto py-4 justify-start hover:border-primary/50 transition-all relative"
                onClick={() => onSelectWallet(wallet.name)}
                disabled={isConnecting}
              >
                <div className="flex items-center gap-4 w-full">
                  <div className="relative">
                    <img
                      src={wallet.logo}
                      alt={wallet.displayName}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    {isInstalled && (
                      <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-0.5">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-base">{wallet.displayName}</div>
                      {isInstalled && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-600 font-medium">
                          Installed
                        </span>
                      )}
                    </div>
                    <div className="text-sm opacity-70">{wallet.description}</div>
                  </div>
                </div>
              </Button>
            );
          })}
        </div>

        <p className="text-xs text-center opacity-60 mt-2">
          Don't have a wallet? Download one from the wallet's official website.
        </p>
      </DialogContent>
    </Dialog>
  );
}
