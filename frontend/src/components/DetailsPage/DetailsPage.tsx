import {
    Avatar,
    AvatarGroup,
    Box, CircularProgress,
    Container, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Menu, Modal,
    Popover, SelectChangeEvent,
    Typography, useMediaQuery, useTheme
} from "@mui/material";
import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import {useLocation, useNavigate, useParams} from "react-router-dom";
import {
    GabrielToolTip,
    PrimaryButton,
    PrimaryLink, QuaternaryButton,
    SecondaryButton,
    SegmentedButton,
    TertiaryButton
} from "../GabrielComponents/GabrielComponents.tsx";
import {
    TableChipText,
    HeaderItemTitle,
    HeaderItemValue,
    HeaderItemWrapper,
    TableEmptyText, TableMainWrapperBox,
    MessagingRoundedBox,
    FormErrorText
} from "./DetailsPageComponents.tsx";
import React, {useCallback, useEffect, useRef, useState} from "react";
import EditIcon from "@mui/icons-material/Edit";
import GabrielSearchField from "../GabrielComponents/FormFields/GabrielSearchField.tsx";
import {APP_BASE_PATH, MAX_UPLOADED_FILES_SIZE} from "../../constants/appConstants.tsx";
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import GabrielAvatar from "../GabrielComponents/GabrielAvatar.tsx";
import {GabrielCheckbox} from "../GabrielComponents/FormFields/GabrielCheckbox.tsx";
import axios from "axios";
import GabrielTextField from "../GabrielComponents/FormFields/GabrielTextField.tsx";
import GabrielSnackbar from "../GabrielComponents/GabrielSnackbar.tsx";
import ChatBox from "./ChatBox.tsx";
import ChatBoxMessageInput from "./ChatBoxMessageInput.tsx";
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from '@mui/icons-material/AttachFile';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import MenuIcon from '@mui/icons-material/Menu';
import {useDropzone} from "react-dropzone";
import GabrielDrawer from "../GabrielComponents/GabrielDrawer.tsx";
import FilesViewerDrawerContent from "./FilesViewerDrawerContent.tsx";
import ThreeDimensionsFilesViewerDrawerContent from "./ThreeDimensionsFilesViewerDrawerContent.tsx";
import GabrielFilesDropZone from "../GabrielComponents/GabrielFilesDropZone.tsx";
import SendEmailToCustomerForm from "./SendEmailToCustomerForm.tsx";
import GabrielPriceField from "../GabrielComponents/FormFields/GabrielPriceField.tsx";
import {
    checkIfCanadianPriceExist,
    formatNumberWithThousandSeparators, getTagsArrayFromString,
    getTagsChips, getTimeFromUnixTimestamp,
    getTrackingAndQuotesNumbersLinks, transformDate
} from "../../utilities/utilities.tsx";
import GabrielTags from "../GabrielComponents/GabrielTags.tsx";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import OrderStatusIndicator from "./OrderStatusIndicator.tsx";
import HaloRequestCard from "../GabrielComponents/HaloRequestCard";
import {useGlobalContext} from "../../services/AppContext.tsx";
import { generatePresignedUrls, uploadFilesUsingPresignedUrls } from "../../utilities/Common.tsx";

function DetailsPage({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const { search } = useLocation();
    const params = new URLSearchParams(search);
    const selectedTab = params.get('tab');
    const alertMessage = params.get('message');

    //request_designNo
    let {designNumber} = useParams();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));

    //#region Tabs Region
    const [tabsStatuses, setTabsStatuses] = useState<boolean[]> ([true, false]);
    const [messagesTabDisabled, setMessagesTabDisabled] = useState<boolean> (true);

    const tabButtonClicked = (buttonIndex: number) => {
        let tempTabsStatuses = [...tabsStatuses];
        if(buttonIndex == 0) {
            tempTabsStatuses[0] = true;
            tempTabsStatuses[1] = false;
        } else {
            tempTabsStatuses[0] = false;
            tempTabsStatuses[1] = true;
            toggleScrollToBottom();
        }
        setTabsStatuses(tempTabsStatuses);
    }

    //#endregion

    useEffect(() => {
        if (token) {
            fetchIsStaff(B2B_USER_ID);
            fetchRequestDetails(B2B_USER_ID, (designNumber ? designNumber : ''));
            fetchRequestItems(B2B_USER_ID, (designNumber ? designNumber : ''));
            fetchChatBoxMessages(B2B_USER_ID, (designNumber ? designNumber : ''));
            fetchUserPermissions(B2B_USER_ID);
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
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Request Region
    const [requestDetails, setRequestDetails] = useState<any>({});
    const [requestRetailerInfo, setRequestRetailerInfo] = useState<any>({});
    const [requestParentDetails, setRequestParentDetails] = useState<any>({});
    const [isExpired, setIsExpired] = useState<any>(true);
    const [initialRequestLoaded, setInitialRequestLoaded] = useState<boolean> (false);

    const fetchRequestDetails = async (userID: number, requestNumber: string) => {
        handleLoadingOpen();
        axios.get(SOD_API_ENDPOINT+'/get-request-details', {
            params: {
                userId: userID,
                requestNumber: requestNumber,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                const responseObject = response.data;
                if(responseObject) {
                    const requestDetailsObject = responseObject.requestInfo[0];
                    setRequestDetails((responseObject.requestInfo.length > 0 ? requestDetailsObject : {}));
                    setRequestParentDetails((responseObject.requestParentInfo.length > 0 ? responseObject.requestParentInfo[0] : {}));
                    setRequestRetailerInfo((responseObject.requestRetailer.length > 0 ? responseObject.requestRetailer[0] : {}));
                    setSelectedTaskStatus(requestDetailsObject.taskStatus);
                    setSelectedTaskMarkAsOption(requestDetailsObject.taskMarkAsUnread);
                    setSelectedTaskAssigneeName(requestDetailsObject.taskAssignee ? requestDetailsObject.taskAssignee : '');
                    setSavedTaskAssigneeName(requestDetailsObject.taskAssignee ? requestDetailsObject.taskAssignee : '');
                    setRequestTags(getTagsArrayFromString(responseObject.requestParentInfo[0].requestTags));
                    setRequestTagsString(responseObject.requestParentInfo[0].requestTags);
                    setTaskActionValue(requestDetailsObject.taskAction ? requestDetailsObject.taskAction : '');
                    setSavedTaskActionValue(requestDetailsObject.taskAction ? requestDetailsObject.taskAction : '');
                    setSelectedTaskAssignee((requestDetailsObject.taskAssigneeId && requestDetailsObject.taskAssigneeId > 0) ? requestDetailsObject.taskAssigneeId : -1);
                    const checkDate = new Date(requestDetailsObject.checkDate);
                    const futureDate = new Date(checkDate);

                    futureDate.setDate(checkDate.getDate() + 15);
                    const currentDate = new Date();
                    setIsExpired(currentDate > futureDate);
                    setInitialRequestLoaded(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
                handleLoadingClose();
            });
    };

    // Fetch the request Items
    const [requestParts, setRequestParts] = useState<any>([]);
    const [atLeastOneDone, setAtLeastOneDone] = useState<boolean>(false);

    const fetchRequestItems = async (userID: number, requestNumber: string) => {
        axios.get(SOD_API_ENDPOINT+'/get-request-items', {
            params: {
                userId: userID,
                requestNumber: requestNumber,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                const responseObject = response.data;
                let atLeastOneDoneFlag = false;
                if(responseObject && responseObject.length > 0) {
                    responseObject.map((part: any) => {
                        part.items.map((item: any) => {
                            if(checkIfCanadianPriceExist(item.Canadian_Price)) {
                                item.Canadian_Price = parseInt(String(parseFloat(item.Canadian_Price)));
                                item.CanadianPriced = true;
                            }
                            if (item.status == 'NY') {
                                atLeastOneDoneFlag = true;
                            }
                        });
                    });
                    setRequestParts(responseObject);
                    setAtLeastOneDone(atLeastOneDoneFlag);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const handleItemCheckboxClicked = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {
        // Find the closest parent element with the data-version attribute
        const parentElement = event.currentTarget.closest('[data-version]');

        // Check if the parent element was found
        if (parentElement) {
            // Get the data-version attribute value
            const versionValue = parentElement.getAttribute('data-version');

            // Parse the version value to a number
            const versionNumber = parseInt(versionValue || '', 10);

            const tempParts = [...requestParts];

            const versionIndex = tempParts.findIndex((entry: any) => entry.key == versionNumber);
            tempParts[versionIndex].items[index].checked = !tempParts[versionIndex].items[index].checked;
            setRequestParts(tempParts);

        } else {
            console.log('Version attribute is not present.');
        }
    }

    //#endregion

    useEffect(() => {
        if (isGabrielStaff) {
            fetchActionHistory(B2B_USER_ID, (designNumber ? designNumber : ''));
            getAssigneesList(B2B_USER_ID);
        }
    }, [isGabrielStaff, requestDetails]);

    //#region Update Task Details
    const updateTaskDetails = async (requestNumber: string, taskStatus: string, taskMarkAsUnread: number,
                                     taskAssignee: number, taskAssigneeName: string, taskActionFinalValue: string, type: string) => {
        axios.post(SOD_API_ENDPOINT+'/update-request-task-status-details', {
            params: {
                userId: B2B_USER_ID,
                requestNumber: requestNumber,
                taskStatus: taskStatus,
                taskMarkAsUnread: taskMarkAsUnread,
                taskAssignee: taskAssignee,
                taskAssigneeName: taskAssigneeName,
                taskAction: taskActionFinalValue,
                type: type,
                siteOrigin: SITE_ORIGIN
            }
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && response.data.affectedRows >= 0) {
                    setOpenPopupMessage("Task details updated successfully!");
                    setOpenPopupMessageIcon('success');
                    setOpenPopupMessageFlag(true);
                    fetchActionHistory(B2B_USER_ID, (designNumber ? designNumber : ''));
                } else {
                    setOpenPopupMessage("Unable to update the task details.");
                    setOpenPopupMessageIcon('failure');
                    setOpenPopupMessageFlag(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Task History Region
    const [selectedTaskHistoryUserName, setSelectedTaskHistoryUserName] = useState<string>('');
    const [taskHistoryEntries, setTaskHistoryEntries] = useState<any[]>([]);
    const [taskHistoryUsers, setTaskHistoryUsers] = useState<any[]>([ {userId: -1, userName: '', userLogin: '', userEmail: ''} ]);

    const onTaskHistoryAssigneeChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        setSelectedTaskHistoryUserName(value);
    }

    const fetchActionHistory = async (userID: number, requestNumber: string) => {
        axios.get(SOD_API_ENDPOINT+'/get-request-action-history', {
            params: {
                userId: userID,
                requestNumber: requestNumber,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data)) {
                    setTaskHistoryEntries(response.data);
                    const uniqueUsersMap = new Map();
                    response.data.forEach(item => {
                        if (!uniqueUsersMap.has(item.userId)) {
                            uniqueUsersMap.set(item.userId, {
                                userId: item.userId,
                                userName: item.userName,
                                userLogin: item.userLogin,
                                userEmail: item.userEmail
                            });
                        }
                    });
                    const uniqueUsersArray = Array.from(uniqueUsersMap.values());
                    const finalTaskUsersArray = [ {userId: -1, userName: '', userLogin: '', userEmail: ''}, ...uniqueUsersArray];
                    setTaskHistoryUsers(finalTaskUsersArray);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Mark As Option Region

    const [selectedTaskMarkAsOption, setSelectedTaskMarkAsOption] = useState<number>(1);
    const [taskMarkAsOptions] = useState<{ value: number; text: string }[]>([
        { value: 0, text: 'Read' },
        { value: 1, text: 'Unread' },
    ]);

    const onTaskMarkAsChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        setSelectedTaskMarkAsOption(value);
        updateTaskDetails((designNumber ? designNumber : ''), selectedTaskStatus, value, selectedTaskAssignee, selectedTaskAssigneeName, taskActionValue, 'mark-as');
    }

    //#endregion

    //#region Task Status Region

    const [selectedTaskStatus, setSelectedTaskStatus] = useState<string>('');
    const [taskStatusOptions] = useState<{ value: string; text: string }[]>([
        { value: 'Pending', text: 'Pending' },
        { value: 'Inprogress', text: 'In Progress' },
        { value: 'Completed', text: 'Completed' },
    ]);

    const onTaskStatusChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        setSelectedTaskStatus(value);
        updateTaskDetails((designNumber ? designNumber : ''), value, selectedTaskMarkAsOption, selectedTaskAssignee, selectedTaskAssigneeName, taskActionValue, 'status');
    }

    //#endregion

    //#region Task Action Region

    const [taskActionValue, setTaskActionValue] = useState<string>('');
    const [savedTaskActionValue, setSavedTaskActionValue] = useState<string>('');

    const handleTaskActionInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        if(value && value.length <= 99) {
            setTaskActionValue(value);
        } else {
            setTaskActionValue('');
        }
    }

    const handleTaskActionInputBlur = (_: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (savedTaskActionValue != taskActionValue) {
            updateTaskDetails((designNumber ? designNumber : ''), selectedTaskStatus, selectedTaskMarkAsOption, selectedTaskAssignee, selectedTaskAssigneeName, taskActionValue, 'action');
            setSavedTaskActionValue(taskActionValue);
        }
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
                    const selectedAssigneeUserId = requestDetails.taskAssigneeId;
                    const selectedAssigneeUserName = requestDetails.taskAssignee;
                    const tempOptions = data.map((user, _) => ({
                        ...user,
                        checkValue: (selectedAssigneeUserName == user.userName || selectedAssigneeUserId == user.userId),
                    }));
                    setTaskAssigneesOptions(tempOptions);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const [selectedTaskAssignee, setSelectedTaskAssignee] = useState<number>(-1);
    const [selectedTaskAssigneeName, setSelectedTaskAssigneeName] = useState<string>('');
    const [savedTaskAssigneeName, setSavedTaskAssigneeName] = useState<string>('');
    const [taskAssigneesOptions, setTaskAssigneesOptions] = useState<any[]>([]);

    //handle Assignee list click
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const openAssigneeList = Boolean(anchorEl);
    const handleOpenAssigneeClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseAssigneeList = () => {
        setAnchorEl(null);
        setAssigneesOptionSearchKeyword('');
    };

    const handleAssigneeClicked = (_: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const modifiedAssigneeList = taskAssigneesOptions.map((option, optionIndex) => ({
            ...option,
            checkValue: (optionIndex== index),
        }));

        const assigneeID = modifiedAssigneeList[index].userId;
        const assigneeName = modifiedAssigneeList[index].userName;
        setSelectedTaskAssignee(assigneeID);
        setSelectedTaskAssigneeName(assigneeName);
        setTaskAssigneesOptions(modifiedAssigneeList);
        if (savedTaskAssigneeName != assigneeName) {
            updateTaskDetails((designNumber ? designNumber : ''), selectedTaskStatus, selectedTaskMarkAsOption, assigneeID, assigneeName, taskActionValue, 'assignee');
            setSavedTaskAssigneeName(assigneeName);
        }
        handleCloseAssigneeList();
    }

    const [assigneesOptionSearchKeyword, setAssigneesOptionSearchKeyword] = useState<string>('');
    const handleAssigneesOptionsSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.currentTarget.value;
        setAssigneesOptionSearchKeyword(value);
    }

    //#endregion

    //#region Snackbar Region
    //Snackbar
    const [openPopupMessageFlag, setOpenPopupMessageFlag] = useState((alertMessage != null && alertMessage != ''));
    const [openPopupMessage, setOpenPopupMessage] = useState((alertMessage != null && alertMessage != '') ? alertMessage : '');
    const [openPopupMessageIcon, setOpenPopupMessageIcon] = useState<string>('none');

    const handlePopupMessageClose = () => {
        setOpenPopupMessageFlag(false);
        setOpenPopupMessage('');
        setOpenPopupMessageIcon('none');
    }

    //#endregion

    //#region Chat Box Region
    const [chatBoxMessages, setChatBoxMessages] = useState<any>([]);
    const [scrollToBottomSwitcher, setScrollToBottomSwitcher] = useState<boolean>(false);
    const [chatBoxMessageText, setChatBoxMessageText] = useState<string>('');
    const [sendMessageButtonText, setSendMessageButtonText] = useState<string>('Send');
    const [sendMessageButtonStatus, setSendMessageButtonStatus] = useState<boolean>(false);
    const messageInputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    const toggleScrollToBottom = () => {
        setScrollToBottomSwitcher(prevState => !prevState);
    };

    const fetchChatBoxMessages = async (userId: number, requestNumber: string) => {
        axios.get(SOD_API_ENDPOINT+'/get-request-messages', {
            params: {
                userId: userId,
                requestNumber: requestNumber,
                siteOrigin: SITE_ORIGIN
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && Array.isArray(response.data)) {
                    setChatBoxMessages(response.data);
                    if (selectedTab == 'messages') {
                        tabButtonClicked(1);
                    }
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const handleMessageReplyClicked = (id: number, text: string, name: string) => {
        if(!sendMessageButtonStatus) {
            setMessageReplyId(id);
            setMessageReplyText(text);
            setMessageReplyName(name);
            if(messageInputRef && messageInputRef.current != null) {
                messageInputRef.current.focus();
            }
        }
    }

    const handleRemoveReplyMessageClicked = () => {
        setMessageReplyId(0);
        setMessageReplyText("");
        setMessageReplyName("");
    }

    const handleChatBoxMessageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setChatBoxMessageText(event.target.value);
    }

    //Dropzone
    const [maxTotalSize, setMaxTotalSize] = useState<number>(MAX_UPLOADED_FILES_SIZE);
    const [messageFiles, setMessageFiles] = useState<File[]>([]);
    const [messageReplyText, setMessageReplyText] = useState<string>('');
    const [messageReplyName, setMessageReplyName] = useState<string>('');
    const [messageReplyId, setMessageReplyId] = useState<number>(0);
    const [messageUploadErrorText, setMessageUploadErrorText] = useState<string>('');

    const handleUpdateImages = (updatedFiles: File[]) => {
        const newFiles: File[] = [];
        const existingFiles: File[] = [...messageFiles];
        let tempMaxTotalSize = maxTotalSize;
        updatedFiles.forEach(function (newFile: File, _: number) {
            if(newFile.size < maxTotalSize) {
                newFiles.push(newFile);
                tempMaxTotalSize -= newFile.size;
            } else {
                setMessageUploadErrorText(`One or more files were not added because they exceed the total allowed size of ${ (MAX_UPLOADED_FILES_SIZE / (1024 * 1024)).toFixed(2) } MB.`);
            }
        });
        setMaxTotalSize(tempMaxTotalSize);
        if (existingFiles && existingFiles.length > 0) {
            setMessageFiles(existingFiles.concat(newFiles));
        } else {
            setMessageFiles(newFiles);
        }
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop: useCallback(
            (acceptedFiles: any, _: any) => {
                handleUpdateImages(acceptedFiles);
            },
            [handleUpdateImages]
        ),
        accept: {
            'image/png': ['.png'],
            'image/jpeg': ['.jpeg', ".jpg"],
            'image/gif': ['.gif'],
            'image/x-dwg': ['.dwg'],
            'video/mp4': ['.mp4'],
            'application/pdf': ['.pdf'],
            'application/x-3dm': ['.3dm'],
            'application/octet-stream': ['.3dm']
        },
        multiple: true,
        noDrag: true
    });

    const handleImagesDelete = (fileIndex: number) => {
        const existingFiles = [...messageFiles];
        let tempMaxTotalSize = maxTotalSize;
        const deletedFileSize = existingFiles[fileIndex].size;
        tempMaxTotalSize += deletedFileSize;
        setMaxTotalSize(tempMaxTotalSize);
        existingFiles.splice(fileIndex, 1);
        setMessageUploadErrorText('');
        setMessageFiles(existingFiles);
    };

    async function onSubmitMessageClick(){
        setSendMessageButtonStatus(true);
        setSendMessageButtonText('Sending');

        if(!chatBoxMessageText && messageFiles.length < 1) {
            setSendMessageButtonStatus(false);
            setSendMessageButtonText('Send');
            return;
        }
        let uploadResult: any;
        if(messageFiles.length > 0) {
            let filesMetadata: FileMetadata[] = [];

            messageFiles.forEach((file: File, _: number) => {
                filesMetadata.push({
                    fileName: file.name,
                    fileSize: file.size,
                    fileType: file.type
                });
            });

            const signedUrlsResult = await generatePresignedUrls(SOD_API_ENDPOINT, (token ? token : ''), B2B_USER_ID, (designNumber ? designNumber : ''), filesMetadata, (SITE_ORIGIN ? SITE_ORIGIN : 'US'));
            uploadResult = await uploadFilesUsingPresignedUrls(
                SOD_API_ENDPOINT, (token ? token : ''),
                B2B_USER_ID, (designNumber ? designNumber : ''),
                (SITE_ORIGIN ? SITE_ORIGIN : 'US'),
                [{index: 0, uploads: signedUrlsResult, generatedImagesIncluded: false, messageId: -1, itemId: -1}],
                [messageFiles], 'message');  
        }

        const requestPayload = {
            userId: B2B_USER_ID,
            requestNumber: (designNumber ? designNumber : ''),
            message: chatBoxMessageText,
            replyMessageName: messageReplyName,
            replyMessageText: messageReplyText,
            replyMessageId: messageReplyId.toString(),
            siteOrigin: (SITE_ORIGIN ? SITE_ORIGIN : 'US'),
            files: (uploadResult && uploadResult.sucessUrls ? uploadResult.sucessUrls : [])
        };

        axios.post(SOD_API_ENDPOINT + '/save-request-message', requestPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: token,
            }
        })
        .then(function (response) {
            const returnedData = response.data;
            if(returnedData && returnedData.affectedRows >= 0) {
                const currentTime = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true });
                let tempChatBoxMessages = [...chatBoxMessages];
                const newlyAddedMessage = {"Id": returnedData.insertId ,"DesignNo": designNumber, "Name":"Current User",
                    "Message": returnedData.insertedMessage, "Staff": isGabrielStaff, "ReplyMessage": messageReplyText,"ReplyMessageId": messageReplyId,
                    "ReplyMessageName": messageReplyName,"formattedDate":returnedData.insertedMessageTime,"formattedTime":currentTime};
                tempChatBoxMessages.push(newlyAddedMessage);
                setChatBoxMessages(tempChatBoxMessages);

                setChatBoxMessageText('');
                setMessageReplyText('');
                setMessageReplyId(0);
                setMessageReplyName('');
                setMessageFiles([]);
                setMessageUploadErrorText('');
                fetchActionHistory(B2B_USER_ID, (designNumber ? designNumber : ''));
                setScrollToBottomSwitcher(prevState => !prevState);

                setMaxTotalSize(MAX_UPLOADED_FILES_SIZE);
            }
        })
        .catch(function (error) {
            console.log(error);
        })
        .finally(function () {
            setSendMessageButtonStatus(false);
            setSendMessageButtonText('Send');
        });
    }
    //#endregion

    //#region Revise Design Region

    const [openReviseDialog, setOpenReviseDialog] = useState<boolean>(false);
    const [reviseDesignNumber, setReviseDesignNumber] = useState<string>('');
    const [childCadNumber, setChildCadNumber] = useState<string>('');
    const [revisionMessage, setRevisionMessage] = useState<string>('');
    const [revisionMessageErrorText, setRevisionMessageErrorText] = useState<string>('');
    const [revisionMessageError, setRevisionMessageError] = useState<boolean>(false);
    const [uploadErrorText, setUploadErrorText] = useState<string>('');

    const handleReviseDesignOpen = () => {
        setOpenReviseDialog(true);
        setReviseDesignNumber(mountedItemChildDesignNumber);
        setChildCadNumber(mountedItemCADNumber);
        setItemsActionAnchorEl(null);
    }

    const handleReviseDesignClose = () => {
        setOpenReviseDialog(false);
        setReviseDesignNumber('');
        setRevisionMessage('');
        setRevisionFiles([]);
        setReviseMaxTotalSize(MAX_UPLOADED_FILES_SIZE);
        setUploadErrorText('');
    }

    const handleReviseDesignInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if(event.target.value.length > 1) {
            setRevisionMessageErrorText('');
            setRevisionMessageError(false);
        }
        setRevisionMessage(event.target.value);
    }

    const [reviseMaxTotalSize, setReviseMaxTotalSize] = useState<number>(MAX_UPLOADED_FILES_SIZE);
    const [revisionFiles, setRevisionFiles] = useState<File[]>([]);

    const handleUpdateItemImages = (updatedFiles: File[]) => {
        const newFiles: File[] = [];
        const existingFiles: File[] = [...revisionFiles];
        let tempMaxTotalSize = reviseMaxTotalSize;
        updatedFiles.forEach(function (newFile: File, _: number) {
            if(newFile.size < tempMaxTotalSize) {
                newFiles.push(newFile);
                tempMaxTotalSize -= newFile.size;
            } else {
                setUploadErrorText(`One or more files were not added because they exceed the total allowed size of ${ (MAX_UPLOADED_FILES_SIZE / (1024 * 1024)).toFixed(2) } MB.`);
            }
        });
        setReviseMaxTotalSize(tempMaxTotalSize);
        setRevisionFiles(existingFiles.concat(newFiles));
    };

    const handleItemImagesDelete = (_: number, fileIndex: number) => {
        const existingFiles = [...revisionFiles];
        let tempMaxTotalSize = reviseMaxTotalSize;
        const deletedFileSize = existingFiles[fileIndex].size;
        tempMaxTotalSize += deletedFileSize;
        setReviseMaxTotalSize(tempMaxTotalSize);
        existingFiles.splice(fileIndex, 1);
        setUploadErrorText('');
        setRevisionFiles(existingFiles);
    };

    async function handleSubmitReviseRequest() {
        handleLoadingOpen();
        let uploadResult: any;
        if(revisionFiles.length > 0) {
            let filesMetadata: FileMetadata[] = [];

            revisionFiles.forEach((file: File, _: number) => {
                filesMetadata.push({
                    fileName: file.name,
                    fileSize: file.size,
                    fileType: file.type
                });
            });

            const signedUrlsResult = await generatePresignedUrls(SOD_API_ENDPOINT, (token ? token : ''), B2B_USER_ID, (designNumber ? designNumber : ''), filesMetadata, (SITE_ORIGIN ? SITE_ORIGIN : 'US'));
            uploadResult = await uploadFilesUsingPresignedUrls(
                SOD_API_ENDPOINT, (token ? token : ''),
                B2B_USER_ID, (designNumber ? designNumber : ''),
                (SITE_ORIGIN ? SITE_ORIGIN : 'US'),
                [{index: 0, uploads: signedUrlsResult, generatedImagesIncluded: false, messageId: -1, itemId: -1}],
                [revisionFiles], 'revise');
            
        }

        if(!revisionMessage && revisionMessage.length < 1) {
            return;
        }

        const requestPayload = {
            userId: B2B_USER_ID,
            parentRequestNumber: (designNumber ? designNumber : ''),
            childRequestCADNumber: (childCadNumber ? childCadNumber : ''),
            siteOrigin: (SITE_ORIGIN ? SITE_ORIGIN : 'US'),
            message: revisionMessage,
            files: (uploadResult && uploadResult.sucessUrls ? uploadResult.sucessUrls : [])
        };
        await axios.post(SOD_API_ENDPOINT + '/revise-request-design', requestPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: token,
            }
        })
        .then(async function (response) {
            const returnedData = response.data;
            if(returnedData && returnedData.affectedRows >= 0) {
                let failedUploadMessageFragment = "";
                if(uploadResult && uploadResult.failedUploads && uploadResult.failedUploads.length > 0) {
                    failedUploadMessageFragment = ` Some files failed to upload!`;
                }
                fetchChatBoxMessages(B2B_USER_ID, (designNumber ? designNumber : ''));
                setOpenPopupMessage(`Revision request received - please visit tomorrow for revision information. ${failedUploadMessageFragment}`);
                setOpenPopupMessageIcon('success');
                setOpenPopupMessageFlag(true);
                handleReviseDesignClose();
            }
        })
        .catch(function (error) {
            console.log(error);
        })
        .finally(function () {
            handleLoadingClose();
        });
    }

    //#endregion

    //#region Permissions Region
    const [canViewPricingFiles, setCanViewPricingFiles] = useState<boolean>(false);
    const [canViewWholeSalePrice, setCanViewWholeSalePrice] = useState<boolean>(false);
    const [canAlwaysPlaceOrders, setCanAlwaysPlaceOrders] = useState<boolean>(false);
    const [canUpdatePrice, setCanUpdatePrice] = useState<boolean>(false);
    const [canPlaceOrder, setCanPlaceOrder] = useState<boolean>(false);
    const [canSendCustomerEmail, setCanSendCustomerEmail] = useState<boolean>(false);

    const fetchUserPermissions = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-user-permissions', {
            params: {
                userId: userID,
                permissions: [
                    {group: 'sod_admin', name: 'view_pricing_file'},
                    {group: 'sod_admin', name: 'update_price'},
                    {group: 'sod_admin', name: 'always_place_order'},
                    {group: 'sod', name: 'view_wholesale_price'},
                    {group: 'sod', name: 'place_order'},
                    {group: 'sod', name: 'send_customer_email'},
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
                    setCanViewPricingFiles(rawResponse['view_pricing_file']);
                    setCanViewWholeSalePrice(rawResponse['view_wholesale_price']);
                    setCanAlwaysPlaceOrders(rawResponse['always_place_order']);
                    setCanUpdatePrice(rawResponse['update_price']);
                    setCanPlaceOrder(rawResponse['place_order']);
                    setCanSendCustomerEmail(rawResponse['send_customer_email']);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Files Drawer Region
    const [filesDrawerOpen, setFilesDrawerOpen] = useState<boolean>(false);

    const toggleFilesDrawer = (isOpen: boolean) => {
        if(isGabrielStaff && !isOpen) {
            tabButtonClicked(1);
        }
        setFilesDrawerOpen(isOpen);
        setItemsActionAnchorEl(null);
    }
    //#endregion

    //#region Customer Email Form
    const [customerEmailFormDialogOpen, setCustomerEmailFormDialogOpen] = useState<boolean>(false);
    const [showRetailerPriceInput, setShowRetailerPriceInput] = useState<boolean>(false);

    const toggleCustomerEmailForm = (isOpen: boolean) => {
        if (!isOpen) {
            setShowRetailerPriceInput(false);
            setRetailerEmailRetailPriceAlertDone(false);
            const tempItemsData = [...requestParts];
            tempItemsData.forEach((part: any) => {
               part.items.forEach((item: any) => {
                   item.checked = false;
               });
            });
            setRequestParts(tempItemsData);
        }
        setCustomerEmailFormDialogOpen(isOpen);
    }

    const sendEmailToCustomer = async (addresses: string, subject: string, content: string, files: File[]) => {
        handleLoadingOpen();
        let finalFormData: FormData = new FormData();

        files.forEach((file: File, _: number) => {
            finalFormData.append('uploadedfiles', file);
        });

        finalFormData.append('userId', B2B_USER_ID.toString());
        finalFormData.append('parentRequestNumber', (designNumber ? designNumber : ''));
        finalFormData.append('emailRecipients', (addresses ? addresses : ''));
        finalFormData.append('subject', (subject ? subject : ''));
        finalFormData.append('content', (content ? content : ''));
        finalFormData.append('siteOrigin', (SITE_ORIGIN ? SITE_ORIGIN : 'US'));
        axios.post(SOD_API_ENDPOINT + '/send-request-customer-email', finalFormData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data) {
                    setOpenPopupMessage("Email has been successfully sent to customer!");
                    setOpenPopupMessageIcon('success');
                    setOpenPopupMessageFlag(true);
                } else {
                    setOpenPopupMessage("Failed to send email to customer!");
                    setOpenPopupMessageIcon('failure');
                    setOpenPopupMessageFlag(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
                handleLoadingClose();
            });
    };

    const [retailerEmailRetailPriceAlertDone, setRetailerEmailRetailPriceAlertDone] = useState<boolean>(false);
    const [retailerEmailFiles, setRetailerEmailFiles] = useState<string[]>([]);
    const [retailerEmailItems, setRetailerEmailItems] = useState<string[]>([]);

    const handleSendEmailToCustomerClicked = () => {
        if (!retailerEmailRetailPriceAlertDone) {
            setOpenPopupMessage("Change retail price before sending to consumer");
            tabButtonClicked(0);
            setOpenPopupMessageIcon('info');
            setOpenPopupMessageFlag(true);
            setShowRetailerPriceInput(true);
            setRetailerEmailRetailPriceAlertDone(true);
        }
        let tempFiles: any[] = [];
        let tempItems: any[] = [];
        requestParts.forEach((part: any, _:number) => {
            part.items.forEach((item: any, _:number) => {
                if (item.checked) {
                    tempItems.push({...item});
                    tempFiles.push(item.CAD_Design_No+'.mp4');
                    tempFiles.push(item.CAD_Design_No+'.pdf');
                }
            })
        });
        setRetailerEmailFiles(tempFiles);
        setRetailerEmailItems(tempItems);

        if(tempItems.length <= 0 && retailerEmailRetailPriceAlertDone) {
            tabButtonClicked(0);
            setOpenPopupMessage("Please select at least one item from the list");
            setOpenPopupMessageIcon('failure');
            setOpenPopupMessageFlag(true);
        }

        if(tempItems.length > 0 && retailerEmailRetailPriceAlertDone) {
            toggleCustomerEmailForm(true);
        }
    }

    const handleItemCustomRetailPriceChanged = (event: React.ChangeEvent<HTMLInputElement>, index: number, version: number) => {
        let inputValue = event.target.value.replace(/,/g, "");
        if (inputValue.length > 1 && inputValue[0] === "0" && inputValue[1] !== ".") {
            inputValue = inputValue.substring(1);
        }
        if (!isNaN(Number(inputValue))) {
            let tempRequestParts: any = [...requestParts];
            const versionIndex = tempRequestParts.findIndex((entry: any) => entry.key === version);
            tempRequestParts[versionIndex].items[index].retailModifiedPrice = inputValue;
            setRequestParts(tempRequestParts);
        }
    }
    //#endregion

    //#region 3D Drawer Region
    const [threeDimentionFileDrawerOpen, setThreeDimentionFileDrawerOpen] = useState<boolean>(false);

    const toggleThreeDimentionFilesDrawer = (isOpen: boolean) => {
        setThreeDimentionFileDrawerOpen(isOpen);
        setItemsActionAnchorEl(null);
    }
    //#endregion

    //#region Items Action
    const [itemsActionAnchorEl, setItemsActionAnchorEl] = React.useState<null | HTMLElement>(null);
    const itemsActionOpen = Boolean(itemsActionAnchorEl);
    const [mountedItemCADNumber, setMountedItemCADNumber] = useState<string>('');
    const [mountedItemThreeDimensionalURL, setMountedItemThreeDimensionalURL] = useState<string>('');
    const [mountedItemChildDesignNumber, setMountedItemChildDesignNumber] = useState<string>('');
    const [mountedVersion, setMountedVersion] = useState<number>(0);

    const handleItemsActionMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        const threeDUrl = event.currentTarget.getAttribute('data-tdurl');
        const cadNumber = event.currentTarget.getAttribute('data-cadnb');
        const version = event.currentTarget.getAttribute('data-version');
        const itemChildDesignNumber = event.currentTarget.getAttribute('data-child');

        setMountedItemChildDesignNumber(itemChildDesignNumber ? itemChildDesignNumber : '');
        setMountedItemCADNumber(cadNumber ? cadNumber : '');
        setMountedItemThreeDimensionalURL(threeDUrl ? threeDUrl : '');
        setMountedVersion(version ? parseInt(version, 10) : 1);
        setItemsActionAnchorEl(event.currentTarget);
    };

    const handleItemsActionMenuClose = () => {
        setItemsActionAnchorEl(null);
    };

    //#endregion

    //#region Checkout Items Region
    const navigate = useNavigate();
    const [proceedToCheckoutNavigationValue, setProceedToCheckoutNavigationValue] = useState<string>('');

    const handlePlaceOrderClicked = () => {
        if (!canPlaceOrder) {
            handleClickOpenFailDialog();
            return;
        }
        let tempItems: string[] = [];
        let orderedItemIncluded = false;
        requestParts.forEach((part: any, _:number) => {
            part.items.forEach((item: any, _:number) => {
                if (item.checked) {
                    tempItems.push(item.Id);
                    if (item.orderCount && item.orderCount != "0") {
                        orderedItemIncluded = true;
                    }
                }
            })
        });
        if(tempItems.length <= 0) {
            tabButtonClicked(0);
            setOpenPopupMessage("Please select at least one item from the list");
            setOpenPopupMessageIcon('failure');
            setOpenPopupMessageFlag(true);
        }

        if(tempItems.length > 0) {
            const CheckoutURL = `/checkout?items=${tempItems.join(',')}&request=${designNumber}`;
            setProceedToCheckoutNavigationValue(CheckoutURL);
            if(orderedItemIncluded) {
                handleClickOpenReorderDialog();
            } else {
                navigate(CheckoutURL);
            }
        }
    }

    const handleProceedToCheckout = () => {
        setProceedToCheckoutNavigationValue('');
        navigate(proceedToCheckoutNavigationValue);
    }
    //#endregion

    //#region Tags Region
    const updateRequestTags = async (requestNumber: string, tags: string) => {
        axios.post(SOD_API_ENDPOINT+'/update-request-tags', {
            params: {
                userId: B2B_USER_ID,
                requestNumber: requestNumber,
                tags: tags,
                siteOrigin: SITE_ORIGIN
            }
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && response.data.success && typeof response.data.tags == 'string') {
                    setRequestTags(getTagsArrayFromString(response.data.tags));
                    setRequestTagsString(response.data.tags);
                } else {
                    setOpenPopupMessage("Unable to update the tags.");
                    setOpenPopupMessageIcon('failure');
                    setOpenPopupMessageFlag(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const [openTagsDialog, setOpenTagsDialog] = useState<boolean>(false);
    const [requestTags, setRequestTags] = useState<string[]>([]);
    const [requestTagsString, setRequestTagsString] = useState<string>('');

    const handleClickOpenTagsDialog = (_: React.MouseEvent<HTMLButtonElement>) => {
        setOpenTagsDialog(true);
    };

    const handleCancelTags = () => {
        setOpenTagsDialog(false);
    }

    const handleSaveTags = () => {
        updateRequestTags(requestParentDetails.ParentDesgin_no, requestTags.join(','));
        setOpenTagsDialog(false);
    }

    const handleOnDeleteTag = (_: number, tagIndex: number) => {
        const tempRequestTags: string[] = [ ...requestTags ];
        if (tagIndex > -1) {
            tempRequestTags.splice(tagIndex, 1);
        }
        setRequestTags(tempRequestTags);
    }

    const handleOnAddTag = (_: number, newTag: string) => {
        const tempRequestTags: string[] = [ ...requestTags ];
        if (newTag.length > 0) {
            tempRequestTags.push(newTag);
        }
        setRequestTags(tempRequestTags);
    }


    //#endregion

    useEffect(() => {
        if (chatBoxMessages) {
            setMessagesTabDisabled(false);
        }
    }, [chatBoxMessages]);

    //#region Price Update Region
    const [openRestoreDialog, setOpenRestoreDialog] = useState(false);

    const handleClickOpenRestoreDialog = () => {
        setOpenRestoreDialog(true);
        setItemsActionAnchorEl(null);
    };

    const handleCloseRestoreRequest = () => {
        setOpenRestoreDialog(false);
    }

    const handleClickRequestPriceUpdate = () => {
        requestPriceUpdate(designNumber ? designNumber : '');
        setOpenRestoreDialog(false);
    }

    const requestPriceUpdate = async (requestNumber: string) => {
        axios.post(SOD_API_ENDPOINT+'/request-price-update', {
            userId: B2B_USER_ID,
            requestNumber: requestNumber,
            siteOrigin: SITE_ORIGIN
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && response.data.affectedRows >= 0) {
                    let tempDetails = {...requestDetails};
                    tempDetails.taskType = 'Update';
                    setRequestDetails(tempDetails);
                    setOpenPopupMessage("Price update requested!");
                    setOpenPopupMessageIcon('success');
                    setOpenPopupMessageFlag(true);
                    fetchChatBoxMessages(B2B_USER_ID, (designNumber ? designNumber : ''));
                } else {
                    setOpenPopupMessage("Unable to request price update.");
                    setOpenPopupMessageIcon('failure');
                    setOpenPopupMessageFlag(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Admin Price Update Region

    const [updatePriceButtonDisabled, setUpdatePriceButtonDisabled] = useState<boolean>(false);

    const handlePriceUpdateInputChange = (event: React.ChangeEvent<HTMLInputElement>, partNumber: number, itemIndex: number) => {
        if(canViewPricingFiles || canUpdatePrice) {
            const tempRequestItems = [...requestParts];
            const itemToUpdate = tempRequestItems.find(item => item.key === partNumber);

            let input = event.target.value.replace(/,/g, "");

            if (input.length > 1 && input[0] === "0" && input[1] !== ".") {
                input = input.substring(1);
            }

            if (!isNaN(Number(input)) && itemToUpdate) {
                if (!itemToUpdate.items[itemIndex].Wholesale_Price_Changed) {
                    itemToUpdate.items[itemIndex].Wholesale_Price_Old = (itemToUpdate.items[itemIndex].CanadianPriced ? itemToUpdate.items[itemIndex].Canadian_Price : itemToUpdate.items[itemIndex].Wholesale_Price);
                    itemToUpdate.items[itemIndex].Wholesale_Price_Changed = true;
                }

                if(itemToUpdate.items[itemIndex].CanadianPriced) {
                    itemToUpdate.items[itemIndex].Canadian_Price = input;
                } else {
                    itemToUpdate.items[itemIndex].Wholesale_Price = input;
                }

                setRequestParts(tempRequestItems);
            }
        }
    }

    const handlePriceUpdateInputBlur = (_: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>, childDesignId: number, childDesignNumber: string, currency: string, price: string, oldPrice: string, itemIndex: number, partKey: number) => {
        if(canViewPricingFiles || canUpdatePrice && price) {
            const cleanPrice = price.toString().replace(/,/g, "");
            const cleanOldPrice = oldPrice.toString().replace(/,/g, "");
            if (!isNaN(Number(cleanPrice)) && oldPrice && (price != oldPrice)) {
                updateItemPrice(childDesignId, childDesignNumber, currency, parseInt(cleanPrice), parseInt(cleanOldPrice), itemIndex, partKey, (designNumber ? designNumber: ''));
            }
        }
    }

    const updateItemPrice = async (childDesignId: number, childDesignNumber: string, currency: string, price: number, oldPrice: number, itemIndex: number, partKey: number, requestNumber: string) => {
        axios.post(SOD_API_ENDPOINT+'/update-item-price', {
            params: {
                userId: B2B_USER_ID,
                childDesignId: childDesignId,
                childDesignNumber: childDesignNumber,
                currency: currency,
                price: price,
                oldPrice: oldPrice,
                requestNumber: requestNumber,
                siteOrigin: SITE_ORIGIN
            }
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && response.data.newPrice >= 0) {
                    const tempRequestItems = [...requestParts];
                    const itemToUpdate = tempRequestItems.find(item => item.key === partKey);
                    if(currency == 'CAD') {
                        itemToUpdate.items[itemIndex].Canadian_Price = price;
                        itemToUpdate.items[itemIndex].Retail_CAD_Price = response.data.newPrice;
                    } else {
                        itemToUpdate.items[itemIndex].Wholesale_Price = price;
                        itemToUpdate.items[itemIndex].Retail_USA_Price = response.data.newPrice;
                    }
                    itemToUpdate.items[itemIndex].Wholesale_Price_Changed = false;
                    itemToUpdate.items[itemIndex].Wholesale_Price_Old = price.toString();
                    setRequestParts(tempRequestItems);
                    setOpenPopupMessage("Item price updated successfully!");
                    setOpenPopupMessageIcon('success');
                    setOpenPopupMessageFlag(true);
                    fetchActionHistory(B2B_USER_ID, (designNumber ? designNumber : ''));
                } else {
                    setOpenPopupMessage("Unable to update the item price.");
                    setOpenPopupMessageIcon('failure');
                    setOpenPopupMessageFlag(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });

    };

    const handleUpdatePrice = () => {
        updatePrice((designNumber ? designNumber : ''));
        setUpdatePriceButtonDisabled(true);
    }

    const updatePrice = async (requestNumber: string) => {
        axios.post(SOD_API_ENDPOINT+'/update-price', {
            params: {
                userId: B2B_USER_ID,
                requestNumber: requestNumber,
                siteOrigin: SITE_ORIGIN
            }
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && response.data.affectedRows >= 0) {
                    fetchChatBoxMessages(B2B_USER_ID, (designNumber ? designNumber : ''));
                    let tempDetails = {...requestDetails};
                    tempDetails.taskType = 'Message';
                    setIsExpired(false);
                    setRequestDetails(tempDetails);
                    setOpenPopupMessage("Price updated successfully!");
                    setOpenPopupMessageIcon('success');
                    setOpenPopupMessageFlag(true);
                    fetchActionHistory(B2B_USER_ID, (designNumber ? designNumber : ''));
                } else {
                    setOpenPopupMessage("Unable to update price.");
                    setOpenPopupMessageIcon('failure');
                    setOpenPopupMessageFlag(true);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });

    };

    //#endregion

    //#region Loader Region

    const [openLoading, setOpenLoading] = useState(true);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

    //#endregion

    //#region Fail Order Region

    const [openFailDialog, setOpenFailDialog] = useState(false);

    const handleClickOpenFailDialog = () => {
        setOpenFailDialog(true);
    };

    const handleCloseFailRequest = () => {
        setOpenFailDialog(false);
    }

    const handleCloseFailDialog = () => {
        setOpenFailDialog(false);
    }

    //#endregion

    //#region Reorder Disclaimer Region

    const [openReorderDialog, setOpenReorderDialog] = useState(false);

    const handleClickOpenReorderDialog = () => {
        setOpenReorderDialog(true);
    };

    const handleCloseReorderDialog = () => {
        setProceedToCheckoutNavigationValue('');
        setOpenReorderDialog(false);
    }

    //#endregion

    return (
        <>
            <Box width={"100%"} boxSizing={"border-box"} sx={{
                overflowX: 'auto',
                backgroundColor: theme.palette.quaternary.light12,
            }}>
                <Box sx={{backgroundColor: theme.palette.quaternary.light12,}}
                 width={"100%"} padding={{xs: "30px 0px 30px 0px", sm: "50px 0px 50px 0px"}}>
                    <Container maxWidth={"xl"}>
                        <GabrielBreadcrumbs links={[{ text: 'Custom Tracker List', url: APP_BASE_PATH + '/tracker' }, { text: 'Custom Jewelry Details Page', url: '' }]}
                                            title={"Request Info"}
                                            textColor={theme.palette.quaternary.main}/>
                    </Container>
                </Box>

                <Box bgcolor={theme.palette.quaternary.light11} sx={{
                    backgroundColor: theme.palette.quaternary.light12,
                    position: "relative"}}>
                    {/* <Box width={"100%"} height={"100px"} position={"absolute"} left={"0px"} right={"0px"} top={"0px"}
                         bgcolor={theme.palette.quaternary.main} zIndex={0}></Box> */}
                    <Container maxWidth={"xl"} sx={{paddingBottom: "60px"}}>

                        {
                            //#region Top Section Region
                        }
                        <Box boxSizing={"border-box"} width={"100%"} bgcolor={theme.palette.quaternary.light11} borderRadius={"30px 30px 0 0"}
                            padding={"30px 30px 0px 30px"} zIndex={1} position={"relative"} margin={"0px 0px 0px 0px"} display={"flex"} flexDirection={"row"}
                             justifyContent={"space-between"} alignItems={"stretch"} alignContent={"stretch"}>
                            <Box display={"flex"} flexDirection={"column"} width={"100%"}>
                                <Box width={"100%"} display={"flex"} flexDirection={"row"} flexWrap={"wrap"} justifyContent={"space-between"} alignItems={"center"} marginBottom={"30px"}>
                                    {/*Main request number*/}
                                    <Box display={"flex"} flexDirection={"row"} alignItems={"center"}>
                                        <Typography fontSize={{xs:"20px", sm: "24px"}} lineHeight={{xs:"28px", sm: "32px"}} fontWeight={"600"} fontFamily={"Manrope"} marginRight={"20px"}>{designNumber}</Typography>
                                        <PrimaryLink disabled={false} sx={{color: theme.palette.ember.main, textDecorationColor: theme.palette.ember.light1, fontWeight: "600"}} href={`${APP_BASE_PATH}/original/${(designNumber ? designNumber : '')}`}>View Original Request</PrimaryLink>
                                    </Box>
                                    {/* Request buttons */}
                                    <Box display={"flex"} flexDirection={"column"} justifyContent={"space-between"} alignItems={"end"}>
                                        <Box></Box>
                                        <Box display={"flex"} flexDirection={"row"} alignItems={"center"}>
                                            {(isGabrielStaff && canAlwaysPlaceOrders && atLeastOneDone /*requestParentDetails.parentStatus == 5*/) ? (
                                                <SecondaryButton disabled={false} buttonsize={"normal"} sx={{minWidth: "200px", marginRight: "20px"}} onClick={handleSendEmailToCustomerClicked}>Email to Customer</SecondaryButton>
                                            ) : (
                                                <SecondaryButton disabled={(isExpired || requestParts.length <= 0 || !canSendCustomerEmail || !atLeastOneDone /*requestParentDetails.parentStatus != 5*/)} buttonsize={"normal"} sx={{minWidth: "200px", marginRight: "20px"}} onClick={handleSendEmailToCustomerClicked}>Email to Customer</SecondaryButton>
                                            )}
                                            {((isGabrielStaff && canAlwaysPlaceOrders && atLeastOneDone /*requestParentDetails.parentStatus == 5*/) ? (
                                                <PrimaryButton disabled={( requestParts.length <= 0 || !atLeastOneDone /*requestParentDetails.parentStatus != 5*/)} buttonsize={"normal"} sx={{minWidth: "200px"}} onClick={handlePlaceOrderClicked}>Place order</PrimaryButton>) :
                                                ((isExpired && requestDetails.taskType != 'Update') ? (
                                                    <PrimaryButton disabled={(!initialRequestLoaded || requestParts.length <= 0 || !atLeastOneDone /*requestParentDetails.parentStatus != 5*/)} buttonsize={"normal"} sx={{minWidth: "200px"}} onClick={handleClickOpenRestoreDialog}>Request price update</PrimaryButton>) : (
                                                    ((canViewPricingFiles || canUpdatePrice) && requestDetails.taskType == 'Update' && isExpired ?
                                                        (<PrimaryButton disabled={(!(requestDetails.taskType == 'Update') || updatePriceButtonDisabled)} buttonsize={"normal"} sx={{minWidth: "200px"}} onClick={handleUpdatePrice}>Update Price</PrimaryButton>) :
                                                            (<PrimaryButton disabled={(requestDetails.taskType == 'Update' || requestParts.length <= 0 || !atLeastOneDone /*requestParentDetails.parentStatus != 5*/)} buttonsize={"normal"} sx={{minWidth: "200px"}} onClick={handlePlaceOrderClicked}>{(requestDetails.taskType == 'Update' ? 'Pending new pricing' : 'Place order')}</PrimaryButton>))
                                            )))}
                                        </Box>
                                    </Box>
                                </Box>
                                <Box display={"flex"} flexDirection={"row"} flexWrap={"wrap"} columnGap={"100px"} rowGap={"20px"} padding={"0px 25px 0px 0px"}>
                                    <HeaderItemWrapper data-retailer={requestRetailerInfo.retCode}>
                                        <HeaderItemTitle>Reference No/Po No</HeaderItemTitle>
                                        <HeaderItemValue minWidth={"150px"} maxWidth={"180px"}>{requestDetails.customerPo}</HeaderItemValue>
                                    </HeaderItemWrapper>
                                    <HeaderItemWrapper>
                                        <HeaderItemTitle>Creation Date</HeaderItemTitle>
                                        <HeaderItemValue minWidth={"92px"}>{(requestDetails.createDate ? transformDate(requestDetails.createDate) : '-')}</HeaderItemValue>
                                    </HeaderItemWrapper>
                                    <HeaderItemWrapper>
                                        <HeaderItemTitle>Status</HeaderItemTitle>
                                        <TableChipText label={(requestParentDetails.parentStatus == 1 ? 'Submitted' : (requestParentDetails.parentStatus == 5 ? 'Complete' : (requestParentDetails.parentStatus == 0 ? 'Cancelled' : 'In-Progress')))} sx={{
                                            color: (requestParentDetails.parentStatus == 0 ? theme.palette.warning.light5 : (requestParentDetails.parentStatus == 1 ? theme.palette.tertiary.light5 : (requestParentDetails.parentStatus == 5 ? theme.palette.success.light5 : theme.palette.inProgress.light5))),
                                            backgroundColor: (requestParentDetails.parentStatus == 0 ? theme.palette.warning.NewHorizonSeeker : (requestParentDetails.parentStatus == 1 ? theme.palette.tertiary.light10 : (requestParentDetails.parentStatus == 5 ? theme.palette.success.light10 : theme.palette.inProgress.light10)))
                                        }} />
                                    </HeaderItemWrapper>
                                    <HeaderItemWrapper>
                                        <HeaderItemTitle>Order Confirmation</HeaderItemTitle>
                                        <HeaderItemValue width={"150px"} display={"flex"} flexDirection={"column"}>{requestParentDetails.orderMergedSQNo ? getTrackingAndQuotesNumbersLinks(requestParentDetails.orderMergedSQNo, 'https://b2b.gabrielny.com/orderhistory/sodorder/') : '-'}</HeaderItemValue>
                                    </HeaderItemWrapper>
                                    <HeaderItemWrapper>
                                        <HeaderItemTitle>Shipping Tracking Nb</HeaderItemTitle>
                                        <HeaderItemValue maxWidth={"185px"} display={"flex"} flexDirection={"column"}>{requestParentDetails.NavMergedTrackingNo ? getTrackingAndQuotesNumbersLinks(requestParentDetails.NavMergedTrackingNo, 'https://www.google.com/search?q=') : '-'}</HeaderItemValue>
                                    </HeaderItemWrapper>
                                    <HeaderItemWrapper sx={{margin: "0px 0px 0px 0px"}}>
                                        <HeaderItemTitle display={"flex"} flexDirection={"row"} alignItems={"center"}>Tags<TertiaryButton data-number={requestDetails.ParentDesgin_no} data-comment={requestDetails.comments} buttonsize={'small'} sx={{
                                            padding: '0px', fontSize: '15px', backgroundColor: theme.palette.ember.light1, marginLeft: "5px",
                                            '&:hover': {
                                                backgroundColor: theme.palette.ember.light2,
                                                color: theme.palette.primary.main,
                                            }
                                        }} onClick={handleClickOpenTagsDialog}><EditIcon sx={{color: theme.palette.quaternary.light11, fontSize: '20px'}}/>
                                        </TertiaryButton></HeaderItemTitle>
                                        <HeaderItemValue maxWidth={"300px"} display={"flex"} flexDirection={"column"}>{getTagsChips(requestTagsString, 1)}</HeaderItemValue>
                                    </HeaderItemWrapper>
                                </Box>
                            </Box>
                        </Box>
                        {
                            //#endregion
                        }

                        <Box boxSizing={"border-box"} width={"100%"} bgcolor={theme.palette.quaternary.light11} 
                             padding={"30px"} zIndex={1} position={"relative"}>

                            {
                                //#region Content Header And Segmented Buttons Region
                            }
                            <Box padding={"20px 30px 0px 30px"} bgcolor={theme.palette.quaternary.light10} borderRadius={"30px 30px 0px 0px"}>
                                <Box boxSizing={"border-box"} width={"98%"} display={"flex"} flexDirection={"column"} flexWrap={"wrap"} padding={"0px 0px 16px 0px"} >
                                    {/* First Row: Segmented Buttons */}
                                    <Box display={"flex"} flexDirection={"row"} justifyContent={"flex-start"} alignItems={"center"} marginBottom={tabsStatuses[1] && isGabrielStaff ? "20px" : "0px"}>
                                        <Box>
                                            <SegmentedButton buttondirection={"left"} pressed={tabsStatuses[0]} onClick={() => tabButtonClicked(0)} sx={{padding: "5px 20px",
                                                [theme.breakpoints.down('sm')]: {
                                                    padding:"15px 30px 15px 30px"
                                                },}}>Items Ordered</SegmentedButton>
                                            <SegmentedButton disabled={messagesTabDisabled} buttondirection={"right"} pressed={tabsStatuses[1]} onClick={() => tabButtonClicked(1)} sx={{padding: "5px 20px",
                                                [theme.breakpoints.down('sm')]: {
                                                    padding:"15px 30px 15px 30px"
                                                },}}>Messaging</SegmentedButton>
                                        </Box>
                                    </Box>
                                    
                                    {/* Second Row: Task Management Dropdowns and Actions History */}
                                    {tabsStatuses[1] && isGabrielStaff ? (
                                        <Box display={"flex"} flexDirection={"row"} gap={"20px"} justifyContent={"space-between"} alignItems={"center"}>
                                            <Box display={"flex"} flexDirection={"row"} gap={"20px"}>
                                                <GabrielSelectList options={
                                                    taskMarkAsOptions.map((option: any, index: number) => (
                                                        <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                                                    ))
                                                } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onTaskMarkAsChanged(e, 0)} label={'Mark as'} value={selectedTaskMarkAsOption} sx={{width: '150px'}}/>
                                                <GabrielSelectList options={
                                                    taskStatusOptions.map((option: any, index: number) => (
                                                        <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                                                    ))
                                                } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onTaskStatusChanged(e, 0)} label={'Status'} value={selectedTaskStatus} sx={{width: '150px'}}/>
                                                <GabrielTextField value={taskActionValue} sx={{width: '150px'}}
                                                                onChange={handleTaskActionInputChange}
                                                                onBlurEvent={(event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => handleTaskActionInputBlur(event)} label={"Action"}></GabrielTextField>
                                                <TertiaryButton buttonsize={"small"} aria-controls={openAssigneeList ? 'basic-menu' : undefined}
                                                            aria-haspopup="true" id="basic-button"
                                                            aria-expanded={openAssigneeList ? 'true' : undefined}
                                                            sx={{width: '220px', paddingRight: '8px', paddingLeft: '8px', justifyContent: 'space-around',
                                                                color: theme.palette.quaternary.main, fontSize: "16px",
                                                                padding: '10px' , 
                                                                lineHeight: "24px", textTransform: 'none', fontWeight: '600',
                                                                [theme.breakpoints.down('sm')]: {
                                                                    fontSize: "14px",
                                                                    lineHeight: "18px",
                                                                    width: '180px'
                                                                },
                                                            }}
                                                            onClick={handleOpenAssigneeClick}>Assigned To<AvatarGroup max={2}>
                                                <GabrielAvatar name={selectedTaskAssigneeName}/>
                                                    <Avatar sx={{backgroundColor: theme.palette.quaternary.light7, color: theme.palette.quaternary.light11,
                                                        fontSize: "20px", lineHeight: "20px", fontFamily: "Manrope", textTransform: "uppercase", width: "34px", height: "34px", border: 'none !important'}}>+</Avatar>
                                                </AvatarGroup>
                                            </TertiaryButton>
                                            <Popover open={openAssigneeList} anchorEl={anchorEl} onClose={handleCloseAssigneeList} anchorOrigin={{vertical: 'bottom', horizontal: 'center',}}
                                                    transformOrigin={{vertical: 'top', horizontal: 'center'}} slotProps={{paper: {sx: {borderRadius: '10px !important', marginTop: '5px', maxHeight: "370px", '&.MuiPopover-paper::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'} }} }} >
                                                <Box sx={{padding: "15px 15px 20px 15px"}}>
                                                    <GabrielSearchField sx={{width: '100%', backgroundColor: theme.palette.quaternary.light10}} label={"Search"} onChange={handleAssigneesOptionsSearch} value={assigneesOptionSearchKeyword}/>
                                                </Box>
                                                <Box display={"flex"} flexDirection={"column"}>
                                                    {taskAssigneesOptions.map((assignee: any, index: number) => (
                                                        (assignee.userName && assignee.userName.toLowerCase().includes(assigneesOptionSearchKeyword.toLowerCase()) ? (
                                                            <FormControlLabel sx={{padding: "13px 13px 13px 15px", margin:"0px", transition: 'all ease 250ms', '&:hover': {backgroundColor: theme.palette.ember.light2}}}
                                                                            control={<GabrielCheckbox checked={assignee.checkValue} value={assignee.userName} data-user-id={assignee.userId} onChange={(event) => handleAssigneeClicked(event, index)}/>} label={
                                                                <Box display={"flex"} alignItems={"center"} paddingLeft={"10px"}>
                                                                    <GabrielAvatar name={assignee.userName}/>
                                                                    <Typography sx={{fontSize: "16px", lineHeight: "24px", marginLeft: "20px",
                                                                        [theme.breakpoints.down('sm')]: {
                                                                            fontSize: "14px",
                                                                            lineHeight: "18px",
                                                                        },
                                                                    }}>{(assignee.userName ? assignee.userName : 'Unknown')}</Typography>
                                                                </Box>
                                                            }/>
                                                        ) : '')
                                                    ))}
                                                </Box>
                                            </Popover>
                                            </Box>
                                            <Box display={{xs: "none", mx: "flex"}} alignItems={"center"} gap={"20px"}>
                                                <Typography fontSize={{xs:"24px", sm: "24px"}} lineHeight={{xs:"32px", sm: "32px"}} fontWeight={"600"} fontFamily={"Manrope"}>Actions History</Typography>
                                                <GabrielSelectList options={
                                                    taskHistoryUsers.map((option: any, index: number) => (
                                                        <GabrielMenuItem key={index} value={(option.userName ? option.userName : 'All')}>{(option.userName ? option.userName : 'All')}</GabrielMenuItem>
                                                    ))
                                                } onChange={onTaskHistoryAssigneeChanged} label={'Select User'} value={selectedTaskHistoryUserName} sx={{width: '240px'}}/>
                                            </Box>
                                        </Box>
                                    ) : ''}
                                </Box>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Items region
                                }

                                <Box width={"100%"} display={(tabsStatuses[0] ? 'block' : 'none')}>
                                    <TableMainWrapperBox sx={{padding: "0px"}}>
                                        <Box display={(requestParts.length > 0 ? "block" : "flex")} alignItems={"center"} width={"100%"} height={"100%"} overflow={"auto"} position={"relative"} paddingBottom={"20px"} boxSizing={"border-box"} sx={{'&::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'}}}>
                                            {(requestParts.length > 0) ? (
                                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px' }}>
                                                    {requestParts.map((requestPart: any) => (
                                                        <Box key={requestPart.key} sx={{ marginBottom: '20px' }}>
                                                            {/* Version Header */}
                                                            <Box sx={{ 
                                                                padding: '15px 20px', 
                                                                backgroundColor: theme.palette.quaternary.light10,
                                                                borderRadius: '12px 12px 0 0',
                                                                borderBottom: `2px solid ${theme.palette.ember.light1}`
                                                            }}>
                                                                <Typography sx={{
                                                                    fontSize: '20px',
                                                                    fontWeight: '600',
                                                                    color: theme.palette.quaternary.main,
                                                                    fontFamily: 'Manrope'
                                                                }}>
                                                                    {requestPart.key != '0' ? `Version ${requestPart.key}` : 'Initial Version'}
                                                                </Typography>
                                                            </Box>
                                                            
                                                            {/* Items Cards */}
                                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                {requestPart.items.map((requestItem: any, itemIndex: number) => {
                                                                    const statusLabel = requestItem.status == 'Create' ? 'Submitted' : 
                                                                                       requestItem.status == 'NY' ? 'Complete' : 
                                                                                       requestItem.status == 'Cancelled' ? 'Cancelled' : 
                                                                                       requestItem.status == 'Quote' ? 'Pricing' : 'In-Progress';
                                                                    
                                                                    const statusColor = requestItem.status == 'Cancelled' ? theme.palette.warning.light5 : 
                                                                                       requestItem.status == 'Create' ? theme.palette.tertiary.light5 : 
                                                                                       requestItem.status == 'NY' ? theme.palette.success.light5 : theme.palette.inProgress.light5;
                                                                    
                                                                    const statusBgColor = requestItem.status == 'Cancelled' ? theme.palette.warning.NewHorizonSeeker : 
                                                                                         requestItem.status == 'Create' ? theme.palette.tertiary.light10 : 
                                                                                         requestItem.status == 'NY' ? theme.palette.success.light10 : theme.palette.inProgress.light10;

                                                                    return (
                                                                        <HaloRequestCard
                                                                            key={itemIndex}
                                                                            title={requestItem.DesignNo}
                                                                            checkbox={((!isExpired && requestItem.status == 'NY' && ((requestItem.CanadianPriced && requestItem.Retail_CAD_Price > 0) || (!requestItem.CanadianPriced && requestItem.Retail_USA_Price > 0))) ||
                                                                                      (isGabrielStaff && canAlwaysPlaceOrders && requestItem.status == 'NY' && ((requestItem.CanadianPriced && requestItem.Retail_CAD_Price > 0) || (!requestItem.CanadianPriced && requestItem.Retail_USA_Price > 0)))) ? {
                                                                                checked: requestItem.checked,
                                                                                onChange: (event: React.ChangeEvent<HTMLInputElement>) => handleItemCheckboxClicked(event, itemIndex),
                                                                                dataVersion: requestPart.key
                                                                            } : undefined}
                                                                            statusIndicators={[
                                                                                ...(requestItem.orderCount && requestItem.orderCount != "0" ? [
                                                                                    <OrderStatusIndicator key="order-status" text="This item has been ordered" status="success" />
                                                                                ] : []),
                                                                                ...(requestItem.realStoneNames && requestItem.realStoneNames.includes('LABGROWN') ? [
                                                                                    <GabrielToolTip key="lab-grown" title="Lab grown diamonds can't be returned." arrow placement="top">
                                                                                        <InfoOutlinedIcon sx={{fontSize: "20px", color: theme.palette.quaternary.light4}} />
                                                                                    </GabrielToolTip>
                                                                                ] : [])
                                                                            ]}
                                                                            mainFields={[
                                                                                {
                                                                                    label: 'Item Type',
                                                                                    value: requestItem.realCategoryName,
                                                                                    type: 'text' as const
                                                                                },
                                                                                {
                                                                                    label: 'Metal',
                                                                                    value: requestItem.realMetalName,
                                                                                    type: 'text' as const
                                                                                },
                                                                                {
                                                                                    label: 'Stone Type',
                                                                                    value: requestItem.realStoneNames && requestItem.realStoneNames !== '' && requestItem.realStoneNames !== ' ' ? 
                                                                                           requestItem.realStoneNames.toLowerCase() : '-',
                                                                                    type: 'text' as const
                                                                                },
                                                                                {
                                                                                    label: 'Size',
                                                                                    value: requestItem.Size_D,
                                                                                    type: 'text' as const
                                                                                },
                                                                                {
                                                                                    label: 'CAD Status',
                                                                                    value: statusLabel,
                                                                                    type: 'badge',
                                                                                    badgeStyle: {
                                                                                        color: statusColor || theme.palette.primary.main,
                                                                                        backgroundColor: statusBgColor || theme.palette.quaternary.light10
                                                                                    }
                                                                                }
                                                                            ]}
                                                                            bottomFields={[
                                                                                ...(canViewWholeSalePrice ? [{
                                                                                    label: 'Wholesale Price',
                                                                                    value: requestItem.status == 'NY' ? 
                                                                                           (canViewPricingFiles || canUpdatePrice ? 
                                                                                               <GabrielPriceField 
                                                                                                   size="small" 
                                                                                                   value={requestItem.CanadianPriced ? formatNumberWithThousandSeparators(requestItem.Canadian_Price) : formatNumberWithThousandSeparators(requestItem.Wholesale_Price)}
                                                                                                   onChange={(event: React.ChangeEvent<HTMLInputElement>) => handlePriceUpdateInputChange(event, requestPart.key, itemIndex)}
                                                                                                   onBlurEvent={(event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => handlePriceUpdateInputBlur(event, requestItem.Id, requestItem.DesignNo, (requestItem.CanadianPriced ? 'CAD' : 'USD'), (requestItem.CanadianPriced ? requestItem.Canadian_Price : requestItem.Wholesale_Price), requestItem.Wholesale_Price_Old, itemIndex, requestPart.key)}
                                                                                                   sx={{width: "110px"}}
                                                                                                   currency={requestItem.CanadianPriced ? 'CAD' : 'USD'}
                                                                                               /> :
                                                                                               `${requestItem.CanadianPriced ? 'CAD ' : '$'}${requestItem.CanadianPriced ? formatNumberWithThousandSeparators(requestItem.Canadian_Price) : formatNumberWithThousandSeparators(requestItem.Wholesale_Price)}`
                                                                                           ) : '-',
                                                                                    type: 'custom' as const
                                                                                }] : []),
                                                                                {
                                                                                    label: 'Retail Price',
                                                                                    value: requestItem.status == 'NY' ? 
                                                                                           (showRetailerPriceInput ? 
                                                                                               <GabrielPriceField 
                                                                                                   size="small" 
                                                                                                   onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleItemCustomRetailPriceChanged(event, itemIndex, requestPart.key)}
                                                                                                   value={requestItem.retailModifiedPrice > 0 ? requestItem.retailModifiedPrice : (requestItem.CanadianPriced ? formatNumberWithThousandSeparators(requestItem.Retail_CAD_Price) : formatNumberWithThousandSeparators(requestItem.Retail_USA_Price))}
                                                                                                   sx={{width: "110px"}} 
                                                                                                   currency={requestItem.CanadianPriced ? 'CAD' : 'USD'}
                                                                                               /> :
                                                                                               `${requestItem.CanadianPriced ? 'CAD ' : '$'}${requestItem.CanadianPriced ? formatNumberWithThousandSeparators(requestItem.Retail_CAD_Price) : formatNumberWithThousandSeparators(requestItem.Retail_USA_Price)}`
                                                                                           ) : '-',
                                                                                    type: 'custom' as const
                                                                                },
                                                                                {
                                                                                    label: 'Last Update Date',
                                                                                    value: requestItem.lastUpdatedDate,
                                                                                    type: 'text' as const
                                                                                },
                                                                                {
                                                                                    label: 'Design Team Remark',
                                                                                    value: requestItem.Remark && requestItem.Remark !== '' && requestItem.Remark !== ' ' ? requestItem.Remark : '-',
                                                                                    type: 'text' as const
                                                                                }
                                                                            ]}
                                                                            sx={{
                                                                                position: 'relative',
                                                                                '&:hover': {
                                                                                    transform: 'none'
                                                                                }
                                                                            }}
                                                                            onCardClick={() => {}}
                                                                        >
                                                                            {/* Action Button */}
                                                                            <Box sx={{ 
                                                                                position: 'absolute', 
                                                                                top: '20px', 
                                                                                right: '20px',
                                                                                zIndex: 1
                                                                            }}>
                                                                                <SecondaryButton 
                                                                                    disabled={requestItem.status != 'NY' && requestItem.status != 'Quote'} 
                                                                                    data-number={requestItem.ParentDesgin_no} 
                                                                                    data-index={itemIndex} 
                                                                                    buttonsize="small" 
                                                                                    sx={{padding: '10px', fontSize: '15px', zIndex: 2}} 
                                                                                    onClick={handleItemsActionMenuClick} 
                                                                                    data-child={requestItem.DesignNo} 
                                                                                    data-canceled={requestItem.itemOrderStatus} 
                                                                                    data-cadnb={requestItem.CAD_Design_No} 
                                                                                    data-tdurl={requestItem.Gabriel_Web3D_URL} 
                                                                                    data-version={requestPart.key} 
                                                                                    data-id={requestItem.Id}
                                                                                >
                                                                                    <MenuIcon sx={{fontSize: '15px'}} />
                                                                                </SecondaryButton>
                                                                            </Box>
                                                                        </HaloRequestCard>
                                                                    );
                                                                })}
                                                            </Box>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            ) : (<TableEmptyText>Request Items</TableEmptyText>)}
                                        </Box>
                                    </TableMainWrapperBox>
                                </Box>
                            </Box>

                            {
                                //#endregion
                            }

                            {
                                //#region Messaging Tab Region
                            }
                            <Box boxSizing={"border-box"} width={"100%"}  borderRadius={"0px 0px 30px 30px"} sx={{flexDirection: {xs: "column", mx: "row"}}} justifyContent={"space-between"} padding={"10px 30px 20px 30px"} bgcolor={theme.palette.quaternary.light10} display={(tabsStatuses[1] ? 'flex' : 'none')}>
                                {/* Messaging box */}
                                <Box width={{xs: "100%", mx: (isGabrielStaff ? "71%" : "100%")}} height={"500px"} display={"flex"} flexDirection={"column"} marginBottom={{xs: "20px", mx: "0px"}}>
                                    <MessagingRoundedBox flex={1} overflow={"hidden"} marginBottom={"20px"} padding={"20px 20px 0px 20px"} boxSizing={"border-box"} position={"relative"}>
                                        <Box overflow={"hidden"} width={"100%"} height={"100%"} position={"relative"} padding={"0px 0px 0px 0px"} boxSizing={"border-box"}>
                                            <ChatBox OnMessageReplyClick={handleMessageReplyClicked} chatBoxMessages={chatBoxMessages} isStaff={isGabrielStaff} scrollSwitcher={scrollToBottomSwitcher}/>
                                        </Box>
                                    </MessagingRoundedBox>
                                    <MessagingRoundedBox padding={"10px 15px 10px 15px"} boxSizing={"border-box"} position={"relative"}>
                                        {(messageReplyId > 0 && messageReplyText ? (
                                            <Box padding={"5px 5px 0px 5px"} marginBottom={"15px"}>
                                                <Box display={"flex"} overflow={"hidden"} borderRadius={'10px'} alignItems={"stretch"} bgcolor={theme.palette.quaternary.light10}>
                                                    <Box minWidth={"6px"} borderRadius={"6px"} margin={"2px 0px 2px 0px"} bgcolor={theme.palette.ember.light1}></Box>
                                                    <Box padding={"10px 10px 10px 15px"} boxSizing={"border-box"} flex={1}>
                                                        <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                                    lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"600"}
                                                                    fontFamily={"Manrope"} color={theme.palette.ember.light1}
                                                                    marginBottom={"5px"} >{messageReplyName}</Typography>
                                                        <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                                    lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"400"}
                                                                    fontFamily={"Manrope"} color={theme.palette.quaternary.main}
                                                                    sx={{wordBreak: "break-word"}}>{messageReplyText}</Typography>
                                                    </Box>
                                                    <Box display={"flex"} alignItems={"center"} paddingRight={"16px"} onClick={handleRemoveReplyMessageClicked}><HighlightOffIcon sx={{
                                                        fontSize: "22px",
                                                        color: theme.palette.quaternary.light4,
                                                        cursor: "pointer",
                                                        margin: "0px 0px 0px 7px"
                                                    }}/></Box>
                                                </Box>
                                            </Box>
                                        ) : '')}
                                        <Box display={"flex"} width={"100%"} flexWrap={"wrap"}>
                                            {messageFiles.map((file, fileIndex) => (
                                                <Box key={fileIndex} bgcolor={theme.palette.ember.light3} borderRadius={"16px"} display={"flex"} alignItems={"center"} padding={"4px 12px 4px 12px"} margin={"0px 10px 10px 0px"}>
                                                    <Typography color={theme.palette.ember.light1} fontFamily={"Manrope"} fontWeight={600} fontSize={"12px"} lineHeight={"20px"} sx={{wordBreak: "break-all"}}>{file.name}</Typography>
                                                    <CloseIcon onClick={() => handleImagesDelete(fileIndex)} sx={{
                                                        fontSize: "14px",
                                                        color: theme.palette.ember.light1,
                                                        cursor: "pointer",
                                                        margin: "0px 0px 0px 7px"
                                                    }}/>
                                                </Box>
                                            ))}
                                        </Box>
                                        {messageUploadErrorText ? (<FormErrorText>{messageUploadErrorText}</FormErrorText>) : ''}
                                        <Box display={"flex"} alignItems={"center"}>
                                            <ChatBoxMessageInput ref={messageInputRef} disabled={sendMessageButtonStatus} onChange={handleChatBoxMessageChange} value={chatBoxMessageText}/>
                                            <Box {...getRootProps()} display={"flex"} justifyContent={"center"} height={"40px"} width={"30px"} alignItems={"center"}
                                                     sx={{cursor: "pointer"}} margin={"0px 15px 0px 15px"} color={theme.palette.quaternary.main}>
                                                    <input disabled={sendMessageButtonStatus} {...getInputProps()} />
                                                    <AttachFileIcon sx={{
                                                        fontSize: "30px",
                                                        color: "inherit"
                                                    }}/>
                                            </Box>
                                            <PrimaryButton sx={{minWidth: "120px !important"}} disabled={sendMessageButtonStatus} buttonsize={'medium'} onClick={onSubmitMessageClick}>{sendMessageButtonText}&nbsp;{sendMessageButtonStatus ? (<CircularProgress  color={"inherit"} size={"18px"}/>) : ''}</PrimaryButton>
                                        </Box>
                                        <Box position={"absolute"} display={sendMessageButtonStatus ? 'block' : 'none'} bgcolor={"#ffffff85"} width={"100%"} height={"100%"} top={"0px"} bottom={"0px"} left={"0px"} right={"0px"} borderRadius={"10px"}></Box>
                                    </MessagingRoundedBox>
                                </Box>
                                {/* Action buttons for mobile - positioned above assignee history box */}
                                {tabsStatuses[1] && isGabrielStaff ? (
                                    <Box display={{xs: "flex", mx: "none"}} flexDirection={"column"} gap={"20px"} marginBottom={"20px"} width={{xs: "100%", mx: "28%"}}>
                                        <Box display={"flex"} alignItems={"center"} gap={"20px"} flexWrap={"wrap"}>
                                            <Typography fontSize={{xs:"24px", sm: "24px"}} lineHeight={{xs:"32px", sm: "32px"}} fontWeight={"600"} fontFamily={"Manrope"}>Actions History</Typography>
                                            <GabrielSelectList options={
                                                taskHistoryUsers.map((option: any, index: number) => (
                                                    <GabrielMenuItem key={index} value={(option.userName ? option.userName : 'All')}>{(option.userName ? option.userName : 'All')}</GabrielMenuItem>
                                                ))
                                            } onChange={onTaskHistoryAssigneeChanged} label={'Select User'} value={selectedTaskHistoryUserName} sx={{width: '240px'}}/>
                                        </Box>
                                    </Box>
                                ) : ''}
                                {/* Assignee history box*/}
                                <Box width={{xs: "100%", mx: "28%"}} display={(isGabrielStaff ? 'block' : 'none')} height={"500px"}>
                                    {isGabrielStaff ? (
                                        <MessagingRoundedBox height={"100%"} padding={"20px 20px 0px 20px"} boxSizing={"border-box"} position={"relative"}>
                                            <Box overflow={"hidden"} width={"100%"} height={"100%"} position={"relative"} padding={"0px 0px 0px 0px"} boxSizing={"border-box"}>
                                                <Box width={"100%"} height={"100%"} overflow={"auto"} position={"relative"} paddingBottom={"20px"} boxSizing={"border-box"} sx={{'&::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'}}}>
                                                {taskHistoryEntries.map((historyEntry: any, index: number) => (
                                                    ((selectedTaskHistoryUserName == historyEntry.userName || selectedTaskHistoryUserName == 'All' || selectedTaskHistoryUserName == '') ? (
                                                        <Box key={index} bgcolor={theme.palette.quaternary.light10} padding={"15px 20px 15px 20px"} borderRadius={"10px"} marginBottom={"10px"} display={"flex"} alignItems={"center"}>
                                                            <GabrielAvatar name={historyEntry.userName}/>
                                                            <Typography fontSize={{xs:"14px", sm: "14px"}} lineHeight={{xs:"20px", sm: "20px"}} fontWeight={"600"} fontFamily={"Manrope"} marginLeft={"15px"} color={theme.palette.quaternary.main}>{historyEntry.userName}
                                                                <Typography variant={'body1'} display={"inline-block"} fontFamily={"Manrope"} fontSize={{xs:"14px", sm: "14px"}} lineHeight={{xs:"20px", sm: "20px"}} fontWeight={"400"} marginLeft={"5px"}> {historyEntry.action} - {getTimeFromUnixTimestamp(historyEntry.dateCreated)}</Typography>
                                                            </Typography>
                                                        </Box>
                                                    ) : '')
                                                ))}
                                                </Box>
                                                {/* <FadeBox/> */}
                                            </Box>
                                        </MessagingRoundedBox>
                                    ) : ''}
                                </Box>
                            </Box>
                            {
                                //#endregion
                            }

                        </Box>
                    </Container>
                </Box>
            </Box>

            {
                //#region Items Action Menu Region
            }
            <Menu
                anchorEl={itemsActionAnchorEl}
                open={itemsActionOpen}
                onClose={handleItemsActionMenuClose}
                sx={{
                    '& .MuiPaper-root': {
                        marginTop: 0,
                        marginBottom: 0,
                        paddingBottom: 0,
                        paddingTop: 0,
                    },'& .MuiPaper-root ul': {
                        marginTop: 0,
                        marginBottom: 0,
                        paddingBottom: 0,
                        paddingTop: 0,
                    },
                }}
                PaperProps={{
                    sx: {
                        borderRadius: '5px',
                        '& ul' : {padding: '0px !important'},
                    },
                }}
                MenuListProps={{

                }}
                slotProps={{paper: {sx: {borderRadius: '10px !important', marginTop: '5px', maxHeight: "370px", '&.MuiPopover-paper::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'} }} }}
                transformOrigin={{vertical: 'top', horizontal: 'right'}}
                anchorOrigin={{vertical: 'bottom', horizontal: 'left',}}
            >
                <GabrielMenuItem onClick={() => handleReviseDesignOpen()}>Revise Design</GabrielMenuItem>
                <GabrielMenuItem onClick={() => toggleFilesDrawer(true)}>View CAD Files</GabrielMenuItem>
                <GabrielMenuItem onClick={() => toggleThreeDimentionFilesDrawer(true)}>View 3D Model</GabrielMenuItem>

            </Menu>

            {
                //#endregion
            }

            {
                //#region Tags Dialog
            }
            <Dialog
                open={openTagsDialog}
                keepMounted
                onClose={handleCancelTags}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}
            >
                <DialogTitle color={theme.palette.primary.main} fontSize={{xs: "18px", sm: "24px"}} lineHeight={{xs: "32px", sm: "32px"}} fontWeight={'600'} sx={{padding: "30px 30px 20px 30px"}}>
                    {"Edit Tags"}
                </DialogTitle>
                <DialogContent sx={{padding: "10px 30px 0px 30px !important"}}>
                    <Box sx={{
                        width: '580px',
                        [theme.breakpoints.down('md')]: {
                            width: "100%",
                        },}}>
                        <GabrielTags index={0} helperText={"Press Enter to add a tag."} onAddTagEntered={handleOnAddTag} placeholder={"Press Enter to add a tag."} label={"Add Tags (Optional)"} tags={requestTags} onDelete={(requestIndex, tagIndex) => handleOnDeleteTag(requestIndex, tagIndex)}/>
                    </Box>
                </DialogContent>
                <DialogActions sx={{padding: "0px 30px 30px 30px"}}>
                    <SecondaryButton buttonsize={'medium'} onClick={handleCancelTags}>Cancel</SecondaryButton>
                    <PrimaryButton buttonsize={'medium'} onClick={handleSaveTags}>Save</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }

            {
                //#region Revise Design Dialog
            }
            <Dialog
                open={openReviseDialog}
                keepMounted
                onClose={handleReviseDesignClose}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}
            >
                <DialogTitle color={theme.palette.quaternary.main} fontFamily={"Manrope"} fontSize={{xs: "18px", sm: "24px"}} lineHeight={{xs: "32px", sm: "32px"}} fontWeight={'500'} sx={{padding: "30px 30px 20px 30px"}}>
                    {`Revise Design - ${reviseDesignNumber}`}
                </DialogTitle>
                <DialogContent sx={{padding: "10px 30px 0px 30px !important"}}>
                    <Box sx={{
                        width: '580px',
                        [theme.breakpoints.down('md')]: {
                            width: "100%",
                        },}}>
                        <GabrielTextField required={true} fullWidth value={revisionMessage} error={revisionMessageError} helperText={revisionMessageErrorText} label="Add comment" multiline rows={5} sx={{
                            width: '580px',
                            marginBottom: '30px',
                        }} onChange={handleReviseDesignInputChange}/>
                        <GabrielFilesDropZone index={0} onDrop={(acceptedFiles) => handleUpdateItemImages(acceptedFiles)} onDelete={handleItemImagesDelete} files={revisionFiles}/>
                        {uploadErrorText ? (
                            <FormErrorText>{uploadErrorText}</FormErrorText>
                        ) : ('')}
                    </Box>
                </DialogContent>
                <DialogActions sx={{padding: "20px 30px 30px 30px"}}>
                    <SecondaryButton buttonsize={'medium'} onClick={handleReviseDesignClose}>Cancel</SecondaryButton>
                    <PrimaryButton buttonsize={'medium'} disabled={(revisionMessage.length < 2)} onClick={handleSubmitReviseRequest}>Send</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }

            {
                //#region Reactivate Request Dialog
            }
            <Dialog
                open={openRestoreDialog}
                keepMounted
                onClose={handleCloseRestoreRequest}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "20px" } }}>
                <DialogContent sx={{padding: "40px 30px 0px 30px !important"}}>
                    <Typography maxWidth={{xs: "100%", md: "560px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Manrope'} textAlign={"center"}>
                        {`Are you sure you want to reactivate ${designNumber ? designNumber : ''} and request a new pricing?`}
                    </Typography>
                    <Box maxWidth={{xs: "100%", md: "570px"}} bgcolor={theme.palette.quaternary.light11} padding={"15px 20px 15px 20px"} borderRadius={"4px"} sx={{boxSizing: "border-box"}} margin={"40px 0px 20px 0px"}
                         display={"flex"} justifyContent={"start"} alignItems={"center"}>
                        <Box width={"20px"} height={"20px"} minHeight={"20px"} minWidth={"20px"} bgcolor={theme.palette.inProgress.light5} color={theme.palette.warning.dark} fontSize={"24px"} lineHeight={"24px"} borderRadius={"50%"}
                             display={"flex"} justifyContent={"center"} alignItems={"center"} marginRight={"13px"}>
                            <PriorityHighIcon sx={{color: theme.palette.quaternary.light11, fontSize: "16px"}}/>
                        </Box>
                        <Typography fontWeight={"400"} fontSize={{xs: "12px", md: "14px"}} lineHeight={{xs: "16px", md: "18px"}} fontFamily={'Manrope'} color={theme.palette.quaternary.light3}>
                            Please note that you can’t place the order until our team updates the price.
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{padding: "30px", justifyContent: 'center'}}>
                    <QuaternaryButton buttonsize={'medium'} onClick={handleCloseRestoreRequest}>No</QuaternaryButton>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleClickRequestPriceUpdate}>Yes</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }

            {
                //#region Submit Fail Request Dialog
            }
            <Dialog
                open={openFailDialog}
                keepMounted
                onClose={handleCloseFailRequest}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}>
                <DialogContent sx={{padding: "40px 30px 0px 30px !important"}}>
                    <Typography maxWidth={{xs: "100%", md: "560px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Manrope'} textAlign={"center"}>
                        Action unavailable
                    </Typography>
                    <Box maxWidth={{xs: "100%", md: "570px"}} bgcolor={theme.palette.error.light5} padding={"15px 20px 15px 20px"} borderRadius={"4px"} sx={{boxSizing: "border-box"}} margin={"40px 0px 20px 0px"}
                         display={"flex"} justifyContent={"start"} alignItems={"center"}>
                        <Box width={"38px"} height={"38px"} minHeight={"38px"} minWidth={"38px"} bgcolor={theme.palette.error.light3} color={theme.palette.error.main} fontSize={"24px"} lineHeight={"24px"} borderRadius={"50%"}
                             display={"flex"} justifyContent={"center"} alignItems={"center"} marginRight={"13px"}>
                            <WarningAmberIcon fontSize={"inherit"}/>
                        </Box>
                        <Typography fontWeight={"400"} fontSize={{xs: "12px", md: "14px"}} lineHeight={{xs: "16px", md: "18px"}} fontFamily={'Manrope'} color={theme.palette.primary.light1}>
                            Place order button is unavailable, please contact your manager
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{padding: "30px", justifyContent: 'center'}}>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleCloseFailDialog}>Ok</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }

            <SendEmailToCustomerForm open={customerEmailFormDialogOpen} onClose={() => toggleCustomerEmailForm(false)} parentRequestCurrency={requestRetailerInfo.currency} sendEmailToCustomer={sendEmailToCustomer} items={retailerEmailItems} parentRequestNumber={(designNumber ? designNumber : '')} customerEmail={requestDetails.customerEmail} files={retailerEmailFiles}/>

            <GabrielDrawer content={
                <FilesViewerDrawerContent parentRequestNumber={(designNumber ? designNumber : '')} poNumber={requestDetails.customerPo} cadNumber={mountedItemCADNumber} versionNumber={mountedVersion} items={requestParts} canViewPrice={canViewPricingFiles} SOD_API_ENDPOINT={SOD_API_ENDPOINT} token={token ? token : ""} onItemShare={() => {}}/>
            } open={filesDrawerOpen} anchor={'right'} title={"CAD Files Viewer"} onClose={() => toggleFilesDrawer(false)}/>

            <GabrielDrawer open={threeDimentionFileDrawerOpen} content={
                <ThreeDimensionsFilesViewerDrawerContent threeDUrl={mountedItemThreeDimensionalURL} parentRequestNumber={(designNumber ? designNumber : '')} poNumber={requestDetails.customerPo} versionNumber={mountedVersion} items={requestParts}/>}
                           title={'3D Model Viewer'} anchor={'right'} onClose={() => toggleThreeDimentionFilesDrawer(false)}/>

            <GabrielSnackbar open={openPopupMessageFlag} text={openPopupMessage} icon={openPopupMessageIcon} time={6000} onClose={handlePopupMessageClose}/>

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

            {
                //#region Reorder Dialog
            }
            <Dialog
                open={openReorderDialog}
                keepMounted
                onClose={handleCloseReorderDialog}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}>
                <DialogContent sx={{padding: "55px 30px 0px 30px !important", boxSizing:"border-box", width: "700px", [theme.breakpoints.down('md')]: {
                        width: "100%",
                    },}}>
                    <Typography maxWidth={{xs: "100%", md: "650px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Manrope'} textAlign={"center"}>
                        This item has already has been ordered, are you sure you would like to place this order again? For questions, contact Custom Orders.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{padding: "45px 30px 40px 30px", justifyContent: 'center'}}>
                    <QuaternaryButton buttonsize={'medium'} onClick={handleCloseReorderDialog}>No</QuaternaryButton>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleProceedToCheckout}>Yes</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }
        </>
    );
}

export default DetailsPage;
