import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronDown, ExternalLink, Loader2, X } from "lucide-react";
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
  const [showAllWallets, setShowAllWallets] = useState(false);

  useEffect(() => {
    // Detect installed wallets when modal opens
    if (open) {
      const windowAny = window as any;
      const installed = new Set<string>();

      if (windowAny.solana?.isPhantom) installed.add("phantom");
      if (windowAny.solflare?.isSolflare) installed.add("solflare");
      if (windowAny.backpack) installed.add("backpack");
      if (windowAny.coinbaseSolana) installed.add("coinbase");

      console.log('Detected wallets:', Array.from(installed));
      setInstalledWallets(installed);
      setShowAllWallets(installed.size === 0);
    }
  }, [open]);

  const installedWalletsList = wallets.filter(w => installedWallets.has(w.name));
  const uninstalledWalletsList = wallets.filter(w => !installedWallets.has(w.name));
  
  console.log('installedWalletsList:', installedWalletsList.map(w => w.name));
  console.log('uninstalledWalletsList:', uninstalledWalletsList.map(w => w.name));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border border-border/50 p-0">
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4 border-b border-border/30">
          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          >
            <X className="h-4 w-4" />
          </button>
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-semibold">
              Connect a wallet on<br />Solana to continue
            </DialogTitle>
            <DialogDescription className="sr-only" id="wallet-dialog-desc">
              Choose a detected wallet to connect or open more options to install another wallet.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Wallet List */}
        <div className="px-6 py-4 space-y-2">
          {installedWalletsList.length === 0 && (
            <div className="text-sm text-muted-foreground bg-accent/40 border border-border/30 px-3 py-2 rounded">
              No wallets detected. Choose a wallet below to install, then reopen this dialog to connect.
            </div>
          )}
          {/* Installed Wallets */}
          {installedWalletsList.map((wallet) => (
            <button
              key={wallet.name}
              onClick={() => {
                console.log('Wallet clicked:', wallet.name);
                onSelectWallet(wallet.name);
              }}
              disabled={isConnecting}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-accent/50 border border-border/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-background flex items-center justify-center">
                  <img src={wallet.logo} alt={wallet.displayName} className="w-8 h-8 object-contain" />
                </div>
                <span className="font-medium text-foreground">{wallet.displayName}</span>
              </div>
              <div className="flex items-center gap-2">
                {isConnecting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <span className="text-xs text-muted-foreground bg-accent/50 px-2 py-1 rounded">
                    Detected
                  </span>
                )}
              </div>
            </button>
          ))}

          {/* Uninstalled Wallets (collapsed by default) */}
          {showAllWallets && uninstalledWalletsList.map((wallet) => (
            <button
              key={wallet.name}
              onClick={() => window.open(wallet.website, '_blank')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-background/30 hover:bg-accent/30 border border-border/20 transition-all duration-200 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-background flex items-center justify-center opacity-60">
                  <img src={wallet.logo} alt={wallet.displayName} className="w-8 h-8 object-contain" />
                </div>
                <span className="font-medium text-foreground/60">{wallet.displayName}</span>
              </div>
              <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}

          {/* More Options Button */}
          {uninstalledWalletsList.length > 0 && (
            <button
              onClick={() => setShowAllWallets(!showAllWallets)}
              className="w-full flex items-center justify-center gap-2 p-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>More options</span>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showAllWallets ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
