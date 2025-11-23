import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { AuthGuard } from "@/components/AuthGuard";
import { Trash2, Plus, Save, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PrizeConfig {
  id?: string;
  label: string;
  color: string;
  weight: number;
}

const Admin = () => {
  const [prizes, setPrizes] = useState<PrizeConfig[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    checkAdminAndLoadConfig();
  }, []);

  const checkAdminAndLoadConfig = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!data) {
      toast({
        title: "Access Denied",
        description: "You must be an admin to access this page",
        variant: "destructive",
      });
      navigate("/spin");
      return;
    }

    setIsAdmin(true);
    await loadConfig();
    setLoading(false);
  };

  const loadConfig = async () => {
    const { data, error } = await supabase
      .from("wheel_config")
      .select("*")
      .eq("is_active", true);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load configuration",
        variant: "destructive",
      });
      return;
    }

    if (data && data.length > 0) {
      setPrizes(data);
    } else {
      setPrizes([
        { label: "Grand Prize", color: "#FFD700", weight: 10 },
        { label: "2× Points", color: "#00FF00", weight: 20 },
        { label: "Free Shipping", color: "#4B0082", weight: 25 },
        { label: "10% Off", color: "#FF0000", weight: 30 },
        { label: "Try Again", color: "#808080", weight: 15 },
      ]);
    }
  };

  const addPrize = () => {
    setPrizes([
      ...prizes,
      { label: "New Prize", color: "#FF5733", weight: 10 },
    ]);
  };

  const removePrize = (index: number) => {
    const newPrizes = prizes.filter((_, i) => i !== index);
    setPrizes(newPrizes);
  };

  const updatePrize = (index: number, field: keyof PrizeConfig, value: string | number) => {
    const newPrizes = [...prizes];
    newPrizes[index] = { ...newPrizes[index], [field]: value };
    setPrizes(newPrizes);
  };

  const saveConfig = async () => {
    if (prizes.length === 0) {
      toast({
        title: "Error",
        description: "Add at least one prize",
        variant: "destructive",
      });
      return;
    }

    const totalWeight = prizes.reduce((sum, p) => sum + p.weight, 0);
    if (totalWeight === 0) {
      toast({
        title: "Error",
        description: "Total weight must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    await supabase.from("wheel_config").delete().eq("is_active", true);

    const { error } = await supabase.from("wheel_config").insert(
      prizes.map((p) => ({
        label: p.label,
        color: p.color,
        weight: p.weight,
        is_active: true,
      }))
    );

    if (error) {
      toast({
        title: "Error",
        description: "Failed to save configuration",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success!",
        description: "Wheel configuration saved successfully",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <AuthGuard>
      <div className="min-h-screen p-4">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent">
              Admin: Wheel Configuration
            </h1>
            <p className="text-muted-foreground mt-2">
              Configure prizes, colors, and win probabilities
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate("/spin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Wheel
          </Button>
        </header>

        <div className="max-w-4xl mx-auto space-y-4">
          {prizes.map((prize, index) => (
            <Card key={index} className="border-border/50">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor={`label-${index}`}>Prize Label</Label>
                    <Input
                      id={`label-${index}`}
                      value={prize.label}
                      onChange={(e) => updatePrize(index, "label", e.target.value)}
                      maxLength={100}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`color-${index}`}>Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id={`color-${index}`}
                        type="color"
                        value={prize.color}
                        onChange={(e) => updatePrize(index, "color", e.target.value)}
                        className="h-10 w-20"
                      />
                      <Input
                        value={prize.color}
                        onChange={(e) => updatePrize(index, "color", e.target.value)}
                        maxLength={7}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor={`weight-${index}`}>
                      Weight ({prize.weight > 0 ? Math.round((prize.weight / prizes.reduce((s, p) => s + p.weight, 0)) * 100) : 0}%)
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id={`weight-${index}`}
                        type="number"
                        min="1"
                        max="100"
                        value={prize.weight}
                        onChange={(e) => updatePrize(index, "weight", parseInt(e.target.value) || 1)}
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removePrize(index)}
                        disabled={prizes.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <div className="flex gap-4 pt-4">
            <Button onClick={addPrize} variant="outline" className="flex-1">
              <Plus className="mr-2 h-4 w-4" />
              Add Prize
            </Button>
            <Button onClick={saveConfig} variant="hero" className="flex-1">
              <Save className="mr-2 h-4 w-4" />
              Save Configuration
            </Button>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
};

export default Admin;
