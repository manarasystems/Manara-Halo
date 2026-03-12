import {Box, IconButton, TextField} from "@mui/material";
import {theme} from "../../../Theme.tsx";
import "@fontsource/nunito-sans";
import SearchIcon from "@mui/icons-material/Search";
// import HighlightOffIcon from '@mui/icons-material/HighlightOff';

interface GabrielSearchFieldsProps {
    value?: string;
    label?: string;
    helperText?: string;
    error?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSearchClick?: () => void;
    onFocusOut?: () => void;
    sx?: any;
}

function GabrielSearchField({value = '', label = '', helperText = '', error = false, onChange, onSearchClick, onFocusOut, sx={}} : GabrielSearchFieldsProps) {

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && onSearchClick) {
            onSearchClick();
        }
    }

    return (
        <Box position={"relative"} display={'flex'} alignItems={"center"}>
            <TextField
                sx={{fontFamily: "Manrope",
                    fontSize: "16px",
                    fontWeight: "400",
                    lineHeight: "18px",
                    textAlign: "left",
                    borderRadius: '54px',
                    backgroundColor: theme.palette.quaternary.light11,
                    [theme.breakpoints.down('sm')]: {
                        fontSize: "14px",
                        lineHeight: "18px",
                    },"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                        border: 'none',
                        borderRadius: '54px'
                    },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                        bborderRadius: '54px'
                    },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderRadius: '54px'
                    },"& .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.light4
                    },"&:hover .MuiOutlinedInput-input": {
                        color: theme.palette.primary.main
                    },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.light4,
                    },"& .MuiInputLabel-outlined": {
                        color: theme.palette.quaternary.light4,
                        padding: '0px !important',
                        transform: 'translate(40px, 14px) scale(1) !important',
                        transition: 'none !important',
                        opacity: '1',
                    },"&:hover .MuiInputLabel-outlined": {
                        color: theme.palette.quaternary.light4,
                        transform: 'translate(40px, 14px) scale(1) !important',
                        transition: 'none !important',
                        opacity: '1',
                    },"& .MuiInputLabel-outlined.Mui-focused": {
                        color: theme.palette.quaternary.light4,
                        padding: '0px !important',
                        transform: 'translate(40px, 14px) scale(1) !important',
                        transition: 'none !important',
                        opacity: '0',
                    },"& .MuiInputLabel-outlined.MuiInputLabel-shrink": {
                        transform: 'translate(40px, 14px) scale(1) !important',
                        transition: 'none !important',
                        opacity: '0',
                    }, ...sx
                }} label={label} onChange={onChange} onBlur={onFocusOut} value={value} helperText={helperText} error={error} InputProps={{sx : {paddingLeft: '30px',}
                // ,endAdornment: value && (
                //     <HighlightOffIcon sx={{fontSize: '20px', cursor: 'pointer'}}/>),
                ,onKeyDown: handleKeyDown
            }} InputLabelProps={{ sx: { paddingLeft: '30px', transition: 'none !important', transform: 'translate(40px, 14px) scale(1) !important'} }}>
            </TextField>
            <IconButton type="button" sx={{ p: '5px', position: 'absolute', left: '5px'}} aria-label="search" onClick={onSearchClick}>
                <SearchIcon />
            </IconButton>
        </Box>
    );
}
export default GabrielSearchField;
