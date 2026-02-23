import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wand2, MessagesSquare, Play, Sparkles, User2 } from 'lucide-react';

interface RecentCommentProps {
    comments: any[];
    videos: any[];
    loading?: boolean;
}

export const RecentComments = ({ comments, videos, loading }: RecentCommentProps) => {
    const [activeTab, setActiveTab] = useState<'all' | 'video'>('all');
    const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

    if (loading) {
        return (
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-foreground tracking-tight">Recent Comments</h2>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 w-full glass-card border-border bg-card/10 rounded-[1.5rem] animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    const filteredComments = activeTab === 'all'
        ? comments
        : comments.filter(c => c.videoId === selectedVideoId);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Recent Comments</h2>

            {/* Tabs */}
            <div className="flex gap-8 border-b border-border pb-4">
                <button
                    onClick={() => {
                        setActiveTab('all');
                        setSelectedVideoId(null);
                    }}
                    className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'all' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-muted-foreground hover:text-foreground'}`}
                >
                    <MessagesSquare className="h-4 w-4" />
                    All Comments
                </button>
                <button
                    onClick={() => setActiveTab('video')}
                    className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'video' ? 'text-rose-500 border-b-2 border-rose-500' : 'text-muted-foreground hover:text-foreground'}`}
                >
                    <Play className="h-4 w-4" />
                    By Video
                </button>
            </div>

            {/* Video Selector - List View with Thumbnails */}
            {activeTab === 'video' && (
                <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Select a Video</p>
                    <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {videos.map((video) => (
                            <button
                                key={video.id}
                                onClick={() => setSelectedVideoId(video.id)}
                                className={`group flex items-center gap-4 p-3 rounded-xl transition-all border text-left ${selectedVideoId === video.id
                                        ? 'bg-rose-500/10 border-rose-500 shadow-lg shadow-rose-500/10'
                                        : 'bg-card/50 border-border hover:border-rose-500/30 hover:bg-card/80'
                                    }`}
                            >
                                {/* Video Thumbnail */}
                                <div className="relative w-32 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted/50">
                                    {video.thumbnail ? (
                                        <img
                                            src={video.thumbnail}
                                            alt={video.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-rose-500/20 to-purple-500/20">
                                            <Play className="h-8 w-8 text-rose-500/50" />
                                        </div>
                                    )}
                                    {/* Play overlay indicator */}
                                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
                                            <Play className="h-5 w-5 text-rose-500 fill-rose-500" />
                                        </div>
                                    </div>
                                </div>

                                {/* Video Info */}
                                <div className="flex-1 min-w-0 space-y-1">
                                    <h4 className={`font-bold text-sm line-clamp-2 transition-colors ${selectedVideoId === video.id ? 'text-rose-500' : 'text-foreground group-hover:text-rose-500'
                                        }`}>
                                        {video.title}
                                    </h4>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                        {video.views && (
                                            <span className="font-medium">{video.views} views</span>
                                        )}
                                        {video.date && (
                                            <span className="font-medium">{video.date}</span>
                                        )}
                                    </div>
                                </div>

                                {/* Selection Indicator */}
                                {selectedVideoId === video.id && (
                                    <div className="flex-shrink-0">
                                        <div className="w-6 h-6 rounded-full bg-rose-500 flex items-center justify-center">
                                            <Sparkles className="h-3 w-3 text-white" />
                                        </div>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Comments List */}
            <div className="space-y-4">
                {activeTab === 'video' && !selectedVideoId ? (
                    <div className="text-center py-20 bg-muted/20 border border-dashed border-border rounded-[1.5rem]">
                        <Play className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-foreground tracking-tight">Select a video</h3>
                        <p className="text-muted-foreground font-medium">Choose a video above to see its specific comments.</p>
                    </div>
                ) : filteredComments.length === 0 ? (
                    <div className="text-center py-20 bg-muted/20 border border-dashed border-border rounded-[1.5rem]">
                        <Wand2 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-foreground tracking-tight">No comments found</h3>
                        <p className="text-muted-foreground font-medium">
                            {activeTab === 'all'
                                ? "Connect your channel or upload a video to see engagement."
                                : "This video doesn't have any comments yet."}
                        </p>
                    </div>
                ) : (
                    filteredComments.map((comment) => (
                        <Card key={comment.id} className="glass-card border-border hover:border-purple-500/20 transition-all rounded-[1.5rem] overflow-hidden bg-card/30">
                            <CardContent className="p-6">
                                <div className="flex gap-4">
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 font-bold text-lg overflow-hidden shrink-0 shadow-sm">
                                        {comment.user.avatar ? (
                                            <img src={comment.user.avatar} alt={comment.user.name} className="h-full w-full object-cover" />
                                        ) : (
                                            comment.user.initial
                                        )}
                                    </div>
                                    <div className="flex-1 space-y-3">
                                        <div>
                                            <h4 className="font-bold text-foreground tracking-tight">{comment.user.name}</h4>
                                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{comment.video}</p>
                                        </div>
                                        <p className="text-muted-foreground text-sm leading-relaxed">
                                            {comment.text}
                                        </p>

                                        {/* AI Reply Simulation or Real Reply if available */}
                                        {comment.reply && (
                                            <div className="mt-4 p-4 rounded-2xl bg-purple-500/[0.03] border border-purple-500/10 space-y-2 shadow-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                                            <Wand2 className="h-3 w-3 text-purple-600" />
                                                        </div>
                                                        <span className="text-[10px] font-bold text-purple-600 uppercase tracking-[0.2em]">AI Intelligent Reply</span>
                                                    </div>
                                                    <span className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider">{comment.reply.date}</span>
                                                </div>
                                                <p className="text-muted-foreground/80 text-sm leading-relaxed italic">
                                                    {comment.reply.text}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider h-fit whitespace-nowrap">
                                        {comment.date}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};
