import {theme} from "../../../Theme.tsx";
import {TextInput} from "../../CreatePage/CreatePageComponents.tsx";
import "@fontsource/manrope";
import React from "react";
import {InputAdornment} from "@mui/material";
import {formatNumberWithThousandSeparators} from "../../../utilities/utilities.tsx";

interface GabrielTextFieldsProps {
    name?: string;
    fullWidth?: boolean;
    required?: boolean;
    multiline?: boolean;
    rows?: number;
    value?: string;
    label?: string;
    size?: string;
    currency?: string;
    helperText?: string;
    error?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onBlurEvent?: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    sx?: {
        [key: string]: string;
    };
    inputPropsSx?: {
        [key: string]: string;
    };
}

// This is how this should be handled
// const onPriceChange = (event : React.ChangeEvent<HTMLInputElement>) => {
//     const input = event.target.value.replace(/,/g, ""); // Remove existing commas
//     if (!isNaN(Number(input))) {
//         setPrice(input);
//     }
// }

function GabrielPriceField ({name = '', value = '', label = '', rows=0, helperText = '', error = false, onChange, multiline = false, fullWidth=false, required=false, sx={}, inputPropsSx={}, onBlurEvent, size, currency} : GabrielTextFieldsProps) {
    return (
        <TextInput error={error}
                   helperText={helperText} fullWidth={fullWidth}
                   name={name} label={label}
                   value={formatNumberWithThousandSeparators(value)}
                   multiline={multiline}
                   onChange={onChange}
                   required={required}
                   onBlur={onBlurEvent}
                   rows={rows}
                   sx={{fontFamily: "Manrope",
                       fontSize: size && size == 'small' ? "14px" :"16px",
                       fontWeight: "400",
                       lineHeight: size && size == 'small' ? "18px" :"24px",
                       textAlign: "left",
                       [theme.breakpoints.down('sm')]: {
                           fontSize: "14px",
                           lineHeight: "18px",
                       },"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                           border: 'solid 1px ' + (error ? theme.palette.warning.main : (value ? theme.palette.quaternary.light8 : theme.palette.quaternary.light7))
                       },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                           border: 'solid 1px ' + (error ? theme.palette.warning.main : theme.palette.quaternary.light7)
                       },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                           border: 'solid 1px ' + (error ? theme.palette.warning.main : theme.palette.quaternary.light7)
                       },"& .MuiOutlinedInput-input": {
                           color: theme.palette.quaternary.main
                       },"&:hover .MuiOutlinedInput-input": {
                           color: theme.palette.quaternary.main
                       },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-input": {
                           color: theme.palette.quaternary.main,
                       },"& .MuiInputLabel-outlined": {
                           color: theme.palette.quaternary.main,
                       },"&:hover .MuiInputLabel-outlined": {
                           color: theme.palette.quaternary.light1,
                       },"& .MuiInputLabel-outlined.Mui-focused": {
                           color: theme.palette.quaternary.light1,
                       },
                       "& .MuiInputBase-input": {
                           padding: size && size == 'small' ? "10px 10px 10px 0px" : '16px 16px 16px 0px',
                       }, ...sx}}
                   InputProps={{
                       startAdornment: <InputAdornment disableTypography={true} sx={{
                           color: theme.palette.primary.main,
                           margin: "0px 2px 0px 5px",
                           fontFamily: "Manrope",
                           fontSize: size && size == 'small' ? "14px !important" :"16px",
                           fontWeight: "600",
                           lineHeight: size && size == 'small' ? "18px" :"24px",
                       }} position="start">{(currency == 'CAD' ? 'CAD' : '$')}</InputAdornment>,
                       sx:{
                           fontFamily: "Manrope",
                           fontSize: size && size == 'small' ? "14px" :"16px",
                           fontWeight: "400",
                           lineHeight: size && size == 'small' ? "px" :"24px",
                           textAlign: "left",
                           color: theme.palette.primary.main,
                           [theme.breakpoints.down('sm')]: {
                               fontSize: "14px",
                               lineHeight: "18px",
                           },...inputPropsSx
                       },
                       }}
                   InputLabelProps={{sx:{
                           fontFamily: "Manrope",
                           fontSize: size && size == 'small' ? "14px" :"16px",
                           fontWeight: "400",
                           lineHeight: size && size == 'small' ? "18px" :"24px",
                           textAlign: "left",
                           color: (error ? theme.palette.warning.main : theme.palette.quaternary.light7) + ' !important',
                           [theme.breakpoints.down('sm')]: {
                               fontSize: "14px",
                               lineHeight: "18px",
                           },"& .MuiInputLabel-asterisk": {
                               color: (error ? theme.palette.warning.main : theme.palette.quaternary.light7) +' !important'
                           }
                       },}}
        />
    );
}
export default GabrielPriceField;
