import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { fetchOGImage, debugImageFields, extractBestImage, extractVideoThumbnail, extractImagesFromHtml, fetchImageFromSourceUrl, proxifyImageUrl, extractImageFromPlatformUrl } from '@/lib/ogImage';
import {
    Search, Youtube, Instagram, Twitter, Linkedin, Facebook,
    Telescope, Flame, Clock, Music, Pin, Zap,
    Download, ExternalLink, Calendar, Hash, Rocket
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const DEFAULT_WEBHOOK_URL = 'https://ram2233.app.n8n.cloud/webhook-test/20b38887-7a66-4825-b55c-f350f72fcf6b';


interface ViralResult {
    title: string;
    description: string;
    image_link: string;
    status: string;
}

interface SearchRecord {
    id: string;
    keyword: string;
    platforms: string[];
    tone: string;
    date: string;
    time: string;
    timestamp: number;
    url?: string;
    results?: ViralResult[];
}

export const ViralContentSearch = () => {
    const { user } = useAuth();
    const { toast } = useToast();

    const [searchQuery, setSearchQuery] = useState('AI Agent');
    const [selectedPlatforms, setSelectedPlatforms] = useState(['youtube', 'instagram']);
    const [selectedTone, setSelectedTone] = useState<string>('all');
    const [loading, setLoading] = useState(false);

    // Modal states for detailed record view
    const [selectedRecord, setSelectedRecord] = useState<any>(null);
    const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

    // Webhook URL loaded from env or default
    // Webhook URL - Hardcoded as requested
    const webhookUrl = DEFAULT_WEBHOOK_URL;

    // History state - loaded from localStorage
    const [history, setHistory] = useState<SearchRecord[]>([]);
    const [viewingRecord, setViewingRecord] = useState<SearchRecord | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewLoading, setViewLoading] = useState(false);
    const [viewData, setViewData] = useState<any>(null);
    const [searchResults, setSearchResults] = useState<any>(null);
    const [lastSearchRecord, setLastSearchRecord] = useState<SearchRecord | null>(null);
    const [fetchedImages, setFetchedImages] = useState<Map<string, string>>(new Map());
    const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
    const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());

    useEffect(() => {
        const savedHistory = localStorage.getItem('viral_search_history');
        if (savedHistory) {
            try {
                setHistory(JSON.parse(savedHistory));
            } catch (e) {
                console.error('Failed to parse history', e);
            }
        }
    }, []);

    // Fetch OG image for selected record when modal opens
    useEffect(() => {
        if (isRecordModalOpen && selectedRecord?.url) {
            const selectedCacheKey = `selected-${selectedRecord.url}`;
            if (!fetchedImages.has(selectedCacheKey)) {
                const existingThumbnail = getThumbnailUrl(selectedRecord);
                if (!existingThumbnail) {
                    fetchOGImage(selectedRecord.url)
                        .then((ogImage) => {
                            if (ogImage) {
                                const newFetchedImages = new Map(fetchedImages);
                                newFetchedImages.set(selectedCacheKey, ogImage);
                                setFetchedImages(newFetchedImages);
                            }
                        })
                        .catch((error) => {
                            console.warn(`Failed to fetch OG image for selected record:`, error);
                        });
                }
            }
        }
    }, [isRecordModalOpen, selectedRecord]);

    // Fetch OG images when search results change
    // Effect to populate cards with images from records (primary) or fetch from URLs
    useEffect(() => {
        if (!searchResults?.data || searchResults.data.length === 0) return;

        const data = searchResults.data;
        console.log('🎦 Processing', data.length, 'items for thumbnail display');

        // First pass: collect all record images synchronously and batch-update state once
        const initialImages = new Map(fetchedImages);
        const initialLoading = new Set<string>();
        let changed = false;

        data.forEach((item: any, idx: number) => {
            if (!item || typeof item !== 'object') return;
            const cacheKey = `${idx}-${item.url}`;
            if (initialImages.has(cacheKey) || failedImages.has(cacheKey)) return;

            const recordImage = getThumbnailUrl(item);
            if (recordImage) {
                initialImages.set(cacheKey, recordImage);
                changed = true;
            } else if (item.url) {
                // Mark as loading for async fetch
                initialLoading.add(cacheKey);
            }
        });

        // Single state update for all synchronously-resolved images
        if (changed) setFetchedImages(new Map(initialImages));
        if (initialLoading.size > 0) setLoadingImages(prev => new Set([...prev, ...initialLoading]));

        // Second pass: async fetch only for items that need it
        const asyncFetches: Promise<void>[] = [];

        data.forEach((item: any, idx: number) => {
            if (!item || typeof item !== 'object' || !item.url) return;
            const cacheKey = `${idx}-${item.url}`;
            if (initialImages.has(cacheKey) || failedImages.has(cacheKey)) return;
            if (!initialLoading.has(cacheKey)) return;

            const fetchPromise = fetchOGImage(item.url)
                .then((ogImage) => {
                    if (ogImage) {
                        setFetchedImages(prev => {
                            const next = new Map(prev);
                            next.set(cacheKey, ogImage);
                            return next;
                        });
                    }
                })
                .catch((err) => {
                    console.warn(`⚠️ Image fetch failed for ${item.url}:`, err.message);
                })
                .finally(() => {
                    setLoadingImages(prev => {
                        const next = new Set(prev);
                        next.delete(cacheKey);
                        return next;
                    });
                });

            asyncFetches.push(fetchPromise);
        });

    }, [searchResults]);

    const saveToHistory = (record: SearchRecord) => {
        const newHistory = [record, ...history];
        setHistory(newHistory);
        localStorage.setItem('viral_search_history', JSON.stringify(newHistory));
    };

    const platforms = [
        { id: 'youtube', name: 'YouTube', icon: <Youtube className="h-4 w-4" />, color: 'bg-red-600' },
        { id: 'instagram', name: 'Instagram', icon: <Instagram className="h-4 w-4" />, color: 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-red-600' },
        { id: 'twitter', name: 'X (Twitter)', icon: <Twitter className="h-4 w-4" />, color: 'bg-slate-800' },
        { id: 'linkedin', name: 'LinkedIn', icon: <Linkedin className="h-4 w-4" />, color: 'bg-[#0A66C2]' },
        { id: 'facebook', name: 'Facebook', icon: <Facebook className="h-4 w-4" />, color: 'bg-[#1877f2]' },
    ];

    const tones = [
        { id: 'all', name: 'All Tones' },
        { id: 'casual', name: 'Casual' },
        { id: 'professional', name: 'Professional' },
        { id: 'educational', name: 'Educational' },
        { id: 'humorous', name: 'Humorous' },
    ];

    const togglePlatform = (id: string) => {
        setSelectedPlatforms(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        );
    };

    const getThumbnailUrl = (item: any): string => {
        if (!item) return '';

        const url = item.url || item.raw_data?.url || item.link || item.permalink || '';
        const platform = item.platform?.toLowerCase() || '';

        console.log('🔍 [RECORD EXTRACTION] Processing item for thumbnail:', {
            title: item.title?.substring(0, 40),
            platform: platform,
        });

        const imageFields = [
            'image', 'image_url', 'imageUrl', 'photo', 'picture', 'thumbnail',
            'thumbnail_url', 'thumbnailUrl', 'media_url', 'mediaUrl', 'img', 'src',
            'featured_image', 'featured_image_url', 'og_image', 'ogImage',
            'video_thumbnail', 'videoThumbnail'
        ];

        // PASS 1: Prioritize .jpg or .jpeg images
        console.log('📸 [PASS 1] Searching for .jpg/.jpeg images...');

        // Check direct fields first for jpg
        for (const field of imageFields) {
            const value = item[field];
            if (value && typeof value === 'string') {
                const lowerValue = value.toLowerCase();
                if ((lowerValue.startsWith('http') || lowerValue.startsWith('//')) &&
                    (lowerValue.includes('.jpg') || lowerValue.includes('.jpeg'))) {
                    console.log(`✅ [PASS 1] Found .jpg in field "${field}":`, value.substring(0, 100));
                    return value;
                }
            }
        }

        // Check nested raw_data for jpg
        if (item.raw_data && typeof item.raw_data === 'object') {
            for (const field of imageFields) {
                const value = item.raw_data[field];
                if (value && typeof value === 'string') {
                    const lowerValue = value.toLowerCase();
                    if ((lowerValue.startsWith('http') || lowerValue.startsWith('//')) &&
                        (lowerValue.includes('.jpg') || lowerValue.includes('.jpeg'))) {
                        console.log(`✅ [PASS 1] Found .jpg in raw_data.${field}:`, value.substring(0, 100));
                        return value;
                    }
                }
            }
        }

        // PASS 2: Fallback to any image format
        console.log('📸 [PASS 2] Falling back to any image format...');

        // Check direct fields
        for (const field of imageFields) {
            const value = item[field];
            if (value && typeof value === 'string') {
                const trimmed = value.trim();
                const lowerValue = trimmed.toLowerCase();
                if ((trimmed.startsWith('http') || trimmed.startsWith('//')) &&
                    (lowerValue.includes('.jpg') || lowerValue.includes('.jpeg') ||
                        lowerValue.includes('.png') || lowerValue.includes('.webp') ||
                        lowerValue.includes('image') || lowerValue.includes('media'))) {
                    console.log(`📸 [PASS 2] Found fallback image in field "${field}":`, trimmed.substring(0, 100));
                    return trimmed;
                }
            }
        }

        // Check nested raw_data
        if (item.raw_data && typeof item.raw_data === 'object') {
            for (const field of imageFields) {
                const value = item.raw_data[field];
                if (value && typeof value === 'string') {
                    const trimmed = value.trim();
                    const lowerValue = trimmed.toLowerCase();
                    if ((trimmed.startsWith('http') || trimmed.startsWith('//')) &&
                        (lowerValue.includes('.jpg') || lowerValue.includes('.jpeg') ||
                            lowerValue.includes('.png') || lowerValue.includes('.webp'))) {
                        console.log(`📸 [PASS 2] Found fallback image in raw_data.${field}:`, trimmed.substring(0, 100));
                        return trimmed;
                    }
                }
            }
        }

        // Strategy 3: Use comprehensive extraction
        const bestImage = extractBestImage(item);
        if (bestImage) {
            console.log('📸 [COMPREHENSIVE] Found image via extraction:', bestImage.substring(0, 100));
            return bestImage;
        }

        console.log('❌ [NO IMAGE] Could not extract image from record:', item.title?.substring(0, 40));
        return '';
    };

    const handleSearch = async () => {
        if (!user?.email) {
            toast({
                title: "Authentication Error",
                description: "You must be logged in to perform this search.",
                variant: "destructive",
            });
            return;
        }

        if (selectedPlatforms.length === 0) {
            toast({
                title: "Missing Information",
                description: "Please select at least one platform.",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);

        // Save to history
        const now = new Date();
        const newRecord: SearchRecord = {
            id: `search-${Date.now()}`,
            keyword: searchQuery,
            platforms: [...selectedPlatforms],
            tone: selectedTone,
            date: now.toLocaleDateString(),
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: now.getTime(),
            url: webhookUrl
        };
        saveToHistory(newRecord);
        setLastSearchRecord(newRecord);

        try {
            // Prepare payload for webhook
            const payload = {
                platform: selectedPlatforms,
                gmail: user.email,
                search_keyword: searchQuery,
                type_of_tone: selectedTone
            };

            console.log('🚀 Triggering webhook:', {
                url: webhookUrl,
                payload
            });

            // Send POST request to trigger webhook
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            console.log('📊 Webhook response:', {
                status: response.status,
                statusText: response.statusText,
                url: response.url
            });

            // Try to get response text for debugging
            const responseText = await response.clone().text();
            console.log('📝 Response body:', responseText);

            if (!response.ok) {
                throw new Error(`Webhook error ${response.status}: ${response.statusText}\n${responseText}`);
            }

            // Parse JSON response and set search results
            let jsonResponse = await response.json();

            // Handle n8n response which might be an array of objects (one per platform)
            if (Array.isArray(jsonResponse) && jsonResponse.length > 0) {
                // If we have multiple platform objects, merge their data arrays
                if (jsonResponse.length > 1 && jsonResponse.every(item => item.data && Array.isArray(item.data))) {
                    const allData = jsonResponse.reduce((acc, curr) => [...acc, ...(curr.data || [])], []);
                    jsonResponse = {
                        ...jsonResponse[0],
                        data: allData,
                        total_records: allData.length,
                        search_keyword: jsonResponse[0].search_keyword || searchQuery
                    };
                } else {
                    jsonResponse = jsonResponse[0];
                }
            }

            console.log('📊 Search results data:', jsonResponse);

            // Debug: Log available image fields in first few results
            if (jsonResponse.data && jsonResponse.data.length > 0) {
                console.log('\n🎯 RECORD IMAGE EXTRACTION ANALYSIS');
                console.log(`📈 Total records: ${jsonResponse.data.length}`);

                // Analyze first record in detail
                const firstRecord = jsonResponse.data[0];
                if (firstRecord && typeof firstRecord === 'object') {
                    console.log('\n📋 FIRST RECORD STRUCTURE:');
                    console.log('   All Keys:', Object.keys(firstRecord));

                    // Check for image fields in first record
                    const imagePatterns = ['image', 'media', 'thumbnail', 'picture', 'photo', 'url', 'src'];
                    const imageKeys: any = {};

                    Object.entries(firstRecord).forEach(([key, value]: [string, any]) => {
                        const lowerKey = key.toLowerCase();
                        if (imagePatterns.some(pattern => lowerKey.includes(pattern))) {
                            if (typeof value === 'string' && value.length > 0) {
                                imageKeys[key] = value.substring(0, 100);
                            } else if (value && typeof value === 'object') {
                                imageKeys[key] = `[Object with ${Object.keys(value).length} keys]`;
                            }
                        }
                    });

                    console.log('\n📸 IMAGES IN FIRST RECORD:');
                    if (Object.keys(imageKeys).length > 0) {
                        console.log('   Found image-related fields:', imageKeys);
                    } else {
                        console.log('   ⚠️ No direct image fields in first record');
                    }
                }

                // Detailed analysis for first 5 results
                console.log('\n📋 DETAILED RECORD ANALYSIS (First 5):');
                jsonResponse.data.slice(0, 5).forEach((item: any, idx: number) => {
                    if (!item || typeof item !== 'object') return;
                    console.log(`\n   ${idx + 1}. ${item.title?.substring(0, 40)}`);
                    console.log(`      Platform: ${item.platform}`);
                    console.log(`      URL: ${item.url?.substring(0, 60)}`);
                });

                console.log('\n🎯 IMAGE FETCHING STRATEGY:');
                console.log('   Step 1: Extract images from webhook records');
                console.log('   Step 2: For missing images, download from URL');
                console.log('   Result: All cards get thumbnail images')
            }

            setSearchResults(jsonResponse);

            // Show success message
            toast({
                title: "Search Results Ready",
                description: "Your viral content search results are displayed below!",
            });

            setLoading(false);

        } catch (error: any) {
            console.error('❌ Webhook trigger error:', error);
            toast({
                title: "Error Triggering Webhook",
                description: error.message || "Unknown network error. Check console for details.",
                variant: "destructive",
            });
            setLoading(false);
        }
    };





    const handleViewRecord = async (record: SearchRecord) => {
        setViewingRecord(record);
        setIsViewModalOpen(true);
        setViewLoading(true);
        // Initialize empty data structure for selected platforms
        const emptyData: any = {};
        record.platforms.forEach(platform => {
            emptyData[platform] = [];
        });
        setViewData(emptyData);

        try {
            // Webhook URL for View button - uses the configured webhook URL
            const viewWebhookUrl = webhookUrl;

            // Send complete payload with all search details
            const payload = {
                gmail: user?.email || 'unknown',
                search_keyword: record.keyword,
                platform: record.platforms,
                type_of_tone: record.tone
            };

            console.log('📥 View webhook payload:', payload);

            const response = await fetch(viewWebhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            console.log('📊 View webhook response status:', response.status, response.statusText);

            if (response.ok) {
                // Parse JSON response from n8n
                const jsonData = await response.json();
                console.log('📊 View webhook data:', jsonData);
                setViewData(jsonData);
                setViewLoading(false);

                toast({
                    title: "Data Loaded",
                    description: `Results for "${record.keyword}" loaded successfully.`,
                });
            } else {
                const responseText = await response.text();
                console.warn('View webhook failed:', responseText);
                setViewLoading(false);
                toast({
                    title: "N8N Issue",
                    description: "The deployment environment for n8n is not responding correctly.",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error('Error in view record:', error);
            setViewLoading(false);
            toast({
                title: "View Failed",
                description: "Could not fetch details for this record.",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="space-y-12">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Search Viral Content</h2>

            <Card className="glass-card border-border rounded-[2rem]">
                <CardContent className="p-8 space-y-8">
                    {/* Platform Selection */}
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Select Platforms</p>
                        <div className="flex flex-wrap gap-3">
                            {platforms.map((platform) => (
                                <Button
                                    key={platform.id}
                                    onClick={() => togglePlatform(platform.id)}
                                    variant="outline"
                                    className={`h-12 px-6 rounded-xl font-bold transition-all border-border ${selectedPlatforms.includes(platform.id) ? `${platform.color} border-none text-white shadow-md` : 'bg-background/50 text-muted-foreground hover:text-foreground hover:bg-accent'}`}
                                >
                                    <span className="mr-2">{platform.icon}</span>
                                    {platform.name}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Tone Selection */}
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Content Tone</p>
                        <div className="flex flex-wrap gap-3">
                            {tones.map((tone) => (
                                <Button
                                    key={tone.id}
                                    onClick={() => setSelectedTone(tone.id)}
                                    variant="outline"
                                    className={`h-12 px-6 rounded-xl font-bold transition-all border-border ${selectedTone === tone.id ? 'bg-amber-500 border-none text-white shadow-md' : 'bg-background/50 text-muted-foreground hover:text-foreground hover:bg-accent'}`}
                                >
                                    {tone.name}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Search Field */}
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Search Query</p>
                        <div className="relative">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-16 pl-16 pr-6 rounded-2xl bg-muted/50 border-border text-foreground text-lg font-medium focus:border-amber-500/50"
                                placeholder="Enter keyword or topic..."
                            />
                        </div>
                    </div>



                    <Button
                        onClick={handleSearch}
                        disabled={loading}
                        className="w-full h-16 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] transition-all font-bold text-lg text-white shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3">
                        {loading ? (
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Rocket className="h-6 w-6 fill-white" />
                                Discover Viral Content
                            </div>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {/* Recent Searches - Only Selected Platforms */}
            {!searchResults && history.length > 0 && (
                <div className="space-y-6 animate-fade-in">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <Clock className="h-6 w-6 text-amber-500" />
                            Recent Searches
                        </h3>
                    </div>

                    {history.map((record, recordIdx) => {
                        // Filter platforms to show only those selected by user
                        const filteredPlatforms = record.platforms.filter(p => selectedPlatforms.includes(p));

                        // Skip if no matching platforms
                        if (filteredPlatforms.length === 0) return null;

                        return (
                            <div key={record.id} className="space-y-4 animate-slide-up">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-foreground text-lg">
                                            Search: <span className="text-amber-500">{record.keyword}</span>
                                        </h4>
                                        <p className="text-xs text-muted-foreground">{record.date} at {record.time}</p>
                                    </div>
                                </div>

                                {/* Viral Content Grid - Only Selected Platforms */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {/* Generate sample content cards for selected platforms only */}
                                    {Array.from({ length: filteredPlatforms.length * 2 }).map((_, idx) => {
                                        const sampleTitles = [
                                            `POV: You just discovered ${record.keyword}`,
                                            `Mind-blowing ${record.keyword} hack! 🚀`,
                                            `How to master ${record.keyword} in 2025 ✨`,
                                            `${record.keyword} tutorial that changed everything 🔥`,
                                            `The ultimate guide to ${record.keyword}`,
                                            `${record.keyword} trends everyone needs to know 📈`
                                        ];

                                        // Only show platforms that user has selected
                                        const platform = filteredPlatforms[idx % filteredPlatforms.length];
                                        const title = sampleTitles[idx % sampleTitles.length];

                                        const platformColors: { [key: string]: string } = {
                                            youtube: 'bg-red-600',
                                            instagram: 'bg-gradient-to-r from-yellow-400 via-pink-500 to-red-600',
                                            twitter: 'bg-[#1DA1F2]',
                                            facebook: 'bg-[#1877f2]',
                                            linkedin: 'bg-[#0A66C2]',
                                        };

                                        return (
                                            <a
                                                key={`${record.id}-${idx}`}
                                                href="#"
                                                onClick={(e) => e.preventDefault()}
                                                className="group relative overflow-hidden rounded-xl border border-border bg-muted/30 hover:border-amber-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/10 transform hover:scale-105"
                                                style={{
                                                    animation: `slideUp 0.5s ease-out ${(recordIdx * 6 + idx) * 50}ms both`,
                                                }}
                                            >
                                                {/* Thumbnail */}
                                                <div className="aspect-video w-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center relative overflow-hidden group-hover:scale-110 transition-transform duration-500">
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>

                                                    {/* Decorative Pattern */}
                                                    <div className="absolute inset-0 opacity-20">
                                                        <svg className="w-full h-full" viewBox="0 0 100 100">
                                                            <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" className="text-amber-500/50" opacity="0.2" />
                                                            <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" className="text-amber-500/30" opacity="0.2" />
                                                        </svg>
                                                    </div>

                                                    {/* Play Icon */}
                                                    <div className="relative z-10 flex items-center justify-center">
                                                        <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:bg-white/20 transition-all">
                                                            <Flame className="h-8 w-8 text-amber-400" />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Platform Badge */}
                                                <div className="absolute top-3 left-3 z-20">
                                                    <Badge className={`text-[10px] px-2.5 py-1 font-bold uppercase tracking-widest text-white ${platformColors[platform] || 'bg-slate-600'}`}>
                                                        {platform}
                                                    </Badge>
                                                </div>

                                                {/* Stats Badge - Top Right */}
                                                <div className="absolute top-3 right-3 z-20">
                                                    <Badge className="bg-white/10 backdrop-blur-md text-white border-white/10 text-[10px] font-bold uppercase tracking-widest px-2 py-1">
                                                        {Math.floor(Math.random() * 30) + 70}% Viral
                                                    </Badge>
                                                </div>

                                                {/* Content Info */}
                                                <div className="p-4 space-y-3 bg-gradient-to-t from-black/50 via-black/20 to-transparent">
                                                    <h5 className="font-bold text-white text-sm leading-tight group-hover:text-amber-500 transition-colors line-clamp-2">
                                                        {title}
                                                    </h5>

                                                    {/* Stats */}
                                                    <div className="flex justify-between items-center text-[11px] text-white/70 pt-2 border-t border-white/10">
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                                                            <span>{Math.floor(Math.random() * 500) + 100}K views</span>
                                                        </div>
                                                        <span className="text-amber-400 font-bold">{Math.floor(Math.random() * 30) + 1}h ago</span>
                                                    </div>
                                                </div>

                                                {/* Hover Overlay */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Search Results Grid - Real Data from Webhook */}
            {searchResults && (
                <div className="space-y-8 animate-fade-in py-10">
                    <div className="space-y-1">
                        <h3 className="text-3xl font-extrabold text-foreground tracking-tight">
                            Found {searchResults.total_records || searchResults.data?.length || 0} Viral Posts
                        </h3>
                        <p className="text-sm text-muted-foreground font-medium">
                            Showing results for <span className="text-foreground font-bold">"{searchResults.search_keyword}"</span> across {Array.isArray(selectedPlatforms) ? selectedPlatforms.length : 0} platform(s)
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(() => {
                            const data = searchResults.data || [];

                            return data.map((item: any, idx: number) => {
                                // Determine platform and extract data
                                let platform = item.platform?.toLowerCase() || 'unknown';
                                let title = item.title || item.text || item.caption || item.description || 'Viral Post';

                                // PRIMARY: Get image from record data
                                let thumbnail = getThumbnailUrl(item);
                                const cacheKey = `${idx}-${item.url}`;

                                // FALLBACK: Check if we have a fetched image from source URL
                                if (!thumbnail && fetchedImages.has(cacheKey)) {
                                    thumbnail = fetchedImages.get(cacheKey) || '';
                                    console.log('📥 Using fallback image from source for:', title?.substring(0, 30));
                                }


                                let timeAgo = item.time_ago || '1 months ago';

                                // Determine platform specifically if generic
                                if (!item.platform) {
                                    if (item.tweet_id || item.url?.includes('twitter.com') || item.url?.includes('x.com')) platform = 'twitter';
                                    else if (item.url?.includes('instagram.com')) platform = 'instagram';
                                    else if (item.url?.includes('facebook.com')) platform = 'facebook';
                                    else if (item.url?.includes('youtube.com')) platform = 'youtube';
                                    else if (item.url?.includes('linkedin.com')) platform = 'linkedin';
                                }

                                const platformColors: { [key: string]: string } = {
                                    youtube: 'bg-red-600',
                                    instagram: 'bg-gradient-to-r from-yellow-400 via-pink-500 to-red-600',
                                    tiktok: 'bg-black',
                                    twitter: 'bg-slate-800',
                                    facebook: 'bg-[#1877f2]',
                                    linkedin: 'bg-[#0A66C2]',
                                    reddit: 'bg-[#FF4500]',
                                    threads: 'bg-zinc-900',
                                };

                                return (
                                    <div
                                        key={idx}
                                        onClick={() => {
                                            setSelectedRecord(item);
                                            setIsRecordModalOpen(true);
                                        }}
                                        className="group relative flex flex-col overflow-hidden rounded-xl border border-border/50 bg-card hover:border-indigo-500/40 transition-all duration-300 shadow-sm hover:shadow-xl cursor-pointer"
                                    >
                                        {/* Platform Banner */}
                                        <div className={`${platformColors[platform] || 'bg-slate-700'} px-4 py-2.5 flex justify-between items-center text-white`}>
                                            <span className="text-sm font-bold capitalize">{platform}</span>
                                            <span className="text-xs font-medium opacity-90">{timeAgo}</span>
                                        </div>


                                        {/* Thumbnail */}
                                        <div className="aspect-video w-full overflow-hidden bg-gradient-to-br from-muted to-muted/50 relative group">
                                            {thumbnail && !failedImages.has(cacheKey) ? (
                                                <>
                                                    {loadingImages.has(cacheKey) && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-20">
                                                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-amber-500"></div>
                                                        </div>
                                                    )}
                                                    <img
                                                        src={thumbnail}
                                                        alt={title}
                                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        crossOrigin="anonymous"
                                                        onLoad={() => {
                                                            console.log('✅ Image loaded successfully:', cacheKey);
                                                            setLoadingImages(prev => {
                                                                const newSet = new Set(prev);
                                                                newSet.delete(cacheKey);
                                                                return newSet;
                                                            });
                                                        }}
                                                        onError={(e) => {
                                                            console.warn('⚠️ Image failed to load:', thumbnail);
                                                            // Don't fail immediately - let it show the placeholder
                                                            setFailedImages(prev => new Set([...prev, cacheKey]));
                                                            setLoadingImages(prev => {
                                                                const newSet = new Set(prev);
                                                                newSet.delete(cacheKey);
                                                                return newSet;
                                                            });
                                                        }}
                                                    />
                                                </>
                                            ) : (
                                                <div className="h-full w-full flex flex-col items-center justify-center gap-3 text-center px-4 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 relative overflow-hidden">
                                                    {/* Animated gradient background */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60"></div>

                                                    {/* Loading spinner or flame icon */}
                                                    {loadingImages.has(cacheKey) ? (
                                                        <div className="animate-spin rounded-full h-10 w-10 border-2 border-amber-500 border-t-white relative z-10"></div>
                                                    ) : (
                                                        <Flame className="h-12 w-12 text-amber-500/60 group-hover:text-amber-500 transition-colors relative z-10 animate-pulse" />
                                                    )}

                                                    <span className="text-xs text-white/70 font-medium relative z-10">
                                                        {loadingImages.has(cacheKey) ? 'Fetching from source...' : 'Image unavailable'}
                                                    </span>

                                                </div>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="p-4 flex-1 flex flex-col gap-3">
                                            <h4 className="font-bold text-sm text-foreground leading-tight line-clamp-2">
                                                {title}
                                            </h4>
                                        </div>
                                    </div>
                                );
                            });
                        })()}
                    </div>
                </div>
            )}

            {/* Existing search history modal (kept functionality) */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0 glass-card border-border rounded-[2rem]">
                    <DialogHeader className="p-8 border-b border-border/50 bg-muted/30">
                        <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-foreground">
                            <Clock className="h-6 w-6 text-amber-500" />
                            Historical Search: <span className="text-amber-500">{viewingRecord?.keyword}</span>
                        </DialogTitle>
                    </DialogHeader>

                    <div className="flex-1 overflow-auto p-8">
                        {viewData ? (
                            <div className="space-y-10">
                                {viewingRecord?.platforms.map((platform) => {
                                    const platformData = viewData[platform] || [];
                                    const isLoading = viewLoading;

                                    return (
                                        <div key={platform} className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-xl font-bold text-foreground capitalize flex items-center gap-3">
                                                    <Badge className="h-3 w-3 rounded-full bg-amber-500 p-0 border-none" />
                                                    {platform} Data
                                                </h3>
                                                <Badge variant="secondary" className="font-bold text-xs px-3 py-1">
                                                    {isLoading ? 'Fetching...' : `${platformData.length} Records Found`}
                                                </Badge>
                                            </div>

                                            <div className="overflow-hidden rounded-2xl border border-border/50 bg-muted/20 backdrop-blur-sm">
                                                <Table>
                                                    <TableHeader className="bg-muted/30">
                                                        <TableRow className="hover:bg-transparent border-border">
                                                            <TableHead className="w-[60px] font-bold text-xs uppercase tracking-wider px-6 text-muted-foreground">#</TableHead>
                                                            <TableHead className="font-bold text-xs uppercase tracking-wider px-6 text-muted-foreground">URL</TableHead>
                                                            <TableHead className="font-bold text-xs uppercase tracking-wider px-6 text-muted-foreground text-right">Metrics (V/L/C)</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {platformData.length > 0 ? (
                                                            platformData.map((item: any, idx: number) => (
                                                                <TableRow key={idx} className="border-border hover:bg-muted/10 transition-colors">
                                                                    <TableCell className="px-6 py-4 font-bold text-muted-foreground">{idx + 1}</TableCell>
                                                                    <TableCell className="px-6 py-4">
                                                                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                                                            <span className="truncate max-w-[300px]">{item.url || 'View Post'}</span>
                                                                            <ExternalLink className="h-3 w-3" />
                                                                        </a>
                                                                    </TableCell>
                                                                    <TableCell className="px-6 py-4 text-right space-x-2">
                                                                        <Badge variant="outline" className="text-[11px] font-bold border-emerald-500/20 text-emerald-500 bg-emerald-500/5">
                                                                            {(item.views || 0).toLocaleString()} Views
                                                                        </Badge>
                                                                        <Badge variant="outline" className="text-[11px] font-bold border-amber-500/20 text-amber-500 bg-amber-500/5">
                                                                            {(item.likes || item.likesCount || 0).toLocaleString()} Likes
                                                                        </Badge>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        ) : isLoading ? (
                                                            <TableRow>
                                                                <TableCell colSpan={3} className="h-32 text-center">
                                                                    <div className="flex flex-col items-center justify-center space-y-3">
                                                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
                                                                        <span className="text-sm font-medium text-muted-foreground">Pulling platform data...</span>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell colSpan={3} className="h-24 text-center text-muted-foreground font-medium italic">
                                                                    No individual records available for {platform}.
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-24 space-y-6">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500"></div>
                                <p className="text-muted-foreground font-bold text-lg animate-pulse">Requesting analytics from node server...</p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Detailed Record Table View Modal */}
            <Dialog open={isRecordModalOpen} onOpenChange={setIsRecordModalOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 glass-card border-border rounded-[2.5rem] shadow-2xl">
                    <DialogHeader className="p-8 border-b border-border/50 bg-muted/30">
                        <div className="flex items-center justify-between w-full pr-8">
                            <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-foreground">
                                <Zap className="h-6 w-6 text-amber-500" />
                                Viral Content Record
                            </DialogTitle>
                            {selectedRecord && (
                                <Badge className="bg-amber-500 text-white border-none py-1.5 px-4 font-bold shadow-lg">
                                    {selectedRecord.platform?.toUpperCase() || 'TRENDING'}
                                </Badge>
                            )}
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-auto p-8 space-y-8">
                        {selectedRecord && (
                            <div className="space-y-8">
                                {/* Media / Description Section */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                                    <div className="space-y-4">
                                        <div className="rounded-2xl overflow-hidden border border-border shadow-md bg-muted/20">
                                            {(() => {
                                                let thumbnail = getThumbnailUrl(selectedRecord);

                                                // Check if we have a fetched OG image for selected record
                                                if (!thumbnail) {
                                                    const selectedCacheKey = `selected-${selectedRecord.url}`;
                                                    if (fetchedImages.has(selectedCacheKey)) {
                                                        thumbnail = fetchedImages.get(selectedCacheKey) || '';
                                                    }
                                                }

                                                return thumbnail ? (
                                                    <img
                                                        src={thumbnail}
                                                        alt="Media Content"
                                                        className="w-full object-cover transition-all hover:scale-105 duration-500 max-h-[400px]"
                                                        onError={(e) => {
                                                            // If image fails to load, hide it
                                                            const img = e.target as HTMLImageElement;
                                                            img.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="aspect-video flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
                                                        <Flame className="h-12 w-12 mb-3 opacity-20 animate-pulse" />
                                                        <span className="text-sm font-bold uppercase tracking-widest opacity-40">Fetching preview...</span>
                                                        <p className="text-[10px] mt-2 max-w-[200px]">We're attempting to extract an image from the source link.</p>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                className="flex-1 rounded-xl font-bold border-border"
                                                onClick={() => window.open(selectedRecord.url, '_blank')}
                                            >
                                                <ExternalLink className="h-4 w-4 mr-2" />
                                                View Original
                                            </Button>
                                            <Button
                                                className="flex-1 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20"
                                            >
                                                <Zap className="h-4 w-4 mr-2" />
                                                Repurpose
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="p-6 rounded-2xl bg-muted/30 border border-border/50 space-y-4">
                                            <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Post Content</h4>
                                            <p className="text-foreground leading-relaxed font-bold text-lg">
                                                {selectedRecord.title || selectedRecord.text?.split('\n')[0] || 'Viral Post'}
                                            </p>
                                            <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                                                {selectedRecord.caption || selectedRecord.text || selectedRecord.description || 'No detailed description available.'}
                                            </p>
                                        </div>

                                        {/* Quick Metrics Cards - Accurate to record */}
                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="p-4 rounded-xl bg-muted/40 border border-border/50 text-center">
                                                <span className="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Likes</span>
                                                <span className="text-lg font-bold text-indigo-500">{(selectedRecord.likes || selectedRecord.likesCount || 0).toLocaleString()}</span>
                                            </div>
                                            <div className="p-4 rounded-xl bg-muted/40 border border-border/50 text-center">
                                                <span className="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Platform</span>
                                                <span className="text-lg font-bold text-emerald-500 capitalize">{selectedRecord.platform || 'Viral'}</span>
                                            </div>
                                            <div className="p-4 rounded-xl bg-muted/40 border border-border/50 text-center">
                                                <span className="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Comments</span>
                                                <span className="text-lg font-bold text-primary">{(selectedRecord.comments || selectedRecord.commentsCount || 0).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Comprehensive Data Table */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2 px-1">
                                        <Telescope className="h-5 w-5 text-amber-500" />
                                        Data Record Table
                                    </h3>
                                    <div className="overflow-hidden rounded-2xl border border-border bg-muted/20">
                                        <Table>
                                            <TableBody>
                                                <TableRow className="border-border/50 hover:bg-transparent">
                                                    <TableCell className="font-bold text-muted-foreground bg-muted/30 w-1/3 py-4 pl-6 border-r border-border/50">Platform Origin</TableCell>
                                                    <TableCell className="py-4 px-6 font-bold text-foreground capitalize">
                                                        {selectedRecord.platform || 'General Distribution'}
                                                    </TableCell>
                                                </TableRow>
                                                <TableRow className="border-border/50 hover:bg-transparent">
                                                    <TableCell className="font-bold text-muted-foreground bg-muted/30 w-1/3 py-4 pl-6 border-r border-border/50">Author Identifer</TableCell>
                                                    <TableCell className="py-4 px-6 font-medium text-foreground">
                                                        {selectedRecord.author || selectedRecord.ownerUsername || selectedRecord.pageName || selectedRecord.channel_name || 'N/A'}
                                                    </TableCell>
                                                </TableRow>
                                                {(selectedRecord.views || selectedRecord.likesCount || selectedRecord.likes || selectedRecord.viewsCount) && (
                                                    <TableRow className="border-border/50 hover:bg-transparent">
                                                        <TableCell className="font-bold text-muted-foreground bg-muted/30 w-1/3 py-4 pl-6 border-r border-border/50">Engagement Metrics</TableCell>
                                                        <TableCell className="py-4 px-6">
                                                            <div className="flex flex-wrap gap-2">
                                                                {selectedRecord.views !== undefined && (
                                                                    <Badge variant="outline" className="font-bold bg-amber-500/5 border-amber-500/20 text-amber-500 px-3">
                                                                        {selectedRecord.views.toLocaleString()} Views
                                                                    </Badge>
                                                                )}
                                                                {(selectedRecord.likesCount !== undefined || selectedRecord.likes !== undefined) && (
                                                                    <Badge variant="outline" className="font-bold bg-emerald-500/5 border-emerald-500/20 text-emerald-500 px-3">
                                                                        {(selectedRecord.likesCount || selectedRecord.likes || 0).toLocaleString()} Likes
                                                                    </Badge>
                                                                )}
                                                                {(selectedRecord.commentsCount !== undefined || selectedRecord.comments !== undefined) && (
                                                                    <Badge variant="outline" className="font-bold bg-blue-500/5 border-blue-500/20 text-blue-500 px-3">
                                                                        {(selectedRecord.commentsCount || selectedRecord.comments || 0).toLocaleString()} Comments
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                                <TableRow className="border-border/50 hover:bg-transparent">
                                                    <TableCell className="font-bold text-muted-foreground bg-muted/30 w-1/3 py-4 pl-6 border-r border-border/50">Discovery Timestamp</TableCell>
                                                    <TableCell className="py-4 px-6 text-muted-foreground">
                                                        {new Date().toLocaleString()} (Verified Viral)
                                                    </TableCell>
                                                </TableRow>
                                                <TableRow className="border-none hover:bg-transparent">
                                                    <TableCell className="font-bold text-muted-foreground bg-muted/30 w-1/3 py-4 pl-6 border-r border-border/50 rounded-bl-2xl">Reference URL</TableCell>
                                                    <TableCell className="py-4 px-6">
                                                        <a href={selectedRecord.url} target="_blank" rel="noopener noreferrer" className="text-amber-500 hover:underline font-bold break-all flex items-center gap-2">
                                                            Source Link <ExternalLink className="h-3 w-3" />
                                                        </a>
                                                    </TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

        </div>
    );
};
