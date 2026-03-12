import React, { useState, useRef, useEffect } from 'react';
import { Box, IconButton, Popover, Typography, useTheme } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { HintPoint } from './AdvancedCreatePageComponents.tsx';

interface TipsTooltipProps {
    sx?: any;
}

function TipsTooltip({ sx }: TipsTooltipProps) {
    const theme = useTheme();
    const [tooltipAnchorEl, setTooltipAnchorEl] = useState<HTMLElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const hasBeenShownRef = useRef<boolean>(false);
    const hasBeenDismissedRef = useRef<boolean>(false);

    // Show tooltip by default only once on initial page load (if not already dismissed)
    useEffect(() => {
        // Check if tooltip has been dismissed in session storage
        const wasDismissed = sessionStorage.getItem('tipsTooltipDismissed') === 'true';
        
        if (!wasDismissed && !hasBeenShownRef.current && buttonRef.current) {
            hasBeenShownRef.current = true;
            setTooltipAnchorEl(buttonRef.current);
        }
    }, []);

    const handleTooltipClick = (event: React.MouseEvent<HTMLElement>) => {
        setTooltipAnchorEl(event.currentTarget);
    };

    const handleTooltipClose = () => {
        setTooltipAnchorEl(null);
        // Mark as dismissed in session storage so it doesn't reopen on remount
        if (!hasBeenDismissedRef.current) {
            hasBeenDismissedRef.current = true;
            sessionStorage.setItem('tipsTooltipDismissed', 'true');
        }
    };

    const tooltipOpen = Boolean(tooltipAnchorEl);

    return (
        <>
            {/* Tooltip Icon */}
            <IconButton 
                ref={buttonRef}
                onClick={handleTooltipClick} 
                sx={{ 
                    position: "absolute", 
                    top: "30px", 
                    right: "30px", 
                    width: "48px", 
                    height: "48px", 
                    backgroundColor: theme.palette.quaternary.light11, 
                    borderRadius: "8px", 
                    padding: "10px", 
                    border: `1px solid ${theme.palette.quaternary.light7}`,
                    zIndex: 10,
                    "&:hover": {
                        backgroundColor: theme.palette.quaternary.light9,
                    },
                    ...sx
                }}
            >
                <LightbulbIcon sx={{ color: theme.palette.inProgress.light5, fontSize: "24px"}}/>
            </IconButton>

            {/* Tooltip Popover */}
            <Popover 
                open={tooltipOpen} 
                anchorEl={tooltipAnchorEl} 
                onClose={handleTooltipClose} 
                anchorOrigin={{ 
                    vertical: 'bottom', 
                    horizontal: 'right'
                }} 
                transformOrigin={{
                    vertical: 'top', 
                    horizontal: 'right'
                }} 
                sx={{
                    "& .MuiPopover-paper": {
                        borderRadius: "20px", 
                        boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
                        border: "1px solid rgba(0, 0, 0, 0.08)", 
                        width: "468px", 
                        marginLeft: "20px",
                        position: "relative",
                        overflow: "visible"
                    }
                }}
            >
                {/* Triangle Arrow */}
                <Box 
                    sx={{ 
                        position: "absolute", 
                        top: "-10px", 
                        right: "35px", 
                        width: "16px", 
                        height: "16px", 
                        backgroundColor: "white", 
                        border: "1px solid rgba(0, 0, 0, 0.08)",
                        borderBottom: "none", 
                        borderRight: "none", 
                        transform: "rotate(45deg)", 
                        zIndex: 1
                    }} 
                />
                <Box padding={"20px"} boxSizing={"border-box"}>
                    <Typography 
                        fontWeight={800} 
                        fontSize={"14px"} 
                        lineHeight={"20px"} 
                        color={theme.palette.quaternary.main} 
                        fontFamily={"Manrope"} 
                        padding={"0px 0px 8px 0px"}
                    >
                        Tips for Better Image Generation
                    </Typography>
                    <HintPoint>• Upload a reference image or add a Gabriel Style Item, or both.</HintPoint>
                    <HintPoint>• Add as many details as possible for better image results.</HintPoint>
                    <HintPoint>• Wait up to 40 seconds for the image to generate.</HintPoint>
                </Box>
            </Popover>
        </>
    );
}

export default TipsTooltip;
