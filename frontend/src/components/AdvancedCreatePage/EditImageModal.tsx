import React from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    useMediaQuery,
    useTheme
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import EditGeneratedImage, { EditGeneratedImageRef } from "./EditGeneratedImage.tsx";
import GabrielTextField from "../GabrielComponents/FormFields/GabrielTextField.tsx";
import GenerateButton from "./GenerateButton.tsx";
import {
    EditSummaryItemTag,
    EditSummaryItemTagDescription,
    EditSummaryItemTagValue,
} from "./AdvancedCreatePageComponents.tsx";

interface EditImageModalProps {
    open: boolean;
    onClose: () => void;
    image: any; // GeneratedImage type
    itemInfo: any; // ItemInfo type
    editInformation: string;
    editInformationError: boolean;
    editInformationErrorText: string;
    generating: boolean;
    totalAllowedGenImagesPerItem: number;
    onEditInfoChange: (event: React.ChangeEvent<HTMLInputElement>, index: number) => void;
    onRegenerateClick: (itemIndex: number, editParentIndex: number) => void;
    onMaskChange: (maskData: string | null) => void;
    initialMaskData: string | null;
    incompleteItemInfo: (itemIndex: number) => boolean;
    itemIndex: number;
    editParentIndex: number;
    editImageRef: React.RefObject<EditGeneratedImageRef>;
    onDownloadStart?: () => void;
}

function EditImageModal({
    open,
    onClose,
    image,
    itemInfo,
    editInformation,
    editInformationError,
    editInformationErrorText,
    generating,
    totalAllowedGenImagesPerItem,
    onEditInfoChange,
    onRegenerateClick,
    onMaskChange,
    initialMaskData,
    incompleteItemInfo,
    itemIndex,
    editParentIndex,
    editImageRef,
    onDownloadStart
}: EditImageModalProps) {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

    const handleClose = () => {
        // Clear the mask when closing the dialog
        if (editImageRef.current && itemIndex > -1) {
            editImageRef.current.clearMask();
        }
        onClose();
    };

    return (
        <Dialog
            open={open}
            keepMounted
            onClose={handleClose}
            aria-describedby="edit-image-dialog"
            maxWidth={false}
            fullWidth={isSmallScreen}
            PaperProps={{ 
                sx: { 
                    borderRadius: "40px", 
                    width: "100%", 
                    maxWidth: '1290px', 
                    display: "flex", 
                    height: "100vh", 
                    maxHeight: '861px'
                } 
            }}
        >
            <DialogContent sx={{
                padding: "20px 30px 20px 30px !important", 
                boxSizing: "border-box", 
                alignItems: "stretch", 
                width: "100%", 
                [theme.breakpoints.down('md')]: {
                    width: "100%",
                }
            }}>
                <Box width={"100%"} display={"flex"} justifyContent={"end"}>
                    <CloseIcon 
                        onClick={handleClose} 
                        sx={{color: "inherit", fontSize: "20px", cursor: "pointer"}}
                    />
                </Box>
                
                <Box width={"100%"} display={"block"} height={"calc( 100% - 20px )"} boxSizing={"border-box"}>
                    <Box maxWidth={"840px"} margin={"0px auto 0px auto"} height={"100%"} boxSizing={"border-box"}>
                        <EditGeneratedImage 
                            ref={editImageRef}
                            image={image}
                            onMaskChange={onMaskChange}
                            initialMaskData={initialMaskData}
                            onDownloadStart={onDownloadStart}
                        />
                        
                        <Box width={"100%"} display={"flex"} justifyContent={"start"} margin={"20px 0px 6px 0px"} flexWrap={"wrap"} columnGap={"6px"} rowGap={"6px"}>
                            <EditSummaryItemTag>
                                <EditSummaryItemTagDescription>Category:&nbsp;</EditSummaryItemTagDescription>
                                <EditSummaryItemTagValue>
                                    {(itemInfo?.type == "other" ? (itemInfo?.otherTypeName) : itemInfo?.typeName)}
                                </EditSummaryItemTagValue>
                            </EditSummaryItemTag>
                            
                            <EditSummaryItemTag>
                                <EditSummaryItemTagDescription>Metal Type:&nbsp;</EditSummaryItemTagDescription>
                                <EditSummaryItemTagValue>{itemInfo?.metalTypeName}</EditSummaryItemTagValue>
                            </EditSummaryItemTag>
                            
                            {(itemInfo?.type == 'ER') ? (
                                <EditSummaryItemTag>
                                    <EditSummaryItemTagDescription>Shape:&nbsp;</EditSummaryItemTagDescription>
                                    <EditSummaryItemTagValue>
                                        {itemInfo?.centerStoneShapeName}
                                    </EditSummaryItemTagValue>
                                </EditSummaryItemTag>
                            ) : ""}
                        </Box>
                        
                        <Box margin={"0px auto 0px auto"} paddingBottom={"30px"} boxSizing={"border-box"} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"end"}>
                            <Box width={"100%"} display={"flex"} justifyContent={"center"}>
                                <GabrielTextField 
                                    required={true} 
                                    disabled={generating} 
                                    sx={{width: "100%", margin: "10px 0px 25px 0px"}} 
                                    value={editInformation} 
                                    name={"editInfo"} 
                                    error={editInformationError} 
                                    helperText={editInformationErrorText}
                                    label="Describe your changes" 
                                    multiline 
                                    rows={2} 
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onEditInfoChange(e, itemIndex)}
                                />
                            </Box>
                            
                            <GenerateButton 
                                incompleteItemInfo={incompleteItemInfo} 
                                itemIndex={itemIndex}
                                item={itemInfo} 
                                editMode={true}
                                totalAllowedGenImagesPerItem={totalAllowedGenImagesPerItem}
                                onRegenerateClick={() => onRegenerateClick(itemIndex, editParentIndex)}
                            />
                        </Box>
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default EditImageModal;
