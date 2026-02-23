import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, Info, ChevronLeft, Sparkles, Share2 } from 'lucide-react';

interface ViralContentCardProps {
    id: string;
    platform: string;
    title: string;
    image: string;
    date: string;
    tone: string;
    description?: string;
    matchPercentage?: number;
    url?: string;
    delay?: number;
}

export function ViralContentCard({
    platform,
    title,
    image,
    date,
    tone,
    description = "Detailed AI analysis for this content is being processed. This includes engagement metrics, sentiment scores, and viral potential breakdown.",
    matchPercentage = 98,
    url,
    delay = 0,
}: ViralContentCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleCardClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    };

    const handleOpenOriginal = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (url) {
            window.open(url, '_blank');
        } else if (platform.toLowerCase() === 'youtube') {
            window.open('https://youtube.com', '_blank');
        }
    };

    return (
        <Card
            onClick={handleCardClick}
            className="glass-card border-border hover:border-primary/20 transition-all duration-500 rounded-[1.5rem] overflow-hidden group cursor-pointer animate-slide-up opacity-0 relative h-[380px]"
            style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
        >
            {/* Front View (Image & Basic Info) */}
            <div className={`absolute inset-0 transition-all duration-700 ${isExpanded ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'}`}>
                <div className="h-44 relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                    <img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Platform Badge - Top Right */}
                    <div className="absolute top-3 right-3 z-10">
                        <Badge className="bg-white/10 backdrop-blur-md text-white border-white/10 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                            {platform}
                        </Badge>
                    </div>

                    {/* Date/Time - Bottom Left */}
                    <div className="absolute bottom-3 left-4 z-10 flex items-center gap-1.5 text-[11px] font-bold text-white tracking-wide">
                        <Clock className="h-3.5 w-3.5" />
                        {date}
                    </div>
                </div>

                <CardContent className="p-6 space-y-4 bg-card/50 h-[calc(380px-11rem)] flex flex-col justify-between">
                    <h4 className="font-bold text-foreground text-sm leading-snug group-hover:text-amber-500 transition-colors line-clamp-3">
                        {title}
                    </h4>

                    <div className="pt-4 border-t border-border/50 flex justify-between items-center mt-auto">
                        <div className="flex items-center gap-3">
                            <Badge
                                variant="outline"
                                className="text-[9px] font-bold uppercase border-white/10 text-muted-foreground px-3 py-0.5 rounded-full hover:bg-white/5"
                            >
                                {tone}
                            </Badge>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                                <Info className="h-3 w-3" />
                                Analysis
                            </span>
                        </div>
                        <span className="text-emerald-500 font-black text-[11px] tracking-wider">
                            {matchPercentage}% Match
                        </span>
                    </div>
                </CardContent>
            </div>

            {/* Back View (Detailed Insight) */}
            <div className={`absolute inset-0 p-6 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black transition-all duration-700 flex flex-col ${isExpanded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full pointer-events-none'}`}>
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                            <Sparkles className="h-4 w-4 text-amber-500" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">AI Deep Insight</span>
                    </div>
                    <button
                        onClick={handleCardClick}
                        className="text-muted-foreground hover:text-white transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                    <p className="text-xs text-white leading-relaxed font-medium">
                        {description}
                    </p>

                    <div className="space-y-3 pt-4 border-t border-white/5">
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Growth Tactics</p>
                        <div className="flex flex-wrap gap-2">
                            <Badge className="bg-white/5 border-white/10 text-[8px] font-bold uppercase tracking-wider text-white">#SocialSEO</Badge>
                            <Badge className="bg-white/5 border-white/10 text-[8px] font-bold uppercase tracking-wider text-white">#VIRAL_HOOK</Badge>
                            <Badge className="bg-white/5 border-white/10 text-[8px] font-bold uppercase tracking-wider text-white">#TREND_WATCH</Badge>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleOpenOriginal}
                    className="mt-6 w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center justify-center gap-2 group/btn"
                >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white">View Original Post</span>
                    <Share2 className="h-3.5 w-3.5 text-white group-hover/btn:translate-x-0.5 transition-transform" />
                </button>
            </div>
        </Card>
    );
}
