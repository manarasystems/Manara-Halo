import { Box, LinearProgress, Typography } from "@mui/material";
import { useEffect, useState, useRef } from "react";
import { useTheme } from "@mui/material/styles";

interface GenerationProgressBarProps {
    isGenerating: boolean;
    resetKey?: number;
}

function GenerationProgressBar({ isGenerating, resetKey = 0 }: GenerationProgressBarProps) {
    const theme = useTheme();
    const [progress, setProgress] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef<number | null>(null);

    useEffect(() => {
        if (isGenerating) {
            // Reset progress when generation starts
            setProgress(0);
            startTimeRef.current = Date.now();

            // Update progress every 10 seconds with random increments, reaching 99% at 62s
            let currentProgress = 0;
            intervalRef.current = setInterval(() => {
                if (startTimeRef.current !== null) {
                    const elapsed = (Date.now() - startTimeRef.current) / 1000; // elapsed time in seconds
                    
                    if (elapsed >= 62) {
                        // At 62s, set to 99%
                        setProgress(99);
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                        }
                    } else {
                        // Calculate where we should be based on time (linear to 99% at 62s)
                        const targetProgress = (elapsed / 62) * 99;
                        
                        // Random increment between 10-20% every 10 seconds, but don't exceed the target progress
                        const randomIncrement = Math.floor(Math.random() * 11) + 10; // 10-20%
                        currentProgress = Math.min(targetProgress, currentProgress + randomIncrement);
                        
                        setProgress(Math.min(99, currentProgress));
                    }
                }
            }, 10000);
        } else {
            // Clear interval and reset when generation stops
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            startTimeRef.current = null;
            setProgress(0);
        }

        // Cleanup on unmount
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isGenerating, resetKey]);

    if (!isGenerating) {
        return null;
    }

    return (
        <Box 
            width="95%" 
            marginTop="20px"
            marginBottom="20px"
            mx="auto"
        >
            <Box 
                display="flex" 
                justifyContent="space-between" 
                alignItems="center"
                marginBottom="8px"
            >
                <Typography 
                    variant="body2" 
                    color={theme.palette.quaternary.light3}
                    fontFamily="Manrope"
                    fontSize="12px"
                    fontWeight={500}
                >
                    Generating...
                </Typography>
                <Typography 
                    variant="body2" 
                    color={theme.palette.quaternary.light3}
                    fontFamily="Manrope"
                    fontSize="12px"
                    fontWeight={600}
                >
                    {Math.round(progress)}%
                </Typography>
            </Box>
            <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                    height: 8,
                    borderRadius: '10px',
                    backgroundColor: theme.palette.quaternary.light11,
                    '& .MuiLinearProgress-bar': {
                        borderRadius: '10px',
                        background: `linear-gradient(90deg, ${theme.palette.ember.light3} 0%, ${theme.palette.ember.main} 100%)`,
                        // background: `background: linear-gradient(90deg, #13C3D2 0%, #3087E3 100%);`,
                        transition: 'transform 0.1s linear',
                    },
                }}
            />
        </Box>
    );
}

export default GenerationProgressBar;

