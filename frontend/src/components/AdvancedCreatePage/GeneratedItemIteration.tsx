import {Box, CircularProgress, Typography} from "@mui/material";
import {GabrielCheckbox} from "../GabrielComponents/FormFields/GabrielCheckbox.tsx";
import React, { useState } from "react";
import {GEN_URL, N8N_ESTIMATION_API_ENDPOINT2} from "../../constants/apiEndpoints.tsx";
import axios from 'axios';
import GabrielReadMore from "../GabrielComponents/GabrielReadMore.tsx";
import {
    EditAndDownloadButton,
    ImageButtonsWrapper,
    ImageEditIcon,
    ImageSaveAltIcon
} from "./AdvancedCreatePageComponents.tsx";
import { theme } from "../../Theme.tsx";
import { SecondaryButton } from "../GabrielComponents/GabrielComponents.tsx";
import PriceEstimatorModal from "./PriceEstimatorModal.tsx";
import ThreeDVideoModal from "./3DVideoModal.tsx";

interface ItemReferencesProps {
    isLoader?: boolean;
    generating?: boolean;
    generatedImage: GeneratedImage;
    itemIndex: number;
    imageIndex: number
    key: string | number;
    itemType: string;
    metalType: string;
    additionalInfo?: string;
    handleOnGeneratedThumbnailClicked: (itemIndex: number, imageIndex: number) => void;
    handleEditClicked: (itemIndex: number, imageIndex: number, actualImageIndex: number) => void;
    handleOnGeneratedThumbnailCheckboxClicked: (event: React.MouseEvent<HTMLButtonElement> | React.ChangeEvent<HTMLInputElement> ,itemIndex: number, imageIndex: number) => void;
    isLimitReached?: boolean;
    onVideoJobIdGenerated?: (itemIndex: number, imageIndex: number, jobId: string) => void;
    onVideoJobIdCleared?: (itemIndex: number, imageIndex: number) => void;
    onDownloadStart?: () => void;
    onPriceEstimateCached?: (itemIndex: number, imageIndex: number, data: any, priceRange?: string) => void;
}

function GeneratedItemIteration({isLoader = false, key, generatedImage, handleOnGeneratedThumbnailClicked, itemIndex, imageIndex, handleOnGeneratedThumbnailCheckboxClicked,
                                    generating, handleEditClicked, itemType, metalType, additionalInfo, isLimitReached = false, onVideoJobIdGenerated, onVideoJobIdCleared,
                                    onDownloadStart, onPriceEstimateCached}: ItemReferencesProps) {
    const [priceModalOpen, setPriceModalOpen] = useState(false);
    const [estimatedPrice, setEstimatedPrice] = useState<string>('');
    const [videoModalOpen, setVideoModalOpen] = useState(false);
    const [isLoadingApiData, setIsLoadingApiData] = useState(false);
    const [apiData, setApiData] = useState<any>(null);

    const handleEstimatePriceClick = async () => {
        if (generatedImage.priceEstimate) {
            const cachedData = generatedImage.priceEstimate;
            const clonedData = cachedData ? JSON.parse(JSON.stringify(cachedData)) : null;
            setApiData(clonedData);
            setEstimatedPrice(
                generatedImage.priceEstimateRange ||
                generatedImage.priceEstimate?.Estimated_Price_Range ||
                generatedImage.priceEstimate?.price_range ||
                estimatedPrice
            );
            setPriceModalOpen(true);
            return;
        }
        try {
            setIsLoadingApiData(true);
            
            const requestData = {
                url: `${GEN_URL}/${generatedImage.imageName}`,
                item_type: itemType || '',
                metal_type: metalType || '',
                description: additionalInfo || '',
            };

            console.log('Fetching price estimation data:', requestData);

            const response = await axios.post(
                N8N_ESTIMATION_API_ENDPOINT2,
                requestData,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 300000
                }
            );

            console.log('API Response:', response.data);
            
            // Set the API data and open the modal
            if (response.data) {
                const resolvedData = response.data[0] || response.data;
                setApiData(resolvedData);
                if (onPriceEstimateCached) {
                    onPriceEstimateCached(itemIndex, imageIndex, resolvedData);
                }
                setPriceModalOpen(true);
            }
        } catch (error) {
            console.error('Error fetching price estimation data:', error);
            alert('Error loading price estimation data. Please try again.');
        } finally {
            setIsLoadingApiData(false);
        }
    };

    return (
        <>
        <Box width={{xs: "100%"}} boxSizing={"border-box"} borderTop={`solid 1px ${theme.palette.quaternary.light7}`} position={"relative"}
             key={key} display={"flex"} flexDirection={"column"} padding={"25px 20px 25px 20px"}
             bgcolor={(generatedImage.selected ? theme.palette.quaternary.light10 : "transparent")} className={"image-iteration"} rowGap={"10px"}>
            
            {/* Top row: Image + Text + Buttons */}
            <Box display={"flex"} columnGap={"10px"} alignItems={"center"} justifyContent={"space-between"} flexWrap={"wrap"} rowGap={"10px"} minHeight={"78px"}>
                <Box display={"flex"} columnGap={"14px"} alignItems={"center"} flexWrap={"wrap"} rowGap={"10px"}>
                    {!isLoader ? (
                        <>
                            <GabrielCheckbox sx={{pointerEvents: "auto", padding: "0px", height: "max-content"}} checked={generatedImage.checked} value={generatedImage.checked}
                                             onChange={(event: React.MouseEvent<HTMLButtonElement> | React.ChangeEvent<HTMLInputElement>) => {handleOnGeneratedThumbnailCheckboxClicked(event ,itemIndex, imageIndex)}}/>
                            <img onClick={() => {handleOnGeneratedThumbnailClicked(itemIndex, imageIndex)}} src={`${GEN_URL}/${generatedImage.imageName}`} alt={`Image ${generatedImage}`}
                                 style={{border:`solid 1px ${theme.palette.quaternary.light9}`, borderRadius:"10px", width: "78px", cursor: "pointer"}}
                            />
                        </>
                    ) : (
                        <>
                            <Box width={"16px"}/>
                            <Box color={theme.palette.tertiary.main} width={"78px"} display={"flex"} alignItems={"center"} justifyContent={"center"}>
                                <CircularProgress sx={{ color: theme.palette.ember.light1 }} size={"40px"}/>
                            </Box>
                        </>
                    )}

                    <Box width={{xs:"100%", sm:"250px", ms:"350px", md:"250px", mx:"100%", xt:"390px"}} display={"flex"} flexDirection={"column"} rowGap={"2px"}>
                        <Typography fontWeight={700} fontSize={"16px"} lineHeight={"24px"} color={theme.palette.quaternary.light1} fontFamily={"Manrope"}>
                            {generatedImage.version}
                        </Typography>
                        <Typography fontWeight={400} fontSize={"16px"} lineHeight={"24px"} color={theme.palette.quaternary.light1} fontFamily={"Manrope"}>
                            <GabrielReadMore moreToggleText={"View More"} lessToggleText={"View Less"} count={14} clipMode={"words"} ellipsis={true}
                                             sx={{color: theme.palette.quaternary.main, fontSize: "16px", textTransform: "capitalize", textDecorationColor: theme.palette.quaternary.main}}
                                             content={generatedImage.prompt}
                                />
                        </Typography>
                    </Box>
                </Box>
                
                {!isLoader ? (
                    <ImageButtonsWrapper>
                        <Box sx={{borderRight: `solid 2px ${theme.palette.quaternary.light7}`}}>
                            <SecondaryButton
                                buttonsize="small"
                                onClick={handleEstimatePriceClick}
                                disabled={generating || isLoadingApiData}
                                sx={{
                                    padding: "10px 20px",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: "18px",
                                    marginRight: "10px",
                                    // [theme.breakpoints.down('ml')]: {
                                    //     fontSize: "15px",
                                    // },
                                }}
                            >
                                {isLoadingApiData && <CircularProgress size={16} sx={{ color: theme.palette.ember.light1 }} />}
                                Estimate Price
                            </SecondaryButton>
                        </Box>
                        <SecondaryButton
                            buttonsize="small"
                            onClick={() => {
                                setVideoModalOpen(true);
                            }}
                            disabled={generating}
                            sx={{
                                padding: "10px 20px",
                                fontSize: "20px",
                                // [theme.breakpoints.down('ml')]: {
                                //     fontSize: "15px",
                                // },
                            }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="24" viewBox="0 0 28 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M13.5669 0L17.288 2.14866L20.3499 3.9161L13.5651 7.83307L6.78214 3.91697L9.84484 2.14866L13.566 0H13.5669ZM17.6762 21.445L12.6961 18.8883V20.7692C9.57973 20.6652 6.7882 20.0103 4.73052 19.0026C2.62518 17.9716 1.32298 16.5975 1.32298 15.1264C1.32298 14.1179 1.94332 13.1501 3.01592 12.3071C3.82773 11.6703 4.88387 11.1124 6.12368 10.6627V12.8902L9.84484 15.0389L12.9049 16.8055V8.97152L6.12281 5.05628V8.5929V9.26869C4.5529 9.79026 3.21346 10.4721 2.19978 11.2683C0.805747 12.3626 0 13.683 0 15.1255C0 17.1434 1.58637 18.929 4.15176 20.1844C6.38186 21.2761 9.37872 21.9848 12.6953 22.0905V24L17.6753 21.4433L17.6762 21.445ZM21.0092 9.26956C22.5791 9.79113 23.9186 10.473 24.9322 11.2692C26.3263 12.3635 27.132 13.6838 27.132 15.1264C27.132 16.3497 26.5498 17.4864 25.5162 18.475C24.5112 19.4367 23.0721 20.2589 21.3358 20.8732C20.9919 20.9945 20.615 20.8143 20.4937 20.4703C20.3724 20.1272 20.5526 19.7495 20.8966 19.6282C22.4639 19.0737 23.7418 18.3528 24.6073 17.5246C25.3758 16.789 25.8099 15.9729 25.8099 15.1264C25.8099 14.1179 25.1896 13.1501 24.117 12.3071C23.3052 11.6703 22.249 11.1124 21.0092 10.6627V12.8902L17.288 15.0389L14.2279 16.8055V8.97325L21.0101 5.05801V8.59377V9.26956H21.0092Z" fill={theme.palette.ember.main}/>
                            </svg>
                        </SecondaryButton>
                        <EditAndDownloadButton onClick={() => handleEditClicked(itemIndex, (generatedImage.parentIndex < 0 ? imageIndex : generatedImage.parentIndex), imageIndex)} disabled={generating || isLimitReached}><ImageEditIcon/></EditAndDownloadButton>
                        <a
                            href={`${GEN_URL}/${generatedImage.imageName}`}
                            download
                            style={{ textDecoration: 'none' }}
                            onClick={() => onDownloadStart?.()}
                        >
                            <EditAndDownloadButton>
                                <ImageSaveAltIcon/>
                            </EditAndDownloadButton>
                        </a>
                    </ImageButtonsWrapper>
                ) : ''}
            </Box>
            
            {/* Bottom row: Estimated price on the right */}
            {estimatedPrice && (
                <Box display={"flex"} justifyContent={"flex-start"}>
                    <Typography fontWeight={400} fontSize={"18px"} lineHeight={"18px"} color={theme.palette.ember.main} fontFamily={"Manrope"}>
                        Estimated Retail Price <b>{estimatedPrice}</b>
                    </Typography>
                </Box>
            )}
        </Box>
        
        <PriceEstimatorModal
            open={priceModalOpen}
            onClose={() => {
                setPriceModalOpen(false);
            }}
            imageUrl={`${GEN_URL}/${generatedImage.imageName}`}
            itemType={itemType}
            metalType={metalType}
            apiData={apiData}
            onPriceEstimated={(priceRange) => {
                setEstimatedPrice(priceRange);
                if (onPriceEstimateCached && (apiData || generatedImage.priceEstimate)) {
                    onPriceEstimateCached(itemIndex, imageIndex, apiData ?? generatedImage.priceEstimate, priceRange);
                }
            }}
        />
        
        <ThreeDVideoModal
            open={videoModalOpen}
            onClose={() => setVideoModalOpen(false)}
            imageUrl={`${GEN_URL}/${generatedImage.imageName}`}
            title="3D Model Preview"
            videoJobId={generatedImage.videoJobId}
            onJobIdGenerated={(jobId) => {
                if (onVideoJobIdGenerated) {
                    onVideoJobIdGenerated(itemIndex, imageIndex, jobId);
                }
            }}
            onJobIdCleared={() => {
                if (onVideoJobIdCleared) {
                    onVideoJobIdCleared(itemIndex, imageIndex);
                }
            }}
            genId={generatedImage.genId}
        />
        </>
    );
}
export default GeneratedItemIteration;
