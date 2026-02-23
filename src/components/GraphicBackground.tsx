import React from 'react';

export const GraphicBackground = () => {
    return (
        <div className="fixed inset-0 -z-10 overflow-hidden bg-background">
            {/* Minimal Background - Pure White aesthetic */}

            {/* Decorative SVG Lines - More subtle */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.03] dark:opacity-[0.1]" viewBox="0 0 1000 1000" preserveAspectRatio="none">
                <path
                    d="M-100,500 C150,200 350,800 600,500 S850,200 1100,500"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    fill="none"
                    className="animate-draw text-foreground"
                />
                <circle
                    cx="300"
                    cy="300"
                    r="400"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    fill="none"
                    strokeDasharray="4 4"
                    className="text-foreground"
                />
                <circle
                    cx="700"
                    cy="700"
                    r="300"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    fill="none"
                    strokeDasharray="2 6"
                    className="text-foreground"
                />
            </svg>

            <div className="absolute inset-0 bg-background/20 backdrop-blur-[1px]" />
        </div>
    );
};
