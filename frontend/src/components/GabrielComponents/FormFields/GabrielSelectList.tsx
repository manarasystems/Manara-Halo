import {theme} from "../../../Theme.tsx";
import {Box, FormControl, FormHelperText, InputLabel, MenuItem, Select, SelectChangeEvent, styled} from "@mui/material";
import "@fontsource/nunito-sans";
import "@fontsource/nunito-sans/600.css";
import "@fontsource/nunito-sans/400.css";

// Custom dropdown icon component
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
            fill="currentColor"
        />
    </svg>
);

interface GabrielSelectListProps {
    options: any[];
    formControlStylesProps?: React.CSSProperties;
    value?: any;
    helperText?: string;
    label?: string;
    labelId?: string;
    id?: string;
    isFullWidth?: boolean;
    index?: number;
    name?: string;
    warning?: boolean;
    error?: boolean;
    required?: boolean;
    onClick?: () => void;
    disabled?: boolean;
    onChange: (event: SelectChangeEvent<HTMLInputElement>, index: number) => void;
    sx?: {
        [key: string]: string;
    };
}

export const GabrielMenuItem = styled(MenuItem)(({ theme }) => ({
    fontSize: "16px",
    lineHeight: "16px",
    fontWeight: "500",
    fontFamily: "Manrope",
    padding: "14px",
    borderBottom: "solid 1px " + theme.palette.quaternary.light9,
    '&:hover': {
        backgroundColor: theme.palette.ember.light2 + ' !important',
        color: theme.palette.quaternary.main,
    },
    '&.Mui-selected': {
        color: theme.palette.quaternary.light11,
        backgroundColor: theme.palette.ember.main + ' !important',
        fontWeight: "600",
    }, '&.Mui-focusVisible': {
        backgroundColor: theme.palette.ember.light2 + ' !important',
    },'&.Mui-selected:hover': {
        backgroundColor: theme.palette.ember.light2 + ' !important',
    }
}));

export const GabrielClickableMenuItem = styled(Box)(({ theme }) => ({
    fontSize: "14px",
    lineHeight: "18px",
    fontWeight: "400",
    fontFamily: "Manrope",
    padding: "14px",
    borderBottom: "solid 1px " + theme.palette.primary.light4,
    '&:hover': {
        backgroundColor: theme.palette.tertiary.light4 + ' !important',
        color: theme.palette.tertiary.main,
    },
    '&.Mui-selected': {
        backgroundColor: theme.palette.primary.light7 + ' !important',
        fontWeight: "600",
    }, '&.Mui-focusVisible': {
        backgroundColor: theme.palette.primary.light7 + ' !important',
    },'&.Mui-selected:hover': {
        backgroundColor: theme.palette.tertiary.light4 + ' !important',
    }
}));

function GabrielSelectList ({ options, formControlStylesProps, value, label, labelId, id, isFullWidth = false, disabled, required, onChange, index = 0, name = '', warning=false, error=false, helperText='', sx={}}: GabrielSelectListProps) {
    const hasError = error || warning;
    return (
        <FormControl fullWidth={isFullWidth} sx={{ ...formControlStylesProps, outlineColor: theme.palette.quaternary.light9, 
            backgroundColor: theme.palette.quaternary.light11, }} >
            <InputLabel id="cad-status" sx={{
                fontSize: "16px",
                fontWeight: "400",
                lineHeight: "24px",
                fontFamily: "Manrope",
                display: 'flex',
                color: (hasError ? theme.palette.error.main : theme.palette.quaternary.light5) + ' !important',
                [theme.breakpoints.down('sm')]: {
                    fontSize: "14px",
                    lineHeight: "18px",
                }
            }}>{label}</InputLabel>
            <Select
                disabled={disabled}
                required={required}
                labelId={labelId}
                id={id}
                value={value}
                label={label}
                onChange={(event: SelectChangeEvent<HTMLInputElement>) => onChange(event, index)}
                name={name}
                IconComponent={CustomDropdownIcon}
                MenuProps={{
                    disableScrollLock: true,
                    PaperProps: {
                        sx: {
                            borderRadius: '5px',
                        },
                    },
                    sx: {
                        '& ul' : {padding: '0px !important'},
                    },
                }}
                inputProps={{
                    classes: {
                        icon: {fill: (hasError ? theme.palette.error.main : theme.palette.ember.main)},
                        root: {fill: (hasError ? theme.palette.error.main : theme.palette.ember.main)},
                    },
                }}
                sx={{
                    fontSize: "16px",
                    lineHeight: "24px",
                    '& .MuiSvgIcon-root': {
                        color: (disabled ? `${theme.palette.quaternary.light3} !important` : (hasError ? theme.palette.error.main : theme.palette.ember.main)),
                        top: 'calc(45% - .5em) !important',
                    },
                    '& .MuiSelect-icon': {
                        top: 'calc(45% - .5em) !important',
                    },
                    '& .MuiOutlinedInput-inputAdornedEnd': {
                        '& .MuiSvgIcon-root': {
                            top: 'calc(45% - .5em) !important',
                        }
                    },
                    [theme.breakpoints.down('sm')]: {
                        fontSize: "14px",
                        lineHeight: "18px",
                    },"& .MuiOutlinedInput-notchedOutline": {
                        border: 'solid 1px ' + (hasError ? theme.palette.error.main : (disabled ? `${theme.palette.quaternary.light7} !important` : (value ? theme.palette.quaternary.light8 : theme.palette.quaternary.light9)))//'solid 1px '+ (value ? theme.palette.primary.light2 : theme.palette.primary.light3)
                    },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                        border: 'solid 1px ' + (hasError ? theme.palette.error.main : theme.palette.quaternary.light9)//border: 'solid 1px '+theme.palette.primary.light2
                    },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: 'solid 1px ' + (hasError ? theme.palette.error.main : theme.palette.quaternary.light9)//border: 'solid 1px '+theme.palette.primary.light2
                    },"& .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.main
                    },"&:hover .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.main
                    },"&.Mui-focused .MuiOutlinedInput-input": {
                        color: theme.palette.quaternary.main,
                    },"& .MuiInputLabel-outlined": {
                        color: theme.palette.ember.light2,
                    },'&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        border: 'solid 1px ' + (hasError ? theme.palette.error.main : theme.palette.quaternary.light9)//border: 'solid 1px '+theme.palette.primary.light2
                    },'&:hover .MuiOutlinedInput-notchedOutline': {
                        border: 'solid 1px ' + (hasError ? theme.palette.error.main : theme.palette.quaternary.light9)//border: 'solid 1px '+theme.palette.primary.light2
                    },
                    "&:after": {
                        borderBottomColor: (hasError ? theme.palette.error.main : theme.palette.ember.light2),
                    },
                    ...sx
            }}
            >
                {options}
            </Select>
            {helperText ? (<FormHelperText sx={{color: (hasError ? theme.palette.error.main : theme.palette.primary.light2)}}>{helperText}</FormHelperText>) : ''}
        </FormControl>
    );
}
export default GabrielSelectList;
