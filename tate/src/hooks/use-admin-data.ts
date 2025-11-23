
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { devices, logs } from '@/lib/mock-data'; // Removed 'wins'

interface UserSpin {
  id: string;
  user_id: string;
  prize_label: string;
  prize_color: string;
  created_at: string;
}

interface UserProfile {
  id: string;
  email: string;
  created_at: string;
}

export const useAdminData = (timeFilter: string) => {
  const [userSpins, setUserSpins] = useState<UserSpin[]>([]);
  const [loadingSpins, setLoadingSpins] = useState(true);

  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [userWins, setUserWins] = useState<UserSpin[]>([]); // Wins are filtered spins
  const [loadingWins, setLoadingWins] = useState(true);

  useEffect(() => {
    const fetchUserSpins = async () => {
      setLoadingSpins(true);
      let query = supabase.from('user_spins').select('*');

      if (timeFilter !== 'all') {
        const now = new Date();
        let hours = 0;
        switch (timeFilter) {
          case '1h':
            hours = 1;
            break;
          case '5h':
            hours = 5;
            break;
          case '12h':
            hours = 12;
            break;
          case '1d':
            hours = 24;
            break;
          default:
            break;
        }
        now.setHours(now.getHours() - hours);
        query = query.gte('created_at', now.toISOString());
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching user spins:', error);
      } else {
        setUserSpins(data as UserSpin[]);
      }
      setLoadingSpins(false);
    };

    fetchUserSpins();
  }, [timeFilter]);

  useEffect(() => {
    const fetchUserProfiles = async () => {
      setLoadingUsers(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, created_at'); // Select specific columns

      if (error) {
        console.error('Error fetching user profiles:', error);
      } else {
        setUserProfiles(data as UserProfile[]);
      }
      setLoadingUsers(false);
    };

    fetchUserProfiles();
  }, []); // Empty dependency array to run once on mount

  useEffect(() => {
    // Filter spins to get wins
    setLoadingWins(true);
    const winsData = userSpins.filter(spin => spin.prize_label && spin.prize_label !== '');
    setUserWins(winsData);
    setLoadingWins(false);
  }, [userSpins]); // Recalculate wins when userSpins changes

  const data = {
    users: userProfiles,
    spins: userSpins,
    wins: userWins,
    devices,
    logs,
  };

  return { data, loadingSpins, loadingUsers, loadingWins };
};
