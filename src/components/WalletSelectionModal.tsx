import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
          {wallets.map((wallet) => (
            <Button
              key={wallet.name}
              variant="outline"
              className="h-auto py-4 justify-start hover:border-primary/50 transition-all"
              onClick={() => onSelectWallet(wallet.name)}
              disabled={isConnecting}
            >
              <div className="flex items-center gap-4 w-full">
                <img
                  src={wallet.logo}
                  alt={wallet.displayName}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1 text-left">
                  <div className="font-semibold text-base">{wallet.displayName}</div>
                  <div className="text-sm opacity-70">{wallet.description}</div>
                </div>
              </div>
            </Button>
          ))}
        </div>

        <p className="text-xs text-center opacity-60 mt-2">
          Don't have a wallet? Download one from the wallet's official website.
        </p>
      </DialogContent>
    </Dialog>
  );
}
