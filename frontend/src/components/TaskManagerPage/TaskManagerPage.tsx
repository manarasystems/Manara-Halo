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
    SelectChangeEvent,
    CircularProgress, useTheme,
} from "@mui/material";
import axios from 'axios';
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import React, {useEffect, useState} from "react";
import {
    FilterChipRemoveButton,
    FilterChipText,
    TableChipText,
    TableHeaderText, TableLink,
    TableText
} from "./TaskManagerPageComponents.tsx";
import GabrielPagination from "../GabrielComponents/GabrielPagination.tsx";
import { useMediaQuery } from '@mui/material';
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import GabrielSearchField from "../GabrielComponents/FormFields/GabrielSearchField.tsx";
import {APP_BASE_PATH} from "../../constants/appConstants.tsx";
import {TableEmptyText} from "./TaskManagerPageComponents.tsx";
import {useNavigate} from "react-router-dom";
import GabrielDatePicker from "../GabrielComponents/FormFields/GabrielDatePicker.tsx";
import {Dayjs} from "dayjs";
import {useGlobalContext} from "../../services/AppContext.tsx";

function TaskManagerPage({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const navigate = useNavigate();
    const [reload, setReload] = useState(0);

    useEffect(() => {
        if (token) {
            fetchIsStaff(B2B_USER_ID);
        }
    }, [token]);

    //#region Staff Validation Region
    const [isGabrielStaff, setIsGabrielStaff] = useState<boolean> (false);

    const fetchIsStaff = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-is-staff', {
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
                setIsGabrielStaff(response.data);
                if (!response.data) {
                    navigate(`/dashboard`);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    useEffect(() => {
        let interval: number | undefined;

        if(isGabrielStaff) {
            getAssigneesList(B2B_USER_ID);
            interval = setInterval(() => {
                setReload((prevReload) => prevReload + 1);
            }, 30 * 1000);
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [isGabrielStaff]);

    useEffect(() => {
        if (token) {
            fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, pageFilter, limitFilter, dateFilterValue, markAsStatusFilter, selectedAssigneeOption, false);
        }
    }, [token, reload]);

    //#region Tasks Region

    // const limitFilter : number = 6;
    const [limitFilter] = useState(useMediaQuery(theme.breakpoints.down('sm')) ? 20 : 50);

    const [tasks, setTasks] = useState<any>([]);
    // 1 for asc and 0 for desc
    const [sortOrderFilter] = useState<number>(1);
    // 0 for create date, 1 for design number and 2 for customer po
    const [sortFieldFilter] = useState<number>(0);
    const [pageFilter, setPageFilter] = useState<number>(1);
    const [tasksCount, setTasksCount] = useState<number>(10);

    const fetchTasksCount = async (userID: number, status: string, keyWord: string, sortOrder: number, sortOrderBy: number,
                                   requestsOffset: number, requestsLimit: number, dateFilterValue: string, markAsStatusFilter: string,
                                   assignee: number, showLoader: boolean = true) => {
        if(showLoader){
            handleLoadingOpen();
        }
        axios.get(SOD_API_ENDPOINT+'/get-manager-tasks', {
            params: {
                userId: userID,
                status: status,
                keyword: keyWord,
                order: sortOrder,
                orderBy: sortOrderBy,
                page: requestsOffset,
                numberOfPosts: requestsLimit,
                date: dateFilterValue,
                isCountQuery: 1,
                markAs: markAsStatusFilter,
                assignee: assignee,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    setTasksCount(response.data[0].tasksCount);
                    fetchTasks(userID, status, keyWord, sortOrder, sortOrderBy, requestsOffset, requestsLimit, dateFilterValue, markAsStatusFilter, assignee, showLoader);
                }
            })
            .catch(function (error) {
                console.log(error);
                handleLoadingClose();
            })
            .finally(function () {
            });
    };

    const fetchTasks = async (userID: number, status: string, keyWord: string, sortOrder: number, sortOrderBy: number,
                              requestsOffset: number, requestsLimit: number, dateFilterValue: string, markAsStatusFilter: string,
                              assignee: number, showLoader: boolean = true) => {
        if(showLoader){
            handleLoadingOpen();
        }
        axios.get(SOD_API_ENDPOINT+'/get-manager-tasks', {
            params: {
                userId: userID,
                status: status,
                keyword: keyWord,
                order: sortOrder,
                orderBy: sortOrderBy,
                page: requestsOffset,
                numberOfPosts: requestsLimit,
                date: dateFilterValue,
                markAs: markAsStatusFilter,
                assignee: assignee,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    setTasks(response.data);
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

    //#region Date Region

    const [dateText, setDateText] = useState<string>('');
    const [dateFilterValue, setDateFilterValue] = useState<string>('');
    const [dateValue, setDateValue] = useState<Dayjs | null>(null);

    const handleDateFilterChange = (value: Dayjs | null) => {
        setDateValue(value);
        setDateText((value ? value.format('MMMM, d YYYY') : ''));
        const filterValue = ((value ? value.format('YYYY-MM-DD') : ''));
        setDateFilterValue(filterValue);
        setPageFilter(1);
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, filterValue, markAsStatusFilter, selectedAssigneeOption);
    }

    const handleDateFilterDelete = () => {
        setDateValue(null);
        setDateFilterValue('');
        setDateText('');
        setPageFilter(1);
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, '', markAsStatusFilter, selectedAssigneeOption);
    }

    //#endregion

    //#region Status Region
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [statusText, setStatusText] = useState<string>('All');

    const defaultStatusOptions = [
        { value: 'all', text: 'All' },
        { value: 'Pending', text: 'Pending' },
        { value: 'Inprogress', text: 'In Progress' },
        { value: 'Completed', text: 'Completed' },
    ];

    const [statusOptions, setStatusOptions] = useState<{ value: string; text: string }[]>(defaultStatusOptions);

    const handleStatusChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        if(value == 'Completed') {
            setMarkAsStatusOptions(defaultMarkAsStatusOptions.filter(option => option.value !== 'read'));
        } else {
            setMarkAsStatusOptions(defaultMarkAsStatusOptions);
        }
        const option = statusOptions.find(option => option.value === value);
        setStatusFilter(value);
        setStatusText((option ? option.text : ''));
        setPageFilter(1);
        fetchTasksCount(B2B_USER_ID, value, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, dateFilterValue, markAsStatusFilter, selectedAssigneeOption);
    }

    const handleStatusFilterDelete = () => {
        setStatusFilter('');
        setPageFilter(1);
        fetchTasksCount(B2B_USER_ID, 'all', keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, dateFilterValue, markAsStatusFilter, selectedAssigneeOption);
    }

    //#endregion

    //#region Mark As Status
    const [markAsStatusFilter, setMarkAsStatusFilter] = useState<string>('');
    const [markAsStatusText, setMarkAsStatusText] = useState<string>('All');

    const defaultMarkAsStatusOptions = [
        { value: 'all', text: 'All' },
        { value: 'read', text: 'Read' },
        { value: 'unread', text: 'Unread' },
    ];

    const [markAsStatusOptions, setMarkAsStatusOptions] = useState<{ value: string; text: string }[]>(defaultMarkAsStatusOptions);

    const handleMarkAsStatusChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        if(value == 'read') {
            setStatusOptions(defaultStatusOptions.filter(option => option.value !== 'Completed'));
        } else {
            setStatusOptions(defaultStatusOptions);
        }
        const option = markAsStatusOptions.find(option => option.value === value);
        setMarkAsStatusFilter(value);
        setPageFilter(1);
        setMarkAsStatusText((option ? option.text : ''));
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, dateFilterValue, value, selectedAssigneeOption);
    }

    const handleMarkAsStatusFilterDelete = () => {
        setMarkAsStatusFilter('');
        setPageFilter(1);
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, dateFilterValue, markAsStatusFilter, selectedAssigneeOption);
    }
    //#endregion

    //#region Task Assignee Region
    // handle task assignee main search
    const getAssigneesList = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-assignee-list', {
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
                let data = response.data;
                if(data && Array.isArray(data)) {
                    const tempData = [
                        {userName: 'All', userId: 0},
                        ...data
                    ];
                    setTaskAssigneesOptions(tempData);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const [taskAssigneesOptions, setTaskAssigneesOptions] = useState<any[]>([]);
    const [selectedAssigneeOption, setTaskAssigneeOption] = useState<any>('');

    const onAssigneeChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        setTaskAssigneeOption(value ? value : '');
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, pageFilter, limitFilter, dateFilterValue, markAsStatusFilter, value ? value : 0);
    }

    const onAssigneeFilterCleared = () => {
        setTaskAssigneeOption('');
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, pageFilter, limitFilter, dateFilterValue, markAsStatusFilter, 0);
    }

    const findAssigneeUserName = () => {
        if (taskAssigneesOptions && taskAssigneesOptions.length > 0) {
            const assignee = taskAssigneesOptions.find(user => user.userId === selectedAssigneeOption);
            if (assignee && assignee.userName) {
                return assignee.userName;
            }
        }
        return 'Assignee';
    }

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
            fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, 1, limitFilter, dateFilterValue, markAsStatusFilter, selectedAssigneeOption);
        }
    }

    //#endregion

    //#region Page Change
    const handlePageChange = (page: number) => {
        fetchTasksCount(B2B_USER_ID, statusFilter, keywordFilter, sortOrderFilter, sortFieldFilter, page, limitFilter, dateFilterValue, markAsStatusFilter, selectedAssigneeOption);
        setPageFilter(page);
    }

    //#endregion

    //#region Loader Region
    //handle loader
    const [openLoading, setOpenLoading] = useState(true);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

    //#endregion

    //#region Clear Filters Region

    const clearAllFilters = () => {
        setStatusFilter('');
        setStatusText('All');
        setStatusOptions(defaultStatusOptions);

        setTaskAssigneeOption('');

        setMarkAsStatusFilter('');
        setMarkAsStatusOptions(defaultMarkAsStatusOptions);

        setKeywordFilter('');
        setKeywordFilterChanged(false);

        setDateValue(null);
        setDateFilterValue('');
        setDateText('');

        setPageFilter(1);

        fetchTasksCount(B2B_USER_ID, '', '', sortOrderFilter, sortFieldFilter, pageFilter, limitFilter, '', '', 0);
    }

    //#endregion

    return (
        <>
            <Box bgcolor={theme.palette.primary.light6} padding={"1px 0px 1px 0px"} sx={{
                position: "relative",
                [theme.breakpoints.down('xt')]: {
                    overflowX: "scroll",
                },
            }}>
                <Container maxWidth={"xl"} sx={{minWidth: "1480px"}}>
                    <Box boxSizing={"border-box"} padding={"20px 40px 20px 40px"} margin={"40px 0px 0px 0px"}
                         bgcolor={theme.palette.primary.light7}  borderRadius={"10px 10px 0px 0px"}
                         display={"flex"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"}
                         border={'solid 1px ' + theme.palette.primary.light4}>
                        <GabrielBreadcrumbs links={[{text: "Custom Order Dashboard", url: APP_BASE_PATH + "/dashboard"}, {text: "Task Manager", url: ""}]}
                                            title={'Task Manager'} textColor={theme.palette.primary.main} />
                    </Box>
                    <Box boxSizing={"border-box"} margin={"0px 0px 30px 0px"} borderTop={"solid 1px " + theme.palette.primary.light4}
                         bgcolor={theme.palette.primary.light7}  borderRadius={"0px 0px 10px 10px"} border={'solid 1px ' + theme.palette.primary.light4}>

                        {
                            //#region Filter Region
                        }

                        <Box display={"flex"} padding={"30px 40px 0px 40px"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"} alignContent={"center"}>
                            <Box display={"flex"} flexDirection={"row"}>
                                <GabrielSelectList formControlStylesProps={{width: '180px', margin: '0px 15px 0px 0px'}} label={"Status"} onChange={(e: SelectChangeEvent<HTMLInputElement>) => handleStatusChanged(e, 0)} options={
                                    statusOptions.map((option: any, index: number) => (
                                        <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                                    ))} value={statusFilter}/>
                                <GabrielSelectList formControlStylesProps={{width: '180px', margin: '0px 15px 0px 0px'}} label={"Read/Unread"} onChange={(e: SelectChangeEvent<HTMLInputElement>) => handleMarkAsStatusChanged(e, 0)} options={
                                    markAsStatusOptions.map((option: any, index: number) => (
                                        <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                                    ))} value={markAsStatusFilter}/>
                                <GabrielSelectList options={
                                    taskAssigneesOptions.map((option: any, index: number) => (
                                        <GabrielMenuItem key={index} value={option.userId}>{(option.userName ? option.userName : '-')}</GabrielMenuItem>
                                    ))
                                } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onAssigneeChanged(e, 0)} label={'Assignee'} value={selectedAssigneeOption} sx={{width: '180px', margin: '0px 15px 0px 0px'}}/>
                                <GabrielDatePicker sx={{width: '300px !important'}} value={dateValue} label={'Date'} handleChange={handleDateFilterChange}/>
                            </Box>
                            <Box display={"flex"}>
                                <GabrielSearchField sx={{width: '430px',}} label={"Search"} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleSearchChangeHandler(event)} onSearchClick={onSearchButtonClickHandler} onFocusOut={onSearchButtonClickHandler} value={keywordFilter}/>
                            </Box>
                        </Box>
                        <Box width={'100%'} padding={"0px 40px 30px 40px"} boxSizing={"border-box"}>
                            {(statusFilter != '' && statusFilter != 'all') ? <FilterChipText label={statusText} onDelete={handleStatusFilterDelete} deleteIcon={<FilterChipRemoveButton/>}/> : ''}
                            {(markAsStatusFilter != '' && markAsStatusFilter != 'all') ? <FilterChipText label={markAsStatusText} onDelete={handleMarkAsStatusFilterDelete} deleteIcon={<FilterChipRemoveButton/>}/> : ''}
                            {(dateText != '' ) ? <FilterChipText label={dateText} onDelete={handleDateFilterDelete} deleteIcon={<FilterChipRemoveButton/>}/> : ''}
                            {(selectedAssigneeOption && selectedAssigneeOption > 0) ? <FilterChipText label={findAssigneeUserName()} onDelete={onAssigneeFilterCleared} deleteIcon={<FilterChipRemoveButton/>}/> : ''}
                            {(statusFilter != '' && statusFilter != 'all' || (markAsStatusFilter != '' && markAsStatusFilter != 'all') ||
                                (dateText != '' ) || (selectedAssigneeOption && selectedAssigneeOption > 0) || keywordFilter.length > 0 ) ?
                                (<FilterChipText sx={{cursor: "pointer"}} onClick={()=>clearAllFilters()} label={"Clear all"}/>) : ''}
                        </Box>

                        {
                            //#endregion
                        }

                        {
                            //#region Table Region
                        }

                        {(tasks.length > 0) ? (
                            <>
                                <TableContainer component={Paper} sx={{boxShadow: 'none'}}>
                                    <Table sx={{ minWidth: 650}} aria-label="simple table">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{paddingLeft: '40px', minWidth: '155px'}}><TableHeaderText>Date/Time</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '155px'}}><TableHeaderText>SOD</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '100px'}}><TableHeaderText>Retailer Code</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '170px'}}><TableHeaderText>Retailer Name</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '105px'}}><TableHeaderText>Status</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '105px'}}><TableHeaderText>Read/Unread</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '105px'}}><TableHeaderText>Assignee</TableHeaderText></TableCell>
                                                <TableCell sx={{minWidth: '105px'}}><TableHeaderText>Action</TableHeaderText></TableCell>
                                                <TableCell sx={{paddingRight: '40px'}}><TableHeaderText>Comments</TableHeaderText></TableCell>
                                                <TableCell></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {tasks.map((task: any, index: number) =>(
                                                <TableRow key={index} sx={{
                                                    backgroundColor: theme.palette.primary.light7,
                                                    transition: "all ease 250ms",
                                                    '& td, & th': {borderBottom: 'solid 1px ' + theme.palette.primary.light4, padding:'0px'},
                                                    '& td a, & th a': {padding: '0px 16px 0px 16px', height: "80px", display: "flex", alignItems: "center",
                                                        [theme.breakpoints.down('sm')]: {
                                                            paddingTop: '24px', paddingBottom: '24px'
                                                        },},
                                                    '&:hover': {
                                                        backgroundColor: theme.palette.primary.light6,
                                                        // boxShadow: '0px 5px 7px 0px #00000033',
                                                        // zIndex: '99',
                                                        // position: 'relative'
                                                    }}}>
                                                    <TableCell><TableLink sx={{paddingLeft: '40px !important'}} href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}>
                                                        <Box display={"flex"} flexDirection={"column"}>
                                                            <TableText>{task.formattedDate}</TableText>
                                                            <TableText sx={{
                                                                color: theme.palette.primary.light2,
                                                            }}>{task.formattedTime}</TableText>
                                                        </Box>
                                                    </TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText>{task.DesignNo}</TableText></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText>{task.retCode ? task.retCode : '-'}</TableText></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText maxWidth={"250px"} sx={{wordBreak: "break-word"}}>{task.retName ? task.retName : '-'}</TableText></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableChipText label={(task.taskStatus == 'Pending' ? 'Pending' : ( task.taskStatus == 'Inprogress' ? 'In Progress' : 'Completed') )} sx={{
                                                        color: (task.taskStatus == 'Pending' ? theme.palette.error.main : ( task.taskStatus == 'Inprogress' ? theme.palette.warning.main : theme.palette.success.main) ),
                                                        backgroundColor: (task.taskStatus == 'Pending' ? theme.palette.error.light5 :  ( task.taskStatus == 'Inprogress' ? theme.palette.warning.light5 : theme.palette.success.light5) ),
                                                    }} /></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText>{(task.taskMarkAsUnread == 0 ? 'Read' : 'Unread')}</TableText></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText>{task.taskAssignee ? task.taskAssignee : '-'}</TableText></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText>{task.taskAction ? task.taskAction : '-'}</TableText></TableLink></TableCell>
                                                    <TableCell><TableLink href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText maxWidth={"200px"} sx={{
                                                        display: "-webkit-box",
                                                        "-webkit-box-orient": "vertical",
                                                        "-webkit-line-clamp": "2",
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        maxHeight: "48px !important",
                                                    }}>{(task.Message != null && task.Message != '' && task.Message != ' ') ? task.Message : '-'}</TableText></TableLink></TableCell>
                                                    <TableCell>
                                                        <TableLink display={'flex'} alignItems={'center'} justifyContent={'end'} sx={{paddingRight: '40px !important'}} href={APP_BASE_PATH + `/view/${task.DesignNo}?tab=messages`} target={"_blank"}><TableText sx={{lineHeight: "0"}}><ArrowForwardIosRoundedIcon sx={{fontSize: '15px'}}/></TableText></TableLink>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Box padding={"20px 40px 20px 40px"}>
                                    <GabrielPagination currentPage={pageFilter} totalCount={tasksCount} itemPerPage={limitFilter} onArrowClick={handlePageChange}/>
                                </Box>
                            </>
                        ) : (<TableEmptyText>No tasks available</TableEmptyText>)}

                        {
                            //#endregion
                        }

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

export default TaskManagerPage;
