import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Trophy, Sparkles, Gift } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-secondary/30 blur-[100px] rounded-full"></div>
        <div className="relative text-center space-y-6 max-w-3xl">
          <div className="flex justify-center mb-8">
            <Trophy className="h-24 w-24 text-primary animate-bounce" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-orange-500 to-secondary bg-clip-text text-transparent">
            Spin & Win Amazing Prizes
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground">
            Test your luck on our prize wheel and win incredible rewards!
          </p>

          <div className="flex flex-wrap gap-4 justify-center pt-8">
            <div className="flex items-center gap-2 text-foreground/80">
              <Sparkles className="h-5 w-5 text-primary" />
              <span>Exciting Prizes</span>
            </div>
            <div className="flex items-center gap-2 text-foreground/80">
              <Gift className="h-5 w-5 text-primary" />
              <span>Fair Odds</span>
            </div>
            <div className="flex items-center gap-2 text-foreground/80">
              <Trophy className="h-5 w-5 text-primary" />
              <span>Instant Wins</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-12">
            <Button 
              onClick={() => navigate("/auth")} 
              variant="hero"
              size="lg"
              className="text-xl px-8 py-6"
            >
              Get Started
            </Button>
            <Button 
              onClick={() => navigate("/auth")} 
              variant="outline"
              size="lg"
              className="text-xl px-8 py-6"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
