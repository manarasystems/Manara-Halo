import {
    Box,
    Dialog,
    DialogContent,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { PrimaryButton, QuaternaryButton, SecondaryButton } from '../GabrielComponents/GabrielComponents';
import Sparkles from '../DesignElements/Sparkles';

interface ImageSelectionModalProps {
    requestId: string;
    images: string[];
    itemIndex: number;
    editParentIndex: number;
    prompt: string;
    version: string;
    apiEndpoint: string;
    genId?: number;
    onImageSelect: (itemIndex: number, editParentIndex: number, imageName: string, prompt: string, version: string, genId?: number) => void;
    onClose: (requestId: string) => void;
    onCloseImageSelectionModal: (requestId: string, itemIndex: number) => void;
    onRegenerateEditedImage: (requestId: string) => void;
    onKeepAllImages: (requestId: string) => void;
    zIndex?: number;
}

function ImageSelectionModal({
    requestId,
    images,
    itemIndex,
    editParentIndex,
    prompt,
    version,
    apiEndpoint,
    genId,
    onImageSelect,
    onClose,
    onCloseImageSelectionModal,
    onRegenerateEditedImage,
    onKeepAllImages,
    zIndex = 1300
}: ImageSelectionModalProps) {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

    const handleKeepAllClick = () => {
        onKeepAllImages(requestId);
        onClose(requestId);
    };

    const handleImagePick = (image: string) => {
        onImageSelect(itemIndex, editParentIndex, image, prompt, version, genId);
        onClose(requestId);
    };

    return (
        <Dialog
            open={true}
            keepMounted
            aria-describedby="image-selection-dialog"
            maxWidth={'xl'}
            fullWidth={isSmallScreen}
            PaperProps={{ sx: { borderRadius: "40px", 
                width: "100%", 
                maxWidth: '1290px', 
                display: "flex", 
                maxHeight: '861px' } }}
            sx={{ zIndex }}
        >
            <DialogContent sx={{
                padding: "30px 30px 50px 30px !important", 
                boxSizing: "border-box", 
                alignItems: "stretch", 
                width: "100%", 
                [theme.breakpoints.down('md')]: {
                    width: "100%",
                }
            }} >
                <Box display={"flex"} flexDirection={"column"} alignItems={"center"} width={"100%"}>
                    <Typography 
                        fontWeight={"600"} 
                        fontSize={{xs: "14px", md: "24px"}} 
                        lineHeight={{xs: "18px", md: "32px"}} 
                        fontFamily={'Manrope'} 
                        maxWidth={"570px"} 
                        textAlign={"center"} 
                        marginBottom={"20px"}
                        color={theme.palette.quaternary.main}
                    >
                        Select an Image
                    </Typography>
                    <Typography 
                        fontWeight={"400"} 
                        fontSize={{xs: "12px", md: "16px"}} 
                        lineHeight={{xs: "18px", md: "24px"}} 
                        fontFamily={'Manrope'} 
                        maxWidth={"570px"} 
                        textAlign={"center"} 
                        marginBottom={"30px"}
                        color={theme.palette.quaternary.light3}
                    >
                        Choose one of the generated images to add to your request.
                    </Typography>

                    <Box display={"flex"} flexDirection={"row"} flexWrap={"wrap"} justifyContent={"center"} rowGap={"20px"} columnGap={"20px"} width={"100%"} boxSizing={"border-box"}>
                    {images.map((image, imageIndex) => (
                            <Box display={"flex"} justifyContent={"center"} alignItems={"center"} width={{xs: "100%", sm: "40%"}}  key={imageIndex} boxSizing={"border-box"} height={"100%"}>
                                <Box
                                    sx={{
                                        boxSizing: "border-box",
                                        borderRadius: '20px',
                                        border: `1px solid ${theme.palette.quaternary.light9}`,
                                        overflow: 'hidden',
                                        width: '100%',
                                        position: 'relative',
                                        backgroundColor: theme.palette.quaternary.light11
                                    }}
                                >
                                    <Box sx={{ position: 'relative', width: '100%', paddingTop: '100%' }}>
                                        <img 
                                            src={`${apiEndpoint}/${image}`} 
                                            alt={`Generated image ${imageIndex + 1}`} 
                                            style={{
                                                width: '100%', 
                                                height: '100%', 
                                                objectFit: 'cover', 
                                                display: 'block',
                                                position: 'absolute',
                                                top: 0,
                                                left: 0
                                            }}
                                        />
                                        <QuaternaryButton
                                            buttonsize={'medium'}
                                            onClick={() => handleImagePick(image)}
                                            sx={{
                                                position: 'absolute',
                                                bottom: { xs: '12px', md: '20px' },
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                width: { xs: '30%', md: '40%' },
                                                backgroundColor: theme.palette.ember.light3,
                                                color: theme.palette.ember.main,
                                                padding: '10px 20px',
                                                border: "none"
                                            }}
                                        >
                                            Pick Style {imageIndex + 1}
                                        </QuaternaryButton>
                                    </Box>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
                <Box
                    display={"flex"}
                    flexDirection={{ xs: 'column', sm: 'column' }}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    justifyContent={"space-between"}
                    width={"100%"}
                    boxSizing={"border-box"}
                    marginTop={"30px"}
                    gap={{ xs: '20px', sm: '0px' }}
                >
                    <Box width={"100%"} display={"flex"} alignItems={"center"} justifyContent={"center"}>
                        <Typography
                            fontSize={{ xs: "12px", md: "15px" }}
                            lineHeight={{ xs: "18px", md: "20px" }}
                            fontWeight="400"
                            fontFamily={'Manrope'}
                            color={theme.palette.quaternary.main}
                            maxWidth={{ xs: '100%', md: '100%' }}
                            padding={"10px"}
                            bgcolor={theme.palette.quaternary.light10}
                            borderRadius={"10px"}
                        >
                            <b>Disclaimer:</b> This rendering is a digital representation. Final designs may vary slightly to ensure quality, durability, and account for natural gemstones and display differences.
                        </Typography>
                    </Box>
                    <Box
                        display={"flex"}
                        flexWrap={"wrap"}
                        justifyContent={"flex-end"}
                        columnGap={{ xs: '4px', ms: '12px' }}
                        rowGap={"12px"}
                        width={{ xs: '100%', sm: 'auto' }}
                        marginTop={{ xs: '20px', sm: '20px' }}
                    >
                        <SecondaryButton buttonsize={'medium'} onClick={() => onCloseImageSelectionModal(requestId, itemIndex)}>Discard</SecondaryButton>
                        <QuaternaryButton buttonsize={'medium'} onClick={handleKeepAllClick}>Add Both Designs</QuaternaryButton>
                        <PrimaryButton buttonsize={'medium'} onClick={() => onRegenerateEditedImage(requestId)}><Sparkles/><span style={{paddingLeft: "10px"}}>Regenerate</span></PrimaryButton>
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default ImageSelectionModal;
