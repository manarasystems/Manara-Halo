import {PrimaryButton, SecondaryButton} from "./GabrielComponents.tsx";
import {theme} from "../../Theme.tsx";
import {Box, styled, Typography} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {ReactNode} from "react";

export const TutorialElementWrapper = styled(Box)(() => ({
    position: "relative",
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center",
}));

export const HighlightOverlay = styled(Box)(() => ({
    position: "absolute",
    zIndex: "9999",
    borderRadius: "50%",
    border: "solid 400vw rgba(0, 0, 0, 0.5)",
}));

export const SquaredRatioBox = styled(Box)(() => ({
    width: "100%",
    paddingTop: "100%",
}));

export const TutorialInfoBox = styled(Box)(() => ({
    padding: "30px",
    backgroundColor: theme.palette.primary.light7,
    borderRadius:"10px",
    position: "absolute",
    width: "390px",
    zIndex: 99999,
}));

export const TutorialInfoHeaderBox = styled(Box)(() => ({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
}));

export const TutorialInfoFooterBox = styled(Box)(() => ({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "end",
}));

export const TutorialInfoHeaderTitle= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "18px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "28px",
    [theme.breakpoints.down('sm')]: {
        lineHeight: "26px",
    },
}));

export const TutorialInfoText= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "14px",
    fontFamily: "Nunito Sans",
    fontWeight: "400",
    lineHeight: "20px",
    margin: "15px 0px 40px 0px",
    padding: "0px 30px 0px 0px"
}));

export const TutorialInfoFooterStepsBox = styled(Box)(() => ({
    display: "flex",
    flexDirection: "row",
    alignItems: "end",
}));

export const TutorialInfoFooterButtonsBox = styled(Box)(() => ({
    display: "flex",
    flexDirection: "row",
}));

export const TutorialInfoStep= styled(Typography)(() => ({
    color: theme.palette.primary.light2,
    fontSize: "16px",
    fontFamily: "Nunito Sans",
    fontWeight: "400",
    lineHeight: "20px",
}));

export const TutorialInfoStepNumber= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "16px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "20px",
}));

export const TutorialInfoStepSlash= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "10px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "16px",
}));

export const TutorialInfoStepOf= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "12px",
    fontFamily: "Nunito Sans",
    fontWeight: "600",
    lineHeight: "18px",
}));

export const TutorialCloceIcon = styled(CloseIcon) (() => ({
    cursor: "pointer"
}));

interface GabrielTutorialProps {
    tutorialNumber: number;
    isFirstTimeUser: boolean;
    currentTutorialStep: number;
    tutorialStepsCount: number;
    stepsCountDisplay: number;
    currentStepDisplay: number;
    title: string;
    text: string;
    handleSkipTutorial: () => void;
    handlePreviousTutorialClick: () => void;
    handleNextTutorialClick: () => void;
    leftPosition: string;
    rightPosition: string;
    topPosition: string;
    bottomPosition: string;
    highlightCircleWidth: string;
    tutorialItem: ReactNode;
    startStep: number;
}

function GabrielTutorial({tutorialNumber, isFirstTimeUser, currentTutorialStep, tutorialStepsCount, stepsCountDisplay, currentStepDisplay ,title, text, handleSkipTutorial, handleNextTutorialClick, handlePreviousTutorialClick, tutorialItem, leftPosition, rightPosition, topPosition, bottomPosition, highlightCircleWidth, startStep}: GabrielTutorialProps) {
    return (
        <TutorialElementWrapper sx={{width: "max-content"}}>
            <HighlightOverlay display={((isFirstTimeUser && currentTutorialStep == tutorialNumber) ? 'block' : 'none')} width={highlightCircleWidth}>
                <SquaredRatioBox/>
            </HighlightOverlay>
            <TutorialInfoBox display={((isFirstTimeUser && currentTutorialStep == tutorialNumber) ? 'block' : 'none')} right={rightPosition} top={topPosition} left={leftPosition} bottom={bottomPosition}>
                <TutorialInfoHeaderBox>
                    <TutorialInfoHeaderTitle>{title}</TutorialInfoHeaderTitle>
                    <TutorialCloceIcon onClick={handleSkipTutorial}/>
                </TutorialInfoHeaderBox>
                <TutorialInfoText>{text}</TutorialInfoText>
                <TutorialInfoFooterBox>
                    <TutorialInfoFooterStepsBox>
                        <TutorialInfoStep>Step&nbsp;</TutorialInfoStep>
                        <TutorialInfoStepNumber>{currentStepDisplay}</TutorialInfoStepNumber>
                        <TutorialInfoStepSlash>/</TutorialInfoStepSlash>
                        <TutorialInfoStepOf>{stepsCountDisplay}</TutorialInfoStepOf>
                    </TutorialInfoFooterStepsBox>
                    <TutorialInfoFooterButtonsBox>
                        {((currentTutorialStep > startStep) ? (
                            <SecondaryButton buttonsize={'small'} sx={{
                                marginRight: "10px",
                                [theme.breakpoints.down('sm')]: {
                                    width: "auto",
                                    minWidth: "auto"
                                },
                            }} onClick={handlePreviousTutorialClick}>Back</SecondaryButton>
                        ) : '')}
                        <PrimaryButton buttonsize={'small'} sx={{
                            [theme.breakpoints.down('sm')]: {
                                width: "auto",
                                minWidth: "auto",
                            },
                        }} onClick={handleNextTutorialClick}>{(currentTutorialStep >= tutorialStepsCount) ? "Done" : "Next"}</PrimaryButton>
                    </TutorialInfoFooterButtonsBox>
                </TutorialInfoFooterBox>
            </TutorialInfoBox>
            {tutorialItem}
        </TutorialElementWrapper>
    )
}
export default GabrielTutorial;
