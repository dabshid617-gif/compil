import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LayoutGrid, BarChart3, Package, Settings, Wifi, WifiOff } from "lucide-react";
import { useState, useEffect } from "react";
import { offlineSync } from "@/lib/offlineSync";
import { useMobile } from "@/hooks/use-mobile";

export const Navigation = () => {
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const isMobile = useMobile();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const checkUnsynced = async () => {
      const items = await offlineSync.getUnsyncedItems();
      setUnsyncedCount(items.length);
    };

    checkUnsynced();
    const interval = setInterval(checkUnsynced, 5000);

    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { path: "/", label: "POS", icon: LayoutGrid },
    { path: "/dashboard", label: "Dashboard", icon: BarChart3 },
    { path: "/inventory", label: "Inventory", icon: Package },
  ];

  const isActive = (path: string) => location.pathname === path;

  if (isMobile) {
    return (
      <nav className="h-16 bg-pos-sidebar border-t border-border px-2 flex items-center justify-around fixed bottom-0 left-0 right-0 z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Button
              key={item.path}
              asChild
              variant={active ? "default" : "ghost"}
              className={`flex-col h-14 w-20 rounded-lg ${active ? "bg-primary text-primary-foreground" : "text-pos-sidebar-foreground"}`}>
              <Link to={item.path}>
                <Icon className="h-5 w-5 mb-1" />
                <span className="text-xs">{item.label}</span>
              </Link>
            </Button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="h-14 bg-pos-sidebar border-b border-border px-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Button
              key={item.path}
              asChild
              variant={active ? "default" : "ghost"}
              className={active ? "bg-primary text-primary-foreground" : "text-pos-sidebar-foreground"}>
              <Link to={item.path}>
                <Icon className="mr-2 h-4 w-4" />
                {item.label}
              </Link>
            </Button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        {unsyncedCount > 0 && (
          <Badge variant="destructive" className="text-xs">
            {unsyncedCount} unsynced
          </Badge>
        )}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg border border-border">
          {isOnline ? (
            <Wifi className="h-4 w-4 text-pos-success" />
          ) : (
            <WifiOff className="h-4 w-4 text-destructive" />
          )}
          <span className="text-sm font-medium">
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </nav>
  );
};
