/**
 * Utility to fetch Open Graph image from a URL
 * Uses a free CORS proxy to fetch the HTML and extract the OG image meta tag
 */

interface OGMetadata {
    image: string | null;
    title: string | null;
    description: string | null;
}

// Cache for fetched OG images to avoid repeated requests
const ogImageCache = new Map<string, string | null>();

// Multiple CORS proxies to try in order
const CORS_PROXIES = [
    (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    (url: string) => `https://cors-anywhere.herokuapp.com/${url}`,
    (url: string) => `https://thingproxy.freeboard.io/fetch/${url}`,
];

/**
 * Wrap an image URL with a CORS proxy to bypass blocking
 * @param imageUrl - Original image URL
 * @returns Proxied image URL
 */
export function proxifyImageUrl(imageUrl: string): string {
    if (!imageUrl) return '';

    // Already proxified
    if (imageUrl.includes('allorigins') || imageUrl.includes('cors-anywhere') || imageUrl.includes('thingproxy')) {
        return imageUrl;
    }

    // Use AllOrigins image proxy service (reliable for images)
    return `https://images.weserv.nl/?url=${encodeURIComponent(imageUrl.replace(/^https?:\/\//, ''))}`;
}

/**
 * Debug helper to log available image fields in a data object
 * @param data - The data object to inspect
 * @param title - Optional title for logging
 */
export function debugImageFields(data: any, title?: string): void {
    if (!data) return;

    const availableFields: string[] = [];

    // Check common image field names across all platforms and data sources
    const fieldNames = [
        // Basic image fields
        'image', 'picture', 'img', 'photo', 'imageUrl', 'image_url',
        'image_link', 'picture_url', 'photo_url',

        // Thumbnail variations
        'thumbnail', 'thumbnailUrl', 'thumbnail_url', 'thumb', 'thumb_url',
        'thumbnails', 'small_image', 'large_image',

        // Cover and preview
        'cover', 'coverImage', 'cover_image', 'coverUrl', 'cover_url',
        'preview', 'preview_url', 'previewImage', 'preview_image',

        // Media URLs
        'media', 'media_url', 'media_urls', 'mediaUrl',
        'media_content', 'media_src', 'media_path',

        // Profile and account images
        'profile', 'profileUrl', 'profile_url', 'profileImage', 'profile_image',
        'avatar', 'avatarUrl', 'avatar_url', 'avatarImage',
        'icon', 'iconUrl', 'icon_url',

        // Display and posting URLs
        'displayUrl', 'display_url', 'displayImage',
        'urlToImage', 'url_to_image', 'imageUrl_image',

        // Social media specific
        'ogImage', 'og_image', 'ogImage_url',
        'twitterImage', 'twitter_image', 'twitter_image_url',
        'fbImage', 'fb_image', 'facebook_image',

        // Content specific
        'graphicUrl', 'graphic_url', 'graphic_image',
        'featured_image', 'featured_image_url', 'featureImage',
        'hero_image', 'hero_image_url', 'heroImage',
        'banner', 'bannerUrl', 'banner_url', 'bannerImage',
        'poster', 'posterUrl', 'poster_url', 'posterImage',
        'artwork', 'artworkUrl', 'artwork_url',

        // Video and channel specific
        'channelThumbnail', 'channel_thumbnail', 'channel_image',
        'videoThumbnail', 'video_thumbnail', 'video_thumb',
        'videoPreview', 'video_preview',
        'channelArt', 'channel_art',

        // Profile-specific
        'account_image', 'account_avatar', 'user_image', 'user_avatar',
        'creator_image', 'creator_avatar', 'author_image', 'author_avatar'
    ];

    fieldNames.forEach(field => {
        if (data[field] && typeof data[field] === 'string' && data[field].trim().length > 0) {
            availableFields.push(`${field}: ${data[field].substring(0, 50)}...`);
        }
    });

    // Check nested raw_data
    if (data.raw_data && typeof data.raw_data === 'object') {
        Object.keys(data.raw_data).forEach(key => {
            if ((key.includes('image') || key.includes('media') || key.includes('thumbnail') ||
                key.includes('picture') || key.includes('profile') || key.includes('avatar') ||
                key.includes('cover') || key.includes('poster')) &&
                data.raw_data[key] && typeof data.raw_data[key] === 'string' &&
                data.raw_data[key].trim().length > 0) {
                availableFields.push(`raw_data.${key}: ${data.raw_data[key].substring(0, 50)}...`);
            }
        });
    }

    if (availableFields.length > 0) {
        console.log(`📸 ${title ? title + ' - ' : ''}Available Image/Media Fields:`, availableFields);
        console.log(`🎯 Full object keys:`, Object.keys(data));
    } else {
        console.log(`⚠️ ${title ? title + ' - ' : ''}No image fields found. Available keys:`, Object.keys(data));
    }
}

/**
 * Fetch Open Graph image from a URL
 * @param url - The URL to fetch OG image from
 * @returns Promise<string | null> - The OG image URL or null if not found
 */
export async function fetchOGImage(url: string): Promise<string | null> {
    if (!url) return null;

    // Check cache first
    if (ogImageCache.has(url)) {
        return ogImageCache.get(url) || null;
    }

    try {
        // Use a CORS proxy to fetch the HTML
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;

        const response = await fetch(proxyUrl, {
            method: 'GET',
            headers: {
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            }
        });

        if (!response.ok) {
            ogImageCache.set(url, null);
            return null;
        }

        const html = await response.text();

        // FIRST: Try to extract actual img tags from the HTML (often more reliable than OG tags)
        const images = extractImagesFromHtml(html);
        if (images.length > 0) {
            // Filter out logos, icons, and small images (usually less than 100x100)
            // Prefer larger images that are likely the main content
            const mainImages = images.filter(img => {
                // Exclude common background/logo/icon URLs
                if (img.includes('logo') || img.includes('icon') || img.includes('avatar') ||
                    img.includes('profile') || img.includes('spinner') || img.includes('loading')) {
                    return false;
                }
                return true;
            });

            if (mainImages.length > 0) {
                const imageUrl = mainImages[0]; // Get first non-logo image
                // Proxify to ensure it loads without CORS issues
                const proxifiedUrl = proxifyImageUrl(imageUrl);
                ogImageCache.set(url, proxifiedUrl);
                console.log('📸 Found image from HTML:', proxifiedUrl.substring(0, 80));
                return proxifiedUrl;
            }
        }

        // SECOND: Try OG image meta tag
        const ogImageMatch = html.match(/<meta\s+property=['"]og:image['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+property=['"]og:image['\"]/i);

        if (ogImageMatch && ogImageMatch[1]) {
            const imageUrl = ogImageMatch[1];
            // Ensure it's an absolute URL
            const absoluteUrl = imageUrl.startsWith('http') ? imageUrl : new URL(imageUrl, url).toString();
            // Proxify to ensure it loads without CORS issues
            const proxifiedUrl = proxifyImageUrl(absoluteUrl);
            ogImageCache.set(url, proxifiedUrl);
            console.log('📸 Found OG image:', proxifiedUrl.substring(0, 80));
            return proxifiedUrl;
        }

        // THIRD: Try twitter:image as fallback
        const twitterMatch = html.match(/<meta\s+name=['"]twitter:image['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+name=['"]twitter:image['\"]/i);

        if (twitterMatch && twitterMatch[1]) {
            const imageUrl = twitterMatch[1];
            const absoluteUrl = imageUrl.startsWith('http') ? imageUrl : new URL(imageUrl, url).toString();
            // Proxify to ensure it loads without CORS issues
            const proxifiedUrl = proxifyImageUrl(absoluteUrl);
            ogImageCache.set(url, proxifiedUrl);
            console.log('📸 Found Twitter image:', proxifiedUrl.substring(0, 80));
            return proxifiedUrl;
        }

        ogImageCache.set(url, null);
        return null;
    } catch (error) {
        console.error(`Failed to fetch image from ${url}:`, error);
        ogImageCache.set(url, null);
        return null;
    }
}

/**
 * Fetch complete OG metadata from a URL
 * @param url - The URL to fetch metadata from
 * @returns Promise<OGMetadata> - Object containing OG image, title, and description
 */
export async function fetchOGMetadata(url: string): Promise<OGMetadata> {
    if (!url) {
        return { image: null, title: null, description: null };
    }

    try {
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;

        const response = await fetch(proxyUrl, {
            method: 'GET',
            headers: {
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            }
        });

        if (!response.ok) {
            return { image: null, title: null, description: null };
        }

        const html = await response.text();

        // Extract OG image
        const ogImageMatch = html.match(/<meta\s+property=['"]og:image['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+property=['"]og:image['\"]/i);
        const image = ogImageMatch && ogImageMatch[1] ?
            (ogImageMatch[1].startsWith('http') ? ogImageMatch[1] : new URL(ogImageMatch[1], url).toString()) : null;

        // Extract OG title
        const ogTitleMatch = html.match(/<meta\s+property=['"]og:title['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+property=['"]og:title['\"]/i);
        const title = ogTitleMatch && ogTitleMatch[1] ? ogTitleMatch[1] : null;

        // Extract OG description
        const ogDescMatch = html.match(/<meta\s+property=['"]og:description['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+property=['"]og:description['\"]/i);
        const description = ogDescMatch && ogDescMatch[1] ? ogDescMatch[1] : null;

        return { image, title, description };
    } catch (error) {
        console.error(`Failed to fetch OG metadata from ${url}:`, error);
        return { image: null, title: null, description: null };
    }
}

/**
 * Clear the OG image cache
 */
export function clearOGImageCache(): void {
    ogImageCache.clear();
}

/**
 * Extract image URLs from HTML content
 * @param html - HTML content to parse
 * @returns Array of image URLs found
 */
export function extractImagesFromHtml(html: string): string[] {
    if (!html) return [];

    const images: string[] = [];
    const seenUrls = new Set<string>();

    // Extract img src attributes
    const imgRegex = /<img[^>]+src=['"]([^'"]+)['"]/gi;
    let match;
    while ((match = imgRegex.exec(html)) !== null) {
        if (match[1]) {
            let url = match[1].trim();
            // Convert protocol-relative URLs
            if (url.startsWith('//')) {
                url = 'https:' + url;
            }
            // Only include valid URLs and avoid duplicates
            if ((url.startsWith('http') || url.startsWith('//')) && !seenUrls.has(url)) {
                // Filter out common UI elements
                if (!isLikelyUiElement(url)) {
                    images.push(url);
                    seenUrls.add(url);
                }
            }
        }
    }

    // Extract srcset for responsive/high-quality images (these are often content images)
    const srcsetRegex = /<img[^>]+srcset=['"]([^'"]+)['"]/gi;
    while ((match = srcsetRegex.exec(html)) !== null) {
        if (match[1]) {
            // Parse srcset: "url1 1x, url2 2x, url3 3x" format
            const srcsetEntries = match[1].split(',').map(entry => entry.trim());
            // Prefer higher resolution (2x, 3x) or the last one
            let selectedUrl = srcsetEntries[srcsetEntries.length - 1].split(/\s+/)[0];

            // Check for 2x variant specifically (better quality)
            const twoXEntry = srcsetEntries.find(entry => entry.includes('2x'));
            if (twoXEntry) {
                selectedUrl = twoXEntry.split(/\s+/)[0];
            }

            if (selectedUrl && !seenUrls.has(selectedUrl)) {
                if ((selectedUrl.startsWith('http') || selectedUrl.startsWith('//')) && !isLikelyUiElement(selectedUrl)) {
                    images.push(selectedUrl);
                    seenUrls.add(selectedUrl);
                }
            }
        }
    }

    // Extract background images
    const bgRegex = /background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/gi;
    while ((match = bgRegex.exec(html)) !== null) {
        if (match[1] && !seenUrls.has(match[1])) {
            if ((match[1].startsWith('http') || match[1].startsWith('//')) && !isLikelyUiElement(match[1])) {
                images.push(match[1]);
                seenUrls.add(match[1]);
            }
        }
    }

    // Extract picture sources
    const picRegex = /<source[^>]+srcset=['"]([^'"]+)['"]/gi;
    while ((match = picRegex.exec(html)) !== null) {
        if (match[1]) {
            const urls = match[1].split(',').map(url => url.trim().split(' ')[0]);
            urls.forEach(url => {
                if ((url.startsWith('http') || url.startsWith('//')) && !seenUrls.has(url) && !isLikelyUiElement(url)) {
                    images.push(url);
                    seenUrls.add(url);
                }
            });
        }
    }

    console.log(`🖼️  Extracted ${images.length} content images from HTML`);
    return images;
}

/**
 * Heuristic to detect if a URL is likely a UI element (logo, icon, etc) rather than content
 */
function isLikelyUiElement(url: string): boolean {
    const lowercaseUrl = url.toLowerCase();

    // Size indicators
    if (lowercaseUrl.includes('1x1') || lowercaseUrl.includes('2x2') || lowercaseUrl.includes('transparent')) {
        return true;
    }

    // Common UI element strings
    const uiPatterns = [
        'logo', 'icon', 'avatar', 'profile', 'nav', 'menu', 'button', 'badge',
        'watermark', 'stamp', 'banner-ad', '/ads/', 'advertisement',
        'spacer', 'pixel', 'beacon', 'tracker',
        'facebook.com/images', 'youtube.com/images', 'instagram.com/images',
        'static.', 'cdn.', 'assets.',
        'default-', 'placeholder',
    ];

    return uiPatterns.some(pattern => lowercaseUrl.includes(pattern));
}

/**
 * Extract image URLs from plain text or JSON string
 * @param text - Text content to search
 * @returns First valid image URL found
 */
export function extractImageUrlFromText(text: string): string | null {
    if (!text) return null;

    // Match HTTP(S) URLs that likely contain images
    const urlRegex = /(https?:\/\/[^\s"<>]+\.(?:jpg|jpeg|png|gif|webp|svg)(?:\?[^\s"<>]*)?)/gi;
    const match = text.match(urlRegex);

    if (match && match[0]) {
        return match[0];
    }

    // Try to find CDN URLs even without extension
    const cdnRegex = /(https?:\/\/(?:cdn|img|image|images|assets|media|static|s\d+)[\w\-\.]*\/[^\s"<>]+)/gi;
    const cdnMatch = text.match(cdnRegex);

    if (cdnMatch && cdnMatch[0]) {
        return cdnMatch[0];
    }

    return null;
}

/**
 * Extract image from video metadata (for video posts)
 * @param data - Data object potentially containing video data
 * @returns Video thumbnail URL or null
 */
export function extractVideoThumbnail(data: any): string | null {
    if (!data) return null;

    const url = data.url || '';

    // YouTube
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const videoId = url.match(/(?:v=|\/embed\/|\/watch\?v=|\/v\/|\/youtu\.be\/|\/watch\?.*v=)([^#&?]*)/)?.[1];
        if (videoId) {
            return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`; // High quality thumbnail
        }
    }

    // TikTok
    if (url.includes('tiktok.com') || url.includes('vm.tiktok.com') || url.includes('vt.tiktok.com')) {
        const videoId = url.match(/\/video\/(\d+)/)?.[1];
        if (videoId) {
            // TikTok doesn't provide direct thumbnail, but we can try to fetch the post page
            return null; // Will fallback to OG image fetching
        }
    }

    // Instagram Reel/Video
    if (url.includes('instagram.com') && (url.includes('/reel/') || url.includes('/stories/'))) {
        return null; // Will fallback to og:image
    }

    // Facebook Video
    if (url.includes('facebook.com') && url.includes('/video/')) {
        return null; // Will fallback to og:image
    }

    // Vimeo
    if (url.includes('vimeo.com')) {
        const videoId = url.match(/vimeo\.com\/(\d+)/)?.[1];
        if (videoId) {
            return `https://vimeo.com/api/v2/video/${videoId}.json`; // This would need additional parsing
        }
    }

    // Check for video_thumbnail field in data object
    if (data.video_thumbnail || data.videoThumbnail || data.thumbnail) {
        const thumb = data.video_thumbnail || data.videoThumbnail || data.thumbnail;
        if (typeof thumb === 'string' && (thumb.startsWith('http') || thumb.startsWith('//'))) {
            return thumb;
        }
    }

    return null;
}

/**
 * Extract image from platform-specific URLs
 * Handles YouTube, Instagram, TikTok, Facebook, Twitter, LinkedIn, etc.
 */
export function extractImageFromPlatformUrl(url: string): string | null {
    if (!url) return null;

    console.log('🔗 Extracting platform image from:', url.substring(0, 80));

    // YouTube - return thumbnail URL directly
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const videoId = url.match(/(?:v=|\/embed\/|\/watch\?v=|\/v\/|\/youtu\.be\/|\/watch\?.*v=)([^#&?]*)/)?.[1];
        if (videoId) {
            const thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
            console.log('🎥 YouTube thumbnail:', thumbnail);
            return thumbnail;
        }
    }

    // Instagram Post
    if (url.includes('instagram.com/p/')) {
        const postId = url.match(/\/p\/([^/?]*)/)?.[1];
        if (postId) {
            const imgUrl = `https://www.instagram.com/p/${postId}/media/?size=l`;
            console.log('📸 Instagram media URL:', imgUrl);
            return imgUrl;
        }
    }

    // Instagram Reel
    if (url.includes('instagram.com/reel/')) {
        const reelId = url.match(/\/reel\/([^/?]*)/)?.[1];
        if (reelId) {
            const imgUrl = `https://www.instagram.com/reel/${reelId}/media/?size=l`;
            console.log('🎬 Instagram Reel media URL:', imgUrl);
            return imgUrl;
        }
    }

    // TikTok Video
    if (url.includes('tiktok.com') || url.includes('vm.tiktok.com') || url.includes('vt.tiktok.com')) {
        // TikTok doesn't provide direct thumbnail URLs, will use proxy method
        console.log('🎵 TikTok - using proxy method');
        return null;
    }

    // Facebook Post/Video
    if (url.includes('facebook.com/')) {
        // Facebook uses og:image, will be fetched via proxy
        console.log('📘 Facebook - using proxy method');
        return null;
    }

    // Twitter/X Post
    if (url.includes('twitter.com') || url.includes('x.com/')) {
        // Twitter/X uses og:image, will be fetched via proxy
        console.log('𝕏 Twitter/X - using proxy method');
        return null;
    }

    // LinkedIn Post
    if (url.includes('linkedin.com/')) {
        console.log('💼 LinkedIn - using proxy method');
        return null;
    }

    // Reddit Post
    if (url.includes('reddit.com/')) {
        console.log('🔴 Reddit - using proxy method');
        return null;
    }

    console.log('⚠️ No direct extraction method found for platform');
    return null;
}

/**
 * Fetch image from Instagram post - prioritizes og:image then img tags
 * @param url - Instagram post URL
 * @returns Promise<string | null> - Image URL
 */
export async function fetchInstagramImage(url: string): Promise<string | null> {
    try {
        console.log('📸 [Instagram] Fetching from:', url.substring(0, 60));
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        const html = await response.text();

        // First: Try og:image (most reliable - returns the post image directly)
        const ogImageMatch = html.match(/<meta\s+property=['"]og:image['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+property=['"]og:image['\"]/i);
        if (ogImageMatch && ogImageMatch[1]) {
            const imageUrl = ogImageMatch[1];
            console.log('📸 [Instagram] Found og:image');
            return proxifyImageUrl(imageUrl);
        }

        // Second: Extract from HTML img tags with intelligent filtering
        const images = extractImagesFromHtml(html);
        console.log('📸 [Instagram] Found', images.length, 'content images in HTML');

        if (images.length > 0) {
            // Priority 1: Instagram CDN images (scontent or cdninstagram)
            const instagramCdnImages = images.filter(img =>
                img.includes('cdninstagram') ||
                (img.includes('scontent') && img.includes('instagram'))
            );

            if (instagramCdnImages.length > 0) {
                console.log('📸 [Instagram] Using Instagram CDN image');
                return proxifyImageUrl(instagramCdnImages[0]);
            }

            // Priority 2: Scontent images (alternative CDN)
            const scontentImages = images.filter(img =>
                img.includes('scontent') && !img.includes('profile') && !img.includes('avatar')
            );

            if (scontentImages.length > 0) {
                console.log('📸 [Instagram] Using scontent image');
                return proxifyImageUrl(scontentImages[0]);
            }

            // Priority 3: Any image that's not a profile/avatar
            const mainImages = images.filter(img =>
                !img.includes('profile') &&
                !img.includes('avatar') &&
                !img.includes('icon') &&
                !img.includes('logo')
            );

            if (mainImages.length > 0) {
                console.log('📸 [Instagram] Using main content image');
                return proxifyImageUrl(mainImages[0]);
            }

            // Fallback: Use first available image
            if (images.length > 0) {
                console.log('📸 [Instagram] Using first available image');
                return proxifyImageUrl(images[0]);
            }
        }

        console.warn('⚠️ [Instagram] No image found');
        return null;
    } catch (error) {
        console.error('❌ [Instagram] Error fetching image:', error);
        return null;
    }
}

/**
 * Fetch image from Facebook post - optimized for getting post images
 * @param url - Facebook post URL
 * @returns Promise<string | null> - Image URL
 */
export async function fetchFacebookImage(url: string): Promise<string | null> {
    try {
        console.log('📸 [Facebook] Fetching from:', url.substring(0, 60));
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        const html = await response.text();

        // First: og:image (Facebook uses this for post preview)
        const ogImageMatch = html.match(/<meta\s+property=['"]og:image['\"]\s+content=['"]([^'"]+)['"]/i) ||
            html.match(/<meta\s+content=['"]([^'"]+)['"]\s+property=['"]og:image['\"]/i);
        if (ogImageMatch && ogImageMatch[1]) {
            const imageUrl = ogImageMatch[1];
            console.log('📸 [Facebook] Found og:image');
            return proxifyImageUrl(imageUrl);
        }

        // Second: Extract from img tags in HTML
        const images = extractImagesFromHtml(html);
        console.log('📸 [Facebook] Found', images.length, 'content images in HTML');

        if (images.length > 0) {
            // Priority 1: Facebook CDN images (scontent or fbcdn.net)
            const fbCdnImages = images.filter(img =>
                (img.includes('scontent') || img.includes('fbcdn.net')) &&
                !img.includes('profile') && !img.includes('avatar') &&
                !img.includes('logo') && !img.includes('icon') &&
                !img.includes('staticxx')
            );

            if (fbCdnImages.length > 0) {
                console.log('📸 [Facebook] Using Facebook CDN image');
                return proxifyImageUrl(fbCdnImages[0]);
            }

            // Priority 2: Main content images
            const contentImages = images.filter(img =>
                !img.includes('profile') && !img.includes('avatar') &&
                !img.includes('logo') && !img.includes('icon') &&
                !img.includes('static') && !img.includes('navigation')
            );

            if (contentImages.length > 0) {
                console.log('📸 [Facebook] Using main content image from HTML');
                return proxifyImageUrl(contentImages[0]);
            }

            // Fallback: Use first available image
            if (images.length > 0) {
                console.log('📸 [Facebook] Using fallback image');
                return proxifyImageUrl(images[0]);
            }
        }

        console.warn('⚠️ [Facebook] No image found');
        return null;
    } catch (error) {
        console.error('❌ [Facebook] Error fetching image:', error);
        return null;
    }
}

/**
 * Smart fetch that uses platform-specific strategies to scrape images from source URLs
 * @param url - Post URL to scrape
 * @returns Promise<string | null> - Scraped and proxified image URL
 */
export async function fetchImageFromSourceUrl(url: string): Promise<string | null> {
    if (!url) {
        console.log('❌ No URL provided');
        return null;
    }

    console.log('🔍 Scraping image from source URL');

    // Check cache
    if (ogImageCache.has(url)) {
        const cached = ogImageCache.get(url);
        console.log('💾 Using cached image:', cached?.substring(0, 60));
        return cached || null;
    }

    let imageUrl: string | null = null;

    // Platform-specific strategies
    if (url.includes('instagram.com')) {
        console.log('📱 Detected Instagram URL');
        imageUrl = await fetchInstagramImage(url);
    } else if (url.includes('facebook.com')) {
        console.log('📱 Detected Facebook URL');
        imageUrl = await fetchFacebookImage(url);
    } else if (url.includes('youtube.com') || url.includes('youtu.be')) {
        console.log('📱 Detected YouTube URL');
        // Extract video ID and generate thumbnail
        const videoId = url.match(/(?:v=|\/embed\/|\/watch\?v=|\/v\/|\/youtu\.be\/|\/watch\?.*v=)([^#&?]*)/)?.[1];
        if (videoId) {
            imageUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
            console.log('📸 Generated YouTube thumbnail');
        }
    } else if (url.includes('twitter.com') || url.includes('x.com')) {
        console.log('📱 Detected Twitter/X URL');
        imageUrl = await fetchOGImage(url);
    } else {
        console.log('📱 Using generic image extraction');
        imageUrl = await fetchOGImage(url);
    }

    if (imageUrl) {
        console.log('✅ Successfully scraped image from source');
        ogImageCache.set(url, imageUrl);
    } else {
        console.log('❌ No image scraped from source');
        ogImageCache.set(url, null);
    }

    return imageUrl;
}
export function extractBestImage(data: any): string | null {
    if (!data || typeof data !== 'object') return null;

    console.log('🔎 Starting aggressive image extraction from record');

    // Strategy 1: Scan ALL object keys for image URLs (most aggressive)
    // PASS 1: Look for .jpg/.jpeg
    console.log('📍 Strategy 1 - PASS 1 (JPG/JPEG)...');
    for (const [key, value] of Object.entries(data)) {
        if (typeof value === 'string' && value.trim().length > 0) {
            const trimmed = value.trim();
            const lowerValue = trimmed.toLowerCase();

            if ((trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('//')) &&
                (lowerValue.includes('.jpg') || lowerValue.includes('.jpeg'))) {
                console.log(`✅ [Strategy 1] Found JPG/JPEG in key "${key}":`, trimmed.substring(0, 80));
                return proxifyImageUrl(trimmed);
            }
        }
    }

    // PASS 2: Look for any image format
    console.log('📍 Strategy 1 - PASS 2 (Any format)...');
    for (const [key, value] of Object.entries(data)) {
        if (typeof value === 'string' && value.trim().length > 0) {
            const trimmed = value.trim();
            const lowerValue = trimmed.toLowerCase();

            if ((trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('//')) &&
                (lowerValue.includes('image') || lowerValue.includes('media') || lowerValue.includes('photo') ||
                    lowerValue.includes('picture') || lowerValue.includes('thumbnail') || lowerValue.includes('img') ||
                    lowerValue.includes('.png') || lowerValue.includes('.gif') || lowerValue.includes('.webp') ||
                    lowerValue.includes('.svg') || lowerValue.includes('cloudinary') || lowerValue.includes('imgur') ||
                    lowerValue.includes('fbcdn') || lowerValue.includes('instagram') || lowerValue.includes('youtube') ||
                    lowerValue.includes('twimg') || lowerValue.includes('pbs.') || lowerValue.includes('scontent') ||
                    lowerValue.includes('cdninstagram'))) {
                console.log(`✅ [Strategy 1] Found image in key "${key}":`, trimmed.substring(0, 80));
                return proxifyImageUrl(trimmed);
            }
        }
    }

    // Strategy 2: Direct image fields in order of priority
    console.log('📍 Strategy 2 - Direct image fields...');
    const directFields = [
        data.image_url, data.imageUrl, data.image,
        data.thumbnail_url, data.thumbnailUrl, data.thumbnail,
        data.picture_url, data.pictureUrl, data.picture,
        data.media_url, data.mediaUrl,
        data.featured_image_url, data.featured_image,
        data.display_url, data.displayUrl,
        data.post_image, data.postImage,
    ];

    // PASS 1: JPG
    for (const field of directFields) {
        if (field && typeof field === 'string' && field.startsWith('http')) {
            if (field.toLowerCase().includes('.jpg') || field.toLowerCase().includes('.jpeg')) {
                return proxifyImageUrl(field);
            }
        }
    }
    // PASS 2: Fallback
    for (const field of directFields) {
        if (field && typeof field === 'string' && field.startsWith('http')) {
            return proxifyImageUrl(field);
        }
    }

    // Strategy 3: Check nested raw_data
    console.log('📍 Strategy 3 - Nested raw_data...');
    if (data.raw_data && typeof data.raw_data === 'object') {
        const nestedFields = [
            data.raw_data.image_url, data.raw_data.media_url,
            data.raw_data.thumbnail_url, data.raw_data.media_url_https,
            data.raw_data.image, data.raw_data.picture_url,
        ];

        // PASS 1: JPG
        for (const field of nestedFields) {
            if (field && typeof field === 'string' && field.startsWith('http')) {
                if (field.toLowerCase().includes('.jpg') || field.toLowerCase().includes('.jpeg')) {
                    return proxifyImageUrl(field);
                }
            }
        }
        // PASS 2: Fallback
        for (const field of nestedFields) {
            if (field && typeof field === 'string' && field.startsWith('http')) {
                return proxifyImageUrl(field);
            }
        }

        // Scan all keys in raw_data (Pass 1: JPG)
        for (const [key, value] of Object.entries(data.raw_data)) {
            if (typeof value === 'string' && value.trim().length > 0) {
                const trimmed = value.trim();
                const lowerValue = trimmed.toLowerCase();
                if (trimmed.startsWith('http') && (lowerValue.includes('.jpg') || lowerValue.includes('.jpeg'))) {
                    return proxifyImageUrl(trimmed);
                }
            }
        }
        // Scan all keys in raw_data (Pass 2: any)
        for (const [key, value] of Object.entries(data.raw_data)) {
            if (typeof value === 'string' && value.trim().length > 0) {
                const trimmed = value.trim();
                const lowerValue = trimmed.toLowerCase();
                if (trimmed.startsWith('http') && (key.includes('image') || key.includes('media') ||
                    key.includes('photo') || key.includes('picture') || key.includes('thumbnail') ||
                    key.includes('img') || lowerValue.includes('.png'))) {
                    return proxifyImageUrl(trimmed);
                }
            }
        }
    }

    // Strategy 4: Extract from HTML content
    console.log('📍 Strategy 4 - HTML content...');
    const htmlContent = data.html_content || data.htmlContent || data.html;
    if (htmlContent) {
        const images = extractImagesFromHtml(htmlContent);
        if (images.length > 0) {
            const filtered = images.filter(img =>
                !img.includes('logo') && !img.includes('icon') && !img.includes('avatar')
            );
            const candidates = filtered.length > 0 ? filtered : images;
            // Prioritize JPG
            const jpg = candidates.find(img => img.toLowerCase().includes('.jpg') || img.toLowerCase().includes('.jpeg'));
            return proxifyImageUrl(jpg || candidates[0]);
        }
    }

    // Strategy 5: Extract from post text
    console.log('📍 Strategy 5 - Post text...');
    const contentField = data.content || data.description || data.caption || data.text || data.body;
    if (contentField && typeof contentField === 'string') {
        const extractedUrl = extractImageUrlFromText(contentField);
        if (extractedUrl) {
            return proxifyImageUrl(extractedUrl);
        }
    }

    // Strategy 6: Video thumbnails
    console.log('📍 Strategy 6 - Video thumbnails...');
    const videoThumb = extractVideoThumbnail(data);
    if (videoThumb) {
        return proxifyImageUrl(videoThumb);
    }

    console.log('❌ No image URL found in record');
    return null;
}
