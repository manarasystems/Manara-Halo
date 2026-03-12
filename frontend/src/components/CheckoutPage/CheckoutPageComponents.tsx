import {theme} from "../../Theme.tsx";
import {Box, styled, Typography} from "@mui/material";

export const ContentRoundedBox = styled(Box)(() => ({
    boxSizing: "border-box",
    backgroundColor: "none",
    borderRadius: "4px",
}));

export const ContentInnerRoundedBox = styled(Box)(() => ({
    boxSizing: "border-box",
    backgroundColor: theme.palette.quaternary.light11,
    // padding: "20px",
    borderRadius: "4px",
    width: "100%",
}));

export const SummaryItemBox = styled(Box)(() => ({
    boxSizing: "border-box",
    width: "33%",
    height: "38px",
    display: "flex",
    alignContent: "center",
    alignItems: "center",
    justifyContent: "center",
    justifyItems: "center",
}));

export const InputTitle = styled(Typography)(() => ({
    fontSize: "16px",
    fontWeight: "600",
    fontFamily: "Manrope",
    lineHeight: "28px",
    margin: "0px 0px 18px 0px",
    color: theme.palette.quaternary.main,
}));

export const InputSubtitle = styled(Typography)(() => ({
    fontSize: "16px",
    fontWeight: "600",
    fontFamily: "Manrope",
    lineHeight: "24px",
    margin: "0px 0px 18px 0px",
    color: theme.palette.quaternary.main,
}));

export const TinyExpandText = styled(Typography)(() => ({
    fontSize: "14px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "18px",
    margin: "0px 0px 18px 0px",
    color: theme.palette.quaternary.light2,
}));

export const PriceText = styled(Typography)(() => ({
    fontSize: "12px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "24px",
    margin: "0px 0px 18px 0px",
    color: theme.palette.quaternary.light5,
}));

export const PriceWrapper = styled(Box)(() => ({
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignContent: "center",
    alignItems: "flex-start",
    justifyContent: "space-between",
    justifyItems: "space-between",
}));

export const PriceDetailsWrapper = styled(Box)(() => ({
    boxSizing: "border-box",
    display: "flex",
    flexDirection:"row",
    justifyContent: "start",
    justifyItems: "start",
}));

export const DisclaimerText = styled(Typography)(() => ({
    fontSize: "16px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "20px",
    color: theme.palette.quaternary.main,
}));

export const ItemTextInfo = styled(Typography)(() => ({
    fontSize: "14px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "20px",
    color: theme.palette.quaternary.light3,
}));

export const DisclaimerTextSemiBoldSpan = styled(Typography)(() => ({
    display: "inline-block",
    fontSize: "12px",
    fontWeight: "600",
    fontFamily: "Manrope",
    lineHeight: "20px",
    color: theme.palette.quaternary.light3,
}));

export const PriceTags = styled(Typography)(() => ({
    display: "inline-block",
    fontSize: "14px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "20px",
    textAlign: "right",
    color: theme.palette.quaternary.light3,
    [theme.breakpoints.down('ml')]: {
        textAlign: "left"
    },
}));

export const PriceTagsTitle = styled(Typography)(() => ({
    fontSize: "12px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "20px",
    textAlign: "center",
    color: theme.palette.quaternary.light3,
    [theme.breakpoints.down('ml')]: {
        textAlign: "left"
    },
}));

export const ItemContentInnerRoundedBox = styled(Box)(() => ({
    boxSizing: "border-box",
    backgroundColor: theme.palette.quaternary.light10,
    padding: "15px",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "start",
    alignContent: "start",
    columnGap:"30px",
    [theme.breakpoints.down('sm')]: {
        width: "100%",
    },
}));

export const ItemContentInnerRoundedBoxFull = styled(Box)(() => ({
    boxSizing: "border-box",
    backgroundColor: theme.palette.primary.light6,
    padding: "20px",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "start",
    alignContent: "start",
    columnGap:"30px",
    width: "100%",
    [theme.breakpoints.down('sm')]: {
        width: "100%",
    }
}));

export const BillingAddressInfoBoxWrapper = styled(Box)(() => ({
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
}));

export const BillingAddressInfoBox = styled(Box)(() => ({
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    padding: "25px 0px 0px 0px",
    width: "250px"
}));

export const AddressSubtitle = styled(Typography)(() => ({
    fontSize: "12px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "24px",
    color: theme.palette.quaternary.light5,
}));

export const AddressText = styled(Typography)(() => ({
    boxSizing: "border-box",
    fontSize: "16px",
    fontWeight: "400",
    fontFamily: "Manrope",
    lineHeight: "18px",
    padding: "0px 30px 0px 0px",
    color: theme.palette.quaternary.main,
}));
