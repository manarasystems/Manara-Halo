import {Box, Drawer, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import CloseIcon from "@mui/icons-material/Close";

interface GabrielDrawerProps {
    open: boolean;
    content: any;
    title: string;
    anchor: 'top' | 'left' | 'bottom' | 'right';
    onClose: () => void;
}

function GabrielDrawer ({open, content, title, anchor, onClose}: GabrielDrawerProps){
    return(
        <Drawer 
            open={open} 
            anchor={anchor} 
            onClose={onClose} 
            PaperProps={{
                sx: {
                    height: (anchor == 'bottom' ? "auto" : "95%"),
                    top: (anchor == 'bottom' ? "auto" : "20px"),
                    maxHeight: (anchor == 'bottom' ? "90vh" : "calc(100vh - 20px)"),
                    borderRadius: (anchor == 'bottom' ? "none" : "30px"),
                }
            }}
        >
            <Box display={"flex"} flexDirection={"column"} height={"100%"} width={{sx: '100%', ms: (anchor == 'bottom' ? "100%" : "700px")}} overflow={"hidden"}>
                <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"} padding={"30px 30px 20px 30px"} border={"none"}>
                    <Typography fontSize={{xs:"24px", sm: "24px"}} lineHeight={{xs:"28px", sm: "28px"}} fontWeight={"600"} fontFamily={"Manrope"} color={theme.palette.quaternary.main}>{title}</Typography>
                    <CloseIcon onClick={onClose} sx={{color: theme.palette.quaternary.light4, fontSize:"20px", cursor: "pointer"}}/>
                </Box>
                <Box width={"100%"} overflow={"auto"} padding={"30px"} boxSizing={"border-box"}>
                    {content}
                </Box>
            </Box>
        </Drawer>
    );
}
export default GabrielDrawer;
