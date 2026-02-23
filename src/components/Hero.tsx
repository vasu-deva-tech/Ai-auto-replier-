import React from 'react';
import { Button } from './ui/button';
import { Youtube, ArrowRight, Bot, Zap, BarChart3, Play, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ModeToggle } from './mode-toggle';

export const Hero = () => {
    const navigate = useNavigate();

    const features = [
        {
            icon: <Bot className="h-8 w-8 text-blue-500" />,
            title: "AI-Powered Replies",
            description: "GPT-4 analyzes comments and generates personalized, lead-converting responses",
            color: "blue"
        },
        {
            icon: <Zap className="h-8 w-8 text-amber-500" />,
            title: "Real-Time Polling",
            description: "Automatic checking every minute for new comments across all your videos",
            color: "amber"
        },
        {
            icon: <BarChart3 className="h-8 w-8 text-emerald-500" />,
            title: "Analytics Dashboard",
            description: "Track engagement, reply rates, and comment history in beautiful interface",
            color: "emerald"
        },
        {
            icon: <Flame className="h-8 w-8 text-rose-500" />,
            title: "Viral Content Research",
            description: "Discover trending topics and viral content across platforms to boost growth",
            color: "rose"
        }
    ];

    return (
        <div className="relative pt-20 pb-20 px-4 flex flex-col items-center text-center">
            <div className="container mx-auto max-w-6xl">
                {/* Navigation - simplified for this layout */}
                <nav className="absolute top-8 left-0 right-0 flex justify-between items-center px-8 z-50">
                    <div className="flex items-center gap-3 group cursor-default">
                        <img src="/logo.png" alt="AI AUTO REPLIER Logo" className="h-12 w-auto object-contain drop-shadow-2xl transition-transform group-hover:scale-110 duration-500" />
                        <div className="flex flex-col">
                            <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 tracking-tighter leading-none">
                                AI AUTO REPLIER
                            </span>
                            <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.3em] mt-0.5">
                                Intelligent Automation
                            </span>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        <a href="#" className="hover:text-foreground transition-colors">Services</a>
                        <a href="#" className="hover:text-foreground transition-colors">Features</a>
                        <a href="#" className="hover:text-foreground transition-colors">Pricing</a>
                        <ModeToggle />
                        <Button
                            variant="outline"
                            className="bg-background/50 border-border text-foreground hover:bg-accent rounded-full px-6"
                            onClick={() => navigate('/auth')}
                        >
                            Get In Touch
                        </Button>
                    </div>
                </nav>

                {/* Floating Animation Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                            key={i}
                            className="absolute bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 animate-float opacity-20"
                            style={{
                                top: `${Math.random() * 80 + 10}%`,
                                left: `${Math.random() * 80 + 10}%`,
                                animationDelay: `${i * 1.5}s`,
                                animationDuration: `${12 + i * 3}s`
                            }}
                        >
                            <div className="w-16 h-2 bg-gradient-to-r from-red-500/40 to-orange-500/40 rounded-full mb-2" />
                            <div className="w-10 h-2 bg-white/10 rounded-full" />
                        </div>
                    ))}
                </div>

                {/* Main Content */}
                <div className="mt-16 flex flex-col items-center animate-fade-in">
                    {/* Top Play Icon */}
                    <div className="w-20 h-16 bg-red-600 rounded-2xl flex items-center justify-center mb-8 shadow-2xl shadow-red-600/20">
                        <Play className="h-8 w-8 text-white fill-white" />
                    </div>

                    <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.1] tracking-tighter max-w-5xl mb-4">
                        YouTube Auto-Reply SaaS
                    </h1>

                    <p className="text-muted-foreground text-xl md:text-2xl font-semibold mb-2">
                        AI-Powered Comment Management for YouTubers
                    </p>

                    <p className="text-muted-foreground/80 text-lg md:text-xl font-medium max-w-2xl mb-16">
                        Automatically engage with your audience using intelligent AI responses
                    </p>

                    {/* Features Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl mb-16">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="glass-card p-8 rounded-[1.5rem] border-white/5 bg-white/[0.02] backdrop-blur-xl flex flex-col items-start text-left card-hover animate-slide-up"
                                style={{ animationDelay: `${(index + 1) * 200}ms` }}
                            >
                                <div className="mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-foreground mb-3 tracking-tight">
                                    {feature.title}
                                </h3>
                                <p className="text-muted-foreground text-sm leading-relaxed font-medium">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '1200ms' }}>
                        <Button
                            size="lg"
                            className="bg-red-500 hover:bg-red-600 text-white rounded-xl px-10 h-14 font-bold text-lg flex items-center gap-2 shadow-xl shadow-red-500/20"
                            onClick={() => navigate('/auth')}
                        >
                            Get Started <ArrowRight className="h-5 w-5" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="bg-background/50 border-border text-foreground hover:bg-accent rounded-2xl px-10 h-16 font-bold text-lg"
                        >
                            View Pricing
                        </Button>
                    </div>

                    <p className="text-muted-foreground/60 text-sm font-bold mt-8 uppercase tracking-widest animate-fade-in" style={{ animationDelay: '1400ms' }}>
                        No credit card required • Free trial available
                    </p>
                </div>

                {/* Footer Links */}
                <div className="mt-20 border-t border-border pt-10 w-full flex flex-col items-center gap-4 animate-fade-in" style={{ animationDelay: '1600ms' }}>
                    <div className="flex gap-8 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        <a href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</a>
                        <a href="/terms" className="hover:text-foreground transition-colors">Terms of Service</a>
                    </div>
                    <p className="text-[10px] text-muted-foreground/40 font-bold uppercase tracking-widest">
                        © 2026 Tube Buddy. All rights reserved.
                    </p>
                </div>
            </div>
        </div >
    );
};
