import {Box, Chip, styled, Table, TableCell, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";

export const HeaderItemTitle= styled(Typography)(() => ({
    color: theme.palette.quaternary.main,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "24px",
    margin: "0px 0px 3px 0px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const HeaderItemValue= styled(Typography)(() => ({
    color: theme.palette.quaternary.main,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "400",
    lineHeight: "20px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const HeaderItemWrapper = styled(Box)(() => ({
    display: "flex",
    flexDirection: "column",
    margin: "0px 0px 0px 0px",
}));

export const TableChipText= styled(Chip)(() => ({
    color: theme.palette.primary.main,
    fontSize: "14px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "18px",
    padding: "4px 3px 4px 3px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "12px",
        lineHeight: "14px",
    },
}));

export const TableHeaderText= styled(Typography)(() => ({
    color: theme.palette.quaternary.light2,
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
    color: theme.palette.quaternary.main,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "400",
    lineHeight: "24px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const CellInnerBox = styled(Box)(() => ({
    display: "flex",
    flexDirection: "column",
    height: "100%",
    fontFamily: "Manrope"
}));

export const MessagingRoundedBox = styled(Box)(() => ({
    width: "100%",
    border: "none",
    borderRadius: "15px",
    backgroundColor: theme.palette.quaternary.light11,
}));

export const FadeBox = styled(Box)(() => ({
    height: '54px',
    position: "absolute",
    background: "linear-gradient(to top, " + theme.palette.primary.light7 + "ff , " + theme.palette.primary.light7 + "99 , " + theme.palette.primary.light7 + "00)",
    bottom: "0px",
    left: "0px",
    right: "0px",
}));

export const DetailsTableCell = styled(TableCell)(() => ({
    padding: "0px",
}));

export const DetailsTable = styled(Table)(() => ({
    minWidth: 650,
    '& thead tr th' : {
        borderBottom: "none"
    },

    '& tbody tr td' : {
        borderBottom: "none",
        backgroundColor: theme.palette.quaternary.light11,
    },

    '& tbody tr:first-child td' : {
        overflow: "hidden",
    },

    '& tbody tr:first-child td:first-child' : {
        borderRadius: "10px 0px 0px 0px",
    },

    '& tbody tr:first-child td:last-child' : {
        borderRadius: "0px 10px 0px 0px",
    },

    '& tbody tr:first-child td > div' : {
        borderRadius: "0px 0px 0px 0px",
        // borderTop: `solid 1px ${theme.palette.primary.light3}`,
        borderRight: `none`,
        borderBottom: `solid 1px ${theme.palette.quaternary.light9}`,
        borderLeft: `none`,
        height: "100%",
        padding: "20px 0px 20px 0px"
    },
    '& tbody tr:first-child td:first-child > div' : {
        borderRadius: "0px 0px 0px 0px",
        // borderTop: `solid 1px ${theme.palette.primary.light3}`,
        borderRight: `none`,
        // borderBottom: `solid 1px ${theme.palette.primary.light3}`,
        // borderLeft: `solid 1px ${theme.palette.primary.light3}`,
    },
    '& tbody tr:first-child td:last-child > div' : {
        borderRadius: "0px 0px 0px 0px",
        // borderTop: `solid 1px ${theme.palette.primary.light3}`,
        // borderRight: `solid 1px ${theme.palette.primary.light3}`,
        // borderBottom: `solid 1px ${theme.palette.primary.light3}`,
        borderLeft: `none`,
    },

    '& tbody tr td > div' : {
        borderTop: `none`,
        borderRight: `none`,
        borderBottom: `solid 1px ${theme.palette.quaternary.light9}`,
        borderLeft: `none`,
        height: "100px",
        padding: "20px 20px 20px 20px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "row",
        alignItems: "center"
    },
    '& tbody tr td:first-child > div' : {
        borderTop: `none`,
        borderRight: `none`,
        // borderBottom: `solid 1px ${theme.palette.primary.light3}`,
        // borderLeft: `solid 1px ${theme.palette.primary.light3}`,
    },
    '& tbody tr td:last-child > div' : {
        borderTop: `none`,
        // borderRight: `solid 1px ${theme.palette.primary.light3}`,
        // borderBottom: `solid 1px ${theme.palette.primary.light3}`,
        borderLeft: `none`,
    },

    '& tbody tr:last-child td' : {
        overflow: "hidden",
    },

    '& tbody tr:last-child td:first-child' : {
        borderRadius: "0px 0px 0px 10px",
    },

    '& tbody tr:last-child td:last-child' : {
        borderRadius: "0px 0px 10px 0px",
    },

    '& tbody tr:last-child td > div' : {
        margin: "0px 0px 10px 0px",
        borderBottom: `none`,
        borderRadius: "0px 0px 0px 0px",
    },
    '& tbody tr:last-child td:first-child > div' : {
        borderRadius: "0px 0px 0px 0px",
    },
    '& tbody tr:last-child td:last-child > div' : {
        borderRadius: "0px 0px 0px 0px",
    },
}));

export const DetailsTableItemsContentInnerBox = styled(Box)(() => ({
    display: "flex",
    flexDirection: "row",
    alignItems: "end"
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

export const TableMainWrapperBox = styled(Box)(() => ({
    overflow: 'hidden',
    width: "100%",
    // height: "500px",
    position: "relative",
    padding: "0px 10px 0px 0px",
    flex: '1',
    boxSizing: 'border-box',
}));

export const HeavyFadeBox = styled(Box)(() => ({
    height: '54px',
    position: "absolute",
    background: "linear-gradient(to top, " + theme.palette.primary.light7 + "ff , " + theme.palette.primary.light7 + "bb , " + theme.palette.primary.light7 + "00)",
    bottom: "0px",
    left: "0px",
    right: "0px",
}));

export const FormErrorText= styled(Typography)(() => ({
    color: theme.palette.error.main,
    fontSize: "13px",
    fontFamily: 'Manrope',
    fontWeight: '400',
    lineHeight: "1",
    wordWrap: 'break-word'
}));
