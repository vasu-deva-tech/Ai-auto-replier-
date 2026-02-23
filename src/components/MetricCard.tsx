import React from 'react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
    value: string;
    label: string;
    className?: string;
    delay?: number;
    accentColor?: string;
}

export const MetricCard = ({ value, label, className, delay = 0, accentColor }: MetricCardProps) => {
    return (
        <div
            className={cn(
                "glass-card p-8 rounded-3xl flex flex-col justify-end min-w-[240px] h-[180px] animate-slide-up relative",
                className
            )}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className={cn("text-5xl font-bold mb-2", accentColor || "text-foreground")}>
                {value}
            </div>
            <div className="text-sm text-muted-foreground font-medium tracking-wide uppercase">
                {label}
            </div>

            {/* Subtle line decoration */}
            <div className="absolute top-4 right-4 w-8 h-8 opacity-20">
                <div className="absolute top-0 right-0 w-full h-[1px] bg-border" />
                <div className="absolute top-0 right-0 w-[1px] h-full bg-border" />
            </div>
        </div>
    );
};
