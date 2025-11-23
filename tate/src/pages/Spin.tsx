import { useEffect, useState, useRef } from "react";
import { Wheel } from "react-custom-roulette";
import Confetti from "react-confetti";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AuthGuard } from "@/components/AuthGuard";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Trophy, LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface WheelSegment {
  id: string;
  label: string;
  color: string;
  weight: number;
}

const Spin = () => {
  const [segments, setSegments] = useState<WheelSegment[]>([]);
  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [wonPrize, setWonPrize] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    loadWheelConfig();
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUserId(user.id);
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      
      setIsAdmin(!!data);
    }
  };

  const loadWheelConfig = async () => {
    const { data, error } = await supabase
      .from("wheel_config")
      .select("*")
      .eq("is_active", true);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load wheel configuration",
        variant: "destructive",
      });
      return;
    }

    if (data && data.length > 0) {
      setSegments(data);
    } else {
      toast({
        title: "No Configuration",
        description: "Wheel prizes haven't been configured yet",
        variant: "destructive",
      });
    }
  };

  const selectWeightedPrize = () => {
    const totalWeight = segments.reduce((sum, s) => sum + s.weight, 0);
    let random = Math.random() * totalWeight;
    let cumulative = 0;

    for (let i = 0; i < segments.length; i++) {
      cumulative += segments[i].weight;
      if (random < cumulative) {
        return i;
      }
    }
    return 0;
  };

  const handleSpinClick = () => {
    if (segments.length === 0) {
      toast({
        title: "Can't Spin",
        description: "No prizes configured",
        variant: "destructive",
      });
      return;
    }

    const newPrizeNumber = selectWeightedPrize();
    setPrizeNumber(newPrizeNumber);
    setMustSpin(true);
  };

  const handleStopSpinning = async () => {
    setMustSpin(false);
    const prize = segments[prizeNumber];
    setWonPrize(prize.label);
    setShowWinModal(true);
    audioRef.current?.play();
    setShowConfetti(true);

    if (userId) {
      await supabase.from("user_spins").insert({
        user_id: userId,
        prize_label: prize.label,
        prize_color: prize.color,
      });
    }

    setTimeout(() => {
      setShowConfetti(false);
    }, 7000);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const handleSegmentLabelChange = (index: number, newLabel: string) => {
    setSegments((prevSegments) =>
      prevSegments.map((s, i) => (i === index ? { ...s, label: newLabel } : s))
    );
  };

  const handleAddNewPrize = () => {
    setSegments((prevSegments) => [
      ...prevSegments,
      { id: '', label: 'New Prize', color: '#000000', weight: 10 },
    ]);
  };

  const wheelData = segments.map((s) => ({
    option: s.label,
    style: { backgroundColor: s.color, textColor: "#ffffff" },
    optionSize: 1,
  }));

  return (
    <AuthGuard>
      <audio ref={audioRef} src="/congrats.mp3" preload="auto"></audio>
      <div className="min-h-screen p-4 flex flex-col">
        {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}
        
        <header className="flex md:flex-row flex-col justify-between items-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent md:text-left text-center">
            Prize Wheel
          </h1>
          <div className="flex gap-2 md:justify-end justify-center">
            {isAdmin && (
              <Button variant="secondary" onClick={() => navigate("/admin")}>
                <Settings className="mr-2 h-4 w-4" />
                Admin
              </Button>
            )}
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center gap-8">
          {segments.length > 0 ? (
            <>
              <div className="relative wheel-container" style={{ filter: 'drop-shadow(0 0 5px rgba(0, 0, 0, 0.5))' }}>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full z-10"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 blur-3xl rounded-full"></div>
                <Wheel
                  mustStartSpinning={mustSpin}
                  prizeNumber={prizeNumber}
                  data={wheelData}
                  onStopSpinning={handleStopSpinning}
                  backgroundColors={[]}
                  textColors={["#ffffff"]}
                  outerBorderColor="#fbbf24"
                  outerBorderWidth={1}
                  innerBorderColor="#fbbf24"
                  innerBorderWidth={0}
                  radiusLineColor="#fbbf24"
                  radiusLineWidth={0}
                  fontSize={16}
                  perpendicularText
                />
              </div>
              <Button
                onClick={handleSpinClick}
                disabled={mustSpin || segments.length === 0}
                variant="hero"
                size="lg"
                className="md:text-xl text-lg md:px-12 px-8 py-6"
              >
                {mustSpin ? "Spinning..." : "SPIN THE WHEEL"}
              </Button>
            </>
          ) : (
            <p className="text-muted-foreground">Waiting for prize configuration...</p>
          )}
        </main>

        <Dialog open={showWinModal} onOpenChange={setShowWinModal}>
          <DialogContent className="border-primary/50">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-2xl">
                <Trophy className="h-8 w-8 text-primary" />
                Congratulations!
              </DialogTitle>
              <DialogDescription className="text-lg pt-4">
                You won: <span className="font-bold text-primary text-xl">{wonPrize}</span>
              </DialogDescription>
            </DialogHeader>
            <Button onClick={() => { setShowWinModal(false); window.location.reload(); }} variant="hero" className="mt-4">
              Awesome!
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </AuthGuard>
  );
};

export default Spin;
