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
    SecondaryButton
} from "../GabrielComponents/GabrielComponents.tsx";

interface ImagesConfirmationModalProps {
    open: boolean;
    onClose: () => void;
    onCancel: () => void;
    onProceed: () => void;
    forceImageSelection?: boolean;
}

function ImagesConfirmationModal({
    open,
    onClose,
    onCancel,
    onProceed,
    forceImageSelection = false
}: ImagesConfirmationModalProps) {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
    const titleText = forceImageSelection ? "Select a Generated Image to Continue" : "No Images Selected";
    const descriptionText = forceImageSelection
        ? "You haven't selected any images from the generated results."
        : "You haven't selected any images from the generated results.";
    const helperText = forceImageSelection
        ? "Please select a generated image to continue."
        : "Would you like to select one before moving on, or proceed to the next step?";

    return (
        <Dialog
            open={open}
            keepMounted
            onClose={onClose}
            aria-describedby="images-confirmation-dialog"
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
                    maxWidth={"730px"}
                >
                    {titleText}
                </Typography>
                <Typography 
                    fontWeight={"400"} 
                    fontSize={{xs: "12px", md: "18px"}} 
                    lineHeight={{xs: "22px", md: "26px"}} 
                    fontFamily={'Nunito'} 
                    maxWidth={"730px"} 
                    padding={"12px 0px 0px 0px"}
                >
                    {descriptionText}
                </Typography>
                <Typography 
                    fontWeight={"400"} 
                    fontSize={{xs: "12px", md: "18px"}} 
                    lineHeight={{xs: "22px", md: "26px"}} 
                    fontFamily={'Nunito'} 
                    maxWidth={"730px"} 
                    padding={{xs: "0px 0px 0px 0px", md: "0px 50px 0px 0px"}}
                >
                    {helperText}
                </Typography>
            </DialogContent>
            <DialogActions sx={{padding: "30px", justifyContent: 'end'}}>
                <SecondaryButton 
                    buttonsize={'medium'} 
                    onClick={onCancel}
                >
                    Cancel
                </SecondaryButton>
                <PrimaryButton 
                    buttonsize={'medium'} 
                    sx={{margin: "0px 0px 0px 15px !important"}} 
                    onClick={onProceed}
                    disabled={forceImageSelection}
                >
                    Proceed
                </PrimaryButton>
            </DialogActions>
        </Dialog>
    );
};

export default ImagesConfirmationModal;
