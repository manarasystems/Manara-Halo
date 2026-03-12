import {Box, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import GabrielLogo from "../DesignElements/GabrielLogo.tsx";
import {LOADER_HINTS} from "../../constants/loaderConstants.tsx";
import {useEffect, useState} from "react";

interface GenerationLoaderProps {
}

function GenerationLoader({}: GenerationLoaderProps) {
    const FLIP_INTERVAL = 5000;
    const [startIndex, setStartIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStartIndex((prevIndex) => (prevIndex + 1) % LOADER_HINTS.length);
        }, FLIP_INTERVAL);

        return () => clearInterval(interval);
    }, []);

    const visibleHints = Array.from({ length: 5 }, (_, i) =>
        LOADER_HINTS[(startIndex + i) % LOADER_HINTS.length]
    );
    return (

        <Box width={{xs: "100%"}} position={"relative"} border={"solid 1px "+theme.palette.primary.light3} borderRadius={"10px"} color={theme.palette.tertiary.main} bgcolor={theme.palette.primary.light7}>
            <Box paddingTop={"100%"} position={"relative"}>
                <Box position={"absolute"} top={"0px"} left={"0px"} right={"0px"} bottom={"0px"} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"}>
                    <GabrielLogo sx={{zIndex:"2"}}/>
                    <Box position={"relative"}>
                        <Box>
                            {visibleHints.map((hint, _) => (
                                <Typography key={`${hint}-${startIndex}`} fontSize={"14px"} fontWeight={"600"} lineHeight={"18px"} fontFamily={"Nunito Sans"} textAlign={"center"} marginTop={"10px"}
                                            color={theme.palette.primary.light2}
                                            sx={{
                                                animation: `fadeHintsInUp 0.6s ease-in-out  forwards`,
                                            }}>
                                    {hint}
                                </Typography>
                            ))}
                        </Box>
                        <Box position={"absolute"} top={"0px"} right={"0px"} left={"0px"} height={"0px"} sx={{
                            boxShadow: `0px -90px 50px 50px ${theme.palette.primary.light7}dd`,
                            "-webkit-box-shadow": `0px 1px 50px 50px ${theme.palette.primary.light7}dd`,
                            "-moz-box-shadow": `0px -90px 50px 50px ${theme.palette.primary.light7}dd`,
                            transition: "opacity 0.2s ease-in-out",
                        }}/>
                        <Box position={"absolute"} bottom={"0px"} right={"0px"} left={"0px"} height={"0px"} sx={{
                            boxShadow: `0px 1px 50px 50px ${theme.palette.primary.light7}dd`,
                            "-webkit-box-shadow": `0px 1px 50px 50px ${theme.palette.primary.light7}dd`,
                            "-moz-box-shadow": `0px 1px 50px 50px ${theme.palette.primary.light7}dd`,
                            transition: "opacity 0.2s ease-in-out",
                        }}/>
                    </Box>

                </Box>
            </Box>
            <style>{`
                @keyframes fadeHintsInUp {
                    from {
                        transform: translateY(20px);
                    }
                    to {
                        transform: translateY(0px);
                    }
                }
            `}</style>
        </Box>
    )
}
export default GenerationLoader;
