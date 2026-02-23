import React from 'react';

const Terms = () => {
    return (
        <div className="min-h-screen bg-background text-foreground animate-fade-in pb-20">
            <div className="container mx-auto max-w-4xl px-6 pt-32">
                <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
                <p className="text-muted-foreground mb-6">Last Updated: January 24, 2026</p>

                <section className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
                        <p className="text-muted-foreground">
                            By accessing or using Tube Buddy, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">2. YouTube Terms of Service</h2>
                        <p className="text-muted-foreground">
                            Tube Buddy uses YouTube API Services. By using our application, you also agree to be bound by the <a href="https://www.youtube.com/t/terms" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">YouTube Terms of Service (ToS)</a>.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">3. User Responsibility</h2>
                        <p className="text-muted-foreground">
                            You are responsible for the content you post using our service. You agree not to use Tube Buddy to post spam, offensive content, or anything that violates YouTube's community guidelines.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">4. Limitation of Liability</h2>
                        <p className="text-muted-foreground">
                            Tube Buddy is provided "as is" without any warranties. We are not liable for any damages resulting from your use of the service or any actions taken by YouTube regarding your account.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">5. Termination</h2>
                        <p className="text-muted-foreground">
                            We reserve the right to terminate or suspend access to our service at any time, without prior notice, for any reason.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">6. Changes to Terms</h2>
                        <p className="text-muted-foreground">
                            We may update these terms from time to time. Your continued use of the service after changes are posted constitutes your acceptance of the new terms.
                        </p>
                    </div>
                </section>

                <div className="mt-12">
                    <a href="/" className="text-primary hover:underline font-bold">← Back to Home</a>
                </div>
            </div>
        </div>
    );
};

export default Terms;
