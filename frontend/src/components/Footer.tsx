import {Box, Grid, Link, Menu, MenuItem, styled, Typography} from "@mui/material";
import "@fontsource/lora";
import "@fontsource/nunito-sans";
import {theme} from "../Theme.tsx";
import {PageContainer} from "./GabrielComponents/GabrielComponents.tsx";
import React from "react";
import ArrowForwardIosOutlinedIcon from '@mui/icons-material/ArrowForwardIosOutlined';

export const FooterTextStyle = styled(Typography)(({theme})=> ({
    fontSize: "16px",
    lineHeight: "21px",
    fontWeight: "400",
    cursor: "pointer",
    textDecoration: "none",
    fontFamily: "Nunito Sans",
    color: theme.palette.primary.dark,
    '&:hover': {
        color: theme.palette.tertiary.main,
    },
    [theme.breakpoints.down('lg')]: {
        fontSize: "14px",
        lineHeight: "24px",
    },
    [theme.breakpoints.down('md')]: {
        fontSize: "12px",
        lineHeight: "22px",
    },
}));

export const FooterLink = styled(Link)(({theme})=> ({
    fontSize: "16px",
    lineHeight: "21px",
    fontWeight: "400",
    cursor: "pointer",
    textDecoration: "none",
    fontFamily: "Nunito Sans",
    color: theme.palette.primary.dark,
    '&:hover': {
        color: theme.palette.tertiary.main,
    },
    [theme.breakpoints.down('lg')]: {
        fontSize: "14px",
        lineHeight: "24px",
    },
    [theme.breakpoints.down('md')]: {
        fontSize: "12px",
        lineHeight: "22px",
    },
}));

export const FooterSeparator = styled(Typography)(({theme})=> ({
    fontSize: "16px",
    lineHeight: "21px",
    fontWeight: "400",
    cursor: "pointer",
    textDecoration: "none",
    fontFamily: "Nunito Sans",
    margin:"0px 8px 0px 8px",
    color: theme.palette.primary.dark,
}));

function Footer ({display} : {display : string}) {

    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <Box zIndex={12} width={"100%"} bgcolor={"#EBEBEB"} display={{xs: "block", sm:display}} boxSizing={"border-box"}
             padding={{xs:"10px 0px 10px 0px", sm:"20px 0px 20px 0px", lg:"20px 0px 20px 0px"}}>
            <PageContainer maxWidth={"xl"}>
                <Grid item position={"relative"} sx={{
                    [theme.breakpoints.down('sm')]: {
                        width: "100%"
                    },
                }}>
                    <Grid container direction="row" maxWidth={{xs: "450px", ms:"700px", md: "600px", ml: "1200px"}}>
                        <Grid item><FooterLink>© 2023 Gabriel & Co.</FooterLink></Grid>
                        <Grid item><FooterSeparator>.</FooterSeparator></Grid>
                        <Grid item><FooterLink>Customer Service</FooterLink></Grid>
                        <Grid item><FooterSeparator>.</FooterSeparator></Grid>
                        <Grid item><FooterLink>Shop</FooterLink></Grid>
                        <Grid item><FooterSeparator>.</FooterSeparator></Grid>
                        <Grid item><FooterLink>About Us</FooterLink></Grid>
                        <Grid item><FooterSeparator>.</FooterSeparator></Grid>
                        <Grid item><FooterLink>Explore</FooterLink></Grid>
                        <Grid item><FooterSeparator>.</FooterSeparator></Grid>
                        <Grid item><FooterLink>Call (212) 519 1400</FooterLink></Grid>
                    </Grid>
                    <Box position={"absolute"}
                            right={"0px"}
                         top={{xs:"25px", ms: "5px"}}>
                        <FooterTextStyle
                            id="demo-positioned-button"
                            aria-controls={open ? 'demo-positioned-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                            onClick={handleClick}
                            sx={{
                                display:"flex",
                                alignContent: "center",
                                lineHeight: "20px",
                                textDecoration: "underline",
                                [theme.breakpoints.down('lg')]: {
                                    lineHeight: "15px"
                                }
                            }}>
                            View More <ArrowForwardIosOutlinedIcon sx={{
                                transform: "rotateZ(90deg)",
                                marginLeft:"10px",
                                fontSize: "20px",
                                [theme.breakpoints.down('lg')]: {
                                    fontSize: "15px"
                                }
                            }}/>
                        </FooterTextStyle>
                        <Menu
                            id="demo-positioned-menu"
                            aria-labelledby="demo-positioned-button"
                            anchorEl={anchorEl}
                            open={open}
                            onClose={handleClose}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'center',
                            }}
                            transformOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }} sx={{
                                bottom:"50px"
                            }}>
                            <MenuItem onClick={handleClose}>Link 1</MenuItem>
                            <MenuItem onClick={handleClose}>Link 2</MenuItem>
                            <MenuItem onClick={handleClose}>Link 3</MenuItem>
                        </Menu>
                    </Box>
                </Grid>
            </PageContainer>
        </Box>

    );
}

export default Footer;