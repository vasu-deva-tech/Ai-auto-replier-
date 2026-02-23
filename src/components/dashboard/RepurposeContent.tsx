import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wand2, Youtube, Instagram, Twitter, Linkedin, Facebook, MessageSquare, Send, Layout, Image as ImageIcon, FileText, Music, Pin, Zap, AtSign } from 'lucide-react';

export const RepurposeContent = () => {
    const [activePlatform, setActivePlatform] = useState('youtube');
    const [activeTone, setActiveTone] = useState('engaging');
    const [activeTab, setActiveTab] = useState('text');

    const platforms = [
        { id: 'youtube', name: 'YouTube', icon: <Youtube className="h-4 w-4" />, color: 'bg-red-600' },
        { id: 'instagram', name: 'Instagram', icon: <Instagram className="h-4 w-4" />, color: 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-red-600' },
        { id: 'twitter', name: 'X (Twitter)', icon: <Twitter className="h-4 w-4" />, color: 'bg-black' },
        { id: 'linkedin', name: 'LinkedIn', icon: <Linkedin className="h-4 w-4" />, color: 'bg-[#0a66c2]' },
        { id: 'facebook', name: 'Facebook', icon: <Facebook className="h-4 w-4" />, color: 'bg-[#1877f2]' },
        { id: 'reddit', name: 'Reddit', icon: <Zap className="h-4 w-4 fill-white" />, color: 'bg-[#FF4500]' },
        { id: 'pinterest', name: 'Pinterest', icon: <Pin className="h-4 w-4" />, color: 'bg-[#E60023]' },
        { id: 'threads', name: 'Threads', icon: <AtSign className="h-4 w-4" />, color: 'bg-black' },
    ];

    const tones = ['Engaging', 'Professional', 'Casual', 'Educational'];

    return (
        <Card className="glass-card border-border rounded-[2rem] overflow-hidden">
            <CardContent className="p-8 space-y-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                        <Wand2 className="h-5 w-5 text-purple-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Repurpose Content</h2>
                </div>

                {/* Original Content Preview */}
                <div className="p-6 rounded-2xl bg-muted/30 border border-border space-y-4">
                    <div className="flex items-center gap-2">
                        <Badge className="bg-black text-white border-none rounded-lg px-3 py-1 text-[10px] font-bold">Tiktok</Badge>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Original Content</span>
                    </div>
                    <h3 className="text-xl font-bold text-foreground tracking-tight">POV: You just discovered AI Agent</h3>
                    <p className="text-sm text-muted-foreground font-medium">This changed everything! AI Agent tutorial coming soon 👀</p>
                    <div className="flex gap-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        <span>👁️ 2.8M</span>
                        <span>❤️ 380.0K</span>
                        <span>💬 15.0K</span>
                        <span className="text-emerald-500 font-black">📊 15.6%</span>
                    </div>
                </div>

                {/* Content Type Tabs */}
                <div className="flex gap-8 border-b border-border pb-4">
                    <button
                        onClick={() => setActiveTab('text')}
                        className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'text' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <FileText className="h-4 w-4" />
                        Text Content
                    </button>
                    <button
                        onClick={() => setActiveTab('media')}
                        className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'media' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <ImageIcon className="h-4 w-4" />
                        Image & Video
                    </button>
                </div>

                {/* Platform Selection */}
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Repurpose for these platforms:</p>
                    <div className="flex flex-wrap gap-3">
                        {platforms.map((platform) => (
                            <Button
                                key={platform.id}
                                onClick={() => setActivePlatform(platform.id)}
                                variant="outline"
                                className={`h-12 px-6 rounded-xl font-bold transition-all border-border ${activePlatform === platform.id ? `${platform.color} border-none text-white` : 'bg-background/50 text-muted-foreground hover:text-foreground hover:bg-accent'}`}
                            >
                                <span className="mr-2">{platform.icon}</span>
                                {platform.name}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Tone Selection */}
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Content Tone:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {tones.map((tone) => (
                            <Button
                                key={tone}
                                onClick={() => setActiveTone(tone.toLowerCase())}
                                variant="outline"
                                className={`h-12 rounded-xl font-bold transition-all border-border ${activeTone === tone.toLowerCase() ? 'bg-blue-600 border-none text-white' : 'bg-background/50 text-muted-foreground hover:text-foreground hover:bg-accent'}`}
                            >
                                {tone}
                            </Button>
                        ))}
                    </div>
                </div>

                <Button className="w-full h-16 rounded-2xl bg-purple-500 hover:bg-purple-600 transition-all font-bold text-lg text-white shadow-xl shadow-purple-500/20 flex items-center justify-center gap-3 mt-4">
                    <Wand2 className="h-6 w-6 fill-white" />
                    Generate AI Repurposed Content
                </Button>
            </CardContent>
        </Card>
    );
};
