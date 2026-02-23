import React from 'react';
import { Button } from '@/components/ui/button';
import { Flame, Crown, Link, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DashboardActions = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-wrap gap-4 items-center">
            <Button
                onClick={() => window.open('/researcher', '_blank')}
                className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl h-12 px-6 font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20"
            >
                <Flame className="h-4 w-4 fill-white" />
                Viral Content
            </Button>

            <Button
                className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl h-12 px-6 font-bold flex items-center gap-2 shadow-lg shadow-purple-500/20"
            >
                <Crown className="h-4 w-4 fill-white" />
                Upgrade
            </Button>

        </div>
    );
};
