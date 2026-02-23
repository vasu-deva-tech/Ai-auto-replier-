import { useState } from 'react';
import { Send, Globe, MessageSquare } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Video {
  id: string;
  title: string;
}

interface AddCommentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videos: Video[];
  onSubmit: (data: { videoId: string; authorName: string; commentText: string }) => void;
  isSubmitting?: boolean;
}

export function AddCommentDialog({
  open,
  onOpenChange,
  videos,
  onSubmit,
  isSubmitting
}: AddCommentDialogProps) {
  const [videoId, setVideoId] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoId || !authorName.trim() || !commentText.trim()) return;
    
    onSubmit({ videoId, authorName: authorName.trim(), commentText: commentText.trim() });
    setVideoId('');
    setAuthorName('');
    setCommentText('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Simulate New Comment
          </DialogTitle>
          <DialogDescription>
            Add a new comment to test the AI auto-reply system. Write in any language!
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="video">Video</Label>
            <Select value={videoId} onValueChange={setVideoId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a video" />
              </SelectTrigger>
              <SelectContent>
                {videos.map((video) => (
                  <SelectItem key={video.id} value={video.id}>
                    {video.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="author">Commenter Name</Label>
            <Input
              id="author"
              placeholder="e.g., TechFan123"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment" className="flex items-center gap-2">
              Comment Text
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Globe className="h-3 w-3" />
                Any language supported
              </span>
            </Label>
            <Textarea
              id="comment"
              placeholder="Write a comment in any language... The AI will detect it automatically!"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!videoId || !authorName.trim() || !commentText.trim() || isSubmitting}
              className="gradient-bg"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                  Adding...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Add Comment
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
