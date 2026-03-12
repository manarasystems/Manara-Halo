import {TextField} from "@mui/material";
import {theme} from "../../Theme.tsx";
import {forwardRef} from "react";

interface ChatBoxMessageInputFieldsProps {
    multiline?: boolean;
    value?: string;
    label?: string;
    helperText?: string;
    error?: boolean;
    disabled?: boolean;
    autofocus?: boolean;
    ref?: HTMLInputElement;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    sx?: {
        [key: string]: string;
    };
}

const ChatBoxMessageInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, ChatBoxMessageInputFieldsProps>(
    ({ value = '', onChange, disabled, autofocus}, ref) => {
    return (
        <TextField
            maxRows={10}
            variant={"standard"}
            value={value}
            multiline
            placeholder={"Write a message..."}
            onChange={onChange}
            disabled={disabled}
            autoFocus={autofocus}
            inputRef={ref}
            sx={{
                flex:1,
                fontFamily: "Nunito Sans",
                fontSize: "16px",
                fontWeight: "400",
                lineHeight: "24px",
                textAlign: "left",
                [theme.breakpoints.down('sm')]: {
                    fontSize: "14px",
                    lineHeight: "18px",
                },
                "& .MuiOutlinedInput-root": {
                    "& fieldset": {
                        border: "none",
                    },
                    "&:hover fieldset": {
                        border: "none",
                    },
                    "&.Mui-focused fieldset": {
                        border: "none",
                    },
                },
                "& .MuiInputBase-root": {
                    "&:before": {
                        borderBottom: "none",
                    },
                    "&:after": {
                        borderBottom: "none",
                    },
                },
                "& .MuiInput-underline:before": {
                    borderBottom: "none",
                },
                "& .MuiInput-underline:after": {
                    borderBottom: "none",
                },
                "& .MuiInputBase-input": {
                    color: theme.palette.primary.main,
                },
                "&:hover .MuiInputBase-input": {
                    color: theme.palette.primary.main,
                },
                "& .MuiInputBase-input.Mui-focused": {
                    color: theme.palette.primary.main,
                },
                "& .MuiInputLabel-outlined": {
                    color: theme.palette.primary.light2,
                },
                "&:hover .MuiInputLabel-outlined": {
                    color: theme.palette.primary.light2,
                },
                "& .MuiInputLabel-outlined.Mui-focused": {
                    color: theme.palette.primary.light2,
                },
            }}
            InputProps={{
                disableUnderline: true,
            }}
        />
    );
    }
);
export default ChatBoxMessageInput;
