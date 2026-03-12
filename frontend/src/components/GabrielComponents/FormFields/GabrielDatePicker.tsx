import {theme} from "../../../Theme.tsx";
import "@fontsource/lora";
import "@fontsource/nunito-sans";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/nunito";
import "@fontsource/nunito-sans/600.css";
import { DatePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';


interface GabrielDatePickerProps {
    value: Dayjs | null;
    label: string;
    handleChange: (newValue: Dayjs | null) => void;
    sx?: {
        [key: string]: string;
    };
}

function GabrielDatePicker({value, label, handleChange, sx}: GabrielDatePickerProps) {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker sx={{fontFamily: "Nunito Sans !important",
                fontSize: "16px",
                fontWeight: "400",
                lineHeight: "24px",
                textAlign: "left",
                [theme.breakpoints.down('sm')]: {
                    fontSize: "14px",
                    lineHeight: "18px",
                },
                "& .MuiOutlinedInput-root": {
                    fontFamily: "Nunito Sans",
                    fontSize: "16px",
                    fontWeight: "400",
                    lineHeight: "24px",
                },
                "& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                    border: 'solid 1px '+ (value ? theme.palette.primary.light2 : theme.palette.primary.light3) + ' !important',
                },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
                    border: 'solid 1px ' + theme.palette.primary.light2,
                },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    border: 'solid 1px ' + theme.palette.primary.light2
                },"& .MuiOutlinedInput-input": {
                    color: theme.palette.primary.main
                },"&:hover .MuiOutlinedInput-input": {
                    color: theme.palette.primary.main
                },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-input": {
                    color: theme.palette.primary.main,
                },"& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline": {
                    border: 'solid 1px ' + theme.palette.error.main,
                },"& .MuiInputLabel-outlined": {
                    color: theme.palette.primary.light2,
                    fontFamily: "Nunito Sans",
                    fontSize: "16px",
                    fontWeight: "400",
                    lineHeight: "24px",
                },"&:hover .MuiInputLabel-outlined": {
                    color: theme.palette.primary.light2,
                    fontFamily: "Nunito Sans",
                    fontSize: "16px",
                    fontWeight: "400",
                    lineHeight: "24px",
                },"& .MuiInputLabel-outlined.Mui-focused": {
                    color: theme.palette.primary.light2,
                },"& .MuiInputLabel-formControl.Mui-error": {
                    color: theme.palette.error.main + ' !important',
                }, ...sx}} label={label} value={value} defaultValue={dayjs('2022-04-17')} onChange={(value: Dayjs | null) => handleChange(value)}/>
        </LocalizationProvider>
    )
}
export default GabrielDatePicker;