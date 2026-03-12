import {Box, styled, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";

export const RequestTitle= styled(Typography)(() => ({
    fontFamily: "Manrope",
    fontSize: "24px",
    fontWeight: "600",
    lineHeight: "28px",
    color: theme.palette.quaternary.main,
    margin: "0px 0px 40px 0px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "22px",
        lineHeight: "28px",
        margin: "0px 0px 23px 0px",
    },
}));

export const RequestContactFieldsTitle= styled(Typography)(() => ({
    color: theme.palette.quaternary.main,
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
    borderBottom: "solid 1px "+theme.palette.quaternary.light9,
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
    borderRadius: "10px",
    border: "solid 1px "+theme.palette.quaternary.light8,
    flexDirection: "column",
}));
