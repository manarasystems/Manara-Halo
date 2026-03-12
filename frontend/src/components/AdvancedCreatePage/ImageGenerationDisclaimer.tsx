import {Box, Typography} from "@mui/material";
import { theme } from "../../Theme.tsx";

function ImageGenerationDisclaimer() {
    return (
        <Box display={"flex"} flexDirection={"column"} rowGap={"6px"} width={"100%"} padding={"20px 20px 20px 20px"} border={"solid 1px "+theme.palette.primary.light3} borderRadius={"10px"} boxSizing={"border-box"} margin={"0px 0px 20px 0px"}>
            <Box display={"flex"} alignItems={"center"} columnGap={"7px"}>
                <Typography color={theme.palette.primary.light1} fontFamily={"Nunito Sans"} fontWeight={700} fontSize={"14px"} lineHeight={"20px"}>Tips for Better Image Generation</Typography>
            </Box>
            <Box display={"flex"} flexDirection={"row"} flexWrap={"wrap"} justifyContent={"space-between"}>
                <Typography fontWeight={400} fontSize={"12px"} lineHeight={"16px"} color={theme.palette.primary.light1}
                            fontFamily={"Nunito Sans"} display={"flex"} flexDirection={"column"} padding={"0px 0px 0px 10px"} letterSpacing={"-0.3px"}>
                    <span>• Upload a reference image or add a Gabriel Style Item, or both.</span>
                    <span>• Add as many details as possible for better image results.</span>
                    <span>• Higher quality uploaded images produce better results.</span>
                </Typography>
                <Typography fontWeight={400} fontSize={"12px"} lineHeight={"16px"} color={theme.palette.primary.light1}
                            fontFamily={"Nunito Sans"} display={"flex"} flexDirection={"column"} padding={"0px 0px 0px 10px"} letterSpacing={"-0.3px"}>
                    <span>• You can generate up to 10 images per request.</span>
                    <span>• Wait up to 40 seconds for the image to generate.</span>
                    <span>• Same input will yield different results.</span>
                </Typography>
            </Box>
        </Box>
    )
}
export default ImageGenerationDisclaimer;
