import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Coins, Gift, Award, Download } from "lucide-react";

const Rewards = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const rewardTiers = [
    { name: "Beginner Badge", coins: 100, description: "Complete your first challenge", achieved: false },
    { name: "Eco Warrior", coins: 500, description: "Earn 500 coins", achieved: false },
    { name: "Green Champion", coins: 1000, description: "Earn 1000 coins", achieved: false },
    { name: "Planet Protector", coins: 2500, description: "Earn 2500 coins", achieved: false },
    { name: "Earth Guardian", coins: 5000, description: "Earn 5000 coins", achieved: false },
  ];

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setProfile(profileData);
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const claimReward = async (tier: any) => {
    if (!profile || profile.coins < tier.coins) {
      toast({ title: "Not enough coins!", variant: "destructive" });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if badge already earned
      const { data: existingBadge } = await supabase
        .from("user_badges")
        .select("*")
        .eq("user_id", user.id)
        .eq("badge_name", tier.name)
        .single();

      if (existingBadge) {
        toast({ title: "You already have this badge!", variant: "destructive" });
        return;
      }

      // Insert badge
      await supabase.from("user_badges").insert({
        user_id: user.id,
        badge_name: tier.name,
        badge_description: tier.description,
      });

      // Create notification
      await supabase.from("notifications").insert({
        user_id: user.id,
        title: "Badge Earned! 🏆",
        message: `You've earned the ${tier.name} badge!`,
        type: "reward",
      });

      toast({ title: `Badge earned: ${tier.name}! 🎉` });
      loadProfile();
    } catch (error: any) {
      toast({ title: "Error claiming reward", description: error.message, variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold">Rewards</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Coin Balance */}
        <Card className="p-8 mb-8 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 animate-fade-in">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">Your Balance</p>
            <div className="flex items-center justify-center gap-3 mb-4">
              <Coins className="w-12 h-12 text-accent animate-coin-pop" />
              <span className="text-5xl font-bold">{profile?.coins || 0}</span>
            </div>
            <p className="text-muted-foreground">Keep earning to unlock more rewards!</p>
          </div>
        </Card>

        {/* Badge Rewards */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Milestone Badges</h2>
          <div className="space-y-4">
            {rewardTiers.map((tier, index) => {
              const isAchieved = (profile?.coins || 0) >= tier.coins;
              const progress = Math.min(((profile?.coins || 0) / tier.coins) * 100, 100);

              return (
                <Card
                  key={tier.name}
                  className={`p-6 animate-slide-up ${
                    isAchieved ? "border-2 border-accent/50" : ""
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-full ${isAchieved ? "bg-accent/20" : "bg-muted"}`}>
                      <Award className={`w-6 h-6 ${isAchieved ? "text-accent" : "text-muted-foreground"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-lg">{tier.name}</h3>
                        <Badge variant={isAchieved ? "default" : "secondary"}>
                          {tier.coins} coins
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{tier.description}</p>
                      <Progress value={progress} className="mb-3" />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {profile?.coins || 0} / {tier.coins} coins
                        </span>
                        {isAchieved && (
                          <Button
                            size="sm"
                            onClick={() => claimReward(tier)}
                            className="bg-gradient-to-r from-accent to-accent/90"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Claim Badge
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Info Card */}
        <Card className="p-6 bg-primary/5 animate-slide-up" style={{ animationDelay: "0.5s" }}>
          <div className="flex gap-4">
            <Gift className="w-8 h-8 text-primary flex-shrink-0" />
            <div>
              <h3 className="font-bold mb-2">How Rewards Work</h3>
              <p className="text-sm text-muted-foreground">
                Complete challenges to earn coins. Reach milestones to unlock exclusive badges
                that showcase your commitment to the environment. Share your achievements and
                inspire others to join the green movement!
              </p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Rewards;
