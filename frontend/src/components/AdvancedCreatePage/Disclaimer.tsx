import { Box, Typography } from "@mui/material";
import { theme } from "../../Theme.tsx";

function Disclaimer() {
    return (
        <Box padding={"0px 15px 15px 15px"} margin={"0px 0px 20px 0px"}>
            <Box width={"100%"} borderRadius={"10px"} padding={"16px"} boxSizing={"border-box"} display={"flex"} flexDirection={"column"} alignItems={"flex-start"} bgcolor={theme.palette.quaternary.light11}>
                <Typography fontWeight={400} fontSize={"12px"} lineHeight={"18px"} color={theme.palette.quaternary.main} fontFamily={"Manrope"} padding={"0px 0px 6px 0px"} >
                    <b>Disclaimer:</b> This rendering is a digital representation. Final designs may vary slightly to ensure quality, durability, and account for natural gemstone and display differences.
                </Typography>
            </Box>
        </Box>
    )
}

export default Disclaimer;