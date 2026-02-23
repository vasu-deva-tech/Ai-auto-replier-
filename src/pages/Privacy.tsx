import React from 'react';
import { Hero } from '@/components/Hero';

const Privacy = () => {
    return (
        <div className="min-h-screen bg-background text-foreground animate-fade-in pb-20">
            <div className="container mx-auto max-w-4xl px-6 pt-32">
                <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
                <p className="text-muted-foreground mb-6">Last Updated: January 24, 2026</p>

                <section className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
                        <p className="text-muted-foreground">
                            Welcome to Tube Buddy ("we," "our," or "us"). We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our YouTube Comment Management service.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
                        <p className="text-muted-foreground mb-3">When you authenticate using Google, we access certain information from your Google Account via YouTube API Services:</p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li><strong>Google Profile:</strong> We collect your name and email address to create and manage your account.</li>
                            <li><strong>YouTube Data:</strong> We access your YouTube channel information, video lists, and comment threads specifically for the purpose of helping you manage and respond to comments.</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
                        <p className="text-muted-foreground mb-3">We use the collected information solely to provide our service, including:</p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li>Authenticating your account.</li>
                            <li>Fetching comments from your YouTube videos.</li>
                            <li>Generating AI-powered suggested replies.</li>
                            <li>Posting replies to comments on your behalf when you choose to do so.</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">4. Data Storage and Security</h2>
                        <p className="text-muted-foreground">
                            We store your authentication tokens securely in your local browser storage and use them to communicate directly with YouTube APIs. We do not store your YouTube content or personal messages on our servers longer than necessary to process your immediate requests.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">5. Third-Party Services</h2>
                        <p className="text-muted-foreground">
                            Our service uses YouTube API Services. By using Tube Buddy, you are also bound by the <a href="https://www.google.com/policies/privacy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>. You can manage your security settings and revoke access via the <a href="https://myaccount.google.com/permissions" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Google security settings page</a>.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold mb-4">6. Contact Us</h2>
                        <p className="text-muted-foreground">
                            If you have any questions about this Privacy Policy, please contact us at: gunturuvasudeva1421@gmail.com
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

export default Privacy;
