import { useState, useEffect, useRef } from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    IconButton,
    Typography,
    LinearProgress,
    CircularProgress
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import ReactPlayer from 'react-player';
import { theme } from '../../Theme.tsx';
import axios from 'axios';
import { SOD_IMAGE_GENERATION_API_ENDPOINT } from '../../constants/apiEndpoints.tsx';

interface ThreeDVideoModalProps {
    open: boolean;
    onClose: () => void;
    imageUrl: string;
    title?: string;
    videoJobId?: string;
    onJobIdGenerated?: (jobId: string) => void;
    onJobIdCleared?: () => void;
    genId?: number;
}

interface VideoStatus {
    id: string;
    object: string;
    created_at: number;
    status: string;
    model: string;
    progress: number;
    seconds: string;
    size: string;
    video_url?: string;
}

function ThreeDVideoModal({ open, onClose, imageUrl, title = "3D Video", videoJobId, onJobIdGenerated, onJobIdCleared, genId }: ThreeDVideoModalProps) {
    const [videoStatus, setVideoStatus] = useState<VideoStatus | null>(null);
    const [videoUrl, setVideoUrl] = useState<string>('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string>('');
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isActiveGenerationRef = useRef<boolean>(false);
    const videoJobIdRef = useRef<string | undefined>(videoJobId);

    // Update ref when prop changes
    useEffect(() => {
        videoJobIdRef.current = videoJobId;
    }, [videoJobId]);

    useEffect(() => {
        if (!open) {
            return;
        }

        // If we have a videoJobId and we're NOT currently generating, fetch the existing video
        if (videoJobIdRef.current && genId && !isActiveGenerationRef.current) {
            fetchExistingVideo(videoJobIdRef.current, genId);
        } 
        // Otherwise, generate a new video if we don't have a jobId yet
        else if (imageUrl && !videoJobIdRef.current) {
            generateVideo();
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [open, imageUrl, genId]); // videoJobId removed from deps to prevent cleanup during generation
    
    const fetchExistingVideo = async (jobId: string, genId: number) => {
        try {
            setIsGenerating(true);
            setError('');
            setVideoStatus(null);
            
            // Fetch the video using jobId and genId
            const videoResponse = await axios.get(
                SOD_IMAGE_GENERATION_API_ENDPOINT + `/get-video/${jobId}/${genId}`,
                {
                    responseType: 'blob'
                }
            );
            
            // Create a blob URL from the response
            const blob = new Blob([videoResponse.data], { type: 'video/mp4' });
            const videoBlobUrl = URL.createObjectURL(blob);
            setVideoUrl(videoBlobUrl);
            setIsGenerating(false);
        } catch (videoErr) {
            console.error('Error fetching existing video:', videoErr);
            setError('Failed to fetch video. The video may not exist. Please try generating again.');
            setIsGenerating(false);
            // Clear the jobId since the video doesn't exist
            if (onJobIdCleared) {
                onJobIdCleared();
            }
        }
    };
    
    const generateVideo = async () => {
        try {
            isActiveGenerationRef.current = true;
            setIsGenerating(true);
            setError('');
            setVideoStatus(null);
            setVideoUrl('');

            const formData = new FormData();
            formData.append('url', imageUrl);

            const response = await axios.post(
                SOD_IMAGE_GENERATION_API_ENDPOINT + '/generate-video',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            setVideoStatus(response.data);
            
            // Store the jobId in parent component
            if (response.data.id && onJobIdGenerated) {
                onJobIdGenerated(response.data.id);
            }
            
            // Start polling for status
            if (response.data.id) {
                pollVideoStatus(response.data.id);
            }
        } catch (err) {
            console.error('Error generating video:', err);
            setError('Failed to generate video. Please try again.');
            setIsGenerating(false);
            isActiveGenerationRef.current = false;
            // Clear the jobId if generation failed
            if (onJobIdCleared) {
                onJobIdCleared();
            }
        }
    };

    const pollVideoStatus = (jobId: string) => {
        intervalRef.current = setInterval(async () => {
            try {
                const response = await axios.get(
                    SOD_IMAGE_GENERATION_API_ENDPOINT + `/video-status/${jobId}`
                );

                const statusData = response.data;
                setVideoStatus(statusData);

                // If video is ready, stop polling and fetch the video
                if (statusData.status === 'completed' || statusData.progress === 100) {
                    // Fetch the completed video
                    try {
                        if (!genId) {
                            throw new Error('genId is required to fetch video');
                        }
                        const videoResponse = await axios.get(
                            SOD_IMAGE_GENERATION_API_ENDPOINT + `/get-video/${jobId}/${genId}`,
                            {
                                responseType: 'blob'
                            }
                        );
                        // Create a blob URL from the response
                        const blob = new Blob([videoResponse.data], { type: 'video/mp4' });
                        const videoBlobUrl = URL.createObjectURL(blob);
                        setVideoUrl(videoBlobUrl);
                        setIsGenerating(false);
                        isActiveGenerationRef.current = false;
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                        }
                    } catch (videoErr: any) {
                        console.error('Error fetching video:', videoErr);
                        setError('Failed to fetch generated video. Please try again.');
                        setIsGenerating(false);
                        isActiveGenerationRef.current = false;
                        // Clear the jobId since video fetch failed
                        if (onJobIdCleared) {
                            onJobIdCleared();
                        }
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                        }
                    }
                } else if (statusData.status === 'failed' || statusData.status === 'error') {
                    setError('Video generation failed. Please try again.');
                    setIsGenerating(false);
                    isActiveGenerationRef.current = false;
                    // Clear the jobId since generation failed
                    if (onJobIdCleared) {
                        onJobIdCleared();
                    }
                    if (intervalRef.current) {
                        clearInterval(intervalRef.current);
                    }
                }
            } catch (err) {
                console.error('Error checking video status:', err);
                setError('Failed to check video status. Please try again.');
                setIsGenerating(false);
                isActiveGenerationRef.current = false;
                // Clear the jobId since status check failed
                if (onJobIdCleared) {
                    onJobIdCleared();
                }
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                }
            }
        }, 8000); // Poll every 8 seconds
    };

    const handleClose = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        // Revoke blob URL to free memory
        if (videoUrl) {
            URL.revokeObjectURL(videoUrl);
        }
        setVideoStatus(null);
        setVideoUrl('');
        setIsGenerating(false);
        setError('');
        isActiveGenerationRef.current = false;
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '16px',
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                }
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px 24px 0 24px',
                }}
            >
                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: 600,
                        fontSize: '20px',
                        color: theme.palette.quaternary.light1,
                        fontFamily: 'Manrope',
                    }}
                >
                    {title}
                </Typography>
                <IconButton
                    onClick={handleClose}
                    sx={{
                        color: theme.palette.quaternary.light3,
                        '&:hover': {
                            backgroundColor: theme.palette.quaternary.light10,
                        }
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </Box>
            
            <DialogContent
                sx={{
                    padding: '20px 24px 24px 24px',
                    '&.MuiDialogContent-root': {
                        paddingTop: '20px',
                    }
                }}
            >
                <Box
                    sx={{
                        position: 'relative',
                        paddingTop: '56.25%', // 16:9 aspect ratio
                        borderRadius: '12px',
                        overflow: 'hidden',
                        backgroundColor: theme.palette.quaternary.light10,
                    }}
                >
                    {isGenerating && !videoUrl && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '20px',
                            }}
                        >
                            <CircularProgress size={48} />
                            <Typography
                                sx={{
                                    fontSize: '16px',
                                    color: theme.palette.quaternary.main,
                                    fontFamily: 'Manrope',
                                    textAlign: 'center'
                                }}
                            >
                                {videoStatus ? `Generating 3D video... ${videoStatus.progress || 0}%` : 'Loading...'}
                            </Typography>
                            {videoStatus && (
                                <LinearProgress
                                    variant="determinate"
                                    value={videoStatus.progress || 0}
                                    sx={{
                                        width: '200px',
                                        height: '8px',
                                        borderRadius: '4px',
                                    }}
                                />
                            )}
                        </Box>
                    )}
                    
                    {error && !isGenerating && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                textAlign: 'center',
                                padding: '20px',
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: '16px',
                                    color: theme.palette.error.main,
                                    fontFamily: 'Manrope',
                                }}
                            >
                                {error}
                            </Typography>
                        </Box>
                    )}
                    
                    {videoUrl && !isGenerating && (
                        <ReactPlayer
                            url={videoUrl}
                            width="100%"
                            height="100%"
                            controls={true}
                            playing={true}
                            muted={true}
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                            }}
                            config={{
                                file: {
                                    attributes: {},
                                },
                            }}
                        />
                    )}
                </Box>
            </DialogContent>
        </Dialog>
    );
}

export default ThreeDVideoModal;
