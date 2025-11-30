import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Coins, Trophy, Users, Target, Leaf, Bell, User, LogOut } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({
    totalChallenges: 0,
    pendingSubmissions: 0,
    unreadNotifications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/auth");
      return;
    }

    loadData();
  };

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setProfile(profileData);

      const { count: challengeCount } = await supabase
        .from("challenges")
        .select("*", { count: "exact", head: true });

      const { count: submissionCount } = await supabase
        .from("submissions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "pending");

      const { count: notificationCount } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false);

      setStats({
        totalChallenges: challengeCount || 0,
        pendingSubmissions: submissionCount || 0,
        unreadNotifications: notificationCount || 0,
      });
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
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
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              GreenPoint
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/notifications")}
              className="relative"
            >
              <Bell className="w-5 h-5" />
              {stats.unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-white text-xs flex items-center justify-center">
                  {stats.unreadNotifications}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}>
              <User className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold mb-2">
            Welcome back, {profile?.full_name || "Eco Warrior"}! 🌱
          </h2>
          <p className="text-muted-foreground">
            Ready to make a difference today?
          </p>
        </div>

        {/* Coins Display */}
        <Card className="p-6 mb-8 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 animate-slide-up">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Your Balance</p>
              <div className="flex items-center gap-2">
                <Coins className="w-8 h-8 text-accent animate-coin-pop" />
                <span className="text-4xl font-bold">{profile?.coins || 0}</span>
                <span className="text-lg text-muted-foreground">coins</span>
              </div>
            </div>
            <Button onClick={() => navigate("/rewards")} className="bg-gradient-to-r from-accent to-accent/90">
              View Rewards
            </Button>
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalChallenges}</p>
                <p className="text-sm text-muted-foreground">Active Challenges</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-secondary/10">
                <Trophy className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{profile?.total_submissions || 0}</p>
                <p className="text-sm text-muted-foreground">Completed Tasks</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-accent/10">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{profile?.group_id ? "Active" : "Join"}</p>
                <p className="text-sm text-muted-foreground">Team Status</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            onClick={() => navigate("/challenges")}
            className="h-24 bg-gradient-to-br from-primary to-primary/90 hover:shadow-glow flex flex-col gap-2"
          >
            <Target className="w-6 h-6" />
            <span>Browse Challenges</span>
          </Button>

          <Button
            onClick={() => navigate("/submit")}
            className="h-24 bg-gradient-to-br from-secondary to-secondary/90 hover:shadow-lg flex flex-col gap-2"
            variant="secondary"
          >
            <Leaf className="w-6 h-6" />
            <span>Submit Proof</span>
          </Button>

          <Button
            onClick={() => navigate("/leaderboard")}
            className="h-24 bg-gradient-to-br from-accent to-accent/90 hover:shadow-lg flex flex-col gap-2"
            variant="outline"
          >
            <Trophy className="w-6 h-6" />
            <span>Leaderboard</span>
          </Button>

          <Button
            onClick={() => navigate("/groups")}
            className="h-24 bg-gradient-to-br from-muted to-muted/90 hover:shadow-lg flex flex-col gap-2"
            variant="outline"
          >
            <Users className="w-6 h-6" />
            <span>My Group</span>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Home;
