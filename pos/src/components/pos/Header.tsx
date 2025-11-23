import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Settings, User, LogOut } from "lucide-react";
import { ReactNode } from "react";

interface HeaderProps {
  onSearch: (query: string) => void;
  cashier?: string;
  children?: ReactNode;
}

export const Header = ({ onSearch, cashier = "Admin", children }: HeaderProps) => {
  return (
    <header className="h-16 bg-card border-b border-border px-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {children}
        <h1 className="text-xl font-bold text-primary hidden sm:block">AfriPOS</h1>
      </div>

      <div className="flex items-center gap-4 flex-1 justify-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            className="pl-10"
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{cashier}</span>
        </div>
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon">
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
};
