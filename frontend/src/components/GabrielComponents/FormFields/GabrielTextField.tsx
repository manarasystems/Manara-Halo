import {theme} from "../../../Theme.tsx";
import {TextInput} from "../../CreatePage/CreatePageComponents.tsx";
import "@fontsource/nunito-sans";
import React from "react";

interface GabrielTextFieldsProps {
    name?: string;
    fullWidth?: boolean;
    required?: boolean;
    multiline?: boolean;
    disabled?: boolean;
    rows?: number;
    value?: string;
    label?: string;
    helperText?: string;
    placeholder?: string;
    error?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    endAdornment?: any;
    textFieldRef?: React.RefObject<HTMLInputElement>;
    onFocusEvent?: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onBlurEvent?: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    sx?: {
        [key: string]: string;
    };
    inputPropsSx?: {
        [key: string]: string;
    };
    onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

function GabrielTextField ({name = '', value = '', label = '', rows=0, helperText = '', error = false, onChange, multiline = false, fullWidth=false,
                               required=false, sx={}, inputPropsSx={}, endAdornment, textFieldRef, onFocusEvent, onBlurEvent, placeholder, onKeyDown, disabled=false} : GabrielTextFieldsProps) {

    return (
        <TextInput error={error}
                   inputRef={textFieldRef}
                   helperText={helperText} fullWidth={fullWidth}
                   name={name} label={label}
                   value={value}
                   multiline={multiline}
                   onChange={onChange}
                   required={required}
                   rows={rows}
                   onFocus={onFocusEvent}
                   onBlur={onBlurEvent}
                   placeholder={placeholder}
                   disabled={disabled}
                   sx={{fontFamily: "Manrope",
                       fontSize: "16px",
                       fontWeight: "400",
                       lineHeight: "24px",
                       textAlign: "left",
                       [theme.breakpoints.down('sm')]: {
                           fontSize: "14px",
                           lineHeight: "18px",
                       },"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                           border: 'solid 1px ' + (error ? theme.palette.warning.light5 : (disabled ? `${theme.palette.quaternary.light7} !important` : (value ? theme.palette.quaternary.light9 : theme.palette.quaternary.light9)))
                       },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                           border: 'solid 1px ' + (error ? theme.palette.warning.light5 : (disabled ? theme.palette.quaternary.light7 : theme.palette.quaternary.light9))
                       },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                           border: 'solid 1px ' + (error ? theme.palette.warning.light5 : (disabled ? theme.palette.quaternary.light7 : theme.palette.quaternary.light9))
                       },"& .MuiOutlinedInput-input": {
                           color: theme.palette.quaternary.light3
                       },"&:hover .MuiOutlinedInput-input": {
                           color: theme.palette.quaternary.light3
                       },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-input": {
                           color: theme.palette.quaternary.light3,
                       },"& .MuiInputLabel-outlined": {
                           color: theme.palette.quaternary.light3,
                       },"&:hover .MuiInputLabel-outlined": {
                           color: theme.palette.quaternary.light3,
                       },"& .MuiInputLabel-outlined.Mui-focused": {
                           color: theme.palette.quaternary.light3,
                       }, ...sx}}
                   InputProps={{sx:{
                           fontFamily: "Manrope",
                           fontSize: "16px",
                           fontWeight: "400",
                           lineHeight: "24px",
                           textAlign: "left",
                           color: (disabled ? theme.palette.quaternary.light7 : theme.palette.quaternary.light3),
                           [theme.breakpoints.down('sm')]: {
                               fontSize: "14px",
                               lineHeight: "18px",
                           },...inputPropsSx
                       }, endAdornment: endAdornment, onKeyDown: onKeyDown}}
                   InputLabelProps={{sx:{
                           fontFamily: "Manrope",
                           fontSize: "16px",
                           fontWeight: "400",
                           lineHeight: "24px",
                           textAlign: "left",
                           color: (error ? theme.palette.warning.light5 : (disabled ? theme.palette.quaternary.light7 : theme.palette.quaternary.light3)) + ' !important',
                           [theme.breakpoints.down('sm')]: {
                               fontSize: "14px",
                               lineHeight: "18px",
                           },"& .MuiInputLabel-asterisk": {
                               color: (error ? theme.palette.warning.light5 : (disabled ? theme.palette.quaternary.light7 : theme.palette.quaternary.light3)) +' !important'
                           }
                       },}}
                   FormHelperTextProps={{sx:{
                           color: `${theme.palette.warning.light5} !important`,
                           fontFamily: "Manrope",
                           fontSize: "14px",
                       },}}/>
    );
}
export default GabrielTextField;
