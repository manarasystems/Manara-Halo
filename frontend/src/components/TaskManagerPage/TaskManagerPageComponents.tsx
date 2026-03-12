import {Chip, Link, styled, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import CloseIcon from "@mui/icons-material/Close";

export const TableHeaderText= styled(Typography)(() => ({
    color: theme.palette.primary.light2,
    fontSize: "16px",
    fontFamily: "Nunito Sans",
    fontWeight: "700",
    lineHeight: "20px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const TableText= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "16px",
    fontFamily: "Nunito Sans",
    fontWeight: "400",
    lineHeight: "24px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

export const TableLink= styled(Link)(() => ({
    color: theme.palette.primary.main,
    display: 'block',
    textDecoration: 'none'
}));

export const TableChipText= styled(Chip)(() => ({
    color: theme.palette.primary.main,
    fontSize: "14px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "18px",
    padding: "4px 3px 4px 3px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "12px",
        lineHeight: "14px",
    },
}));

export const FilterChipText= styled(Chip)(() => ({
    color: theme.palette.primary.main,
    fontSize: "14px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "18px",
    padding: "4px 3px 4px 3px",
    margin: '15px 10px 0px 0px',
    backgroundColor: theme.palette.primary.light4,
    [theme.breakpoints.down('sm')]: {
        fontSize: "12px",
        lineHeight: "14px",
    },
}));

export const FilterChipRemoveButton= styled(CloseIcon)(() => ({
    fill: theme.palette.primary.main,
    fontSize:"16px !important"
}));

export const TableEmptyText= styled(Typography)(() => ({
    color: theme.palette.primary.light3,
    fontSize: "20px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "28px",
    textAlign: "center",
    margin: "270px auto 270px auto",
    [theme.breakpoints.down('sm')]: {
        fontSize: "16px",
        lineHeight: "24px",
    },
}));