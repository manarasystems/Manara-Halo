import {styled, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";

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
