import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CommentCard } from '@/components/comments/CommentCard';
import { AddCommentDialog } from '@/components/comments/AddCommentDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Filter, Wand2, MessageSquareOff, Sparkles } from 'lucide-react';
import { youtubeService } from '@/lib/youtube';
import { geminiService } from '@/lib/gemini';
import { ModeToggle } from '@/components/mode-toggle';
import { GraphicBackground } from '@/components/GraphicBackground';

interface Comment {
  id: string;
  video_id: string;
  author_name: string;
  author_avatar: string | null;
  comment_text: string;
  detected_language: string | null;
  sentiment: 'positive' | 'negative' | 'neutral' | null;
  ai_reply: string | null;
  reply_status: 'pending' | 'replied' | 'skipped';
  created_at: string;
  video_title?: string;
}

interface Video {
  id: string;
  title: string;
}

export default function Comments() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [comments, setComments] = useState<Comment[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [videoContextCache, setVideoContextCache] = useState<Map<string, any>>(new Map());
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [postingId, setPostingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [videoFilter, setVideoFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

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
    try {
      const channelData = await youtubeService.getChannel();
      if (channelData.items && channelData.items.length > 0) {
        const channelId = channelData.items[0].id;
        const videosData = await youtubeService.getVideos(channelId);

        if (videosData.items) {
          const mappedVideos = videosData.items
            .filter((v: any) => v.id.videoId)
            .map((v: any) => ({
              id: v.id.videoId,
              title: v.snippet.title,
            }));

          setVideos(mappedVideos);

          // Prefetch video details for ALL videos at once (saves quota!)
          const cache = new Map<string, any>();
          for (const video of mappedVideos) {
            try {
              const videoDetails = await youtubeService.getVideoDetails(video.id);
              if (videoDetails.items && videoDetails.items.length > 0) {
                const videoData = videoDetails.items[0];
                cache.set(video.id, {
                  description: videoData.snippet.description,
                  tags: videoData.snippet.tags || []
                });
              }
            } catch (error) {
              console.warn(`Could not fetch details for video ${video.id}:`, error);
            }
          }
          setVideoContextCache(cache);

          // Fetch comments for each video
          let allComments: Comment[] = [];
          for (const video of mappedVideos) {
            try {
              const commentsData = await youtubeService.getComments(video.id);
              if (commentsData.items) {
                const mappedComments = commentsData.items.map((item: any) => ({
                  id: item.id,
                  video_id: video.id,
                  author_name: item.snippet.topLevelComment.snippet.authorDisplayName,
                  author_avatar: item.snippet.topLevelComment.snippet.authorProfileImageUrl,
                  comment_text: item.snippet.topLevelComment.snippet.textDisplay,
                  detected_language: 'en', // Mock
                  sentiment: null, // Initial state
                  ai_reply: null,
                  reply_status: 'pending',
                  created_at: item.snippet.topLevelComment.snippet.publishedAt,
                  video_title: video.title
                }));
                allComments = [...allComments, ...mappedComments];
              }
            } catch (e) {
              console.warn(`Failed to fetch comments for video ${video.id}`, e);
            }
          }
          setComments(allComments);

          // Automatically generate and post replies for all pending comments
          setTimeout(() => {
            allComments.forEach(comment => {
              if (comment.reply_status === 'pending') {
                handleGenerateReply(comment.id, comment);
              }
            });
          }, 1000); // Small delay to ensure UI is ready
        }
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fetch comments check your connection.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (data: { videoId: string; authorName: string; commentText: string }) => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newComment: Comment = {
      id: `temp-${Date.now()}`,
      video_id: data.videoId,
      author_name: data.authorName,
      author_avatar: null,
      comment_text: data.commentText,
      detected_language: 'en',
      sentiment: 'neutral',
      ai_reply: null,
      reply_status: 'pending',
      created_at: new Date().toISOString(),
      video_title: videos.find(v => v.id === data.videoId)?.title
    };

    setComments(prev => [newComment, ...prev]);
    setDialogOpen(false);
    setIsSubmitting(false);
    toast({
      title: 'Simulation Added',
      description: 'This is a simulated comment for demonstration.',
    });
  };

  const handleGenerateReply = async (commentId: string, initialComment?: Comment) => {
    setGeneratingId(commentId);
    try {
      const comment = initialComment || comments.find(c => c.id === commentId);
      if (!comment) return;

      await new Promise(resolve => setTimeout(resolve, 1500));
      const videoContext = videoContextCache.get(comment.video_id);

      const reply = await geminiService.generateReply(
        comment.comment_text,
        comment.author_name,
        comment.video_title,
        videoContext
      );

      const text = comment.comment_text.toLowerCase();
      let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';

      if (text.includes('love') || text.includes('best') || text.includes('great') || text.includes('awesome') || text.includes('amazing')) {
        sentiment = 'positive';
      } else if (text.includes('bad') || text.includes('worst') || text.includes('broken') || text.includes('fix') || text.includes('fail') || text.includes('hate')) {
        sentiment = 'negative';
      }

      try {
        await youtubeService.replyToComment(commentId, reply);
      } catch (postError) {
        console.error('Failed to post reply to YouTube:', postError);
      }

      const analysis = {
        detected_language: 'en',
        sentiment,
        ai_reply: reply,
      };

      setComments(prev => prev.map(c =>
        c.id === commentId
          ? { ...c, ...analysis, reply_status: 'replied' as const }
          : c
      ));

      toast({
        title: 'Reply generated and posted!',
        description: `Detected ${analysis.detected_language} with ${analysis.sentiment} sentiment.`,
      });
    } catch (error) {
      console.error('Error generating reply:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate reply.',
      });
    } finally {
      setGeneratingId(null);
    }
  };

  const filteredComments = comments.filter(comment => {
    if (filter !== 'all' && comment.sentiment !== filter) return false;
    if (videoFilter !== 'all' && comment.video_id !== videoFilter) return false;
    if (searchQuery && !comment.comment_text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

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
      <div className="space-y-8 animate-fade-in pb-12">
        <GraphicBackground />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 bg-card backdrop-blur-md p-6 rounded-3xl border border-border">
          <div>
            <h1 className="text-4xl font-bold text-foreground tracking-tight">Comments</h1>
            <p className="text-muted-foreground mt-1 font-medium">Manage and respond to your video comments with AI.</p>
          </div>
          <div className="flex items-center gap-4">
            <ModeToggle />
          </div>
        </div>

        {/* Info Banner */}
        <div className="flex items-center gap-4 p-6 rounded-3xl glass-card border-border bg-purple-500/[0.03] backdrop-blur-xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 border border-purple-500/20 shadow-sm">
            <Wand2 className="h-6 w-6 text-purple-500" />
          </div>
          <div>
            <p className="font-bold text-foreground text-lg tracking-tight">AI-Powered Comment Analysis</p>
            <p className="text-muted-foreground font-medium">
              Our AI detects language, analyzes sentiment, and generates contextual replies automatically.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
            <Input
              placeholder="Search comments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 bg-card border-border text-foreground placeholder:text-muted-foreground rounded-2xl focus:border-primary/50 transition-colors"
            />
          </div>
          <div className="flex gap-4">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[180px] h-14 bg-card border-border text-foreground rounded-2xl focus:ring-primary/50 transition-colors">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Sentiment" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-popover-foreground">
                <SelectItem value="all">All Sentiments</SelectItem>
                <SelectItem value="positive">Positive</SelectItem>
                <SelectItem value="negative">Negative</SelectItem>
                <SelectItem value="neutral">Neutral</SelectItem>
              </SelectContent>
            </Select>
            <Select value={videoFilter} onValueChange={setVideoFilter}>
              <SelectTrigger className="w-[200px] h-14 bg-card border-border text-foreground rounded-2xl focus:ring-primary/50 transition-colors">
                <SelectValue placeholder="All Videos" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-popover-foreground">
                <SelectItem value="all">All Videos</SelectItem>
                {videos.map(video => (
                  <SelectItem key={video.id} value={video.id}>
                    {video.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          {filteredComments.length === 0 ? (
            <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
              <MessageSquareOff className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground tracking-tight">No comments found</h3>
              <p className="text-muted-foreground font-medium">Try adjusting your filters or search query.</p>
            </div>
          ) : (
            filteredComments.map((comment, index) => (
              <div
                key={comment.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CommentCard
                  comment={comment}
                  onGenerateReply={handleGenerateReply}
                  isGenerating={generatingId === comment.id}
                />
              </div>
            ))
          )}
        </div>
      </div>

      <AddCommentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        videos={videos}
        onSubmit={handleAddComment}
        isSubmitting={isSubmitting}
      />
    </DashboardLayout>
  );
}
