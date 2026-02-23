import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { GraphicBackground } from '@/components/GraphicBackground';
import { Hero } from '@/components/Hero';
import { MetricCard } from '@/components/MetricCard';

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <GraphicBackground />

      <main className="relative z-10">
        <Hero />

        {/* Statistics Section */}
        <section className="container mx-auto px-4 pb-32">
          <div className="flex flex-wrap gap-8 justify-start lg:ml-20">
            <MetricCard
              value="1.2M+"
              label="REPLIES GENERATED"
              delay={600}
              accentColor="text-blue-500"
            />
            <MetricCard
              value="50k"
              label="ACTIVE CHANNELS"
              className="mt-12"
              delay={800}
              accentColor="text-purple-500"
            />
            <MetricCard
              value="99%"
              label="SENTIMENT ACCURACY"
              delay={1000}
              accentColor="text-emerald-500"
            />

            {/* Small info box inspired by the avatar section in reference */}
            <div className="glass-card p-6 rounded-3xl flex items-center gap-4 animate-slide-up self-end mt-8 lg:mt-0" style={{ animationDelay: '1200ms' }}>
              <div className="flex -space-x-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-bold">
                    USER {i}
                  </div>
                ))}
              </div>
              <div className="text-xs font-semibold text-muted-foreground">
                Join 50k+ <br /> Creators
              </div>
            </div>
          </div>
        </section>

        {/* Footer removed per user request */}
      </main>
    </div>
  );
}
