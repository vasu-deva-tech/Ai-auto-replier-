import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Settings2, Wand2, Sparkles, Save, CheckCircle } from 'lucide-react';

interface UserSettings {
  auto_reply_enabled: boolean;
  reply_tone: 'friendly' | 'professional';
}

export default function Settings() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [settings, setSettings] = useState<UserSettings>({
    auto_reply_enabled: true,
    reply_tone: 'friendly',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    // Mock fetch settings
    setTimeout(() => {
      setSettings({
        auto_reply_enabled: true,
        reply_tone: 'friendly',
      });
      setLoading(false);
    }, 1000);
  };

  const handleSave = async () => {
    setSaving(true);
    // Mock save settings
    setTimeout(() => {
      setHasChanges(false);
      toast({
        title: 'Settings saved!',
        description: 'Your preferences have been updated successfully.',
      });
      setSaving(false);
    }, 1000);
  };

  const updateSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-1">Configure your AI auto-reply preferences.</p>
          </div>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl shadow-lg shadow-purple-500/20"
          >
            {saving ? (
              <>
                <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                Saving...
              </>
            ) : hasChanges ? (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Saved
              </>
            )}
          </Button>
        </div>

        {/* Auto-Reply Toggle */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-purple-500" />
              Auto-Reply
            </CardTitle>
            <CardDescription>
              Automatically generate and post AI replies to new comments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="auto-reply" className="font-medium">
                  Enable Auto-Reply
                </Label>
                <p className="text-sm text-muted-foreground">
                  When enabled, AI will automatically analyze and reply to comments.
                </p>
              </div>
              <Switch
                id="auto-reply"
                checked={settings.auto_reply_enabled}
                onCheckedChange={(checked) => updateSetting('auto_reply_enabled', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Reply Tone */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-500" />
              Reply Tone
            </CardTitle>
            <CardDescription>
              Choose the tone for AI-generated replies.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={settings.reply_tone}
              onValueChange={(value) => updateSetting('reply_tone', value as 'friendly' | 'professional')}
              className="space-y-4"
            >
              <div className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <RadioGroupItem value="friendly" id="friendly" className="mt-1" />
                <div className="space-y-1">
                  <Label htmlFor="friendly" className="font-medium cursor-pointer">
                    Friendly & Casual
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Warm, enthusiastic responses with emojis. Great for entertainment and lifestyle channels.
                  </p>
                  <p className="text-xs text-blue-500 italic">
                    Example: "Thanks so much for watching! 🙌 Really glad you found it helpful!"
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <RadioGroupItem value="professional" id="professional" className="mt-1" />
                <div className="space-y-1">
                  <Label htmlFor="professional" className="font-medium cursor-pointer">
                    Professional & Formal
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Polite, respectful responses without emojis. Ideal for business and educational content.
                  </p>
                  <p className="text-xs text-blue-500 italic">
                    Example: "Thank you for your feedback. We appreciate your engagement with our content."
                  </p>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border-amber-500/20 bg-amber-500/[0.03] rounded-[2rem]">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                <Settings2 className="h-5 w-5 text-amber-500" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-foreground">How AI Replies Work</p>
                <p className="text-sm text-muted-foreground">
                  Our AI analyzes each comment's language and sentiment, then generates a contextually appropriate
                  reply in the same language. Positive comments receive enthusiastic responses, while negative
                  comments get calm, constructive replies.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
