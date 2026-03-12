// this will still require a lot of work to be fixed
// it will only work if it was not a multi select
// to be completed later
// it will either work for select one at a time or if there is a toggle item
import {theme} from "../../../Theme.tsx";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import {Box, FormControlLabel, Typography} from "@mui/material";
import {GabrielCheckbox} from "./GabrielCheckbox.tsx";
import React, {useState} from "react";
import GabrielTextField from "./GabrielTextField.tsx";
import GabrielAvatar from "../GabrielAvatar.tsx";

interface GabrielSearchableDropDownProps {
    label: string;
    entriesList: {name: string, checkValue: boolean}[];
    handleCloseEntriesList: () => void;
    showAvatars?: boolean;
    width?: string;
    resultWidth?: string;
    handleEntryClicked: (_: React.ChangeEvent<HTMLInputElement>, index: number) => void;
}

function GabrielSearchableDropDown({entriesList, label, handleCloseEntriesList, showAvatars = false, handleEntryClicked, width, resultWidth = "max-content"}: GabrielSearchableDropDownProps) {

    const [openEntriesList, setOpenEntriesList] = useState<boolean>(false);
    const handleOpenEntriesClick = () => {
        setOpenEntriesList(true);
    };

    const handleCloseEntriesListWrapper = () => {
        setEntriesSearchKeyword('');
        setOpenEntriesList(false);
        handleCloseEntriesList();
    };

    const [entriesSearchKeyword, setEntriesSearchKeyword] = useState<string>('');

    const handleEntriesOptionsSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.currentTarget.value;
        setEntriesSearchKeyword(value);
    }

    // const tagsFieldRef = useRef<HTMLInputElement | null>(null);
    //
    const handleTagsFieldAdornmentClick = () => {
        setOpenEntriesList(true);
    };

    const handleEntryClickedWrapper = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {
        event.stopPropagation();
        setOpenEntriesList(true);
        handleEntryClicked(event, index);
    }

    return (
        <Box position={"relative"} width={width} display={"flex"} justifyContent={"center"} tabIndex={0} onFocus={handleOpenEntriesClick} onBlur={handleCloseEntriesListWrapper}>
            <GabrielTextField fullWidth={true} label={label} value={entriesSearchKeyword} onChange={handleEntriesOptionsSearch} endAdornment={<ArrowDropDownIcon onClick={handleTagsFieldAdornmentClick}/>} />
            <Box display={(openEntriesList ? "block" : "none")} position={"absolute"} top={"55px"}>
                <Box display={"flex"} flexDirection={"column"} sx={{ backgroundColor: theme.palette.primary.light7, width: resultWidth,
                    borderRadius: '10px !important', marginTop: '5px', maxHeight: "400px", overflowY: "auto",
                    '&::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'},
                    boxShadow: "0px 5px 5px -3px rgba(0,0,0,0.2),0px 8px 10px 1px rgba(0,0,0,0.14),0px 3px 14px 2px rgba(0,0,0,0.12)"
                }}>
                    {entriesList.map((entry: {name: string, checkValue: boolean}, index: number) => (
                        (entry.name.toLowerCase().includes(entriesSearchKeyword.toLowerCase()) ? (
                            <FormControlLabel sx={{padding: "13px 13px 13px 15px", margin:"0px", transition: 'all ease 250ms', '&:hover': {backgroundColor: theme.palette.primary.light6}}}
                                              control={<GabrielCheckbox checked={entry.checkValue} value={entry.name} onChange={(event) => handleEntryClickedWrapper(event, index)}/>} label={
                                <Box display={"flex"} alignItems={"center"} paddingLeft={"10px"}>
                                    {showAvatars ? (<GabrielAvatar name={entry.name}/>) : ''}
                                    <Typography sx={{fontSize: "16px", lineHeight: "24px", marginLeft: (showAvatars ? "20px" : ""),
                                        [theme.breakpoints.down('sm')]: {
                                            fontSize: "14px",
                                            lineHeight: "18px",
                                        },
                                    }}>{entry.name}</Typography>
                                </Box>
                            }/>
                        ) : '')
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
export default GabrielSearchableDropDown;
