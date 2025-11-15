import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X, ChevronDown, ExternalLink } from "lucide-react";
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
      <DialogContent 
        className="sm:max-w-md p-0 gap-0 overflow-hidden"
        style={{
          background: 'rgba(17, 24, 39, 0.98)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          zIndex: 1000002,
        }}
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4">
          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
            style={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            <X className="h-5 w-5" />
          </button>
          <DialogHeader>
            <DialogTitle 
              className="text-center text-xl font-semibold"
              style={{ color: '#fff', lineHeight: '1.4' }}
            >
              Connect a wallet on<br />Solana to continue
            </DialogTitle>
          </DialogHeader>
        </div>

        {/* Wallet List */}
        <div className="px-6 py-4 space-y-3">
          {installedWalletsList.length === 0 && (
            <div 
              className="text-sm px-3 py-2 rounded-lg"
              style={{
                color: 'rgba(255, 255, 255, 0.7)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              No wallets detected. Choose a wallet below to install.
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
              className="w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center"
                  style={{ background: 'rgba(255, 255, 255, 0.1)' }}
                >
                  <img src={wallet.logo} alt={wallet.displayName} className="w-8 h-8 object-contain" />
                </div>
                <span className="font-medium" style={{ color: '#fff' }}>
                  {wallet.displayName}
                </span>
              </div>
              <span 
                className="text-xs px-2.5 py-1 rounded"
                style={{
                  background: 'rgba(34, 197, 94, 0.15)',
                  color: 'rgb(34, 197, 94)',
                  fontWeight: 500
                }}
              >
                Detected
              </span>
            </button>
          ))}

          {/* Uninstalled Wallets (collapsed by default) */}
          {showAllWallets && uninstalledWalletsList.map((wallet) => (
            <button
              key={wallet.name}
              onClick={() => window.open(wallet.website, '_blank')}
              className="w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 group"
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
              }}
            >
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center"
                  style={{ background: 'rgba(255, 255, 255, 0.05)' }}
                >
                  <img 
                    src={wallet.logo} 
                    alt={wallet.displayName} 
                    className="w-8 h-8 object-contain opacity-50" 
                  />
                </div>
                <span className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {wallet.displayName}
                </span>
              </div>
              <ExternalLink className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
            </button>
          ))}

          {/* More Options Button */}
          {uninstalledWalletsList.length > 0 && (
            <button
              onClick={() => setShowAllWallets(!showAllWallets)}
              className="w-full flex items-center justify-center gap-2 p-3 text-sm transition-colors"
              style={{ color: 'rgba(255, 255, 255, 0.6)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
              }}
            >
              <span>More options</span>
              <ChevronDown 
                className={`h-4 w-4 transition-transform duration-200 ${showAllWallets ? 'rotate-180' : ''}`}
              />
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
