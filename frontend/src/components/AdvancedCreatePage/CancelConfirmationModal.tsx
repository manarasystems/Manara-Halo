import {
    Dialog,
    DialogActions,
    DialogContent,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";
import {
    PrimaryButton,
    QuaternaryButton
} from "../GabrielComponents/GabrielComponents.tsx";

interface CancelConfirmationModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    onCancel: () => void;
    appBasePath: string;
}

function CancelConfirmationModal({
    open,
    onClose,
    onCancel,
    appBasePath
}: CancelConfirmationModalProps) {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Dialog
            open={open}
            keepMounted
            onClose={onClose}
            aria-describedby="cancel-confirmation-dialog"
            maxWidth={'lg'}
            fullWidth={isSmallScreen}
            PaperProps={{ sx: { borderRadius: "10px" } }}
        >
            <DialogContent sx={{padding: "40px 30px 0px 30px !important"}}>
                <Typography 
                    fontWeight={"600"} 
                    fontSize={{xs: "14px", md: "24px"}} 
                    lineHeight={{xs: "18px", md: "32px"}} 
                    fontFamily={'Nunito'} 
                    maxWidth={"570px"} 
                    textAlign={"center"}
                >
                    Are you sure you want to cancel the new custom request? All the progress will be lost.
                </Typography>
            </DialogContent>
            <DialogActions sx={{padding: "30px", justifyContent: 'center'}}>
                <QuaternaryButton 
                    buttonsize={'medium'} 
                    href={appBasePath + "/tracker"}
                >
                    Yes
                </QuaternaryButton>
                <PrimaryButton 
                    buttonsize={'medium'} 
                    sx={{margin: "0px 0px 0px 15px !important"}} 
                    onClick={onCancel}
                >
                    No
                </PrimaryButton>
            </DialogActions>
        </Dialog>
    );
};

export default CancelConfirmationModal;
