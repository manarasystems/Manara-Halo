import {Box, styled, TextField, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";

type FieldControlLinkProps = {
    disabledbutton: boolean
}

export const RequestStep= styled(Typography)(() => ({
    fontFamily: "Nunito",
    fontSize: "16px",
    fontWeight: "600",
    lineHeight: "22px",
    color: theme.palette.primary.main,
    margin: "0px 0px 15px 0px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "19px",
    },
}));

export const RequestTitle= styled(Typography)(() => ({
    fontFamily: "Manrope",
    fontSize: "28px",
    fontWeight: "400",
    lineHeight: "36px",
    color: theme.palette.primary.main,
    margin: "0px 0px 40px 0px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "22px",
        lineHeight: "28px",
        margin: "0px 0px 23px 0px",
    },
}));

export const RequestContactFieldsTitle= styled(Typography)(() => ({
    color: theme.palette.quaternary.light1,
    fontFamily: "Manrope",
    fontSize: "24px",
    fontWeight: "600",
    lineHeight: "28px",
    margin: "0px 0px 30px 0px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "18px",
        lineHeight: "26px",
    }
}));

export const SODRequestTextField = styled(TextField)(() => ({
    margin: "0px 0px 30px 0px"
}));

export const RequestAddFieldsButton= styled(Typography)<FieldControlLinkProps>((props) => ({
    color: (props.disabledbutton) ? theme.palette.quaternary.light3 : theme.palette.warning.light5,
    fontFamily: "Manrope",
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "20px",
    letterSpacing: "-0.224px",
    textDecorationLine: "underline",
    textTransform: "uppercase",
    width: "max-content",
    cursor: (props.disabledbutton) ? "default" :"pointer",
    '&:hover': {
        color: (props.disabledbutton) ? theme.palette.quaternary.light3 : theme.palette.warning.light4,
    },
}));

export const RequestFieldLabelTitle= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "18",
    fontFamily: "Manrope",
    fontWeight: "700",
    lineHeight: "26px",
    margin: "0px 0px 20px 0px"
}));

export const AdditionalRequestItemBox= styled(Box)(() => ({
    borderRadius:"15px",
    border:"solid 1px "+theme.palette.quaternary.light9,
    width:"100%",
    padding:"20px",
    boxSizing:"border-box",
    margin: "0px 0px 40px 0px",
    [theme.breakpoints.down('sm')]: {
        padding:"15px",
    },
}));

export const SummaryFieldTitle= styled(Typography)(() => ({
    color: theme.palette.primary.light1,
    fontSize: "14px",
    fontFamily: 'Nunito',
    fontWeight: '400',
    lineHeight: "20px",
    wordWrap: 'break-word'
}));

export const SummaryFieldValue= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "16px",
    fontFamily: 'Nunito',
    fontWeight: '600',
    lineHeight: "20px",
    wordWrap: 'break-word'
}));

export const SummaryFieldSectionTitle= styled(Box)(() => ({
    color: theme.palette.primary.main,
    fontSize: "18px",
    fontFamily: 'Manrope',
    fontWeight: '600',
    lineHeight: "26px",
    wordWrap: 'break-word'
}));

export const SummaryValueColumnsWrapper= styled(Box)(() => ({
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    margin: "0px 0px 20px 0px"
}));

export const SummaryValueFirstColumn= styled(Box)(() => ({
    width: "40%"
}));

export const SummaryValueSecondColumn= styled(Box)(() => ({
    width: "60%"
}));

export const SummaryContactWrapper= styled(Box)(() => ({
    width: "100%",
    padding: "0px 0px 20px 0px",
    margin: "0px 0px 20px 0px",
    boxSizing: "border-box",
    borderBottom: "solid 1px "+theme.palette.primary.light3,
    '&:last-child': {
        borderBottom: "none",
        marginBottom: "0px",
        paddingBottom: "0px"
    },
}));

export const SummaryValueItemInfoColumn= styled(Box)(() => ({
    width: "50%",
    padding: "0px 20px 0px 0px",
    boxSizing: "border-box",
}));

export const SummaryValueItemInfoSectionDivider= styled(Box)(() => ({
    width: "100%",
    padding: "0px 0px 20px 0px",
    margin: "0px 0px 20px 0px",
    boxSizing: "border-box",
    borderBottom: "solid 1px "+theme.palette.primary.light4,
}));

export const SummaryItemInfoSectionTitle= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "16px",
    fontFamily: 'Manrope',
    fontWeight: '700',
    lineHeight: "24px",
    wordWrap: 'break-word',
    margin: '0px 0px 8px 0px'
}));

export const TextInput = styled(TextField) (() => ({
    fontFamily: "Manrope",
    fontSize: "16px",
    fontWeight: "400",
    lineHeight: "24px",
    textAlign: "left",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
        border: 'solid 1px '+theme.palette.primary.light4
    },"&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": {
        border: 'solid 1px '+theme.palette.primary.light2
    },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
        border: 'solid 1px '+theme.palette.primary.light2
    },"& .MuiOutlinedInput-input": {
        color: theme.palette.primary.main
    },"&:hover .MuiOutlinedInput-input": {
        color: theme.palette.primary.main
    },"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-input": {
        color: theme.palette.primary.main,
    },"& .MuiInputLabel-outlined": {
        color: theme.palette.primary.light2,
    },"&:hover .MuiInputLabel-outlined": {
        color: theme.palette.primary.light2,
    },"& .MuiInputLabel-outlined.Mui-focused": {
        color: theme.palette.primary.light2,
    }
}));

export const FormErrorText= styled(Typography)(() => ({
    color: theme.palette.error.main,
    fontSize: "13px",
    fontFamily: 'Manrope',
    fontWeight: '400',
    lineHeight: "1",
    wordWrap: 'break-word'
}));
