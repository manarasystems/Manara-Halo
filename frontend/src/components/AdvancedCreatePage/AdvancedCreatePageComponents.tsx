import {Box, styled, TextField, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import {TertiaryButton} from "../GabrielComponents/GabrielComponents.tsx";
import EditIcon from "@mui/icons-material/Edit";
import SaveAltIcon from "@mui/icons-material/SaveAlt";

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
    color: theme.palette.primary.main,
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
    color: theme.palette.quaternary.main,
    fontSize: "20px",
    fontFamily: "Manrope",
    fontWeight: "700",
    lineHeight: "26px",
    margin: "0px 0px 20px 0px"
}));

export const RequestFieldInfoLine= styled(Typography)(() => ({
    color: theme.palette.quaternary.light3,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "400",
    lineHeight: "20px",
}));

export const AdditionalRequestItemBox= styled(Box)(() => ({
    borderRadius:"15px",
    border:"solid 1px "+theme.palette.quaternary.light9,
    width:"100%",
    padding:"20px 20px 0px 20px",
    boxSizing:"border-box",
    margin: "0px 0px 20px 0px",
    [theme.breakpoints.down('sm')]: {
        padding:"15px",
    },
}));

export const SummaryFieldTitle= styled(Typography)(() => ({
    color: theme.palette.quaternary.light3,
    fontSize: "12px",
    fontFamily: 'Manrope',
    fontWeight: '400',
    lineHeight: "20px",
    wordWrap: 'break-word'
}));

export const SummaryFieldValue= styled(Typography)(() => ({
    color: theme.palette.quaternary.main,
    fontSize: "16px",
    fontFamily: 'Manrope',
    fontWeight: '400',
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
    width: "100%"
}));

export const SummaryValueSecondColumn= styled(Box)(() => ({
    width: "100%"
}));

export const SummaryContactWrapper= styled(Box)(() => ({
    width: "100%",
    padding: "20px 20px 20px 20px",
    margin: "0px 0px 20px 0px",
    boxSizing: "border-box",
    border: "solid 1px "+theme.palette.quaternary.light9,
    borderRadius: "5px",
    '&:last-child': {
        marginBottom: "0px",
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
    // borderBottom: "solid 1px "+theme.palette.primary.light4,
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

export const EditAndDownloadButton= styled(TertiaryButton)(() => ({
    padding: "12px 12px 12px 12px",
    borderRadius: "10px",
    width: "48px",
    height: "48px",
    [theme.breakpoints.down('sm')]: {
        padding: "12px 12px 12px 12px",
    }
}));

export const ImageEditIcon= styled(EditIcon)(() => ({
    color: "inherit",
    fontSize: "20px",
}));

export const ImageSaveAltIcon= styled(SaveAltIcon)(() => ({
    color: "inherit",
    fontSize: "20px",
}));

export const ImageButtonsWrapper= styled(Box)(() => ({
    display: "flex",
    columnGap: "10px",
}));

export const GeneratedImagesWrapper= styled(Box)(() => ({
    display: "flex",
    flexDirection: "column",
    margin: "22px 0px 0px 0px",
    borderRadius: "20px",
    width: "96%",
    border: `solid 1px ${theme.palette.quaternary.light9}`,
    boxSizing: "border-box",
}));


export const FieldsInsideInfoWrapper= styled(Box)(() => ({
    borderRadius: "10px",
    width: "100%",
    padding: "18px 20px 18px 20px",
    backgroundColor: theme.palette.quaternary.light10,
    boxSizing: "border-box",
}));

export const SummaryGeneratedImages= styled(Box)(() => ({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: "20px",
    columnGap: "20px",
    boxSizing: "border-box",
    padding: "15px 0px 30px 0px",
}));

export const SummaryGeneratedImageWrapper= styled(Box)(() => ({
    width: "119px",
    height: "119px",
    boxSizing: "border-box",
    padding: "2px 9px 2px 9px",
    display: "flex",
    // position: "relative",
    borderRadius: "10px",
    border: "solid 1px "+theme.palette.quaternary.light8,
    flexDirection: "column",
}));

export const SummaryGeneratedImageTitle= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "12px",
    fontFamily: "Manrope",
    fontWeight: "500",
    lineHeight: "18px",
    position: "absolute",
    top: "9px",
    right: "9px",
    left: "9px",
    letterSpacing: "0px",
    maxWidth: "200px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
}));

export const EditSummaryItemTag= styled(Box)(() => ({
    padding: "16px 15px 16px 15px",
    backgroundColor: theme.palette.ember.light3,
    boxSizing: "border-box",
    borderRadius: "5px",
    [theme.breakpoints.down('sm')]: {
        padding: "14px 13px 14px 13px",
    }
}));

export const EditSummaryItemTagDescription= styled(Box)(() => ({
    color: theme.palette.quaternary.light1,
    fontFamily: "Manrope",
    fontSize: "16px",
    fontWeight: "400",
    lineHeight: "24px",
    display: "inline-block",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "14px",
    },
}));

export const EditSummaryItemTagValue= styled(Box)(() => ({
    color: theme.palette.quaternary.main,
    fontFamily: "Manrope",
    fontSize: "16px",
    fontWeight: "800",
    lineHeight: "24px",
    display: "inline-block",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "14px",
    },
}));

export const HintPoint= styled(Typography)(() => ({
    fontWeight: "400",
    fontSize: "14px",
    lineHeight: "14px",
    color: theme.palette.quaternary.light1,
    fontFamily: "Manrope",
    padding:"0px 0px 0px 5px"
}));

export const FormErrorText= styled(Typography)(() => ({
    color: theme.palette.error.main,
    fontSize: "13px",
    fontFamily: 'Nunito Sans',
    fontWeight: '400',
    lineHeight: "1",
    wordWrap: 'break-word',
    margin: "10px 0px 0px 0px"
}));
