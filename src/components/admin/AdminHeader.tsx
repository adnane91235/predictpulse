import { Search, Bell, Mail } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface AdminHeaderProps {
  adminUser: any;
}

export function AdminHeader({ adminUser }: AdminHeaderProps) {
  return (
    <header className="h-16 border-b bg-background flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1 max-w-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search or enter website name" 
            className="pl-10 bg-muted/30 border-0"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="relative p-2 hover:bg-muted/50 rounded-lg transition-colors">
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500">
            4
          </Badge>
        </button>
        
        <button className="relative p-2 hover:bg-muted/50 rounded-lg transition-colors">
          <Mail className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-emerald-500">
            2
          </Badge>
        </button>
        
        <div className="flex items-center gap-2 pl-4 border-l">
          <Avatar className="h-8 w-8">
            <AvatarImage src={adminUser?.avatar_url} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {adminUser?.username?.[0]?.toUpperCase() || "A"}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">{adminUser?.username || "Admin"}</span>
        </div>
      </div>
    </header>
  );
}
