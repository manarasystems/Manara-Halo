import {theme} from "../../Theme.tsx";
import {Box} from "@mui/material";
import Disclaimer from "./Disclaimer.tsx";
import GenerationProgressBar from "./GenerationProgressBar.tsx";

function AnimatedLoader({IMAGES_BASE_URL, isGenerating, generationKey = 0} : {IMAGES_BASE_URL : string, isGenerating: boolean, generationKey?: number}) {
    return (
        <Box bgcolor={theme.palette.quaternary.light10} width={{xs: "100%"}} position={"relative"} border={"solid 1px "+theme.palette.quaternary.light11} borderRadius={"10px"} color={theme.palette.tertiary.main}  >
            <Box paddingTop={"100%"} width={"100%"} position={"relative"}  padding={"20px 20px 20px 20px"}>
                <Box width={"100%"} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"}>
                    <img alt={"Loader"} style={{width: "90%"}} src={`${IMAGES_BASE_URL}Halo-Logo-Loader-v2.gif`}/>
                </Box>
            </Box>
            <GenerationProgressBar isGenerating={isGenerating} resetKey={generationKey} />
            <Disclaimer />
        </Box>
    );
}
export default AnimatedLoader;
