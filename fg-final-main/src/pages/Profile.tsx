import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Coins, Trophy, Calendar, Award } from "lucide-react";

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

      const { data: submissionsData } = await supabase
        .from("submissions")
        .select("*, challenges(title)")
        .eq("user_id", user.id)
        .order("submitted_at", { ascending: false })
        .limit(10);

      const { data: badgesData } = await supabase
        .from("user_badges")
        .select("*")
        .eq("user_id", user.id)
        .order("earned_at", { ascending: false });

      setProfile(profileData);
      setSubmissions(submissionsData || []);
      setBadges(badgesData || []);
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      approved: "default",
      pending: "secondary",
      rejected: "destructive",
    };
    return variants[status] || "secondary";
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
          <h1 className="text-2xl font-bold">My Profile</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Profile Header */}
        <Card className="p-8 mb-8 animate-fade-in">
          <div className="flex items-center gap-6 mb-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white text-3xl">
                {profile?.full_name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-2">{profile?.full_name || "User"}</h2>
              <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    Joined {new Date(profile?.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-accent/10">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Coins className="w-5 h-5 text-accent" />
                <span className="text-2xl font-bold">{profile?.coins || 0}</span>
              </div>
              <p className="text-sm text-muted-foreground">Total Coins</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-primary/10">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Trophy className="w-5 h-5 text-primary" />
                <span className="text-2xl font-bold">{profile?.total_submissions || 0}</span>
              </div>
              <p className="text-sm text-muted-foreground">Submissions</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-secondary/10">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Award className="w-5 h-5 text-secondary" />
                <span className="text-2xl font-bold">{badges.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Badges Earned</p>
            </div>
          </div>
        </Card>

        {/* Badges */}
        {badges.length > 0 && (
          <Card className="p-6 mb-8 animate-slide-up">
            <h3 className="text-xl font-bold mb-4">Badges</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {badges.map((badge) => (
                <div key={badge.id} className="text-center p-4 rounded-lg bg-accent/5 border">
                  <Award className="w-8 h-8 mx-auto mb-2 text-accent" />
                  <p className="font-semibold text-sm">{badge.badge_name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{badge.badge_description}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Recent Submissions */}
        <Card className="p-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <h3 className="text-xl font-bold mb-4">Recent Submissions</h3>
          <div className="space-y-3">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
              >
                <div>
                  <p className="font-medium">{submission.challenges?.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(submission.submitted_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={getStatusBadge(submission.status)}>
                  {submission.status}
                </Badge>
              </div>
            ))}
            {submissions.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No submissions yet. Start by accepting a challenge!
              </p>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Profile;
