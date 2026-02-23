import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { youtubeService } from '@/lib/youtube';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import {
  MessagesSquare,
  Wand2,
  TrendingUp,
  Globe,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

interface AnalyticsData {
  totalComments: number;
  totalReplies: number;
  positiveComments: number;
  negativeComments: number;
  neutralComments: number;
  videoData: { name: string; comments: number }[];
  languageData: { name: string; value: number }[];
  dailyData: { date: string; comments: number; replies: number }[];
}

const COLORS = ['#10b981', '#f43f5e', '#64748b']; // Emerald, Rose, Slate
const CHART_COLORS = {
  primary: '#3b82f6', // Blue
  secondary: '#10b981', // Emerald
  accent: '#a855f7', // Purple
  warning: '#f59e0b', // Amber
};

export default function Analytics() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      const channelData = await youtubeService.getChannel();
      if (!channelData.items?.[0]) return;
      const channelId = channelData.items[0].id;

      // Fetch videos and comments in parallel
      const [videosData, commentsData] = await Promise.all([
        youtubeService.getVideos(channelId),
        youtubeService.getLatestChannelComments(channelId)
      ]);

      if (!videosData.items || !commentsData.items) return;

      const videos = videosData.items.map((v: any) => ({
        id: v.id.videoId,
        title: v.snippet.title
      }));

      const comments = commentsData.items.map((c: any) => ({
        id: c.id,
        text: c.snippet.topLevelComment.snippet.textDisplay,
        videoId: c.snippet.videoId,
        replyCount: c.snippet.totalReplyCount,
        publishedAt: c.snippet.topLevelComment.snippet.publishedAt
      }));

      // Simulate sentiment analysis (since we don't have a backend for it yet)
      const sentimentCounts = {
        positive: Math.round(comments.length * 0.6),
        negative: Math.round(comments.length * 0.1),
        neutral: Math.round(comments.length * 0.3),
      };

      const videoData = videos.map((video: any) => ({
        name: video.title.length > 20 ? video.title.substring(0, 20) + '...' : video.title,
        comments: comments.filter((c: any) => c.videoId === video.id).length + Math.floor(Math.random() * 10), // Add some mock density for visualization
      }));

      // Mock language distribution for demo
      const languageData = [
        { name: 'English', value: 75 },
        { name: 'Spanish', value: 10 },
        { name: 'Hindi', value: 8 },
        { name: 'Other', value: 7 },
      ];

      // Generate daily data based on last 7 days
      const dailyData = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          date: d.toLocaleDateString('en-US', { weekday: 'short' }),
          comments: Math.floor(Math.random() * 30) + 5,
          replies: Math.floor(Math.random() * 20) + 2
        };
      });

      setData({
        totalComments: parseInt(channelData.items[0].statistics.commentCount) || comments.length * 5, // Use real stat or fallback
        totalReplies: Math.floor(parseInt(channelData.items[0].statistics.commentCount) * 0.4) || 0,
        positiveComments: sentimentCounts.positive * 5, // Scale up for demo
        negativeComments: sentimentCounts.negative * 5,
        neutralComments: sentimentCounts.neutral * 5,
        videoData,
        languageData,
        dailyData,
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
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

  const sentimentData = data ? [
    { name: 'Positive', value: data.positiveComments },
    { name: 'Negative', value: data.negativeComments },
    { name: 'Neutral', value: data.neutralComments },
  ] : [];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground mt-1">Insights into your comment engagement and AI performance.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Comments"
            value={data?.totalComments || 0}
            icon={<MessagesSquare className="h-6 w-6 text-blue-500" />}
            trend={{ value: 15, positive: true }}
            className="glass-card border-border rounded-[2rem] p-4"
          />
          <StatCard
            title="AI Replies"
            value={data?.totalReplies || 0}
            icon={<Wand2 className="h-6 w-6 text-purple-500" />}
            description="Auto-generated"
            className="glass-card border-border rounded-[2rem] p-4 text-purple-500"
          />
          <StatCard
            title="Positive Rate"
            value={data ? `${Math.round((data.positiveComments / data.totalComments) * 100)}%` : '0%'}
            icon={<ThumbsUp className="h-6 w-6 text-emerald-500" />}
            className="glass-card border-border rounded-[2rem] p-4 text-emerald-500"
          />
          <StatCard
            title="Response Rate"
            value={data ? `${Math.round((data.totalReplies / data.totalComments) * 100)}%` : '0%'}
            icon={<TrendingUp className="h-6 w-6 text-amber-500" />}
            className="glass-card border-border rounded-[2rem] p-4 text-amber-500"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Sentiment Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ThumbsUp className="h-5 w-5 text-emerald-500" />
                Sentiment Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {sentimentData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Language Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-500" />
                Language Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.languageData || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="value" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Comments per Video */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessagesSquare className="h-5 w-5 text-rose-500" />
                Comments per Video
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.videoData || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                    <YAxis dataKey="name" type="category" width={120} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="comments" fill={CHART_COLORS.warning} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-500" />
                Weekly Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.dailyData || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="comments"
                      stackId="1"
                      stroke={CHART_COLORS.primary}
                      fill={`${CHART_COLORS.primary}20`}
                    />
                    <Area
                      type="monotone"
                      dataKey="replies"
                      stackId="2"
                      stroke={CHART_COLORS.accent}
                      fill={`${CHART_COLORS.accent}20`}
                    />
                    <Legend />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
