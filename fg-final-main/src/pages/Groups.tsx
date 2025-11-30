import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Users, Plus, Copy, Check } from "lucide-react";

const Groups = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [currentGroup, setCurrentGroup] = useState<any>(null);
  const [groupMembers, setGroupMembers] = useState<any[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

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

      if (profileData?.group_id) {
        const { data: groupData } = await supabase
          .from("groups")
          .select("*")
          .eq("id", profileData.group_id)
          .single();

        setCurrentGroup(groupData);

        const { data: membersData } = await supabase
          .from("profiles")
          .select("*")
          .eq("group_id", profileData.group_id);

        setGroupMembers(membersData || []);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateJoinCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      toast({ title: "Please enter a group name", variant: "destructive" });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const code = generateJoinCode();
      const { data: newGroup, error } = await supabase
        .from("groups")
        .insert({
          name: newGroupName,
          join_code: code,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await supabase
        .from("profiles")
        .update({ group_id: newGroup.id })
        .eq("id", user.id);

      toast({ title: "Group created successfully! 🎉" });
      setCreateDialogOpen(false);
      loadData();
    } catch (error: any) {
      toast({ title: "Error creating group", description: error.message, variant: "destructive" });
    }
  };

  const handleJoinGroup = async () => {
    if (!joinCode.trim()) {
      toast({ title: "Please enter a join code", variant: "destructive" });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: group, error: findError } = await supabase
        .from("groups")
        .select("*")
        .eq("join_code", joinCode.toUpperCase())
        .single();

      if (findError || !group) {
        toast({ title: "Invalid join code", variant: "destructive" });
        return;
      }

      await supabase
        .from("profiles")
        .update({ group_id: group.id })
        .eq("id", user.id);

      toast({ title: "Joined group successfully! 🎉" });
      setJoinDialogOpen(false);
      loadData();
    } catch (error: any) {
      toast({ title: "Error joining group", description: error.message, variant: "destructive" });
    }
  };

  const handleLeaveGroup = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from("profiles")
        .update({ group_id: null })
        .eq("id", user.id);

      toast({ title: "Left group successfully" });
      loadData();
    } catch (error: any) {
      toast({ title: "Error leaving group", description: error.message, variant: "destructive" });
    }
  };

  const copyJoinCode = () => {
    navigator.clipboard.writeText(currentGroup.join_code);
    setCopied(true);
    toast({ title: "Join code copied!" });
    setTimeout(() => setCopied(false), 2000);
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
          <h1 className="text-2xl font-bold">My Group</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {currentGroup ? (
          <>
            <Card className="p-8 mb-8 animate-fade-in">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">{currentGroup.name}</h2>
                  <div className="flex items-center gap-2">
                    <code className="px-3 py-1 bg-muted rounded-lg font-mono text-lg">
                      {currentGroup.join_code}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={copyJoinCode}
                      className="h-8 w-8"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <Button variant="destructive" onClick={handleLeaveGroup}>
                  Leave Group
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 rounded-lg bg-accent/10">
                  <p className="text-3xl font-bold text-accent">{currentGroup.total_coins}</p>
                  <p className="text-sm text-muted-foreground">Total Coins</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-primary/10">
                  <p className="text-3xl font-bold text-primary">{groupMembers.length}</p>
                  <p className="text-sm text-muted-foreground">Members</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 animate-slide-up">
              <h3 className="text-xl font-bold mb-4">Members</h3>
              <div className="space-y-3">
                {groupMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{member.full_name || "Anonymous"}</p>
                      <p className="text-sm text-muted-foreground">{member.coins} coins</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        ) : (
          <div className="text-center py-12 animate-fade-in">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">No Group Yet</h2>
            <p className="text-muted-foreground mb-8">
              Create a new group or join an existing one to collaborate with others
            </p>
            <div className="flex gap-4 justify-center">
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-primary to-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Group
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Group</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div>
                      <Label htmlFor="groupName">Group Name</Label>
                      <Input
                        id="groupName"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        placeholder="Enter group name"
                        className="mt-2"
                      />
                    </div>
                    <Button onClick={handleCreateGroup} className="w-full">
                      Create Group
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={joinDialogOpen} onOpenChange={setJoinDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">Join Group</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Join Group</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div>
                      <Label htmlFor="joinCode">Join Code</Label>
                      <Input
                        id="joinCode"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                        placeholder="Enter 6-character code"
                        className="mt-2 uppercase"
                        maxLength={6}
                      />
                    </div>
                    <Button onClick={handleJoinGroup} className="w-full">
                      Join Group
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Groups;
