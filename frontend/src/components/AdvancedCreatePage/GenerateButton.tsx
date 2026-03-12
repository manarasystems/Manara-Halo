import {CircularProgress} from "@mui/material";
import Sparkles from "../DesignElements/Sparkles.tsx";
import {PrimaryButton} from "../GabrielComponents/GabrielComponents.tsx";

interface GenerateButtonProps {
    item: ItemInfo;
    itemIndex: number;
    totalAllowedGenImagesPerItem: number;
    incompleteItemInfo: (itemIndex: number) => void;
    onRegenerateClick: (itemIndex: number, editedItemIndex: number) => void;
    editItemIndex?: number;
    editMode?: boolean;
}

function GenerateButton ({item, itemIndex, totalAllowedGenImagesPerItem, incompleteItemInfo, onRegenerateClick, editMode, editItemIndex} : GenerateButtonProps) {
    return (
        <PrimaryButton sx={{minWidth:"180px !important", letterSpacing:"0px"}}
                       disabled={(item?.generatedImages?.length >= totalAllowedGenImagesPerItem) || item?.generating || incompleteItemInfo(itemIndex)}
                       onClick={() => onRegenerateClick(itemIndex, (editItemIndex ? editItemIndex : -1))}>
            {item?.generating ? (<><CircularProgress color={"inherit"} size={"18px"}/><span style={{minWidth:"140px", paddingLeft:"5px", textAlign:"left"}}>Generating</span></>) :
                (editMode ? (
                    (<><Sparkles/><span style={{minWidth:"140px", paddingLeft:"10px", textAlign:"left"}}>{editMode ? 'Generate Image' : 'Generate'}</span></>)
                ) :
                    (item?.mainInformationFieldLocked ? (<><Sparkles/><span style={{minWidth:"140px", paddingLeft:"10px", textAlign:"left"}}>Edit To Regenerate</span></>) :
                        (<><Sparkles/><span style={{minWidth:"140px", paddingLeft:"10px", textAlign:"left"}}>Generate Image</span></>)
                    )
                )
            }
        </PrimaryButton>
    )
}
export default GenerateButton;
