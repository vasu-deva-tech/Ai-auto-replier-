const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

export const getAccessToken = () => localStorage.getItem('youtube_access_token');

export const youtubeService = {
    async getChannel() {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/channels?part=snippet,statistics&mine=true`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            console.error('YouTube API Error (Channel):', errorData);
            throw new Error(errorData.error?.message || 'Failed to fetch channel');
        }
        return response.json();
    },

    async getVideos(channelId: string) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/search?part=snippet&channelId=${channelId}&order=date&type=video&maxResults=10`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            console.error('YouTube API Error (Videos):', errorData);
            throw new Error(errorData.error?.message || 'Failed to fetch videos');
        }
        return response.json();
    },

    async getVideoStats(videoIds: string[]) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/videos?part=statistics&id=${videoIds.join(',')}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) throw new Error('Failed to fetch video stats');
        return response.json();
    },

    async getComments(videoId: string) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/commentThreads?part=snippet&videoId=${videoId}&maxResults=20&order=time`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) throw new Error('Failed to fetch comments');
        return response.json();
    },

    async getLatestChannelComments(channelId: string) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/commentThreads?part=snippet&allThreadsRelatedToChannelId=${channelId}&maxResults=20&order=time`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            console.error('YouTube API Error (Channel Comments):', errorData);
            throw new Error(errorData.error?.message || 'Failed to fetch channel comments');
        }
        return response.json();
    },

    async replyToComment(commentId: string, text: string) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/comments?part=snippet`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    snippet: {
                        parentId: commentId,
                        textOriginal: text
                    }
                })
            }
        );

        if (!response.ok) throw new Error('Failed to reply to comment');
        return response.json();
    },

    async getVideoDetails(videoId: string) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        const response = await fetch(
            `${YOUTUBE_API_BASE}/videos?part=snippet,contentDetails&id=${videoId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) throw new Error('Failed to fetch video details');
        return response.json();
    },

    async getCaptions(videoId: string) {
        const token = getAccessToken();
        if (!token) throw new Error('No access token found');

        try {
            // First, get the list of available captions
            const listResponse = await fetch(
                `${YOUTUBE_API_BASE}/captions?part=snippet&videoId=${videoId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json',
                    },
                }
            );

            if (!listResponse.ok) {
                console.warn('Captions not available for this video');
                return null;
            }

            const captionsData = await listResponse.json();

            // Note: Downloading caption content requires additional API calls and might have quota limits
            // For now, we'll return the caption metadata
            return captionsData;
        } catch (error) {
            console.warn('Could not fetch captions:', error);
            return null;
        }
    }
};
