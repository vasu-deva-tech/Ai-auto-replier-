import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  MessagesSquare,
  ThumbsUp,
  Bot,
  Clapperboard,
  Youtube,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { youtubeService } from '@/lib/youtube';
import { GraphicBackground } from '@/components/GraphicBackground';
import { DashboardActions } from '@/components/dashboard/DashboardActions';
import { RecentComments } from '@/components/dashboard/RecentComments';

interface ChannelData {
  id: string;
  channel_name: string;
  subscriber_count: number;
}

interface VideoData {
  id: string;
  title: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  published_at: string;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [channel, setChannel] = useState<ChannelData | null>(null);
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [recentComments, setRecentComments] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, positive: 0, videos: 0, last24h: 0 });
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const channelData = await youtubeService.getChannel();
      if (channelData.items && channelData.items.length > 0) {
        const item = channelData.items[0];
        setChannel({
          id: item.id,
          channel_name: item.snippet.title,
          subscriber_count: parseInt(item.statistics.subscriberCount)
        });

        const videosData = await youtubeService.getVideos(item.id);
        if (videosData.items) {
          const videoIds = videosData.items.map((v: any) => v.id.videoId).filter((id: string) => id);
          if (videoIds.length > 0) {
            const statsData = await youtubeService.getVideoStats(videoIds);
            const mappedVideos = videosData.items
              .filter((v: any) => v.id.videoId)
              .map((v: any) => {
                const stats = statsData.items.find((s: any) => s.id === v.id.videoId)?.statistics;
                return {
                  id: v.id.videoId,
                  title: v.snippet.title,
                  view_count: parseInt(stats?.viewCount || '0'),
                  like_count: parseInt(stats?.likeCount || '0'),
                  comment_count: parseInt(stats?.commentCount || '0'),
                  published_at: v.snippet.publishedAt,
                };
              });
            setVideos(mappedVideos);

            const totalComments = mappedVideos.reduce((acc: number, curr: any) => acc + curr.comment_count, 0);
            setStats({
              total: totalComments,
              positive: Math.floor(totalComments * 0.8),
              videos: mappedVideos.length,
              last24h: 0,
            });

            // Fetch Recent Comments
            setCommentsLoading(true);
            try {
              const commentsData = await youtubeService.getLatestChannelComments(item.id);
              if (commentsData.items) {
                const mappedComments = commentsData.items.map((c: any) => ({
                  id: c.id,
                  user: {
                    name: c.snippet.topLevelComment.snippet.authorDisplayName,
                    initial: c.snippet.topLevelComment.snippet.authorDisplayName[0],
                    avatar: c.snippet.topLevelComment.snippet.authorProfileImageUrl
                  },
                  video: mappedVideos.find(v => v.id === c.snippet.videoId)?.title || 'Channel Content',
                  videoId: c.snippet.videoId,
                  text: c.snippet.topLevelComment.snippet.textDisplay,
                  date: new Date(c.snippet.topLevelComment.snippet.publishedAt).toLocaleDateString(),
                  reply: c.snippet.totalReplyCount > 0 ? { text: 'View conversation on YouTube', date: '' } : null
                }));
                setRecentComments(mappedComments);
              }
            } catch (err) {
              console.warn('Failed to fetch recent comments:', err);
            } finally {
              setCommentsLoading(false);
            }
          }
        }
      }
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      toast({
        variant: 'destructive',
        title: 'Data Fetch Error',
        description: error.message || 'Could not fetch YouTube data.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-10 animate-fade-in pb-12 relative">
        <GraphicBackground />

        {/* Top Header Section with Actions */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 glass-card p-8 rounded-[2rem] border-border shadow-sm">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold text-foreground tracking-tight flex items-center gap-3">
              Dashboard
            </h1>
            <p className="text-muted-foreground font-medium">Welcome back! Manage your channel engagement effortlessly.</p>
          </div>
          <DashboardActions />
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Comments"
            value={stats.total.toLocaleString()}
            icon={<MessagesSquare className="h-6 w-6 text-blue-500" />}
            className="glass-card border-border rounded-[2rem] p-4 group hover:border-blue-500/30 transition-colors"
          />
          <StatCard
            title="Replies Sent"
            value={stats.positive.toLocaleString()}
            icon={<CheckCircle2 className="h-6 w-6 text-emerald-500" />}
            className="glass-card border-border rounded-[2rem] p-4 font-bold text-emerald-500 group hover:border-emerald-500/30 transition-colors"
          />
          <StatCard
            title="Videos"
            value={stats.videos}
            icon={<Clapperboard className="h-6 w-6 text-rose-500" />}
            className="glass-card border-border rounded-[2rem] p-4 font-bold text-rose-500 group hover:border-rose-500/30 transition-colors"
          />
          <StatCard
            title="Last 24 Hours"
            value={stats.last24h}
            icon={<Zap className="h-6 w-6 text-amber-500 fill-amber-500/10" />}
            className="glass-card border-border rounded-[2rem] p-4 font-bold text-amber-500 group hover:border-amber-500/30 transition-colors"
          />
        </div>

        <div className="w-full">
          {/* Main Content Area: Recent Comments */}
          <div className="space-y-8">
            <RecentComments comments={recentComments} videos={videos} loading={commentsLoading} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
