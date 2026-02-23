import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GraphicBackground } from '@/components/GraphicBackground';
import { ViralContentSearch } from '@/components/dashboard/ViralContentSearch';
import { RepurposeContent } from '@/components/dashboard/RepurposeContent';
import { Telescope, Wand2, Flame } from 'lucide-react';

export default function Researcher() {
    const [activeView, setActiveView] = useState<'search' | 'repurpose'>('search');

    return (
        <DashboardLayout>
            <div className="space-y-10 animate-fade-in pb-12 relative">
                <GraphicBackground />

                {/* Page Header */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 glass-card p-8 rounded-[2rem] border-border shadow-sm">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-bold text-foreground tracking-tight flex items-center gap-3">
                            {activeView === 'search' ? (
                                <>
                                    <Telescope className="h-8 w-8 text-emerald-500" />
                                    Content Researcher
                                </>
                            ) : (
                                <>
                                    <Wand2 className="h-8 w-8 text-purple-500" />
                                    Repurpose Tool
                                </>
                            )}
                        </h1>
                        <p className="text-muted-foreground font-medium italic">
                            {activeView === 'search'
                                ? "Discover viral trends and content across all platforms."
                                : "Transform and optimize your best content across all platforms."}
                        </p>
                    </div>

                    {/* View Switcher */}
                    <div className="flex bg-muted/50 p-1.5 rounded-2xl border border-border">
                        <button
                            onClick={() => setActiveView('search')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeView === 'search' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <Flame className="h-4 w-4" />
                            Viral Research
                        </button>
                        <button
                            onClick={() => setActiveView('repurpose')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeView === 'repurpose' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <Wand2 className="h-4 w-4" />
                            Repurpose Tool
                        </button>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto w-full">
                    {activeView === 'search' ? (
                        <div className="animate-slide-up">
                            <ViralContentSearch />
                        </div>
                    ) : (
                        <div className="animate-slide-up">
                            <RepurposeContent />
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
