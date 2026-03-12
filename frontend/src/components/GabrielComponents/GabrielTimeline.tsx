import {Box, Grid, styled, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";

interface GabrielTimelineItem {
    status: string;
    text: string;
}

interface GabrielTimelineComponentProps {
    items: GabrielTimelineItem[];
    progress: number;
}

type GabrielTimelineNumberProps = {
    status: string
}

export const GabrielTimelineContainer = styled(Grid)(() => ({
    flexDirection: "row",
    width: "100%",
    height: "max-content",
    position: "relative",
    justifyContent: 'space-evenly',
    alignItems: 'center',
    padding: "20px 0px"
}));

export const GabrielTimelineItemWrapper = styled(Grid)(() => ({
    flexDirection: "column",
    alignItems: "center",
    margin: "0px",
    position: "relative",
    zIndex: 2
}));

export const GabrielTimelineItem = styled(Grid)(() => ({
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
    justifyContent: "center",
}));

export const GabrielTimelineNumber = styled(Box)<GabrielTimelineNumberProps>((props) => ({
    backgroundColor: "transparent",
    color: (props.status == "active" || props.status == "completed") ? 
        theme.palette.ember.light1 : 
        theme.palette.quaternary.light4,
    width: "32px",
    height: "32px",
    position: "relative",
    overflow: "visible",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    border: (props.status == "active" || props.status == "completed") ? 
        `2px solid ${theme.palette.ember.light1}` : 
        `transparent`,
    background: (props.status == "active" || props.status == "completed") ? theme.palette.ember.light3 : theme.palette.quaternary.light10,
    backgroundClip: (props.status == "active" || props.status == "completed") ? "border-box" : "initial",
    WebkitBackgroundClip: (props.status == "active" || props.status == "completed") ? "border-box" : "initial",
    marginBottom: "6px",
    '&::before': (props.status == "active" || props.status == "completed") ? {
        content: "''",
        position: "absolute",
        top: "-2px",
        left: "-2px",
        right: "-2px",
        bottom: "-2px",
        background: theme.palette.ember.main,
        borderRadius: "50%",
        zIndex: -1
    } : {}
}));

export const GabrielTimelineDigit = styled(Typography)<GabrielTimelineNumberProps>((props) => ({
    fontFamily: "Manrope",
    fontSize: "22px",
    fontWeight: (props.status == "active" || props.status == "completed") ? "700" : "500",
    lineHeight: "20px",
    letterSpacing: "0em",
    textAlign: "center",
    color: (props.status == "active" || props.status == "completed") ? theme.palette.ember.light1 : theme.palette.quaternary.light4
}));

export const GabrielTimelineTitle = styled(Typography)<GabrielTimelineNumberProps>((props) => ({
    fontFamily: "Manrope",
    color: (props.status == "active" || props.status == "completed") ? theme.palette.ember.light1 : theme.palette.quaternary.light4,
    fontSize: "18px",
    fontWeight: (props.status == "active" || props.status == "completed") ? "700" : "500",
    lineHeight: "20px",
    textAlign: "center",
    margin: "0px",
    // background: (props.status == "active" || props.status == "completed") ? 
    //     `linear-gradient(95deg, ${theme.palette.secondary.light5} 25.4%, ${theme.palette.primary.light4} 68.96%, ${theme.palette.primary.light5} 122.07%)` : 
    //     "none",
    // backgroundClip: (props.status == "active" || props.status == "completed") ? "text" : "initial",
    // WebkitBackgroundClip: (props.status == "active" || props.status == "completed") ? "text" : "initial",
    // WebkitTextFillColor: (props.status == "active" || props.status == "completed") ? "transparent" : "initial",
}));

function GabrielTimeline({items, progress} : GabrielTimelineComponentProps) {
    return (
        <Box height={"max-content"} width={"100%"} padding={"0px 0px"}>
            <GabrielTimelineContainer container>
                <Box position={"absolute"} height="2px" width="55%"
                     bgcolor={theme.palette.quaternary.light9} left="23%" top="37%" sx={{transform: "translateY(-50%)"}}></Box>
                <Box position={"absolute"} height="2px" width={`calc(${progress}%)`}
                     bgcolor={theme.palette.ember.light1} left="23%" top="37%" sx={{transform: "translateY(-50%)"}}></Box>
                
                {items.map((item: GabrielTimelineItem, index: number) => (
                    <GabrielTimelineItemWrapper item key={index}>
                        <GabrielTimelineItem container>
                            <GabrielTimelineNumber status={item.status}>
                                <GabrielTimelineDigit status={item.status}>{index + 1}</GabrielTimelineDigit>
                            </GabrielTimelineNumber>
                            <GabrielTimelineTitle status={item.status}>{item.text}</GabrielTimelineTitle>
                        </GabrielTimelineItem>
                    </GabrielTimelineItemWrapper>
                ))}
            </GabrielTimelineContainer>
        </Box>
    );
}

export default GabrielTimeline;