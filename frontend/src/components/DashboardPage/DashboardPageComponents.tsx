import {Box, styled, Typography, TableCell, Link} from "@mui/material";
import {theme} from "../../Theme.tsx";

export const ContentRoundedBoxWrapper = styled(Box)(() => ({
    display: "flex",
    flexDirection: "column"
}));

export const ContentRoundedBox = styled(Box)(() => ({
    backgroundColor: theme.palette.quaternary.light10,
    width: "100%",
    borderRadius: "30px",
    padding: '30px',
    boxSizing: "border-box",
    margin: "0px 0px 20px 0px"
}));

export const TableMainWrapperBox = styled(Box)(() => ({
    overflow: 'hidden',
    width: "100%",
    height: "100%",
    position: "relative",
    padding: "0px 10px 0px 0px",
    flex: '1',
    boxSizing: 'border-box',
}));

export const TableWrapperBox = styled(Box)(() => ({
    width: "100%",
    height: "100%",
    position: "relative",
    overflow: "auto",
    display: "flex",
}));

export const TableHeaderText= styled(Typography)(() => ({
    color: theme.palette.quaternary.main,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "24px",
        [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
            lineHeight: "18px",
    },
}));

export const TableText= styled(Typography)(() => ({
    color: theme.palette.quaternary.light3,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "400",
    lineHeight: "24px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const RoundedTableCell = styled(TableCell)(() => ({
    backgroundColor: theme.palette.quaternary.light11,
    color: theme.palette.quaternary.light3,
    border: "none",
    '&:first-child': {
        borderRadius: "10px 0px 0px 10px"
    },
    '&:last-child': {
        borderRadius: "0px 10px 10px 0px"
    },
    padding: "0px"
}));

export const TableRoundedLink= styled(Link)(() => ({
    color: theme.palette.quaternary.light3,
    display: 'flex',
    textDecoration: 'none',
    padding: "16px",
    height:"100%",
    boxSizing: "border-box",
    alignContent: "center",
    alignItems: "center"
}));

export const TableHeaderCell = styled(TableCell)(() => ({
    border: "none",
    paddingBottom: "10px",
    paddingTop: "10px"
}));

export const FadeBox = styled(Box)(() => ({
    height: '54px',
    position: "absolute",
    background: `linear-gradient(180deg, ${theme.palette.quaternary.light11}00 0%, ${theme.palette.quaternary.light11}CC 53.74%, ${theme.palette.quaternary.light11} 100%)`,
    bottom: "10px",
    left: "20px",
    right: "25px"
}));

export const TableEmptyText= styled(Typography)(() => ({
    color: theme.palette.quaternary.light3,
    fontSize: "20px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "28px",
    textAlign: "center",
    margin: "auto",
    [theme.breakpoints.down('sm')]: {
        fontSize: "16px",
        lineHeight: "24px",
    },
}));

export const StatsText= styled(Typography)(() => ({
    color: theme.palette.quaternary.light3,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "400",
    lineHeight: "24px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const StatsNumber= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "24px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "40px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "20px",
        lineHeight: "28px",
    },
}));

export const RoundedBoxTitle= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "20px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "28px",
}));
