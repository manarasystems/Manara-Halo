import {SecondaryButton} from "../GabrielComponents.tsx";
import {theme} from "../../../Theme.tsx";
import {Box, FormControlLabel, Popover, Typography} from "@mui/material";
import GabrielSearchField from "./GabrielSearchField.tsx";
import {GabrielCheckbox} from "./GabrielCheckbox.tsx";
import React, {useState} from "react";
import GabrielAvatar from "../GabrielAvatar.tsx";

// Custom dropdown icon component (same as GabrielSelectList)
const CustomDropdownIcon = (props: any) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none"
        {...props}
    >
        <path 
            fillRule="evenodd" 
            clipRule="evenodd" 
            d="M6.32951 9.3295C6.76884 8.89017 7.48116 8.89017 7.9205 9.3295L12 13.409L16.0795 9.32951C16.5188 8.89017 17.2312 8.89017 17.6705 9.32951C18.1098 9.76885 18.1098 10.4812 17.6705 10.9205L12.7955 15.7955C12.3562 16.2348 11.6438 16.2348 11.2045 15.7955L6.3295 10.9205C5.89016 10.4812 5.89017 9.76884 6.32951 9.3295Z" 
            fill={theme.palette.quaternary.light3}
        />
    </svg>
);

interface GabrielSearchableChecklistProps {
    label: string;
    entriesList: {name: string, checkValue: boolean}[];
    handleCloseEntriesList: () => void;
    showAvatars?: boolean;
    width?: string;
    sx?: {
        [key: string]: string;
    };
    handleEntryClicked: (_: React.ChangeEvent<HTMLInputElement>, index: number) => void;
}

function GabrielSearchableChecklist({entriesList, label, handleCloseEntriesList, showAvatars = false, handleEntryClicked, width = "auto", sx}: GabrielSearchableChecklistProps) {

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const openEntriesList = Boolean(anchorEl);
    const handleOpenEntriesClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseEntriesListWrapper = () => {
        setAnchorEl(null);
        setEntriesSearchKeyword('');
        handleCloseEntriesList();
    };

    const [entriesSearchKeyword, setEntriesSearchKeyword] = useState<string>('');
    const handleEntriesOptionsSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.currentTarget.value;
        setEntriesSearchKeyword(value);
    }

    return (
        <>
            <SecondaryButton buttonsize={"small"} aria-controls={openEntriesList ? 'basic-menu' : undefined}
                             aria-haspopup="true" id="basic-button"
                             aria-expanded={openEntriesList ? 'true' : undefined}
                             fullWidth={(width == "100%")}
                             sx={{paddingRight: '8px', paddingLeft: '8px', justifyContent: 'space-between',
                                 border: 'solid 1px ' + theme.palette.quaternary.light9,
                                 color: theme.palette.quaternary.light5,
                                 fontSize: "16px",
                                 lineHeight: "24px",
                                 textTransform: 'none',
                                 fontWeight: '400',
                                 borderRadius: '4px',
                                 backgroundColor: theme.palette.quaternary.light11,
                                 width: width,
                                 '& .MuiSvgIcon-root': {
                                     color: theme.palette.quaternary.light3,
                                 },
                                 [theme.breakpoints.down('sm')]: {
                                     fontSize: "14px",
                                     lineHeight: "18px",
                                     width: width,
                                 },'&:hover ': {
                                     border: 'solid 1px '+theme.palette.quaternary.light9,
                                     color: theme.palette.primary.main
                                 }, ...sx
                             }}
                             onClick={handleOpenEntriesClick}>{label}<CustomDropdownIcon/></SecondaryButton>
            <Popover open={openEntriesList} anchorEl={anchorEl} onClose={handleCloseEntriesListWrapper} anchorOrigin={{vertical: 'bottom', horizontal: 'center',}}
                     transformOrigin={{vertical: 'top', horizontal: 'center'}} slotProps={{paper: {sx: {borderRadius: '10px !important', marginTop: '5px', maxHeight: "400px",'&.MuiPopover-paper::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'} }} }} >
                <Box sx={{padding: "15px 15px 20px 15px"}}>
                    <GabrielSearchField sx={{width: '100%'}} label={"Search"} onChange={handleEntriesOptionsSearch} value={entriesSearchKeyword}/>
                </Box>
                <Box display={"flex"} flexDirection={"column"}>
                    {entriesList.map((entry: {name: string, checkValue: boolean}, index: number) => (
                        (entry.name.toLowerCase().includes(entriesSearchKeyword.toLowerCase()) ? (
                            <FormControlLabel sx={{padding: "13px 13px 13px 15px", margin:"0px", transition: 'all ease 250ms', '&:hover': {backgroundColor: theme.palette.ember.light2}}}
                                              control={<GabrielCheckbox checked={entry.checkValue} value={entry.name} onChange={(event) => handleEntryClicked(event, index)}/>} label={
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
            </Popover>
        </>
    );
}
export default GabrielSearchableChecklist;
