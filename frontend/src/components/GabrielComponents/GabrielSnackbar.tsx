import {Box, Snackbar, Typography} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {theme} from "../../Theme.tsx";
import CloseIcon from '@mui/icons-material/Close';

interface GabrielSnackbarProps {
    open: boolean;
    text: string;
    time: number;
    onClose: () => void;
    icon?: string;
}

function GabrielSnackbar({open, text, time, onClose, icon="none"} : GabrielSnackbarProps) {
    const popupMessageIcons = [
        <CheckCircleOutlineIcon sx={{margin: "0px 8px 0px 0px", color: theme.palette.success.light5}}/>,
        <HighlightOffIcon  sx={{margin: "0px 8px 0px 0px", color: theme.palette.warning.light5}}/>,
        <InfoOutlinedIcon  sx={{margin: "0px 8px 0px 0px", color: theme.palette.inProgress.light5}}/>,
        <></>
    ];

    // Determine border color based on icon type
    const getBorderColor = () => {
        if (icon === 'success') {
            return theme.palette.success.light5;
        } else if (icon === 'failure') {
            return theme.palette.warning.light5;
        } else if (icon === 'info') {
            return theme.palette.inProgress.light5;
        }
        return theme.palette.success.light4; // default
    };

    return (
        <Snackbar
            open={open}
            autoHideDuration={time}
            onClose={onClose}
            sx={{marginBottom: "66px", marginLeft: "16px"}}
        >
            <Box sx={{
                padding: '18px 20px 18px 20px', fontSize:'16px', lineHeight:'24px', fontFamily: 'Manrope', fontWeight:'600',
                backgroundColor: theme.palette.quaternary.light11, color: theme.palette.quaternary.main, display: "flex", flexDirection: "row", borderRadius: "4px", border: `solid 1px ${getBorderColor()}`}}>
                {(icon == 'success' ? popupMessageIcons[0] :
                    (icon == 'failure' ? popupMessageIcons[1] :
                        (icon == 'info' ? popupMessageIcons[2] : '') ) )}
                <Typography sx={{fontFamily: 'Manrope', letterSpacing: "0.5px", margin: "0px 20px 0px 0px"}}>{text}</Typography>
                <CloseIcon sx={{cursor: "pointer"}} onClick={onClose}/>
            </Box>
        </Snackbar>
    );
}

export default GabrielSnackbar;
