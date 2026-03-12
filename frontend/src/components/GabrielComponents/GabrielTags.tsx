import GabrielTextField from "./FormFields/GabrielTextField.tsx";
import {theme} from "../../Theme.tsx";
import {Box, Typography} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import React, {useState} from "react";

interface GabrielTagsProps {
    fullWidth?: boolean;
    label?: string;
    helperText?: string;
    placeholder?: string;
    tags?: string[];
    onDelete: (index: number, fileIndex: number) => void;
    onAddTagEntered: (index: number, tag: string) => void;
    index: number;
}

function GabrielTags({fullWidth = true, label = '', helperText = '', placeholder = '', tags, onDelete, onAddTagEntered, index} : GabrielTagsProps) {
    const [tagTextValue, setTagTextValue] = useState<string>('');

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && onAddTagEntered) {
            if (!tags?.includes(tagTextValue.trim())) {
                onAddTagEntered(index, tagTextValue.trim());
                setTagTextValue('');
            } else {
                setTagTextValue('');
            }
        }
    }

    const handleTagTextFieldChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        const lastChar = value.slice(-1);
        if(value.length < 30 && lastChar !== ',') {
            setTagTextValue(value);
        }
    }

    const onBlurHandler = (_: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setTagTextValue('');
    }

    return (
        <>
            <GabrielTextField fullWidth={fullWidth} label={label} onKeyDown={handleKeyDown} placeholder={placeholder} helperText={helperText} onBlurEvent={onBlurHandler} onChange={handleTagTextFieldChanged} value={tagTextValue}/>
            <Box display={"flex"} width={"100%"} flexWrap={"wrap"} margin={"20px 0px 20px 0px"}>
                {tags && tags.length > 0 && (
                    tags.map((tag: string, index: number) => (
                        <Box key={index} bgcolor={theme.palette.quaternary.light10} borderRadius={"16px"} display={"flex"} alignItems={"center"} padding={"4px 12px 4px 12px"} margin={"0px 10px 10px 0px"}>
                            <Typography color={theme.palette.quaternary.light3} fontFamily={"Nunito Sans"} fontWeight={600} fontSize={"14px"} lineHeight={"18px"} overflow={"hidden"} maxWidth={"100%"} sx={{wordBreak: "break-all"}}>{tag}</Typography>
                            <CloseIcon onClick={() => onDelete(0, index)} sx={{
                                fontSize: "14px",
                                color: theme.palette.quaternary.light3,
                                cursor: "pointer",
                                margin: "0px 0px 0px 7px",
                            }}/>
                        </Box>
                    ))
                )}
            </Box>
        </>
    );
}
export default GabrielTags;
