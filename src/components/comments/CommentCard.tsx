import { MessagesSquare, Wand2, Clock, CheckCircle, Globe, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Comment {
  id: string;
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

interface CommentCardProps {
  comment: Comment;
  onGenerateReply?: (commentId: string) => void;
  isGenerating?: boolean;
}

export function CommentCard({ comment, onGenerateReply, isGenerating }: CommentCardProps) {
  const getSentimentColor = (sentiment: string | null) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-success/10 text-success border-success/20';
      case 'negative':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      default:
        return 'bg-muted text-muted-foreground border-muted';
    }
  };

  const getSentimentIcon = (sentiment: string | null) => {
    switch (sentiment) {
      case 'positive':
        return <ThumbsUp className="h-3 w-3" />;
      case 'negative':
        return <ThumbsDown className="h-3 w-3" />;
      default:
        return null;
    }
  };

  return (
    <Card className="card-hover overflow-hidden">
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/10 to-purple-500/10 text-purple-600 font-bold border border-purple-500/10 shadow-sm">
              {comment.author_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-foreground">{comment.author_name}</p>
              {comment.video_title && (
                <p className="text-xs text-muted-foreground">on "{comment.video_title}"</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {comment.detected_language && (
              <Badge variant="outline" className="text-xs gap-1">
                <Globe className="h-3 w-3" />
                {comment.detected_language}
              </Badge>
            )}
            {comment.sentiment && (
              <Badge className={cn("text-xs gap-1", getSentimentColor(comment.sentiment))}>
                {getSentimentIcon(comment.sentiment)}
                {comment.sentiment}
              </Badge>
            )}
          </div>
        </div>

        {/* Comment */}
        <div className="p-4 space-y-4">
          <div className="flex gap-3">
            <MessagesSquare className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
            <p className="text-foreground leading-relaxed">{comment.comment_text}</p>
          </div>

          {/* AI Reply */}
          {comment.ai_reply ? (
            <div className="flex gap-3 p-4 rounded-2xl bg-purple-500/[0.03] border border-purple-500/10 shadow-sm">
              <Wand2 className="h-4 w-4 text-purple-500 mt-1 shrink-0" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-600">AI Intelligent Reply</span>
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                </div>
                <p className="text-foreground leading-relaxed text-sm font-medium">{comment.ai_reply}</p>
              </div>
            </div>
          ) : comment.reply_status === 'pending' ? (
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="text-sm">Awaiting AI reply</span>
              </div>
              {onGenerateReply && (
                <Button
                  size="sm"
                  onClick={() => onGenerateReply(comment.id)}
                  disabled={isGenerating}
                  className="gradient-bg"
                >
                  {isGenerating ? (
                    <>
                      <div className="h-3 w-3 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-3 w-3 mr-2" />
                      Generate AI Reply
                    </>
                  )}
                </Button>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border bg-muted/20">
          <span className="text-xs text-muted-foreground">
            {new Date(comment.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
