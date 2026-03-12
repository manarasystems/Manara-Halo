import Divider from '@mui/material/Divider';
import {theme} from "../../../Theme.tsx";
import {Select, SelectChangeEvent} from "@mui/material";
import {GabrielMenuItem} from "./GabrielSelectList.tsx";
import React, {useEffect, useState} from "react";
import GabrielTextField from "./GabrielTextField.tsx";
import {formatNumberWithThousandSeparators} from "../../../utilities/utilities.tsx";

interface GabrielTextAndSelectProps {
    name?: string;
    fullWidth?: boolean;
    required?: boolean;
    multiline?: boolean;
    rows?: number;
    value?: string;
    label?: string;
    helperText?: string;
    placeholder?: string;
    error?: boolean;
    onChange?: (value: string, index: number) => void;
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
    options: string[];
    index: number;
}

function GabrielTextAndSelect({name = '', label = '', rows=0, helperText = '', error = false, onChange, multiline = false, fullWidth=false,
                                  required=false, sx={}, inputPropsSx={}, textFieldRef, onFocusEvent, onBlurEvent, placeholder, onKeyDown, options, index, value}: GabrielTextAndSelectProps) {

    useEffect(() => {
        if (!value || value.trim() === "") {
            setTextValue(value ? parseBudget(value) : "");
            setOptionValue(value ? parseCurrency(value) : (options[0] || ""));
        }
    }, [value, options]);

    const validateBudgetValue = (budget: string | undefined) => {
        // Match: number with optional currency (e.g., "5000", "5000 USD", "5000CAD", "  5000   CAD ")
        return budget ? budget.trim().match(/^(\d+(?:\.\d+)?)(?:\s*([A-Za-z]{3}))?$/) : false;
    }

    const parseBudget = (budget: string | undefined) => {
        const match = validateBudgetValue(budget);
        return  match ? match[1] : '';
    }

    const parseCurrency = (budget: string | undefined) => {
        const match = validateBudgetValue(budget);
        return  match ? match[2] : "";
    }

    const [optionValue, setOptionValue] = useState<any>((value ? parseCurrency(value) : (options && options.length > 0 ? options[0] : '')));
    const [textValue, setTextValue] = useState<string>(value ? parseBudget(value) : '');

    const onOptionChangedHandler = (event: SelectChangeEvent<HTMLInputElement>) => {
        const value: any = event.target.value;
        setOptionValue((value && typeof value === 'string' ? value: ''));
        const newValue = textValue.replace(/,/g, "");
        if (!isNaN(Number(newValue)) && onChange) {
            const formattedValue: string = formatNumberWithThousandSeparators(newValue);
            const finalValue =  formattedValue ? (formattedValue + " " + value) : '';
            onChange(finalValue, index);
        }
    }

    const onTextInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        let newValue = event.target.value.replace(/,/g, "");
        if (newValue.length > 1 && newValue[0] === "0" && newValue[1] !== ".") {
            newValue = newValue.substring(1);
        }
        if (!isNaN(Number(newValue)) && onChange) {
            const formattedValue: string = formatNumberWithThousandSeparators(newValue);
            setTextValue(formattedValue);
            const finalValue =  formattedValue ? (formattedValue + " " + optionValue) : '';
            onChange(finalValue, index);
        }
    }

    return (
        <GabrielTextField  textFieldRef={textFieldRef}
                           helperText={helperText} fullWidth={fullWidth}
                           name={name} label={label}
                           value={textValue}
                           multiline={multiline}
                           onChange={onTextInputChange}
                           required={required}
                           rows={rows}
                           onFocusEvent={onFocusEvent}
                           onBlurEvent={onBlurEvent}
                           placeholder={placeholder}
                           sx={sx}
                           inputPropsSx={{paddingRight: "0px", ...inputPropsSx}}
                           onKeyDown={onKeyDown}
                           endAdornment={
            <>
                <Divider sx={{ height: 28, m: 0.5 }} color={theme.palette.quaternary.main} orientation="vertical" />
                <Select onChange={onOptionChangedHandler} sx={{
                    fontFamily: "Manrope",
                    fontSize: "16px",
                    lineHeight: "24px",
                    border: "none !important",
                    padding: "0px 0px 0px 0px !important",

                    [theme.breakpoints.down('sm')]: {
                        fontSize: "14px",
                        lineHeight: "18px",
                    },"& .MuiOutlinedInput-notchedOutline": {
                        border: "none !important",
                    },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                        border: "none !important",
                    },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: "none !important",
                    },"& .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.main
                    },"&:hover .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.main
                    },"&.Mui-focused .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.main,
                    },"& .MuiInputLabel-outlined": {
                        color: theme.palette.quaternary.light5,
                    },'&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        border: "none !important",
                    },'&:hover .MuiOutlinedInput-notchedOutline': {
                        border: "none !important",
                    },
                    "&:after": {
                        border: "none !important",
                    },
                    "& .MuiSvgIcon-root": {
                        color: (error ? theme.palette.error.main : theme.palette.quaternary.light5),
                    }}}
                        value={optionValue}>
                    {options.map((option: any, index: number) => (
                        <GabrielMenuItem key={index} value={option}>{option}</GabrielMenuItem>
                    ))}
                </Select>
            </>
        }/>
    );
}
export default GabrielTextAndSelect;
