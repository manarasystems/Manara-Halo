import { Box, Typography, useTheme } from "@mui/material";

interface GeneratedImagesCounterProps {
    currentCount: number;
    maxCount: number;
}

function GeneratedImagesCounter({ currentCount, maxCount }: GeneratedImagesCounterProps) {
    const theme = useTheme();

    return (
        <Box display={"flex"} alignItems={"center"} gap={"6px"} padding={"5px 10px"} borderRadius={"50px"} 
            bgcolor={theme.palette.ember.light3} 
            border={"none"} margin={"0px 0px 10px 0px"}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 14 14" fill="none">
                <path d="M1.75 7C4.375 7 7 4.375 7 1.75C7 4.375 9.625 7 12.25 7C9.625 7 7 9.625 7 12.25C7 9.625 4.375 7 1.75 7Z" 
                      fill={ theme.palette.ember.main} 
                      stroke={theme.palette.ember.main} 
                      strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M1.16797 11.3753C1.65408 11.3753 2.6263 10.4031 2.6263 9.91699C2.6263 10.4031 3.59853 11.3753 4.08464 11.3753C3.59853 11.3753 2.6263 12.3476 2.6263 12.8337C2.6263 12.3476 1.65408 11.3753 1.16797 11.3753Z" 
                      fill={theme.palette.ember.main} 
                      stroke={theme.palette.ember.main} 
                      strokeWidth="0.5" strokeLinejoin="round"/>
                <path d="M9.33203 2.91699C9.91536 2.91699 11.082 1.75033 11.082 1.16699C11.082 1.75033 12.2487 2.91699 12.832 2.91699C12.2487 2.91699 11.082 4.08366 11.082 4.66699C11.082 4.08366 9.91536 2.91699 9.33203 2.91699Z" 
                      fill={theme.palette.ember.main} 
                      stroke={theme.palette.ember.main} 
                      strokeWidth="0.5" strokeLinejoin="round"/>
            </svg>
            <Typography 
                sx={{
                    fontSize: "16px", 
                    fontWeight: 700, 
                    fontFamily: "Manrope", 
                    color: theme.palette.ember.main,
                    lineHeight: "20px"
                }}>
                    {currentCount}/{maxCount}
            </Typography>
            <Typography 
                sx={{
                    width: "100%",
                    fontSize: "12px",
                    fontWeight: 500,
                    fontFamily: "Manrope",
                    color: theme.palette.ember.main,
                    lineHeight: "20px"
                }}>
                 Generated Images
            </Typography>
        </Box>
    );
}

export default GeneratedImagesCounter;

