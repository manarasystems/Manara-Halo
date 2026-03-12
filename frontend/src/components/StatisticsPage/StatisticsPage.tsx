import {
    Box,
    Container,
    TableContainer,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Table,
    Paper,
    Modal,
    CircularProgress, useTheme,
} from "@mui/material";
import axios from 'axios';
import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import React, {useEffect, useState} from "react";
import {
    TableHeaderText,
    TableText, TableEmptyText
} from "./StatisticsPageComponents.tsx";
import GabrielPagination from "../GabrielComponents/GabrielPagination.tsx";
import { useMediaQuery } from '@mui/material';
import GabrielSearchField from "../GabrielComponents/FormFields/GabrielSearchField.tsx";
import {APP_BASE_PATH} from "../../constants/appConstants.tsx";
import {useNavigate} from "react-router-dom";
import {useGlobalContext} from "../../services/AppContext.tsx";

function StatisticsPage({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            fetchStaffOrOwnerPermission(B2B_USER_ID);
        }
    }, [token]);

    //#region Permission Region
    const [staffOrOwnerPermission, setStaffOrOwnerPermission] = useState<boolean>(false);

    const fetchStaffOrOwnerPermission = async (userID: number) => {
        handleLoadingOpen();
        axios.get(SOD_API_ENDPOINT+'/get-user-staff-or-owner-permission', {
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
                setStaffOrOwnerPermission(response.data);
                if (!response.data) {
                    navigate(`/dashboard`);
                }
            })
            .catch(function (error) {
                console.log(error);
                handleLoadingClose();
            })
            .finally(function () {
            });
    };

    //#endregion

    useEffect(() => {
        if(staffOrOwnerPermission) {
            fetchStatsCount(B2B_USER_ID, keywordFilter, sortOrderFilter, sortFieldFilter, pageFilter, limitFilter);
        }
    }, [staffOrOwnerPermission]);

    //#region Stats Region

    // const limitFilter : number = 6;
    const [limitFilter] = useState(useMediaQuery(theme.breakpoints.down('sm')) ? 5 : 20);

    const [stats, setStats] = useState<any>([]);
    // 1 for asc and 0 for desc
    const [sortOrderFilter] = useState<number>(1);
    // 0 for create date, 1 for design number and 2 for customer po
    const [sortFieldFilter] = useState<number>(0);
    const [pageFilter, setPageFilter] = useState<number>(1);
    const [statsCount, setStatsCount] = useState<number>(10);

    const fetchStatsCount = async (userID: number, keyWord: string, sortOrder: number, sortOrderBy: number,
                                   requestsOffset: number, requestsLimit: number) => {
        handleLoadingOpen();
        axios.get(SOD_API_ENDPOINT+'/get-retail-employees-stats', {
            params: {
                userId: userID,
                keyword: keyWord,
                order: sortOrder,
                orderBy: sortOrderBy,
                page: requestsOffset,
                numberOfPosts: requestsLimit,
                isCountQuery: 1,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    setStatsCount(response.data[0].statCount);
                    fetchStats(userID, keyWord, sortOrder, sortOrderBy, requestsOffset, requestsLimit);
                }
            })
            .catch(function (error) {
                console.log(error);
                handleLoadingClose();
            })
            .finally(function () {
            });
    };

    const fetchStats = async (userID: number, keyWord: string, sortOrder: number, sortOrderBy: number,
                              requestsOffset: number, requestsLimit: number) => {
        handleLoadingOpen();
        axios.get(SOD_API_ENDPOINT+'/get-retail-employees-stats', {
            params: {
                userId: userID,
                keyword: keyWord,
                order: sortOrder,
                orderBy: sortOrderBy,
                page: requestsOffset,
                numberOfPosts: requestsLimit,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    setStats(response.data);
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

    //#region Search Region

    const [keywordFilter, setKeywordFilter] = useState<string>('');
    const [keywordFilterChanged, setKeywordFilterChanged] = useState<boolean>(false);

    const handleSearchChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.currentTarget.value;
        if(value != keywordFilter) {
            setKeywordFilter(value);
            setKeywordFilterChanged(true);
        }
    }

    const onSearchButtonClickHandler = () => {
        if(keywordFilterChanged) {
            setKeywordFilterChanged(false);
            setPageFilter(1);
            fetchStatsCount(B2B_USER_ID, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter);
        }
    }

    //#endregion

    //#region Page Change
    const handlePageChange = (page: number) => {
        fetchStatsCount(B2B_USER_ID, keywordFilter, sortOrderFilter, sortFieldFilter, page, limitFilter);
        setPageFilter(page);
    }

    //#endregion

    //#region Loader Region
    //handle loader
    const [openLoading, setOpenLoading] = useState(true);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

    //#endregion

    return (
        <>
            <Box bgcolor={theme.palette.primary.light6} padding={"1px 0px 1px 0px"} sx={{
                position: "relative",
                [theme.breakpoints.down('xt')]: {
                    overflowX: "scroll",
                },
            }}>
                <Container maxWidth={"xl"} sx={{minWidth: "1400px"}}>
                    <Box boxSizing={"border-box"} padding={"20px 40px 20px 40px"} margin={"40px 0px 0px 0px"}
                         bgcolor={theme.palette.primary.light7}  borderRadius={"10px 10px 0px 0px"}
                         display={"flex"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"}
                         border={'solid 1px ' + theme.palette.primary.light4}>
                        <GabrielBreadcrumbs links={[{text: "Custom Order Dashboard", url: APP_BASE_PATH + "/dashboard"}, {text: "Statistics", url: ""}]}
                                            title={'Statistics'} textColor={theme.palette.primary.main} />
                    </Box>
                    <Box boxSizing={"border-box"} margin={"0px 0px 30px 0px"} borderTop={"solid 1px " + theme.palette.primary.light4}
                         bgcolor={theme.palette.primary.light7}  borderRadius={"0px 0px 10px 10px"} border={'solid 1px ' + theme.palette.primary.light4}>
                        <Box display={"flex"} padding={"30px 40px 30px 40px"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"} alignContent={"center"}>
                            <Box display={"flex"} flexDirection={"row"}>
                                <GabrielSearchField sx={{width: '430px',}} label={"Search"} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleSearchChangeHandler(event)} onSearchClick={onSearchButtonClickHandler} onFocusOut={onSearchButtonClickHandler} value={keywordFilter}/>
                            </Box>
                            <Box display={"flex"}>
                            {
                                // Leave empty for the look
                            }
                            </Box>
                        </Box>
                        {(stats.length > 0) ? (
                            <>
                                <TableContainer component={Paper} sx={{boxShadow: 'none'}}>
                                    <Table sx={{ minWidth: 650}} aria-label="simple table">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{paddingLeft: '40px', width: '20%'}}><TableHeaderText>Employee Name</TableHeaderText></TableCell>
                                                <TableCell sx={{width: '20%'}}><TableHeaderText>Total Requests</TableHeaderText></TableCell>
                                                <TableCell sx={{width: '20%'}}><TableHeaderText>Ordered</TableHeaderText></TableCell>
                                                <TableCell sx={{width: '20%'}}><TableHeaderText>Not Ordered</TableHeaderText></TableCell>
                                                <TableCell sx={{paddingRight: '40px', width: '20%'}}><TableHeaderText>Conversion Rate</TableHeaderText></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {stats.map((stat: any, index: number) =>(
                                                <TableRow key={index} sx={{
                                                    backgroundColor: theme.palette.primary.light7,
                                                    transition: "all ease 250ms",
                                                    '& td, & th': {padding: '0px 16px 0px 16px', height: "80px", alignItems: "center",
                                                        borderBottom: 'solid 1px ' + theme.palette.primary.light4,
                                                        [theme.breakpoints.down('sm')]: {
                                                            paddingTop: '24px', paddingBottom: '24px'
                                                        },},
                                                    '&:hover': {
                                                        backgroundColor: theme.palette.primary.light6,
                                                        // boxShadow: '0px 5px 7px 0px #00000033',
                                                        // zIndex: '99',
                                                        // position: 'relative'
                                                    }}}>
                                                    <TableCell sx={{paddingLeft: '40px !important'}}><TableText>{stat.person_label}</TableText></TableCell>
                                                    <TableCell><TableText>{stat.total_requests}</TableText></TableCell>
                                                    <TableCell><TableText>{stat.ordered_requests}</TableText></TableCell>
                                                    <TableCell>
                                                        <TableText sx={{lineHeight: "0"}}>
                                                            {parseInt(stat.total_requests) - parseInt(stat.ordered_requests)}
                                                        </TableText>
                                                    </TableCell>
                                                    <TableCell sx={{paddingRight: '40px !important'}}>
                                                        <TableText sx={{lineHeight: "0"}}>
                                                            {Math.ceil(parseInt(stat.ordered_requests) * 100 / parseInt(stat.total_requests))}%
                                                        </TableText>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Box padding={"20px 40px 20px 40px"}>
                                    <GabrielPagination currentPage={pageFilter} totalCount={statsCount} itemPerPage={limitFilter} onArrowClick={handlePageChange}/>
                                </Box>
                            </>
                        ) : (<TableEmptyText>No tasks available</TableEmptyText>)}
                    </Box>
                </Container>
            </Box>

            <Modal open={openLoading} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
                <Box width={'100%'} height={'100%'} display={"flex"} alignItems={'center'} justifyContent={'center'}>
                    <CircularProgress sx={{color: theme.palette.tertiary.main}} size={'60px'}/>
                </Box>
            </Modal>
        </>
    );
}

export default StatisticsPage;
