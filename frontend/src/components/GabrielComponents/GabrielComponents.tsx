import {Button, Container, Link, styled, Tooltip, tooltipClasses, TooltipProps} from "@mui/material";
import {theme} from "../../Theme.tsx";

type GabrielButtonProps = {
    buttonsize?: string
}

type GabrielLinkProps = {
    disabled: boolean
}

type GabrielSegmentedButtonProps = {
    buttondirection: string,
    pressed: boolean
}

export const GabrielBaseButton = styled(Button)<GabrielButtonProps>((props) => ({
    textTransform: "none",
    padding: "10px 20px",
    borderRadius: "50px",
    fontFamily: "Manrope",
    fontSize: "20px",
    fontWeight: "700",
    lineHeight: "normal",
    letterSpacing:"0px",
    minWidth: (props.buttonsize == "large") ? "320px" : ((props.buttonsize == "medium") ? "150px" : "auto"),
    display: "flex",
    alignContent: "center",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
    '&:active': {
        outline: "none",
    },
    '&:focus': {
        outline: "none",
    },
    '&:focus-within': {
        outline: "none",
    },
    [theme.breakpoints.down('sm')]: {
        width: "100%",
        minWidth: "auto",
        padding: "11px 16px 11px 16px",
    },
}));

export const PrimaryButton = styled(GabrielBaseButton)<GabrielButtonProps>((props) => ({
    color: (props.disabled) ? `${props.theme.palette.secondary.light10} !important` : props.theme.palette.quaternary.light11,
    backgroundColor: (props.disabled) ? props.theme.palette.ember.light2 : props.theme.palette.ember.main,
    '&:hover': {
        backgroundColor: (props.disabled) ? props.theme.palette.ember.light2 : props.theme.palette.ember.light1,
    },
}));

export const SecondaryButton = styled(GabrielBaseButton)<GabrielButtonProps>((props) => ({
    color: ((props.disabled) ? props.theme.palette.quaternary.light6 : props.theme.palette.quaternary.light4),
    borderColor: ((props.disabled) ? props.theme.palette.quaternary.light4 : props.theme.palette.quaternary.light8),
    border: "solid 1px"+((props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.light8),
    backgroundColor: ((props.disabled) ? props.theme.palette.quaternary.light10 : props.theme.palette.quaternary.light10),
    '&:hover': {
        color: ((props.disabled) ? props.theme.palette.quaternary.light6 : props.theme.palette.quaternary.light3),
        borderColor: ((props.disabled) ? props.theme.palette.quaternary.light4 : props.theme.palette.quaternary.light7),
        backgroundColor: ((props.disabled) ? props.theme.palette.quaternary.light10 : props.theme.palette.quaternary.light9),
    },
    '&:active': {
        borderColor: ((props.disabled) ? props.theme.palette.primary.light4 : props.theme.palette.tertiary.main),
    },
}));

export const TertiaryButton = styled(GabrielBaseButton)<GabrielButtonProps>((props) => ({
    color: (props.disabled) ? props.theme.palette.quaternary.light2 : props.theme.palette.quaternary.light2,
    backgroundColor: (props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.light9,
    opacity: (props.disabled) ? 0.4 : 1,
    '&:hover': {
        color: (props.disabled) ? props.theme.palette.quaternary.light2 : props.theme.palette.quaternary.light1,
        backgroundColor: (props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.light8,
    },
}));

export const QuaternaryButton = styled(GabrielBaseButton)<GabrielButtonProps>((props) => ({
    color: (props.disabled) ? props.theme.palette.primary.light3 : props.theme.palette.ember.main,
    backgroundColor: (props.disabled) ? props.theme.palette.primary.light5 : props.theme.palette.quaternary.light11,
    border: '1px solid' +theme.palette.ember.main,
    '&:hover': {
        color: (props.disabled) ? props.theme.palette.primary.light3 : props.theme.palette.ember.light1,
        backgroundColor: (props.disabled) ? props.theme.palette.primary.light5 : props.theme.palette.quaternary.light10,
        border: '1px solid' +theme.palette.ember.light1,
    },
}));

export const PrimaryLink = styled(Link)<GabrielLinkProps>((props) => ({
    fontWeight: "400",
    fontSize: "16px",
    fontFamily: "Manrope",
    lineHeight: '18px',
    color: (props.disabled) ? props.theme.palette.primary.light3 : theme.palette.quaternary.light5,
    textDecorationColor: (props.disabled) ? props.theme.palette.primary.light3 : theme.palette.quaternary.light5,
    cursor: (props.disabled) ? 'auto' : 'pointer',
    '&:hover': {
        color: (props.disabled) ? props.theme.palette.primary.light : theme.palette.ember.light1,
        textDecorationColor: (props.disabled) ? props.theme.palette.primary.light : theme.palette.ember.light1,
    },
}));

export const SecondaryLink = styled(Link)<GabrielLinkProps>((props) => ({
    fontWeight: "600",
    fontSize: "14px",
    fontFamily: "Manrope",
    lineHeight: '18px',
    color: (props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.main,
    textDecorationColor: (props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.main,
    cursor: (props.disabled) ? 'auto' : 'pointer',
    '&:hover': {
        color: (props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.light2,
        textDecorationColor: (props.disabled) ? props.theme.palette.quaternary.light9 : props.theme.palette.quaternary.light2,
    },
}));

export const PageContainer = styled(Container)(() => ({
    [theme.breakpoints.down('xl')]: {
        paddingLeft: "120px",
        paddingRight: "120px"
    },
    [theme.breakpoints.down('lg')]: {
        paddingLeft: "100px",
        paddingRight: "100px"
    },
    [theme.breakpoints.down('md')]: {
        paddingLeft: "40px",
        paddingRight: "40px"
    },
    [theme.breakpoints.down('sm')]: {
        paddingLeft: "20px",
        paddingRight: "20px"
    },
}));

export const SegmentedButton = styled(Button)<GabrielSegmentedButtonProps>((props) => ({
    color: (props.disabled) ? props.theme.palette.quaternary.light2 : ( props.pressed ? props.theme.palette.quaternary.light11 : props.theme.palette.quaternary.light2),
    fontFamily: "Manrope",
    fontWeight: ( props.pressed ? 700 : 600),
    zIndex: ( props.pressed ? 10 : 0),
    minWidth: "57px",
    boxSizing: "border-box",
    fontSize: "14px",
    lineHeight: "18px",
    margin: "0px 8px 0px 0px",
    textTransform: "none",
    padding: "11px 36px 11px 36px",
    backgroundColor: (props.disabled) ? '' : ( props.pressed ? props.theme.palette.ember.light1 : ''),
    borderRadius: (props.buttondirection == "left") ? "50px" : (props.buttondirection == "right" ? "50px" : "50px"),
    borderColor: (props.disabled) ? props.theme.palette.quaternary.light2: ( props.pressed ? 'none' : props.theme.palette.quaternary.light2),
    border: "solid 1px" + ((props.disabled) ? props.theme.palette.quaternary.light2 : ( props.pressed ? 'none' : props.theme.palette.quaternary.light2)),
    '&:hover': {
        backgroundColor: (props.disabled) ? '' : ( props.pressed ? props.theme.palette.ember.light2 : props.theme.palette.ember.light2),
        color: (props.disabled) ? props.theme.palette.quaternary.light11 :  props.theme.palette.quaternary.light11,
        borderColor: props.theme.palette.quaternary.light11,
    }
}));

export const GabrielToolTip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} />
))({
    [`& .${tooltipClasses.tooltip}`]: {
        padding: "10px 25px 10px 25px",
        backgroundColor: theme.palette.quaternary.light3,
        Color: theme.palette.quaternary.light11,
    },
});
