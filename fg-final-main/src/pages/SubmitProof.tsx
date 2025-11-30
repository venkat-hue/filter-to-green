import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, Image as ImageIcon, Video } from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  coin_value: number;
}

const SubmitProof = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  useEffect(() => {
    loadChallenges();
    
    // If challenge was passed via navigation state
    const preselectedChallenge = location.state?.challenge;
    if (preselectedChallenge) {
      setSelectedChallengeId(preselectedChallenge.id);
    }
  }, [location]);

  const loadChallenges = async () => {
    const { data } = await supabase
      .from("challenges")
      .select("id, title, coin_value")
      .order("title");
    setChallenges(data || []);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedChallengeId) {
      toast({ title: "Please select a challenge and upload a file", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Upload file to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError, data: uploadData } = await supabase.storage
        .from('submissions')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('submissions')
        .getPublicUrl(fileName);

      // Create submission record
      const proofType = file.type.startsWith('video/') ? 'video' : 'image';
      const { error: insertError } = await supabase
        .from("submissions")
        .insert({
          user_id: user.id,
          challenge_id: selectedChallengeId,
          proof_url: publicUrl,
          proof_type: proofType,
        });

      if (insertError) throw insertError;

      // Create notification
      await supabase.from("notifications").insert({
        user_id: user.id,
        title: "Submission Received!",
        message: "Your proof has been submitted and is pending review.",
        type: "submission",
      });

      toast({ title: "Proof submitted successfully! 🎉" });
      navigate("/");
    } catch (error: any) {
      console.error("Error:", error);
      toast({ title: "Error submitting proof", description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold">Submit Proof</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="p-8 animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="challenge">Select Challenge</Label>
              <Select value={selectedChallengeId} onValueChange={setSelectedChallengeId}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Choose a challenge" />
                </SelectTrigger>
                <SelectContent>
                  {challenges.map((challenge) => (
                    <SelectItem key={challenge.id} value={challenge.id}>
                      {challenge.title} ({challenge.coin_value} coins)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Upload Photo or Video</Label>
              <div className="mt-2 border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  {previewUrl ? (
                    <div className="space-y-4">
                      {file?.type.startsWith('video/') ? (
                        <video src={previewUrl} controls className="max-h-64 mx-auto rounded-lg" />
                      ) : (
                        <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                      )}
                      <p className="text-sm text-muted-foreground">{file?.name}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        <Upload className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-medium">Click to upload</p>
                        <p className="text-sm text-muted-foreground">Image or Video (Max 50MB)</p>
                      </div>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-primary/90 hover:shadow-glow"
              disabled={uploading || !file || !selectedChallengeId}
            >
              {uploading ? "Submitting..." : "Submit for Review"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
};

export default SubmitProof;
