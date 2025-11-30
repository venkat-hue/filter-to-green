import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, ArrowLeft, Leaf, Sparkles } from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  coin_value: number;
  category: string;
  is_seasonal: boolean;
  campaign_name: string | null;
  image_url: string | null;
}

const Challenges = () => {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChallenges();
  }, []);

  const loadChallenges = async () => {
    try {
      const { data, error } = await supabase
        .from("challenges")
        .select("*")
        .order("coin_value", { ascending: false });

      if (error) throw error;
      setChallenges(data || []);
    } catch (error) {
      console.error("Error loading challenges:", error);
    } finally {
      setLoading(false);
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
          <h1 className="text-2xl font-bold">Challenges</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge, index) => (
            <Card
              key={challenge.id}
              className="p-6 hover:shadow-xl transition-all animate-slide-up cursor-pointer"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => navigate("/submit", { state: { challenge } })}
            >
              <div className="flex items-start justify-between mb-4">
                <Badge
                  variant={challenge.is_seasonal ? "default" : "secondary"}
                  className={challenge.is_seasonal ? "bg-gradient-to-r from-accent to-accent/90" : ""}
                >
                  {challenge.category}
                  {challenge.is_seasonal && <Sparkles className="w-3 h-3 ml-1" />}
                </Badge>
                <div className="flex items-center gap-1 text-accent font-bold">
                  <Coins className="w-5 h-5" />
                  {challenge.coin_value}
                </div>
              </div>

              <h3 className="text-xl font-bold mb-2">{challenge.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {challenge.description}
              </p>

              {challenge.is_seasonal && challenge.campaign_name && (
                <div className="flex items-center gap-2 text-sm text-accent mb-4">
                  <Sparkles className="w-4 h-4" />
                  <span>{challenge.campaign_name}</span>
                </div>
              )}

              <Button
                className="w-full bg-gradient-to-r from-primary to-primary/90 hover:shadow-glow"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/submit", { state: { challenge } });
                }}
              >
                <Leaf className="w-4 h-4 mr-2" />
                Accept Challenge
              </Button>
            </Card>
          ))}
        </div>

        {challenges.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No challenges available at the moment.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Challenges;
