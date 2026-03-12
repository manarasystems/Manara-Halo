import {
    Box,
    CircularProgress,
    Container,
    Modal,
    Table,
    TableBody,
    TableHead,
    TableRow,
    Typography, useTheme
} from "@mui/material";
import {
    PrimaryButton, PrimaryLink,
    SecondaryButton,
    SegmentedButton
} from "../GabrielComponents/GabrielComponents.tsx";
import {
    ContentRoundedBox,
    ContentRoundedBoxWrapper,
    TableWrapperBox,
    TableHeaderText,
    TableText,
    RoundedTableCell,
    TableHeaderCell,
    FadeBox,
    TableEmptyText,
    StatsText,
    StatsNumber,
    RoundedBoxTitle, TableMainWrapperBox, TableRoundedLink,
} from "./DashboardPageComponents.tsx";
import AddIcon from '@mui/icons-material/Add';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import {useEffect, useState} from "react";
import axios from "axios";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import GabrielTutorial from "../GabrielComponents/GabrielTutorial.tsx";
import {APP_BASE_PATH} from "../../constants/appConstants.tsx";
import {getTrackingAndQuotesNumbersLinks} from "../../utilities/utilities.tsx";
import {useGlobalContext} from "../../services/AppContext.tsx";
import HaloLogoBeta from "../DesignElements/HaloLogoBeta.tsx";
import WelcomePopup from "./WelcomePopup.tsx";

//#region Interfaces Region
interface StatsValuesType {
    allRequests: number;
    ordered: number;
    notOrdered: number;
}

//#endregion

function DashboardPage({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const IMAGES_BASE_URL: string = globalValues.imagesUrl ? globalValues.imagesUrl : '';
    const [requestsLimit] = useState<number>(20);
    const [tabsStatuses, setTabsStatuses] = useState<boolean[]> ([true, false, false]);
    const [orderByFieldNumber] = useState(0);
    const [welcomePopupOpen, setWelcomePopupOpen] = useState<boolean>(globalValues.haloPopup);

    useEffect(() => {
        handleLoadingOpen();
    }, []);

    useEffect(() => {
        if (token) {
            fetchFirstTimeSodView(B2B_USER_ID);
            fetchStatsNumbers(B2B_USER_ID);
            fetchRetailerMessages(B2B_USER_ID);
            fetchRequests(B2B_USER_ID, 0, 0, '', 0, orderByFieldNumber, 1, requestsLimit, '');
            fetchPermissionsAccess(B2B_USER_ID);
            fetchUserPermissions(B2B_USER_ID);
        }
    }, [token]);


    //#region Permissions Region
    const [createPermissionFetched, setCreatePermissionFetched] = useState<boolean>(false);
    const [canCreateRequest, setCanCreateRequest] = useState<boolean>(false);

    const fetchUserPermissions = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-user-permissions', {
            params: {
                userId: userID,
                permissions: [
                    {group: 'sod', name: 'create_request'},
                ],
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                const rawResponse = response.data;
                if (rawResponse) {
                    setCanCreateRequest(rawResponse['create_request']);
                    if (rawResponse['create_request']) {
                        setCreatePermissionFetched(true);
                    } else {
                        setTutorialStep(2);
                    }
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Messages Region

    const [messages, setMessages] = useState<any>([]);

    const fetchRetailerMessages = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-retailer-sod-messages', {
            params: {
                userId: userID,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    setMessages(response.data);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Stats Numbers Region

    const [statsNumbers, setStatsNumbers] = useState<StatsValuesType> ({
        allRequests: 0,
        ordered: 0,
        notOrdered: 0
    });

    const fetchStatsNumbers = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-dashboard-requests-stats', {
            params: {
                userId: userID,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    let tempStats : StatsValuesType = {
                        allRequests: 0,
                        ordered: 0,
                        notOrdered: 0
                    };

                    tempStats["allRequests"] = response.data[0]['all_requests'];
                    tempStats["notOrdered"] = response.data[0]['not_ordered'];
                    tempStats["ordered"] = tempStats["allRequests"] - tempStats["notOrdered"];

                    setStatsNumbers(tempStats);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Permission Access Region

    const [ownerPermissionFetched, setOwnerPermissionFetched] = useState<boolean>(false);
    const [permissionsButtonVisible, setPermissionsButtonVisible] = useState<boolean>(false);

    const fetchPermissionsAccess = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-user-sod-permissions-access', {
            params: {
                userId: userID,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data) {
                    // temporary disabled
                    setPermissionsButtonVisible(response.data == false);
                    setOwnerPermissionFetched(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Requests Region

    const [requests, setRequests] = useState<any>([]);

    const fetchRequests = async (userID: number, requestStatus: number, requestOrderStatus: number, keyWord: string, sortOrder: number, sortOrderBy: number,
                                 requestsOffset: number, requestsLimit: number, requestsCreators: string) => {
        setRequests([]);
        handleLoadingOpen();
        axios.get(SOD_API_ENDPOINT+'/get-requests', {
            params: {
                userId: userID,
                status: requestStatus,
                orderStatus: requestOrderStatus,
                keyword: keyWord,
                order: sortOrder,
                orderBy: sortOrderBy,
                page: requestsOffset,
                numberOfPosts: requestsLimit,
                creators: requestsCreators,
                flat: true,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data)) {
                    setRequests(response.data);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
                handleLoadingClose();
            });
    };

    //#endregion

    //#region Loader Region

    //handle loader
    const [openLoading, setOpenLoading] = useState(false);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);
    //#endregion

    //#region Tabs Region

    const tabButtonClicked = (buttonIndex: number) => {
        if(buttonIndex == 0) {
            if(!tabsStatuses[0]) {
                setTabsStatuses([true, false, false]);
                fetchRequests(B2B_USER_ID, 0, 0, '', 0, orderByFieldNumber, 1, requestsLimit, '');
            }
        } else if (buttonIndex == 1) {
            if(!tabsStatuses[1]) {
                setTabsStatuses([false, true, false]);
                fetchRequests(B2B_USER_ID, 2, 0, '', 0, orderByFieldNumber, 1, requestsLimit, '');
            }
        } else {
            if(!tabsStatuses[2]) {
                setTabsStatuses([false, false, true]);
                fetchRequests(B2B_USER_ID, 1, 1, '', 0, orderByFieldNumber, 1, requestsLimit, '');
            }
        }
    }

    //#endregion

    //#region Tutorial Region

    const [firstTimeUser, setFirstTimeUser] = useState<boolean>(false);
    const [tutorialSteps] = useState<number>(6);
    const [tutorialStep, setTutorialStep] = useState<number>(1);

    const fetchFirstTimeSodView = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-first-time-sod-status', {
            params: {
                userId: userID,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(!response.data) {
                    setFirstTimeUser(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const updateSodTutorialViewedStatus = async () => {
        axios.post(SOD_API_ENDPOINT+'/update-user-tutorial-viewed', {
            params: {
                userId: B2B_USER_ID,
                siteOrigin: SITE_ORIGIN
            }
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .catch(function (error) {
                console.log(error);
            })
    };

    const handleSkipTutorial = () => {
        setFirstTimeUser(false);
        setTutorialStep(7);
        updateSodTutorialViewedStatus();
    }

    const handleNextTutorialClick = () => {
        if(tutorialStep < tutorialSteps) {
            if(!permissionsButtonVisible && tutorialStep == 2) {
                setTutorialStep(tutorialStep + 2);
            } else {
                setTutorialStep(tutorialStep + 1);
            }
        } else {
            setFirstTimeUser(false);
            setTutorialStep(tutorialSteps + 1);
            updateSodTutorialViewedStatus();
        }
    }

    const handlePreviousTutorialClick = () => {
        if (!canCreateRequest && tutorialStep <= 2) {
            return;
        }
        if(tutorialStep > 1) {
            if(!permissionsButtonVisible && tutorialStep == 4) {
                setTutorialStep(tutorialStep - 2);
            } else {
                setTutorialStep(tutorialStep - 1);
            }
        }
    }

    const getStepsToDeduct = () => {
        if (canCreateRequest && permissionsButtonVisible) {
            return 0;
        } else if (canCreateRequest && !permissionsButtonVisible) {
            return 1;
        } else if (!canCreateRequest && permissionsButtonVisible) {
            return 1;
        } else {
            return 2;
        }
    }

    const getDisplayStep = () => {
        return tutorialStep - getStepsToDeduct();
    }

    const getSodTutorialTotalStepsCount = (): number => {
        return tutorialSteps - getStepsToDeduct();
    }

    const getStartStep = () => {
        return (canCreateRequest ? 1 : 2);
    }

    //#endregion

    return (
        <Box sx={{
                overflow: 'hidden'
            }} padding={"1px 0px 1px 0px"}>
            <Box bgcolor={theme.palette.quaternary.light12} sx={{
                position: "relative",
                boxSizing: "border-box",
                [theme.breakpoints.down('xt')]: {
                    overflowX: "scroll",
                    overflowY: "hidden",
                },
            }}>
                <Container maxWidth={"xl"} sx={{ [theme.breakpoints.down('xt')]: {
                        overflowX: "hidden",
                        overflowY: "hidden",
                    },}}>
                    <Box boxSizing={"border-box"} padding={"30px 20px 20px 20px"} margin={"40px 0px 40px 0px"}
                         bgcolor={theme.palette.quaternary.light11}  borderRadius={"10px 10px 10px 10px"}
                         display={"flex"} flexDirection={"column"} alignItems={"start"}>
                        <Box display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"space-between"} width={"100%"}>
                            <HaloLogoBeta />
                            <Typography variant={"h4"} fontSize={{xs:"28px", sm:"32px"}} lineHeight={{xs:"36px", sm:"40px"}} fontWeight={{xs:"400", sm:"700"}} fontFamily={"Manrope"}>
                                Custom Order Dashboard
                            </Typography>
                            <GabrielTutorial
                                tutorialNumber={3}
                                isFirstTimeUser={(createPermissionFetched && ownerPermissionFetched && firstTimeUser)}
                                currentTutorialStep={tutorialStep}
                                stepsCountDisplay={getSodTutorialTotalStepsCount()}
                                currentStepDisplay={getDisplayStep()}
                                tutorialStepsCount={tutorialSteps}
                                title={"View Permissions"}
                                text={"You can allow a sales rep permissions to Place order, Create request, View requests, View wholesale price, Send customer email and view other requests."}
                                handleSkipTutorial={handleSkipTutorial}
                                handlePreviousTutorialClick={handlePreviousTutorialClick}
                                handleNextTutorialClick={handleNextTutorialClick}
                                highlightCircleWidth={"120%"}
                                topPosition={"-40px"}
                                rightPosition={"150%"}
                                leftPosition={"auto"}
                                bottomPosition={"auto"}
                                startStep={getStartStep()}
                                tutorialItem={<SecondaryButton buttonsize={"medium"} sx={{display: (permissionsButtonVisible ? 'flex' : 'none')}}>View Permissions</SecondaryButton>}
                            />
                        </Box>
                        <Box width={"100%"} display={"flex"} flexDirection={{xs: "column", lg: "row"}} alignItems={"stretch"} margin={"30px 0px 0px 0px"}>
                            <ContentRoundedBoxWrapper width={"100%"} margin={{xs: "0px 0px 20px 0px", md: "0px 20px 0px 0px"}}>

                                {
                                    //#region Tables Box Region
                                }

                                <ContentRoundedBox position={"relative"} height={{xs: "364px", sm:"485px"}} display={"flex"} flexDirection={"column"} alignItems={"stretch"}
                                                   sx={{padding: "30px 0px 10px 0px"}} zIndex={2}>
                                    <Box display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"space-between"} paddingBottom={'35px'} sx={{padding: "0px 30px 20px 30px"}}>
                                        <Box display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"start"}>
                                            <Typography fontSize={{xs:"28px", sm:"28px"}} lineHeight={{xs:"36px", sm:"36px"}} fontWeight={{xs:"600", sm:"600"}} fontFamily={"Manrope"} marginRight={"25px"}>
                                                Tracker List
                                            </Typography>
                                            <Box>
                                                <SegmentedButton buttondirection={"left"} pressed={tabsStatuses[0]} onClick={() => tabButtonClicked(0)} sx={{padding:"5px 20px",
                                                    [theme.breakpoints.down('sm')]: {
                                                        padding: '5px 20px'
                                                    },}}>All</SegmentedButton>
                                                <SegmentedButton buttondirection={"center"} pressed={tabsStatuses[1]} onClick={() => tabButtonClicked(1)} sx={{padding:"5px 20px",
                                                    [theme.breakpoints.down('sm')]: {
                                                        padding:"5px 20px"
                                                    },}}>Open Requests</SegmentedButton>
                                                <SegmentedButton buttondirection={"right"} pressed={tabsStatuses[2]} onClick={() => tabButtonClicked(2)} sx={{padding:"5px 20px",
                                                    [theme.breakpoints.down('sm')]: {
                                                        padding:"5px 20px"
                                                    },}}>Ordered</SegmentedButton>
                                            </Box>
                                        </Box>
                                        <Box display={"flex"}>
                                            <GabrielTutorial
                                                tutorialNumber={2}
                                                isFirstTimeUser={(createPermissionFetched && ownerPermissionFetched && firstTimeUser)}
                                                currentTutorialStep={tutorialStep}
                                                stepsCountDisplay={getSodTutorialTotalStepsCount()}
                                                currentStepDisplay={(canCreateRequest ? 2 : 1)}
                                                tutorialStepsCount={tutorialSteps}
                                                title={"View Full List"}
                                                text={"In Tracker List you can check all of the orders that are pending, or completed by yourself or other user. You can also check the details page of that order and the messages received for it."}
                                                handleSkipTutorial={handleSkipTutorial}
                                                handlePreviousTutorialClick={handlePreviousTutorialClick}
                                                handleNextTutorialClick={handleNextTutorialClick}
                                                highlightCircleWidth={"120%"}
                                                topPosition={"auto"}
                                                rightPosition={"150%"}
                                                leftPosition={"auto"}
                                                bottomPosition={"auto"}
                                                startStep={getStartStep()}
                                                 tutorialItem={<SecondaryButton buttonsize={'medium'} href={APP_BASE_PATH + '/tracker' + (tabsStatuses[2] ? '?tab=1' : (tabsStatuses[1] ? '?tab=2' : ''))} sx={{
                                                     marginRight: "15px",
                                                     [theme.breakpoints.down('xt')]: {
                                                         minWidth: "48px",
                                                         width: "48px",
                                                         padding: "12px",
                                                         '& .MuiButton-startIcon': {
                                                             margin: 0
                                                         }
                                                     },
                                                     [theme.breakpoints.up('xt')]: {
                                                         minWidth: "auto",
                                                         width: "auto",
                                                         padding: "5px 20px",
                                                         '& .MuiButton-startIcon': {
                                                             margin: "-2px 10px -2px 0px"
                                                         }
                                                     },
                                                 }}><FormatListBulletedIcon sx={{margin:"-2px 10px -2px 0px", [theme.breakpoints.down('xt')]: {margin: 0}, [theme.breakpoints.up('xt')]: {margin: "-2px 10px -2px 0px"}}}/><Box sx={{[theme.breakpoints.down('xt')]: {display: 'none'}, [theme.breakpoints.up('xt')]: {display: 'inline'}}}>View full list</Box></SecondaryButton>}
                                            />
                                            <GabrielTutorial
                                                tutorialNumber={1}
                                                isFirstTimeUser={(createPermissionFetched && ownerPermissionFetched && firstTimeUser)}
                                                currentTutorialStep={tutorialStep}
                                                stepsCountDisplay={getSodTutorialTotalStepsCount()}
                                                currentStepDisplay={1}
                                                tutorialStepsCount={tutorialSteps}
                                                title={"New Custom Request"}
                                                text={"In the new custom request, you can create your own customized order by filling a form and send it to the design team so they can show you a 3D preview before creating the real model."}
                                                handleSkipTutorial={handleSkipTutorial}
                                                handlePreviousTutorialClick={handlePreviousTutorialClick}
                                                handleNextTutorialClick={handleNextTutorialClick}
                                                highlightCircleWidth={"120%"}
                                                topPosition={"auto"}
                                                rightPosition={"150%"}
                                                leftPosition={"auto"}
                                                bottomPosition={"auto"}
                                                startStep={getStartStep()}
                                                 tutorialItem={<PrimaryButton buttonsize={'medium'} href={APP_BASE_PATH + '/advanced-create'} sx={{
                                                     [theme.breakpoints.down('xt')]: {
                                                         minWidth: "48px",
                                                         width: "48px",
                                                         padding: "12px",
                                                         '& .MuiButton-startIcon': {
                                                             margin: 0
                                                         }
                                                     },
                                                     [theme.breakpoints.up('xt')]: {
                                                         minWidth: "auto",
                                                         width: "auto",
                                                         padding: "5px 20px",
                                                         '& .MuiButton-startIcon': {
                                                             margin: "-2px 10px -2px 0px"
                                                         }
                                                     },
                                                 }}><AddIcon sx={{margin:"-2px 10px -2px 0px", [theme.breakpoints.down('xt')]: {margin: 0}, [theme.breakpoints.up('xt')]: {margin: "-2px 10px -2px 0px"}}}/><Box sx={{[theme.breakpoints.down('xt')]: {display: 'none'}, [theme.breakpoints.up('xt')]: {display: 'inline'}}}> New custom request</Box></PrimaryButton>}
                                            />
                                        </Box>
                                    </Box>
                                    <TableMainWrapperBox>
                                        <TableWrapperBox>
                                            {(requests.length > 0) ? (
                                                <Table aria-label="simple table" sx={{borderCollapse: 'separate', borderSpacing: "0 10px", marginBottom: "30px", padding: "0px 20px 0px 30px", height: "max-content"}}>
                                                    <TableHead sx={{position: "sticky", top: "0px", backgroundColor: theme.palette.quaternary.light10 }}>
                                                        <TableRow>
                                                            <TableHeaderCell sx={{paddingLeft: '30px', minWidth: '155px'}}><TableHeaderText>Custom Request Nb</TableHeaderText></TableHeaderCell>
                                                            <TableHeaderCell sx={{minWidth: '140px'}}><TableHeaderText>Reference / PO Nb</TableHeaderText></TableHeaderCell>
                                                            {/* {!tabsStatuses[1] ? (<TableHeaderCell sx={{minWidth: '150px'}}><TableHeaderText>Order Confirmation</TableHeaderText></TableHeaderCell>) : ''} */}
                                                            {tabsStatuses[0] ? (<TableHeaderCell sx={{minWidth: '100px'}}><TableHeaderText>Order Status</TableHeaderText></TableHeaderCell>) : ''}
                                                            {!tabsStatuses[1] ? (<TableHeaderCell sx={{minWidth: '170px'}}><TableHeaderText>Shipment Tracking Nb</TableHeaderText></TableHeaderCell>) : ''}
                                                            <TableHeaderCell></TableHeaderCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {requests.map((request: any, index: number) =>(
                                                            <TableRow key={index} sx={{
                                                                '&:hover td' : {
                                                                    backgroundColor: theme.palette.quaternary.light10 },
                                                                '& td' : {
                                                                    transition: 'all ease 250ms'
                                                                }
                                                            }}>
                                                                <RoundedTableCell><TableRoundedLink sx={{paddingLeft: '30px'}} href={APP_BASE_PATH + '/view/'+request.ParentDesgin_no}><TableText>{request.ParentDesgin_no}</TableText></TableRoundedLink></RoundedTableCell>
                                                                <RoundedTableCell><TableRoundedLink href={APP_BASE_PATH + '/view/'+request.ParentDesgin_no}><TableText>{request.customerPo}</TableText></TableRoundedLink></RoundedTableCell>
                                                                {!tabsStatuses[1] ? (<RoundedTableCell sx={{paddingLeft: "16px", paddingRight: "16px"}}><Box sx={{flexWrap: 'wrap', display: 'flex', alignContent: 'center', height: '100%'}}>{request.orderMergedSQNo ? getTrackingAndQuotesNumbersLinks(request.orderMergedSQNo, 'https://b2b.gabrielny.com/orderhistory/sodorder/') : '-'}</Box></RoundedTableCell>) : ''}
                                                                {/* {tabsStatuses[0] ? (<RoundedTableCell sx={{paddingLeft: "16px", paddingRight: "16px"}}>{request.orderMergedSQNo ? 'Ordered' : 'Open'}</RoundedTableCell>) : ''} */}
                                                                {!tabsStatuses[1] ? (<RoundedTableCell sx={{paddingLeft: "16px", paddingRight: "16px"}}><Box sx={{flexWrap: 'wrap', display: 'flex', alignContent: 'center', height: '100%'}}>{request.NavMergedTrackingNo ? getTrackingAndQuotesNumbersLinks(request.NavMergedTrackingNo, 'https://www.google.com/search?q=') : '-'}</Box></RoundedTableCell>) : ''}
                                                                <RoundedTableCell align={"right"}><TableRoundedLink sx={{paddingRight: '30px', lineHeight: '1', marginLeft: '10px', display: 'flex', alignItems:"center", justifyContent:"end"}} href={APP_BASE_PATH + '/view/' + request.ParentDesgin_no}><ArrowForwardIosRoundedIcon sx={{fontSize: '15px'}}/></TableRoundedLink></RoundedTableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            ) : (<TableEmptyText>No Orders Created</TableEmptyText>)}
                                        </TableWrapperBox>
                                    </TableMainWrapperBox>
                                    {/* <FadeBox/> */}
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Banner Box Region
                                }
                                <ContentRoundedBox height={{xs: "88px", sm:"152px"}} sx={{backgroundColor: theme.palette.quaternary.light11, padding: "0px", borderRadius:"20px", width: "100%"}} display={"flex"} position={"relative"} zIndex={(tutorialStep > 5 && firstTimeUser) ? '3' : '1'}>
                                    {/* Background Image */}
                                    {/* <Box position={"absolute"} zIndex={0} top={"0px"} right={"0px"} bottom={"0px"} width={"455px"}>
                                        <Box height={"100%"} width={"100%"}>
                                            <Box position={"absolute"} zIndex={1} width={"100%"} height={"100"}
                                                 top={"0px"} right={"0px"} left={"0px"} bottom={"0px"} sx={{
                                                borderRadius: "0px 30px 30px 0px",
                                                background: "linear-gradient(188deg, " + theme.palette.primary.main + "B3, " + theme.palette.primary.main + "00)"
                                            }}></Box>
                                            <img alt={"Know More"} height={"100%"} width={"100%"} style={{
                                                objectFit: "cover",
                                                borderRadius: "0px 30px 30px 0px",
                                            }} src={`${IMAGES_BASE_URL}drawing-img.png`}/>
                                        </Box>
                                    </Box>
                                    <Box height={"100%"} padding={"10px 21px 0px 30px"} boxSizing={"border-box"} zIndex={1}>
                                        <img alt={"Ring"} height={"100%"} src={`${IMAGES_BASE_URL}ring-image.png`}/>
                                    </Box> */}
                                    <Box position={"absolute"} zIndex={0} top={"0px"} right={"0px"} bottom={"0px"} left={"0px"}>
                                        <Box height={"100%"} width={"100%"} position={"relative"}>
                                            <Box position={"absolute"} zIndex={1} width={"100%"} height={"100%"}
                                                 top={"0px"} right={"0px"} left={"0px"} bottom={"0px"} sx={{
                                                borderRadius: "30px",
                                                // background: "linear-gradient(90deg, " + theme.palette.quaternary.light9 + " 0%, " + theme.palette.quaternary.light9 + "CC 50%, " + theme.palette.quaternary.light9 + "80 100%)"
                                            }}></Box>
                                            <img alt={"Background"} height={"100%"} width={"100%"} style={{
                                                objectFit: "cover",
                                                borderRadius: "30px",
                                            }} src={`${IMAGES_BASE_URL}Halo_dashboard_banner.png`}/>
                                        </Box>
                                    </Box>
                                    <Box height={"100%"} width={"100%"}  borderRadius={"20px"} display={"flex"} flexDirection={{xs:"row-reverse", sm:"column"}} boxSizing={"border-box"} justifyContent={"center"} alignItems={{xs:"center", sm:"center"}} padding={{xs:"20px", sm:"30px"}} zIndex={1}>
                                        <Typography fontSize={{xs:"18px", sm: "22px"}} lineHeight={{xs:"26px", sm: "20px"}} fontWeight={"500"} fontFamily={"Manrope"} height={{xs:"max-content", sm:"auto"}} marginBottom={{xs:"0px", sm:"14px"}} marginLeft={{xs:"15px", sm:"0px"}} color={theme.palette.quaternary.light11}>Want to know more about Custom Jewelry?</Typography>
                                        <GabrielTutorial
                                            tutorialNumber={6}
                                            isFirstTimeUser={(createPermissionFetched && ownerPermissionFetched && firstTimeUser)}
                                            currentTutorialStep={tutorialStep}
                                            stepsCountDisplay={getSodTutorialTotalStepsCount()}
                                            currentStepDisplay={getDisplayStep()}
                                            tutorialStepsCount={tutorialSteps}
                                            title={"View Details"}
                                            text={"Sends you back to the first page of the SOD where you can see a quick overview about  the story of SOD and why it came to life."}
                                            handleSkipTutorial={handleSkipTutorial}
                                            handlePreviousTutorialClick={handlePreviousTutorialClick}
                                            handleNextTutorialClick={handleNextTutorialClick}
                                            highlightCircleWidth={"120%"}
                                            topPosition={"auto"}
                                            rightPosition={"auto"}
                                            leftPosition={"150%"}
                                            bottomPosition={"auto"}
                                            startStep={getStartStep()}
                                            tutorialItem={<SecondaryButton buttonsize={"medium"} href={'https://gcnytesting.online/customrequestplatform/'} sx={{
                                                backgroundColor: 'transparent',
                                                width: "max-content",
                                                color: theme.palette.quaternary.light2,
                                                borderColor: theme.palette.quaternary.light8,
                                                [theme.breakpoints.down('sm')]: {
                                                    width: "150px",
                                                    minWidth: "150px",
                                                },
                                            }}>View details</SecondaryButton>}
                                        />
                                    </Box>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                            </ContentRoundedBoxWrapper>
                            <ContentRoundedBoxWrapper width={{xs: "100%", lg: "30%", xt: "26%"}} sx={{[theme.breakpoints.up('xt')]: {width: "26%"}}}>

                                {
                                    //#region Numbers Box Region
                                }

                                <ContentRoundedBox height={{xs: "131px", sm:"138px"}} sx={{padding: "26px 30px 16px 30px"}}>
                                    <GabrielTutorial
                                        tutorialNumber={4}
                                        isFirstTimeUser={(createPermissionFetched && ownerPermissionFetched && firstTimeUser)}
                                        currentTutorialStep={tutorialStep}
                                        stepsCountDisplay={getSodTutorialTotalStepsCount()}
                                        currentStepDisplay={getDisplayStep()}
                                        tutorialStepsCount={tutorialSteps}
                                        title={"Summary"}
                                        text={"This is the total of the orders that are ready and the already ordered!"}
                                        handleSkipTutorial={handleSkipTutorial}
                                        handlePreviousTutorialClick={handlePreviousTutorialClick}
                                        handleNextTutorialClick={handleNextTutorialClick}
                                        highlightCircleWidth={"120%"}
                                        topPosition={"auto"}
                                        rightPosition={"150%"}
                                        leftPosition={"auto"}
                                        bottomPosition={"auto"}
                                        startStep={getStartStep()}
                                        tutorialItem={<RoundedBoxTitle marginBottom={"10px"}>Summary</RoundedBoxTitle>}
                                    />
                                    <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"}>
                                        <Box>
                                            <StatsText>Total Requests</StatsText>
                                            <StatsNumber sx={{color: theme.palette.ember.light1, fontWeight: "600"}}>{statsNumbers.allRequests}</StatsNumber>
                                        </Box>
                                        <Box>
                                            <StatsText>Ordered</StatsText>
                                            <StatsNumber>{statsNumbers.ordered}</StatsNumber>
                                        </Box>
                                        <Box>
                                            <StatsText>Not Ordered</StatsText>
                                            <StatsNumber>{statsNumbers.notOrdered}</StatsNumber>
                                        </Box>
                                    </Box>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Messages Box Region
                                }

                                <ContentRoundedBox position={"relative"} height={{xs: "321px", sm:"500px"}} display={"flex"} flexDirection={"column"} alignItems={"stretch"}
                                                   sx={{padding: "30px 0px 10px 0px"}}>
                                    <GabrielTutorial
                                        tutorialNumber={5}
                                        isFirstTimeUser={(createPermissionFetched && ownerPermissionFetched && firstTimeUser)}
                                        currentTutorialStep={tutorialStep}
                                        stepsCountDisplay={getSodTutorialTotalStepsCount()}
                                        currentStepDisplay={getDisplayStep()}
                                        tutorialStepsCount={tutorialSteps}
                                        title={"Unread Messages"}
                                        text={"You’ll be able to check all recent messages you received about the orders and at the same time after clicking view all, you can check all of the other sales rep’s messages."}
                                        handleSkipTutorial={handleSkipTutorial}
                                        handlePreviousTutorialClick={handlePreviousTutorialClick}
                                        handleNextTutorialClick={handleNextTutorialClick}
                                        highlightCircleWidth={"100%"}
                                        topPosition={"auto"}
                                        rightPosition={"130%"}
                                        leftPosition={"auto"}
                                        bottomPosition={"auto"}
                                        startStep={getStartStep()}
                                        tutorialItem={
                                            <Box width={"100%"} display={"flex"} justifyContent={"start"} alignItems={"center"} padding={"0px 30px 0px 30px"} marginBottom={"10px"}>
                                                <RoundedBoxTitle marginBottom={"10px"}>Recent Messages</RoundedBoxTitle>
                                                <Box bgcolor={theme.palette.ember.light1} width={"22px"} height={"22px"} display={"flex"} justifyContent={"center"} alignItems={"center"} borderRadius={"50%"} margin={"0px 0px 8px 10px"}>
                                                    <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={"600"} fontFamily={"Manrope"} color={theme.palette.quaternary.light11}>{(messages.length > 99) ? '99+' : messages.length}</Typography>
                                                </Box>
                                            </Box>
                                        }
                                    />
                                    <TableMainWrapperBox display={'flex'}>
                                        <TableWrapperBox display={'flex'} overflow={"auto"} sx={{padding: "0px 20px 0px 30px"}} boxSizing={"border-box"} flex={1}>
                                            {(messages.length > 0) ? (
                                                <Box width={"100%"} height={"max-content"} display={"flex"} flexDirection={"column"}>
                                                    {messages.map((message: any, index: number) =>(
                                                        <Box key={index} padding={"15px 20px 15px 20px"} marginBottom={"10px"} borderRadius={"10px"} bgcolor={theme.palette.quaternary.light11} sx={{
                                                            '&:last-child': {
                                                                marginBottom: "30px"
                                                            }
                                                        }}>
                                                            <Box width={"100%"} display={"flex"} flexDirection={"row"} justifyContent={"space-between"} marginBottom={"6px"}>
                                                                <Typography fontSize={"16px"} lineHeight={"24px"} fontWeight={"600"} fontFamily={"Manrope"} color={theme.palette.primary.main} sx={{
                                                                    whiteSpace: "nowrap",
                                                                    overflow: "hidden",
                                                                    textOverflow: "ellipsis",
                                                                    maxWidth: "20ch",
                                                                }}>{message.customerPo}</Typography>
                                                                <PrimaryLink disabled={false} href={APP_BASE_PATH + '/view/' + message.DesignNo + '?tab=messages'}>View Message</PrimaryLink>
                                                            </Box>
                                                            <Typography overflow={"hidden"} display={"-webkit-box"} fontSize={"14px"} lineHeight={"20px"} fontWeight={"400"} fontFamily={"Manrope"} color={theme.palette.quaternary.light3} sx={{
                                                                "-webkit-line-clamp": "2",
                                                                "-webkit-box-orient": "vertical",
                                                                textOverflow: "ellipsis"
                                                            }}>{message.Message}</Typography>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            ) : (<TableEmptyText>No New Messages</TableEmptyText>)}
                                        </TableWrapperBox>
                                    </TableMainWrapperBox>
                                    <FadeBox/>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                            </ContentRoundedBoxWrapper>
                        </Box>
                    </Box>
                </Container>
            </Box>
            <Modal open={openLoading} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
                <Box width={'100%'} height={'100%'} display={"flex"} alignItems={'center'} justifyContent={'center'}>
                    <CircularProgress sx={{color: theme.palette.tertiary.main}} size={'60px'}/>
                </Box>
            </Modal>
            {globalValues.haloPopup && (
                <WelcomePopup 
                    open={welcomePopupOpen} 
                    onClose={() => setWelcomePopupOpen(false)} 
                />
            )}
        </Box>
    );
}
export default DashboardPage;
