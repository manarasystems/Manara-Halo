import Slider from "react-slick";
import React, {useRef} from 'react';
import {GabrielCheckbox} from "../GabrielComponents/FormFields/GabrielCheckbox.tsx";
import {Box, CircularProgress} from "@mui/material";
import { theme } from "../../Theme.tsx";
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import {GEN_URL} from "../../constants/apiEndpoints.tsx";

interface GeneratedImage {
    imageName: string;
    checked: boolean;
    selected: boolean;
}

interface GeneratedImagesCarouselProps {
    isGenerating: boolean;
    generatedImages: GeneratedImage[];
    handleOnGeneratedThumbnailCheckboxClicked: (_: React.MouseEvent<HTMLButtonElement> | React.ChangeEvent<HTMLInputElement>, itemIndex: number, imageIndex: number) => void;
    handleOnGeneratedThumbnailClicked: (itemIndex: number, imageIndex: number) => void;
    index: number;
}

function GeneratedImagesCarousel({index, isGenerating, generatedImages, handleOnGeneratedThumbnailCheckboxClicked, handleOnGeneratedThumbnailClicked}: GeneratedImagesCarouselProps) {
    const sliderRef = useRef<Slider | null>(null);

    const settings = {
        dots: false,
        // centerMode: true,
        // centerPadding: '60px',
        infinite: false,
        speed: 500,
        slidesToShow: 4,
        slidesToScroll: 1,
        initialSlide: 1
    };
    return (
        <Box width={"100%"} margin={"20px 0px 0px 0px"}>
            <Box className="slider-container" position={"relative"}>
                <Box position={"absolute"} top={"0px"} bottom={"0px"} left={"0px"} width={{xs:"60px", xt:"112px"}} zIndex={"2"}
                     sx={{background:"linear-gradient(to right, rgba(255,255,255,1) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%)"}}/>
                <Box position={"absolute"} top={"0px"} bottom={"0px"} right={"0px"} width={{xs:"60px", xt:"112px"}} zIndex={"2"}
                     sx={{background:"linear-gradient(to left, rgba(255,255,255,1) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%)"}}/>
                <Slider ref={sliderRef} {...settings}>
                    {/*<Box/>*/}
                    {generatedImages.map((singleGeneratedImage: GeneratedImage, generatedImage: number) => (
                        <Box padding={{xs:"0px 5px 0px 5px", xt:"0px 10px 0px 10px"}} boxSizing={"border-box"}>
                            <Box boxSizing={"border-box"} border={"solid 1px "+(singleGeneratedImage.selected ? theme.palette.tertiary.main : theme.palette.primary.light3)} position={"relative"} sx={{borderRadius:"10px",
                                cursor: "pointer"}} key={generatedImage}>
                                <GabrielCheckbox sx={{position: "absolute", top: "0px", right: "0px", zIndex:"5", pointerEvents: "auto"
                                }} checked={singleGeneratedImage.checked} value={singleGeneratedImage.checked}
                                                 onChange={(event: React.MouseEvent<HTMLButtonElement> | React.ChangeEvent<HTMLInputElement>) => {handleOnGeneratedThumbnailCheckboxClicked(event ,index, generatedImage)}}/>
                                <img src={`${GEN_URL}/${singleGeneratedImage.imageName}`} alt={`Image ${generatedImage}`} style={{borderRadius:"10px", width: "100%"}} onClick={() => {handleOnGeneratedThumbnailClicked(index, generatedImage)}}/>
                            </Box>
                        </Box>
                    ))}
                    {isGenerating ? (
                        <Box padding={{xs:"0px 5px 0px 5px", xt:"0px 10px 0px 10px"}} boxSizing={"border-box"}>
                            <Box boxSizing={"border-box"} border={"solid 1px "+theme.palette.primary.light3} borderRadius={"10px"} position={"relative"} color={theme.palette.tertiary.main} bgcolor={theme.palette.primary.light6}>
                                <Box paddingTop={"100%"} position={"relative"}>
                                    <Box position={"absolute"} top={"0px"} left={"0px"} right={"0px"} bottom={"0px"} display={"flex"} justifyContent={"center"} alignItems={"center"}>
                                        <CircularProgress color={"inherit"} size={"40px"}/>
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    ) : ""}
                    <Box/>
                </Slider>
            </Box>
            <Box display={"flex"} flexDirection={"row"} justifyContent={"center"} columnGap={"30px"} width={"100%"} margin={"20px 0px 0px 0px"}>
                <Box display={"flex"} alignItems={"center"} justifyContent={"center"} padding={"0px"} bgcolor={theme.palette.primary.light5} borderRadius={"50%"}
                     onClick={() => sliderRef.current?.slickPrev()} sx={{cursor: "pointer"}}>
                    <ChevronLeftIcon sx={{color: "relative"}}/>
                </Box>
                <Box display={"flex"} alignItems={"center"} justifyContent={"center"} padding={"0px"} bgcolor={theme.palette.primary.light5} borderRadius={"50%"}
                     onClick={() => sliderRef.current?.slickNext()} sx={{cursor: "pointer"}}>
                    <ChevronRightIcon sx={{color: "relative"}}/>
                </Box>
            </Box>
        </Box>
    );
}
export default GeneratedImagesCarousel;
