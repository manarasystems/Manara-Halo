import {GEN_URL} from "../../constants/apiEndpoints.tsx";
import {
    EditAndDownloadButton,
    ImageButtonsWrapper,
    ImageEditIcon,
    ImageSaveAltIcon
} from "./AdvancedCreatePageComponents.tsx";
import {Box, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import { GabrielToolTip } from "../GabrielComponents/GabrielComponents.tsx";
import Disclaimer from "./Disclaimer.tsx";
import TipsTooltip from "./TipsTooltip.tsx";

interface MainGeneratedImageProps {
    image: GeneratedImage | null;
    imageIndex: number;
    generating: boolean;
    itemIndex: number;
    handleEditClicked: (itemIndex: number, imageIndex: number, actualImageIndex: number) => void;
    editItemIndex?: number;
    imageSx?: any;
    handleImageRating: (itemIndex: number, imageIndex: number, rating: boolean) => void;
    isLimitReached?: boolean;
    onDownloadStart?: () => void;
}

function MainGeneratedImage ({generating, image, handleEditClicked, imageSx, itemIndex, imageIndex, handleImageRating, isLimitReached = false, onDownloadStart}: MainGeneratedImageProps) {
    return (
        <Box border={"none"} borderRadius={"20px"} width={"96%"} position={"relative"} display={"flex"} justifyContent={"center"} alignItems={"center"} padding={"20px 0px 0px 0px"}>
            <Box width={"96%"} position={"relative"} borderRadius={"20px"}  bgcolor={theme.palette.quaternary.light10} padding={"20px 20px 20px 20px"}>
                <img src={`${GEN_URL}/${image?.imageName}`} alt={"Main Image"} style={{borderRadius:"20px", margin:"0px 0px 10px 0px", width: "100%", ...imageSx}}/>
                <ImageButtonsWrapper position={"absolute"} top={{xs:"15px", md:"40px"}} right={{xs:"15px", md:"90px"}} zIndex={5}>
                <EditAndDownloadButton
                    onClick={() => handleEditClicked(itemIndex, (image && image?.parentIndex < 0 ? imageIndex : (image && image.parentIndex ? image.parentIndex : -1)), imageIndex)} disabled={generating || isLimitReached}><ImageEditIcon/></EditAndDownloadButton>
                <a
                    href={`${GEN_URL}/${image?.imageName}`}
                    download
                    style={{ textDecoration: 'none' }}
                    onClick={() => onDownloadStart?.()}
                >
                    <EditAndDownloadButton>
                        <ImageSaveAltIcon/>
                    </EditAndDownloadButton>
                </a>
                </ImageButtonsWrapper>
                <TipsTooltip sx={{top: "40px",}}/>
                
                <Box display={'flex'} position={"absolute"} bottom={"10px"} left={"20px"} zIndex={5}
                    columnGap={"5px"}>
                    {image?.rated == null ? (
                        <>
                            <GabrielToolTip title="Rate as Satisfactory">
                                <SentimentSatisfiedAltIcon sx={{cursor: "pointer", color: theme.palette.ember.main}} onClick={() => handleImageRating(itemIndex, imageIndex, true)} />
                            </GabrielToolTip>
                            <GabrielToolTip title="Rate as Dissatisfactory">
                                <SentimentVeryDissatisfiedIcon sx={{cursor: "pointer", color: theme.palette.ember.main}} onClick={() => handleImageRating(itemIndex, imageIndex, false)} />
                            </GabrielToolTip>
                        </>
                    ) :
                        <>
                            <Typography display={"flex"} alignItems={"center"} columnGap={"5px"} fontWeight={400} fontSize={"14px"} lineHeight={"1"} color={theme.palette.primary.light2} fontFamily={"Manrope"}>{image?.rated ? (
                                <SentimentSatisfiedAltIcon sx={{color: theme.palette.primary.light2, fontSize: "18px", marginBottom: "2px"}} />
                            ) : (
                                <SentimentVeryDissatisfiedIcon sx={{color: theme.palette.primary.light2, fontSize: "18px", marginBottom: "2px"}} />
                            )} Rated</Typography>
                        </>
                    } 
                </Box>
                <Disclaimer />
            </Box>
            
        </Box>
    )
}
export default MainGeneratedImage;
