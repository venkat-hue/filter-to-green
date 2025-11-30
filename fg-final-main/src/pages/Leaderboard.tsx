import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Trophy, Users, Coins, Medal } from "lucide-react";

const Leaderboard = () => {
  const navigate = useNavigate();
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [topGroups, setTopGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboards();
  }, []);

  const loadLeaderboards = async () => {
    try {
      // Get top users
      const { data: users } = await supabase
        .from("profiles")
        .select("*")
        .order("coins", { ascending: false })
        .limit(10);

      // Get top groups
      const { data: groups } = await supabase
        .from("groups")
        .select("*, profiles!groups_created_by_fkey(full_name)")
        .order("total_coins", { ascending: false })
        .limit(10);

      setTopUsers(users || []);
      setTopGroups(groups || []);
    } catch (error) {
      console.error("Error loading leaderboards:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="text-lg font-bold text-muted-foreground">{index + 1}</span>;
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
          <h1 className="text-2xl font-bold">Leaderboard</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Top Users
            </TabsTrigger>
            <TabsTrigger value="groups" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Top Groups
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            {topUsers.map((user, index) => (
              <Card
                key={user.id}
                className={`p-6 hover:shadow-lg transition-all animate-slide-up ${
                  index < 3 ? "border-2 border-accent/50" : ""
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 flex justify-center">
                    {getRankIcon(index)}
                  </div>
                  
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white">
                      {user.full_name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <p className="font-semibold">{user.full_name || "Anonymous"}</p>
                    <p className="text-sm text-muted-foreground">
                      {user.total_submissions} submissions completed
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-accent font-bold text-lg">
                    <Coins className="w-5 h-5" />
                    {user.coins}
                  </div>
                </div>
              </Card>
            ))}
            {topUsers.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No users yet. Be the first!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="groups" className="space-y-4">
            {topGroups.map((group, index) => (
              <Card
                key={group.id}
                className={`p-6 hover:shadow-lg transition-all animate-slide-up ${
                  index < 3 ? "border-2 border-accent/50" : ""
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 flex justify-center">
                    {getRankIcon(index)}
                  </div>
                  
                  <div className="flex-1">
                    <p className="font-semibold text-lg">{group.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Code: {group.join_code}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-accent font-bold text-lg">
                    <Coins className="w-5 h-5" />
                    {group.total_coins}
                  </div>
                </div>
              </Card>
            ))}
            {topGroups.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No groups yet. Create one!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Leaderboard;
