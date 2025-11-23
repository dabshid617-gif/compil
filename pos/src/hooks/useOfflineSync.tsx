import { useEffect, useState } from "react";
import { offlineSync } from "@/lib/offlineSync";
import { toast } from "sonner";

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      await performSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning("You are offline. Data will be synced when you reconnect.");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial sync if online
    if (navigator.onLine) {
      performSync();
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const performSync = async () => {
    if (isSyncing) return;

    setIsSyncing(true);
    try {
      const result = await offlineSync.syncToServer();
      if (result.synced > 0) {
        toast.success(`Successfully synced ${result.synced} pending transactions`);
      }
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("Failed to sync some data");
    } finally {
      setIsSyncing(false);
    }
  };

  return { isOnline, isSyncing, performSync };
};
