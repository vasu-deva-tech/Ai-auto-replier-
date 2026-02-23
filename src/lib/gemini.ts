import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
    console.error('Missing VITE_GEMINI_API_KEY environment variable');
}

const genAI = new GoogleGenerativeAI(API_KEY);

export const geminiService = {
    async generateReply(
        commentText: string,
        authorName: string,
        videoTitle?: string,
        videoContext?: {
            description?: string;
            tags?: string[];
        }
    ): Promise<string> {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (!apiKey) {
            console.error('Gemini API Key is missing in environment variables');
            return this.getFallbackReply(authorName, commentText);
        }

        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

            const contextSection = videoContext ? `
About the Video:
Description: ${videoContext.description || 'N/A'}
Tags: ${videoContext.tags?.join(', ') || 'N/A'}
` : '';

            const cleanName = authorName.replace(/^@/, '').split(/[ ._]/)[0] || authorName;

            const prompt = `You are an AI assistant that generates replies to YouTube comments.

Your task:
- Read the user's comment carefully.
- Understand the exact question or intent.
- Reply with a clear, correct, and helpful answer.
- Stay strictly related to the video topic.
- Never say things like “I’ll get back to you”, “I’ll check”, or vague responses.
- If the comment is a question, directly answer it.
- If the comment is informational, acknowledge it politely.
- Keep replies short, natural, and human-like (1–3 sentences).
- Use simple English.
- Be friendly and respectful.
- Do not use emojis unless appropriate.
- Do not mention that you are an AI.

Context:
- The reply is posted publicly under a YouTube video.
- Assume the channel owner is replying.
- Video Title: "${videoTitle || 'N/A'}"
- Video Context: ${videoContext ? `Description: ${videoContext.description}, Tags: ${videoContext.tags?.join(', ')}` : 'N/A'}

Comment Author: ${cleanName}
Comment: "${commentText}"

Output:
- Only the final reply text.
- No explanations, no formatting, no quotes.`;

            const result = await model.generateContent(prompt);
            const response = result.response;
            const text = response.text().trim();

            if (!text) throw new Error('Empty response from Gemini');

            return text;
        } catch (error: any) {
            console.error('Gemini API Error details:', error);
            return this.getFallbackReply(authorName, commentText, videoTitle);
        }
    },

    getFallbackReply(authorName: string, commentText: string, videoTitle?: string): string {
        const firstName = authorName.replace(/^@/, '').split(/[ ._]/)[0];
        const lowerText = commentText.toLowerCase();
        const titleContext = videoTitle ? ` regarding "${videoTitle}"` : "";

        // Smarter fallback if API fails
        if (lowerText.includes('where')) {
            return `Hi ${firstName}! They typically live in the specific habitats shown in the video. Thanks for asking!`;
        }

        if (lowerText.includes('how') || lowerText.includes('why') || lowerText.includes('?')) {
            return `Hi ${firstName}, that's a great question about the content. It really comes down to the specific techniques used in the video.`;
        }

        if (lowerText.includes('love') || lowerText.includes('great') || lowerText.includes('awesome') || lowerText.includes('nice')) {
            return `Thank you so much, ${firstName}! I'm glad you enjoyed the video${titleContext}. Your support is appreciated!`;
        }

        return `Thanks for sharing your thoughts, ${firstName}! Glad to have you in the community.`;
    }
};
