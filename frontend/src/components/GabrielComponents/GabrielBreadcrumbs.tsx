import {Box, Breadcrumbs, Link, Typography} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import {theme} from "../../Theme.tsx";

interface GabrielBreadcrumbsLink {
    text: string;
    url: string;
}

interface GabrielBreadcrumbsComponentProps {
    backLink?: string;
    links: GabrielBreadcrumbsLink[];
    title: string;
    textColor: string | undefined;
}

function GabrielBreadcrumbs({backLink, links, title, textColor} : GabrielBreadcrumbsComponentProps) {
    const HandleBacklinkClicked = () => {
        window.history.back();
    }
    return (
        <Box display={"flex"} flexDirection={"row"} alignContent={"center"} alignItems={"center"}
             color={textColor}>
            {backLink && backLink != '' ? <Link color={"inherit"} href={backLink}><ArrowBackIcon width={"30px"} height={"30px"} sx={{marginRight: "20px"}}/></Link>
                : <Link color={"inherit"} onClick={HandleBacklinkClicked} sx={{cursor: "pointer"}}><ArrowBackIcon width={"30px"} height={"30px"} sx={{marginRight: "20px"}}/></Link>}
            <Box display={"flex"} flexDirection={"column"}>
                <Breadcrumbs color={theme.palette.quaternary.light2} aria-label="breadcrumb"
                             separator={<KeyboardArrowRightIcon sx={{margin: "0px",
                                 [theme.breakpoints.down('sm')]: {
                                    margin: "0px -8px 0px -8px"
                             },}}/>}>
                    {links.map((link: GabrielBreadcrumbsLink, Index: number) => (
                        (link.url != "" ?
                            <Link key={Index} fontFamily={"Manrope"} fontSize={{xs:"14px", sm: "18px"}} lineHeight={{xs:"19px", sm: "24px"}} underline={"hover"} fontWeight={400} color={theme.palette.quaternary.light2} href={link.url}>{link.text}</Link> :
                            <Typography key={Index} fontFamily={"Manrope"} fontSize={{xs:"12px", sm: "18px"}}  lineHeight={{xs:"26px", sm: "26px"}} color={theme.palette.quaternary.light2} fontWeight={600}>{link.text}</Typography>
                        )
                    ))}
                </Breadcrumbs>
                <Typography color={"inherit"} fontFamily={"Manrope"} fontWeight={700} fontSize={{xs:"18px", sm: "28px"}} lineHeight={{xs:"23px", sm: "35px"}}>{title}</Typography>
            </Box>
        </Box>
    );
}
export default GabrielBreadcrumbs;
