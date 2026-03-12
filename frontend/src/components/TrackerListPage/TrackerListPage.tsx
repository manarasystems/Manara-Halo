import {
    Box,
    Container,
    Modal,
    SelectChangeEvent,
    CircularProgress, 
    useTheme,
    Menu,
    IconButton,
} from "@mui/material";
import {
    PrimaryButton, SegmentedButton,
} from "../GabrielComponents/GabrielComponents.tsx";
import axios from 'axios';
import AddIcon from '@mui/icons-material/Add';
import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import React, {useEffect, useState} from "react";
import {
    FilterChipRemoveButton,
    FilterChipText
} from "./TrackerListPageComponents.tsx";
import GabrielPagination from "../GabrielComponents/GabrielPagination.tsx";
import GabrielSnackbar from "../GabrielComponents/GabrielSnackbar.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import { useMediaQuery } from '@mui/material';
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import GabrielSearchField from "../GabrielComponents/FormFields/GabrielSearchField.tsx";
import HaloRequestCard from "../GabrielComponents/HaloRequestCard.tsx";
import {APP_BASE_PATH} from "../../constants/appConstants.tsx";
import {TableEmptyText} from "./TrackerListPageComponents.tsx";
import {
    containsNonAlphanumeric,
    getShipmentDates,
    getTagsChips,
    getTrackingAndQuotesNumbersLinks
} from "../../utilities/utilities.tsx";
import GabrielSearchableChecklist from "../GabrielComponents/FormFields/GabrielSearchableChecklist.tsx";
import {useGlobalContext} from "../../services/AppContext.tsx";

// Custom Filter Icon Component
const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M18.75 12.75L20.25 12.75C20.6642 12.75 21 12.4142 21 12C21 11.5858 20.6642 11.25 20.25 11.25L18.75 11.25C18.3358 11.25 18 11.5858 18 12C18 12.4142 18.3358 12.75 18.75 12.75Z" fill="#747474"/>
        <path d="M12 6C12 5.58579 12.3358 5.25 12.75 5.25L20.25 5.25002C20.6642 5.25002 21 5.5858 21 6.00002C21 6.41423 20.6642 6.75002 20.25 6.75002L12.75 6.75C12.3358 6.75 12 6.41421 12 6Z" fill="#747474"/>
        <path d="M12 18C12 17.5858 12.3358 17.25 12.75 17.25L20.25 17.25C20.6642 17.25 21 17.5858 21 18C21 18.4142 20.6642 18.75 20.25 18.75L12.75 18.75C12.3358 18.75 12 18.4142 12 18Z" fill="#747474"/>
        <path d="M3.75001 6.75001L5.25001 6.75C5.66422 6.75 6 6.41421 6 5.99999C6 5.58578 5.66421 5.25 5.24999 5.25L3.74999 5.25001C3.33578 5.25002 3 5.58581 3 6.00002C3 6.41424 3.33579 6.75002 3.75001 6.75001Z" fill="#747474"/>
        <path d="M5.25001 18.75L3.75001 18.75C3.33579 18.75 3 18.4142 3 18C3 17.5858 3.33578 17.25 3.74999 17.25L5.24999 17.25C5.66421 17.25 6 17.5858 6 18C6 18.4142 5.66422 18.75 5.25001 18.75Z" fill="#747474"/>
        <path d="M3 12C3 11.5858 3.33579 11.25 3.75 11.25H11.25C11.6642 11.25 12 11.5858 12 12C12 12.4142 11.6642 12.75 11.25 12.75H3.75C3.33579 12.75 3 12.4142 3 12Z" fill="#747474"/>
        <path d="M9 3.75C7.75736 3.75 6.75 4.75736 6.75 6C6.75 7.24264 7.75736 8.25 9 8.25C10.2426 8.25 11.25 7.24264 11.25 6C11.25 4.75736 10.2426 3.75 9 3.75Z" fill="#747474"/>
        <path d="M12.75 12C12.75 10.7574 13.7574 9.75 15 9.75C16.2426 9.75 17.25 10.7574 17.25 12C17.25 13.2426 16.2426 14.25 15 14.25C13.7574 14.25 12.75 13.2426 12.75 12Z" fill="#747474"/>
        <path d="M9 15.75C7.75736 15.75 6.75 16.7574 6.75 18C6.75 19.2426 7.75736 20.25 9 20.25C10.2426 20.25 11.25 19.2426 11.25 18C11.25 16.7574 10.2426 15.75 9 15.75Z" fill="#747474"/>
    </svg>
);

function TrackerListPage({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const location = useLocation();
    const navigate = useNavigate();
    const { search } = location;
    const params = new URLSearchParams(search);
    const alertMessage = params.get('message');
    const selectedTab = params.get('tab');

    //#region Popup Message Region

    const [openPopupMessageFlag, setOpenPopupMessageFlag] = useState((alertMessage != null && alertMessage != ''));
    const [openPopupMessage, setOpenPopupMessage] = useState((alertMessage != null && alertMessage != '') ? alertMessage : '');
    const [openPopupMessageIcon, setOpenPopupMessageIcon] = useState<string>('none');

    const handlePopupMessageClose = () => {
        setOpenPopupMessageFlag(false);
        setOpenPopupMessage('');
        setOpenPopupMessageIcon('none');
    }

    useEffect(() => {
        if (alertMessage) {
            const updatedParams = new URLSearchParams(search);
            updatedParams.delete('message');
            const newSearch = updatedParams.toString();
            navigate({
                pathname: location.pathname,
                search: newSearch ? `?${newSearch}` : ''
            }, { replace: true });
        }
    }, [alertMessage, navigate, location.pathname, search]);

    //#endregion

    //#region Statuses Initial States Region

    const [statusOptions] = useState<{ value: number; text: string }[]>([
        { value: 0, text: 'All' },
        { value: 2, text: 'Open' },
        { value: 1, text: 'Completed' },
    ]);

    //#endregion

    //#region Filter Menu State Region

    const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null);
    const filterMenuOpen = Boolean(filterMenuAnchor);

    const handleFilterMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setFilterMenuAnchor(event.currentTarget);
    };

    const handleFilterMenuClose = () => {
        setFilterMenuAnchor(null);
    };

    //#endregion

    const [limitFilter] = useState(useMediaQuery(theme.breakpoints.down('sm')) ? 5 : 6);
    // 1 for asc and 0 for desc
    const [sortOrderFilter] = useState<number>(0);
    // 0 for create date, 1 for design number and 2 for customer po 3 for ID
    const [sortFieldFilter] = useState<number>(0);

    useEffect(() => {
        if (token) {
            fetchUserPermissions(B2B_USER_ID);
            fetchCreators();
            fetchTags();
            fetchRequestsCount(B2B_USER_ID, statusFilter, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, pageFilter, limitFilter, creatorsListFilter, tagsListFilter);
        }
    }, [token]);

    //#region Permissions Region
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
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Request Count Region

    const [requestsCount, setRequestsCount] = useState<number>(10);

    const fetchRequestsCount = async (userID: number, requestStatus: number, requestOrderStatus: number, keyWord: string, sortOrder: number, sortOrderBy: number,
                                 requestsOffset: number, requestsLimit: number, requestsCreators: string, requestsTags: string) => {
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
                isCountQuery: 1,
                tags: requestsTags,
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
                    setRequestsCount(response.data[0].requestsCount);
                    fetchRequests(userID, requestStatus, requestOrderStatus, keyWord, sortOrder, sortOrderBy, requestsOffset, requestsLimit, requestsCreators, requestsTags);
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

    //#region Requests Region

    const [requests, setRequests] = useState<any>([]);
    const [foreignRequestRetailerInfo, setForeignRequestRetailerInfo] = useState<any>({});
    const [searchedForeignRequestNumber, setForeignRequestNumber] = useState<any>('');

    const fetchRequests = async (userID: number, requestStatus: number, requestOrderStatus: number, keyWord: string, sortOrder: number, sortOrderBy: number,
                                 requestsOffset: number, requestsLimit: number, requestsCreators: string, requestsTags: string) => {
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
                tags: requestsTags,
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
                    if(response.data.length == 1 && response.data[0].retCode) {
                        setForeignRequestRetailerInfo(response.data[0]);
                        setForeignRequestNumber(keywordFilter.toUpperCase());
                        setRequests([]);
                    } else {
                        setRequests(response.data);
                        setForeignRequestRetailerInfo({});
                        setForeignRequestNumber('');
                    }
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

    //#region Creators Region

    const [creatorsList, setCreatorsList] = useState<any>([]);

    const fetchCreators = async () => {
        axios.get(SOD_API_ENDPOINT+'/get-retailer-employees', {
            params: {
                userId: B2B_USER_ID,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data) && response.data.length > 0) {
                    let employeesArray: any = [];
                    response.data.forEach((employee: any)=> {
                        employeesArray.push({name: employee.userName, checkValue: false});
                    });
                    if (employeesArray.length > 0) {
                        setCreatorsList(employeesArray);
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

    //#region Tabs Region

    const [tabsStatuses, setTabsStatuses] = useState<boolean[]> ((selectedTab && selectedTab == '1' ? [false, false, true] : (selectedTab && selectedTab == '2' ? [false, true, false] : [true, false, false]) ));
    const [orderStatusFilter, setOrderStatusFilter] = useState<number> ((selectedTab && selectedTab == '1' ? 1 : (selectedTab && selectedTab == '2' ? 2 : 0) ));

    const tabButtonClicked = (buttonIndex: number) => {
        if(buttonIndex == 0) {
            if(!tabsStatuses[0]) {
                setTabsStatuses([true, false, false]);
                setOrderStatusFilter(0);
                setPageFilter(1);
                fetchRequestsCount(B2B_USER_ID, statusFilter, 0, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, tagsListFilter);
            }
        } else if (buttonIndex == 1) {
            if(!tabsStatuses[1]) {
                setTabsStatuses([false, true, false]);
                setOrderStatusFilter(2);
                setPageFilter(1);
                fetchRequestsCount(B2B_USER_ID, statusFilter, 2, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, tagsListFilter);
            }
        } else {
            if(!tabsStatuses[2]) {
                setTabsStatuses([false, false, true]);
                setOrderStatusFilter(1);
                setPageFilter(1);
                fetchRequestsCount(B2B_USER_ID, statusFilter, 1, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, tagsListFilter);
            }
        }
    }

    //#endregion

    //#region Status Filter Region

    // Set 1 for open and 2 for completed
    // I don't want to send the values directly to the database
    const [statusFilter, setStatusFilter] = useState<number>(0);
    const [statusValue, setStatusValue] = useState<string>('');
    const [statusText, setStatusText] = useState<string>('All');

    const handleStatusChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        const valueNumber: number = parseInt((value != null) ? value : "0");
        setStatusFilter(valueNumber);
        setStatusValue(value);
        setStatusText(statusOptions.find(option => option.value === valueNumber)?.text || '');
        setPageFilter(1);
        fetchRequestsCount(B2B_USER_ID, valueNumber, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, tagsListFilter);
    }

    const handleStatusFilterDelete = () => {
        setStatusFilter(0);
        setStatusValue('0');
        setStatusText('All');
        setPageFilter(1);
        fetchRequestsCount(B2B_USER_ID, 0, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, tagsListFilter);
    }

    //#endregion

    //#region Keyword Filter Region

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
            fetchRequestsCount(B2B_USER_ID, statusFilter, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, tagsListFilter);
        }
    }

    //#endregion

    //#region Employee Name Filter Region

    const [creatorsListFilter, setCreatorsListFilter] = useState<string>('');

    const handleEmployeeClicked = (_: React.ChangeEvent<HTMLInputElement>, index: number) => {
        let modifiedCreatorsList = [...creatorsList];
        modifiedCreatorsList[index].checkValue = !modifiedCreatorsList[index].checkValue;
        setCreatorsList(modifiedCreatorsList);
    }

    const handleCreatorStatusFilterDelete = (_: React.MouseEvent<HTMLButtonElement>, index: number) => {
        let modifiedCreatorsList = [...creatorsList];
        modifiedCreatorsList[index].checkValue = false;
        setCreatorsList(modifiedCreatorsList);
        createCreatorStringList(modifiedCreatorsList);
    }

    const handleCloseEmployeesList = () => {
        createCreatorStringList();
    };

    const createCreatorStringList = (creators: any[] = []) => {
        let creatorArray : string[] = [];
        const listOfCreator = (creators.length <= 0 ? creatorsList : creators);
        listOfCreator.forEach((employee: {name: string, checkValue: boolean}, _: number) => {
            if(employee.checkValue) {
                creatorArray.push(employee.name);
            }
        });
        // creatorsListFilter
        let jointList = creatorArray.join(',');
        if(jointList != creatorsListFilter) {
            setCreatorsListFilter(jointList);
            setPageFilter(1);
            fetchRequestsCount(B2B_USER_ID, statusFilter, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, jointList, tagsListFilter);
        }
    }

    //#endregion

    //#region Page Filter Region

    const [pageFilter, setPageFilter] = useState<number>(1);

    const handlePageChange = (page: number) => {
        fetchRequests(B2B_USER_ID, statusFilter, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, page, limitFilter, creatorsListFilter, tagsListFilter);
        setPageFilter(page);
    }

    //#endregion

    //#region Loader Region

    const [openLoading, setOpenLoading] = useState(true);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

    //#endregion

    //#region Tags Region

    const [tagsList, setTagsList] = useState<any>([]);

    const fetchTags = async () => {
        axios.get(SOD_API_ENDPOINT+'/get-retailer-requests-tags', {
            params: {
                userId: B2B_USER_ID,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data) && response.data.length > 0) {
                    let tagsArray: any = [];
                    response.data.forEach((tag: any)=> {
                        tagsArray.push({name: tag.tag, checkValue: false});
                    });
                    if (tagsArray.length > 0) {
                        setTagsList(tagsArray);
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

    //#region Tags Filter Region

    const [tagsListFilter, setTagsListFilter] = useState<string>('');

    const handleTagClicked = (_: React.ChangeEvent<HTMLInputElement>, index: number) => {
        let modifiedTagsList = [...tagsList];
        modifiedTagsList[index].checkValue = !modifiedTagsList[index].checkValue;
        setTagsList(modifiedTagsList);
    }

    const handleTagFilterDelete = (_: React.MouseEvent<HTMLButtonElement>, index: number) => {
        let modifiedTagsList = [...tagsList];
        modifiedTagsList[index].checkValue = false;
        setTagsList(modifiedTagsList);
        createTagStringList(modifiedTagsList);
    }

    const handleCloseTagList = () => {
        createTagStringList();
    };

    const createTagStringList = (tags: any[] = []) => {
        let tagsArray : string[] = [];
        const listOfTags = (tags.length <= 0 ? tagsList : tags);
        listOfTags.forEach((tag: {name: string, checkValue: boolean}, _: number) => {
            if(tag.checkValue) {
                tagsArray.push(tag.name);
            }
        });
        let jointList = tagsArray.join(',');
        if(jointList != tagsListFilter) {
            setTagsListFilter(jointList);
            setPageFilter(1);
            fetchRequestsCount(B2B_USER_ID, statusFilter, orderStatusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, creatorsListFilter, jointList);
        }
    }

    //#endregion

    //#region Clear Filters Region

    const clearAllFilters = () => {
        setStatusFilter(0);
        setOrderStatusFilter(0);
        setKeywordFilter('');
        setPageFilter(1);
        setCreatorsListFilter('');
        setTagsListFilter('');

        let tempCreatorsList: any[] = [];
        creatorsList.forEach((employee: any)=> {
            tempCreatorsList.push({name: employee.name, checkValue: false});
        });

        setCreatorsList(tempCreatorsList);

        let tempTagsList: any[] = [];
        tagsList.forEach((tag: any)=> {
            tempTagsList.push({name: tag.name, checkValue: false});
        });

        setTabsStatuses([true, false, false]);
        setStatusText('All');
        setStatusValue('');

        setTagsList(tempTagsList);

        fetchRequestsCount(B2B_USER_ID, 0, 0, '', sortOrderFilter, sortFieldFilter, 1, limitFilter, '', '');
    }

    //#endregion

    return (
        <>
            <Box padding={"1px 0px 1px 0px"} sx={{
                background: theme.palette.quaternary.light12,
                position: "relative",
            }}>
                <Container maxWidth={"xxl"}>
                    <Box boxSizing={"border-box"} padding={{xs:"20px 20px 20px 20px", sm:"20px 40px 20px 40px"}} margin={"40px 0px 0px 0px"}
                         bgcolor={theme.palette.quaternary.light11}  borderRadius={"30px 30px 0px 0px"}
                         display={"flex"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"}
                        //  border={'solid 1px ' + theme.palette.primary.light4} flexWrap={"wrap"} rowGap={"15px"}
                         >
                        <GabrielBreadcrumbs links={[{text: "Custom Order Dashboard", url: APP_BASE_PATH + "/dashboard"}, {text: "Custom Tracker List", url: ""}]}
                                            title={'Custom Tracker List'} textColor={theme.palette.primary.main} />
                        {canCreateRequest ? (
                            <PrimaryButton buttonsize={"medium"} href={APP_BASE_PATH + "/advanced-create"} sx={{
                                [theme.breakpoints.down('xt')]: {
                                    minWidth: "48px",
                                    width: "48px",
                                    height: "48px",
                                    borderRadius: "50%",
                                    padding: "0px",
                                },
                               
                            }}>
                                <AddIcon sx={{margin:"-2px 0px -2px 0px"}}/>
                                <Box component="span" display={{xs: "none", xt: "inline"}} sx={{marginLeft: "8px"}}>
                                    New custom request
                                </Box>
                            </PrimaryButton>
                        ) : ''}
                    </Box>
                    <Box boxSizing={"border-box"} width={"100%"} margin={"0px 0px 30px 0px"} >

                        <Box width={"100%"} boxSizing={"border-box"} bgcolor={theme.palette.quaternary.light11} sx={{overflowX: "hidden",position: "relative",}} padding={{xs:"30px 20px 10px 20px", sm:"30px 40px 30px 40px"}} borderRadius={"0px 0px 30px 30px"}>
                            <Box boxSizing={"border-box"} width={"100%"} bgcolor={theme.palette.quaternary.light10} borderRadius={"15px 15px 0px 0px"}>
                                {
                                    //#region Table Filters Region
                                }
                                
                                <Box display={"flex"} padding={{xs:"30px 20px 0px 20px", sm:"0px 40px 0px 40px"}} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"} alignContent={"center"}>
                                    <Box display={"flex"} flexDirection={{xs: "row", md: "row"}} width={'100%'} justifyContent={"space-between"} alignItems={"center"}>
                                        <Box display={"flex"} padding={{xs:"10px 0px", sm:"20px 0px"}}>
                                            <GabrielSearchField sx={{width: {xs: '100%', sm: '100%', md: '180px', lg: '412px', xl: '755px'}}} label={"Search"} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleSearchChangeHandler(event)} onSearchClick={onSearchButtonClickHandler} onFocusOut={onSearchButtonClickHandler} value={keywordFilter}/>
                                        </Box>
                                        
                                        {/* Filter Button for screens < xt */}
                                        <Box display={{xs: "flex", xt: "none"}} padding={{xs:"10px 0px", sm:"20px 0px"}}>
                                            <IconButton
                                                onClick={handleFilterMenuOpen}
                                                sx={{
                                                    bgcolor: theme.palette.quaternary.light11,
                                                    border: `1px solid ${theme.palette.quaternary.light8}`,
                                                    borderRadius: '8px',
                                                    padding: '10px 20px',
                                                    '&:hover': {
                                                        bgcolor: theme.palette.quaternary.light10,
                                                    }
                                                }}
                                            >
                                                <FilterIcon />
                                            </IconButton>
                                        </Box>

                                        {/* Filters for screens >= xt */}
                                        <Box display={{xs: "none", xt: "flex"}} flexDirection={"row"}>
                                            <GabrielSelectList formControlStylesProps={{width: '191px', margin: '0px 15px 0px 0px'}} label={"CAD Status"} onChange={(e: SelectChangeEvent<HTMLInputElement>) => handleStatusChanged(e, 0)} labelId={"cad-status"} id={"cad-status-select"} options={
                                                statusOptions.map((option: any, index: number) => (
                                                    <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                                                ))} value={statusValue}/>
                                            <GabrielSearchableChecklist width={"191px"} sx={{marginRight: "15px"}} label={'User ID'} entriesList={creatorsList} handleCloseEntriesList={handleCloseEmployeesList} handleEntryClicked={handleEmployeeClicked}/>
                                            <GabrielSearchableChecklist width={"191px"} label={'Tags'} entriesList={tagsList} handleCloseEntriesList={handleCloseTagList} handleEntryClicked={handleTagClicked}/>
                                        </Box>

                                        {/* Filter Menu for small screens */}
                                        <Menu
                                            anchorEl={filterMenuAnchor}
                                            open={filterMenuOpen}
                                            onClose={handleFilterMenuClose}
                                            anchorOrigin={{
                                                vertical: 'bottom',
                                                horizontal: 'right',
                                            }}
                                            transformOrigin={{
                                                vertical: 'top',
                                                horizontal: 'right',
                                            }}
                                            PaperProps={{
                                                sx: {
                                                    mt: 1,
                                                    padding: '20px',
                                                    minWidth: '320px',
                                                }
                                            }}
                                        >
                                            <Box display={"flex"} flexDirection={"column"} gap={"20px"}>
                                                <GabrielSelectList formControlStylesProps={{width: '100%'}} label={"CAD Status"} onChange={(e: SelectChangeEvent<HTMLInputElement>) => handleStatusChanged(e, 0)} labelId={"cad-status-mobile"} id={"cad-status-select-mobile"} options={
                                                    statusOptions.map((option: any, index: number) => (
                                                        <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                                                    ))} value={statusValue}/>
                                                <GabrielSearchableChecklist width={"100%"} label={'User ID'} entriesList={creatorsList} handleCloseEntriesList={handleCloseEmployeesList} handleEntryClicked={handleEmployeeClicked}/>
                                                <GabrielSearchableChecklist width={"100%"} label={'Tags'} entriesList={tagsList} handleCloseEntriesList={handleCloseTagList} handleEntryClicked={handleTagClicked}/>
                                            </Box>
                                        </Menu>
                                    </Box>
                                </Box>
                                <Box padding={{xs:"30px 20px 0px 20px", sm:"0px 40px 0px 40px"}}>
                                    <SegmentedButton buttondirection={"left"} pressed={tabsStatuses[0]} onClick={() => tabButtonClicked(0)} sx={{padding: '5px 20px',
                                        [theme.breakpoints.down('sm')]: {
                                            padding:"5px 20px"
                                        },}}>All</SegmentedButton>
                                    <SegmentedButton buttondirection={"center"} pressed={tabsStatuses[1]} onClick={() => tabButtonClicked(1)} sx={{padding: '5px 20px',
                                        [theme.breakpoints.down('sm')]: {
                                            padding:"5px 20px"
                                        },}}>Open Requests</SegmentedButton>
                                    <SegmentedButton buttondirection={"right"} pressed={tabsStatuses[2]} onClick={() => tabButtonClicked(2)} sx={{padding: '5px 20px',
                                        [theme.breakpoints.down('sm')]: {
                                            padding:"5px 20px"
                                        },}}>Ordered</SegmentedButton>
                                </Box>
                                <Box width={'100%'} padding={{xs:"5px 20px 30px 20px", sm:"10px 40px 20px 40px"}} boxSizing={"border-box"}>
                                    {statusText != 'All' ? <FilterChipText label={statusText} onDelete={handleStatusFilterDelete} deleteIcon={<FilterChipRemoveButton/>}/> : ''}
                                    {creatorsList.map((employee: {name: string, checkValue: boolean}, index: number) => (
                                        employee.checkValue ? <FilterChipText key={index} label={employee.name} onDelete={(e: React.MouseEvent<HTMLButtonElement>) => handleCreatorStatusFilterDelete(e, index)} deleteIcon={<FilterChipRemoveButton/>}/> : ''
                                    ))}
                                    {tagsList.map((tag: {name: string, checkValue: boolean}, index: number) => (
                                        tag.checkValue ? <FilterChipText key={index} label={tag.name} onDelete={(e: React.MouseEvent<HTMLButtonElement>) => handleTagFilterDelete(e, index)} deleteIcon={<FilterChipRemoveButton/>}/> : ''
                                    ))}
                                    {((tagsList && tagsList.filter((tag: {name: string, checkValue: boolean}) => tag.checkValue).length > 0) ||
                                        (creatorsList && creatorsList.filter((employee: {name: string, checkValue: boolean}) => employee.checkValue).length > 0) ||
                                        statusText != 'All' || keywordFilter.length > 0 || orderStatusFilter != 0) ? (<FilterChipText sx={{cursor: "pointer"}} onClick={()=>clearAllFilters()} label={"Clear all"}/>) : ''}
                                </Box>

                                {
                                    //#endregion
                                }
                            </Box>

                            {
                                //#region Table Region
                            }

                            {(requests.length > 0) ? (
                                <>
                                    <Box boxSizing={"border-box"} width={"100%"} borderRadius={"0px 0px 15px 15px"} bgcolor={theme.palette.quaternary.light10} padding={"0px 30px 10px 30px"}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px', minHeight: "500px" }}>
                                            {requests.map((request: any, index: number) => {
                                                const statusLabel = request.parentStatus == 1 ? 'Submitted' : 
                                                                   request.parentStatus == 5 ? 'Complete' : 
                                                                   request.parentStatus == 0 ? 'Cancelled' : 'In-Progress';
                                                
                                                const statusColor = request.parentStatus == 1 || request.parentStatus == 0 ? 
                                                                    theme.palette.tertiary.light5 : 
                                                                    request.parentStatus == 5 ? theme.palette.success.light5 : theme.palette.inProgress.light5;
                                                
                                                const statusBgColor = request.parentStatus == 1 || request.parentStatus == 0 ? 
                                                                      theme.palette.tertiary.light10 : 
                                                                      request.parentStatus == 5 ? theme.palette.success.light10 : theme.palette.inProgress.light10;

                                                return (
                                                    <HaloRequestCard
                                                        key={index}
                                                        title={request.ParentDesgin_no}
                                                        titleLink={APP_BASE_PATH + '/view/' + request.ParentDesgin_no}
                                                        statusBadge={{
                                                            label: statusLabel,
                                                            color: statusColor || theme.palette.primary.main,
                                                            backgroundColor: statusBgColor || theme.palette.quaternary.light10
                                                        }}
                                                        actionLink={{
                                                            text: 'View Details',
                                                            href: APP_BASE_PATH + '/view/' + request.ParentDesgin_no
                                                        }}
                                                        mainFields={[
                                                            {
                                                                label: 'Reference / PO Nb',
                                                                value: request.customerPo,
                                                                type: 'text'
                                                            },
                                                            {
                                                                label: 'User ID',
                                                                value: containsNonAlphanumeric(request.createpersonName) ? 'Design Team' : request.createpersonName,
                                                                type: 'text'
                                                            },
                                                            {
                                                                label: 'CAD Status',
                                                                value: statusLabel,
                                                                type: 'badge',
                                                                badgeStyle: {
                                                                    color: statusColor || theme.palette.primary.main,
                                                                    backgroundColor: statusBgColor || theme.palette.quaternary.light10
                                                                }
                                                            },
                                                            {
                                                                label: 'Tags',
                                                                value: getTagsChips(request.requestTags),
                                                                type: 'chips'
                                                            },
                                                            {
                                                                label: 'Order Confirmation',
                                                                value: (
                                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                                        {request.orderMergedSQNo ? getTrackingAndQuotesNumbersLinks(request.orderMergedSQNo, 'https://b2b.gabrielny.com/orderhistory/sodorder/') : '-'}
                                                                    </Box>
                                                                ),
                                                                type: 'custom'
                                                            }
                                                        ]}
                                                        bottomFields={[
                                                            {
                                                                label: 'Estimated Shipping Date',
                                                                value: (
                                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                                        {request.EstimatedShipmentDate ? getShipmentDates(request.EstimatedShipmentDate) : '-'}
                                                                    </Box>
                                                                ),
                                                                type: 'custom'
                                                            },
                                                            {
                                                                label: 'Shipment Tracking Nb',
                                                                value: (
                                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                                        {request.NavMergedTrackingNo ? getTrackingAndQuotesNumbersLinks(request.NavMergedTrackingNo, 'https://www.google.com/search?q=') : '-'}
                                                                    </Box>
                                                                ),
                                                                type: 'custom',
                                                            }
                                                        ]}
                                                    />
                                                );
                                            })}
                                                                </Box>
                                        {(requests.length > 0) ? (
                                            <Box padding={{xs:"20px 20px 20px 20px", sm:"14px 40px 14px 40px"}} boxSizing={"border-box"} mb={"30px"} bgcolor={theme.palette.quaternary.light11} borderRadius={"10px"}>
                                                <GabrielPagination currentPage={pageFilter} totalCount={requestsCount} itemPerPage={limitFilter} onArrowClick={handlePageChange}/>
                                            </Box>
                                        ) : ''}
                                    </Box>
                                </>
                            ) : (foreignRequestRetailerInfo.retName ?
                                (<TableEmptyText sx={{color: theme.palette.primary.main}}>{searchedForeignRequestNumber} belongs to another account : {foreignRequestRetailerInfo.retCode} - {foreignRequestRetailerInfo.retName}</TableEmptyText>) :
                                (<TableEmptyText width={"100%"}>No Orders Created</TableEmptyText>))}

                            {
                                //#endregion
                            }

                        </Box>
                        
                    </Box>
                </Container>
            </Box>

            {
                //#region Modal Region
            }
            <Modal open={openLoading} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
                <Box width={'100%'} height={'100%'} display={"flex"} alignItems={'center'} justifyContent={'center'}>
                    <CircularProgress sx={{color: theme.palette.tertiary.main}} size={'60px'}/>
                </Box>
            </Modal>
            {
                //#endregion
            }

            <GabrielSnackbar open={openPopupMessageFlag} text={openPopupMessage} icon={openPopupMessageIcon} time={6000} onClose={handlePopupMessageClose}/>
        </>
    );
}

export default TrackerListPage;
