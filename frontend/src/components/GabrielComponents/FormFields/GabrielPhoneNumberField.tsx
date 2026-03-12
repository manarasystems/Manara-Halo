import {theme} from "../../../Theme.tsx";
import MuiPhoneNumber from "material-ui-phone-number-2";
import "@fontsource/nunito-sans";

interface GabrielPhoneFieldsProps {
    name?: string;
    defaultCountry?: string;
    fullWidth?: boolean;
    required?: boolean;
    value?: string;
    label?: string;
    helperText?: string;
    error?: boolean;
    onChange?: (value: string | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    sx?: {
        [key: string]: string;
    };
}
function GabrielPhoneNumberField ({name = '', defaultCountry='us', value = '', label = '', helperText = '', error = false, onChange, fullWidth=false, required=false, sx={}} : GabrielPhoneFieldsProps) {
    return (
        <MuiPhoneNumber fullWidth={fullWidth} name={name} defaultCountry={defaultCountry}
                        variant={"outlined"} value={value}
                        error={error} required={required}
                        helperText={helperText}
                        label={label}
                        onChange={(ev: string | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                            if (onChange) {
                                onChange(ev);
                            }
                        }}
                        inputProps={{sx:{
                                fontFamily: "Manrope",
                                fontSize: "16px",
                                fontWeight: "400",
                                lineHeight: "24px",
                                textAlign: "left",
                                [theme.breakpoints.down('sm')]: {
                                    fontSize: "14px",
                                    lineHeight: "18px",
                                },
                            },}}
                        InputLabelProps={{sx:{
                                fontFamily: "Manrope",
                                fontSize: "16px",
                                fontWeight: "400",
                                lineHeight: "24px",
                                textAlign: "left",
                                color: (error ? theme.palette.error.main : theme.palette.primary.main) + ' !important',
                                [theme.breakpoints.down('sm')]: {
                                    fontSize: "14px",
                                    lineHeight: "18px",
                                },"& .MuiInputLabel-asterisk": {
                                    color: (error ? theme.palette.error.main : theme.palette.primary.main) +' !important'
                                }
                            }}}
                        FormHelperTextProps={{ style: { color: theme.palette.error.main } }}
                        sx={{fontFamily: "Manrope",
                            fontSize: "16px",
                            fontWeight: "400",
                            lineHeight: "24px",
                            textAlign: "left",
                            [theme.breakpoints.down('sm')]: {
                                fontSize: "14px",
                                lineHeight: "18px",
                            },"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                                border: 'solid 1px '+ (error ? theme.palette.error.main + ' !important' : (value ? theme.palette.quaternary.light9 : theme.palette.quaternary.light9))
                            },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                                border: 'solid 1px ' + (error ? theme.palette.error.main + ' !important' : theme.palette.quaternary.light9)
                            },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                border: 'solid 1px ' + (error ? theme.palette.error.main + ' !important' : theme.palette.quaternary.light9)
                            },"& .MuiOutlinedInput-input": {
                                color: (error ? theme.palette.error.main + ' !important' : theme.palette.primary.main)
                            },"&:hover .MuiOutlinedInput-input": {
                                color: (error ? theme.palette.error.main + ' !important' : theme.palette.primary.main)
                            },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-input": {
                                color: (error ? theme.palette.error.main + ' !important' : theme.palette.primary.main)
                            },"& .MuiInputLabel-outlined": {
                                color: (error ? theme.palette.error.main + ' !important' : theme.palette.primary.light2),
                                padding: (value ? '0px !important' : 'auto'),
                            },"&:hover .MuiInputLabel-outlined": {
                                color: (error ? theme.palette.error.main + ' !important' : theme.palette.primary.light2),
                            },"& .MuiInputLabel-outlined.Mui-focused": {
                                color: (error ? theme.palette.error.main + ' !important' : theme.palette.primary.light2),
                                padding: '0px !important',
                            }, ...sx}}
        />
    );
}
export default GabrielPhoneNumberField;