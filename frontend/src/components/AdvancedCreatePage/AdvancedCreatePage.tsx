import {
    Box, CircularProgress,
    Container, Grid, Modal, SelectChangeEvent,
    Typography, useTheme
} from "@mui/material";
import GabrielTimeline from "../GabrielComponents/GabrielTimeline.tsx";
import ImageSelectionModal from "./ImageSelectionModal.tsx";
import EditImageModal from "./EditImageModal.tsx";
import CancelConfirmationModal from "./CancelConfirmationModal.tsx";
import ImagesConfirmationModal from "./ImagesConfirmationModal.tsx";
import Disclaimer from "./Disclaimer.tsx";
import React, {useEffect, useState, useRef, useCallback} from "react";
import {
    PrimaryButton,
    SecondaryButton,
    QuaternaryButton
} from "../GabrielComponents/GabrielComponents.tsx";
import {
    AdditionalRequestItemBox,
    FieldsInsideInfoWrapper,
    GeneratedImagesWrapper,
    RequestAddFieldsButton,
    RequestContactFieldsTitle,
    RequestFieldInfoLine,
    RequestFieldLabelTitle,
    SummaryContactWrapper,
    SummaryFieldTitle,
    SummaryFieldValue,
    SummaryGeneratedImages,
    SummaryGeneratedImageWrapper,
    SummaryItemInfoSectionTitle,
    SummaryValueColumnsWrapper,
    SummaryValueFirstColumn,
    SummaryValueItemInfoColumn,
    SummaryValueItemInfoSectionDivider,
    SummaryValueSecondColumn,
    FormErrorText,
} from "./AdvancedCreatePageComponents.tsx";
import axios from 'axios';
import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import {useLocation, useNavigate} from 'react-router-dom';
import GabrielTextField from "../GabrielComponents/FormFields/GabrielTextField.tsx";
import GabrielPhoneNumberField from "../GabrielComponents/FormFields/GabrielPhoneNumberField.tsx";
import {APP_BASE_PATH, MAX_UPLOADED_FILES_SIZE} from "../../constants/appConstants.tsx";
import GabrielTags from "../GabrielComponents/GabrielTags.tsx";
import GabrielTextAndSelect from "../GabrielComponents/FormFields/GabrielTextAndSelect.tsx";
import {useGlobalContext} from "../../services/AppContext.tsx";
import {GEN_URL, SOD_IMAGE_GENERATION_API_ENDPOINT} from "../../constants/apiEndpoints.tsx";
import GabrielFilesDropZoneWithPreview from "../GabrielComponents/GabrielFilesDropZoneWithPreviews.tsx";
import ItemReferences from "./ItemReferences.tsx";
import GeneratedItemIteration from "./GeneratedItemIteration.tsx";
import ScrollableIterations from "./ScrollableIterations.tsx";
import GenerateButton from "./GenerateButton.tsx";
import MainGeneratedImage from "./MainGeneratedImage.tsx";
import { EditGeneratedImageRef } from "./EditGeneratedImage.tsx";
import AnimatedLoader from "./AnimatedLoader.tsx";
import { uploadFilesUsingPresignedUrls } from "../../utilities/Common.tsx";
import { calcRemainingSize, isImageCorrupted } from "../../utilities/utilities.tsx";
import { UploadGroupByItem } from "../../Types/CommonTypes.tsx";
import HaloLogoBeta from "../DesignElements/HaloLogoBeta.tsx";
import TipsTooltip from "./TipsTooltip.tsx";
import GeneratedImagesCounter from "./GeneratedImagesCounter.tsx";
import ReferenceImagesGallery from "../common/ReferenceImagesGallery.tsx";
import GabrielSnackbar from "../GabrielComponents/GabrielSnackbar.tsx";

//#region Interfaces Region

interface RequestInfo {
    [key: string]: any;
    contactsInfo: ContactInfo[];
    itemsInfo: ItemInfo[];
}

interface ContactInfo {
    [key: string]: any;
}

interface AttrType {
    lookupCode: string;
    lookupName: string;
}

interface ActiveModal {
        images: string[];
        itemIndex: number;
        editParentIndex: number;
        prompt: string;
        version: string;
        maskFile: File | null;
        editImageIndex: number;
        genId?: number;
    }

//#endregion

function AdvancedCreatePage ({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const CURRENCY: string = globalValues.currency ? globalValues.currency : 'USD';
    const IMAGES_BASE_URL: string = globalValues.imagesUrl ? globalValues.imagesUrl : '';
    const navigate = useNavigate();
    const maxAllowedSize = MAX_UPLOADED_FILES_SIZE;
    const [maxTotalSize, setMaxTotalSize] = useState<number>(maxAllowedSize);
    const { search } = useLocation();
    const params = new URLSearchParams(search);
    const prefillData = params.get('prefill');
    const decodedPrefillObject: RequestInfo = JSON.parse(decodeURIComponent(prefillData ? prefillData : '{}'));
    const totalAllowedGenImagesPerItem: number = 10;
    const UNSUPPORTED_FILE_FORMAT_ERROR_MESSAGE = "This file format isn't supported for image generation. You can still submit your special order design by clicking Next.";
    const NOT_SUPPORTED_FILE_ERROR_MESSAGE = "This file is not supported, please choose another format.";

    //#region Initial Request, Item, Contact Variables Region

    const emptyItem : ItemInfo = {
        type: "", typeName: "", typeError: "", typeErrorText: "",
        otherType: "", otherTypeError: "", otherTypeErrorText: "",
        size: "", sizeError: "", sizeErrorText: "",
        metalType: "", metalTypeName: "", metalTypeError: "", metalTypeErrorText: "",
        centerStoneShape: "", centerStoneShapeName: "", centerStoneShapeError: "", centerStoneShapeErrorText: "",
        centerStoneDesc: "", centerStoneDescError: "", centerStoneDescErrorText: "",
        sideStone: "", sideStoneError: "", sideStoneErrorText: "",
        budget: "", budgetError: "", budgetErrorText: "",
        displayCenterStoneFields: false,
        itemReference: "", itemReferenceError: "", itemReferenceErrorText: "", itemSearchReference: "", itemReferences: [],
        fileMetadata: [], imagesError: "", imagesErrorText: "", unsupportedFileFormatError: false, unsupportedFileFormatErrorText: "", notSupportedFileError: false, notSupportedFileErrorText: "",
        imageDescription:"", imageDescriptionError:"", imageDescriptionErrorText:"",
        additionalInfo: "", additionalInfoError: "", additionalInfoErrorText: "",
        displayAllValues: false, generatedImages: [], generating: false, generatingVersion: "", generatingPrompt:"",
        editInformation: "", editInformationError: false, editInformationErrorText: "",
        mainInformationFieldLocked: false, categoryLocked: false, finalNotes: "", generationRunId: 0,};

    const emptyContact : ContactInfo = {
        name: "", nameError: false, nameErrorText: "",
        email: "", emailError: false, emailErrorText: "",
        phone:"+1",  phoneError: false, phoneErrorText: ""};

    const [RequestInformation, setRequestInfo] = useState<RequestInfo>( (decodedPrefillObject && Object.keys(decodedPrefillObject).length > 0) ? decodedPrefillObject :
        { accountNumber: "", accountNumberError: false, accountNumberErrorText: "",
            referenceNumber: "", referenceNumberError: false, referenceNumberErrorText: "",
            tags: [],
            contactsInfo: [
                {...emptyContact}
            ], itemsInfo: [
                { ...emptyItem }
            ] }
    );

    const [itemFiles, setItemFiles] = useState<File[][]>([[]]);

    //#region Snackbar Region
    const [openPopupMessageFlag, setOpenPopupMessageFlag] = useState(false);
    const [openPopupMessage, setOpenPopupMessage] = useState("");
    const [openPopupMessageIcon, setOpenPopupMessageIcon] = useState<"success" | "failure" | "info" | "none">("none");
    
    const handlePopupMessageClose = () => {
        setOpenPopupMessageFlag(false);
    };
    //#endregion

    //#endregion

    useEffect(() => {
        if (token) {
            fetchUserPermissions(B2B_USER_ID);
            fetchUserInfo();
            fetchItemTypes();
            fetchMetalTypes();
            fetchStoneShapes();
        }
    }, [token]);

    // Warn user before leaving the page
    const shouldWarnOnUnloadRef = useRef(true);
    const restoreWarningTimeoutRef = useRef<number | null>(null);

    const handleBeforeUnload = useCallback((e: BeforeUnloadEvent) => {
        if (!shouldWarnOnUnloadRef.current) {
            return;
        }
        e.preventDefault();
        e.returnValue = '';
    }, []);

    useEffect(() => {
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            if (restoreWarningTimeoutRef.current !== null) {
                window.clearTimeout(restoreWarningTimeoutRef.current);
            }
        };
    }, [handleBeforeUnload]);

    const temporarilyDisableBeforeUnload = useCallback(() => {
        if (restoreWarningTimeoutRef.current !== null) {
            window.clearTimeout(restoreWarningTimeoutRef.current);
        }

        shouldWarnOnUnloadRef.current = false;
        restoreWarningTimeoutRef.current = window.setTimeout(() => {
            shouldWarnOnUnloadRef.current = true;
            restoreWarningTimeoutRef.current = null;
        }, 2000);
    }, []);

    //#region Permissions Region
    const [canCreateRequest, setCanCreateRequest] = useState<boolean>(false);

    const fetchUserPermissions = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-user-permissions', {
            params: {
                userId: userID,
                permissions: [
                    {group: 'sod', name: 'create_request'},
                    {group: 'sod_ai', name: 'generate_images'},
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
                    // if (!rawResponse['generate_images']) {
                    //     navigate('/create');
                    // }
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

    //#region User Info Region

    const [userCompany, setUserCompany] = useState<string>('');
    const [userEmail, setUserEmail] = useState<string>('');

    const fetchUserInfo = async () => {
        axios.get(SOD_API_ENDPOINT+'/get-user-details', {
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
                const data = response.data;
                if(data) {
                    const isValidPrefillValue = (decodedPrefillObject && Object.keys(decodedPrefillObject).length > 0);
                    const phonePattern = /^\d{11}$/;
                    const updatedRequest: RequestInfo = { ...RequestInformation };
                    updatedRequest.accountNumber = (isValidPrefillValue && decodedPrefillObject.accountNumber ? decodedPrefillObject.accountNumber : (data.userCode ? data.userCode : ''));
                    if(!isValidPrefillValue) {
                        updatedRequest.contactsInfo[0].name = (data.userName ? data.userName : '');
                        updatedRequest.contactsInfo[0].email = (data.userEmail ? data.userEmail : '');
                        setUserEmail((data.userEmail ? data.userEmail : '-'));
                        updatedRequest.contactsInfo[0].phone = (data.userPhoneCell && phonePattern.test(data.userPhoneCell) ? data.userPhoneCell : '+1');
                    }
                    if(data.companyName) {
                        setUserCompany(data.companyName);
                    }
                    setRequestInfo(updatedRequest);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Item Types Region

    const defaultItemType : AttrType = {
        lookupCode : "", lookupName: "Type"
    };

    const [itemTypes, setItemTypes] = useState<AttrType[]>(
        [{...defaultItemType}]
    );

    const fetchItemTypes = async () => {
        axios.get(SOD_API_ENDPOINT+'/item-types', {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data)) {
                    let tempValues : AttrType[] = [{...defaultItemType}];
                    tempValues.push(...response.data);
                    tempValues.push({lookupCode: "other", lookupName: "Other"});
                    setItemTypes(tempValues);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Metal Types Region

    const defaultMetalType : AttrType = {
        lookupCode : "", lookupName: "Metal Type"
    };

    const [metalTypes, setMetalTypes] = useState<AttrType[]>(
        [{...defaultMetalType}]
    );

    const fetchMetalTypes = async () => {
        axios.get(SOD_API_ENDPOINT+'/metal-types', {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data)) {
                    let tempValues : AttrType[] = [{...defaultMetalType}];
                    tempValues.push(...response.data);
                    setMetalTypes(tempValues);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Stone Shapes Region

    const defaultStoneShape : AttrType = {
        lookupCode : "", lookupName: "Center Stone Shape"
    };

    const [stoneShapes, setStoneShapes] = useState<AttrType[]>(
        [{...defaultStoneShape}]
    );

    const fetchStoneShapes = async () => {
        axios.get(SOD_API_ENDPOINT+'/stone-shapes', {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data)) {
                    let tempValues : AttrType[] = [{...defaultStoneShape}];
                    tempValues.push(...response.data);
                    setStoneShapes(tempValues);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Contact Info Region

    function onAccountMainInfoChange(event: React.ChangeEvent<HTMLInputElement>) {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        updatedRequest[event.target.name] = event.target.value;

        if(event.target.value != "") {
            updatedRequest[(event.target.name+"Error")] = "";
            updatedRequest[(event.target.name+"ErrorText")] = "";
        }

        setRequestInfo(updatedRequest);
    }

    function OnAccountInfoChange(event: React.ChangeEvent<HTMLInputElement>, index: number) {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedContacts: ContactInfo[] = [...updatedRequest.contactsInfo];
        const updatedContact: ContactInfo = updatedContacts[index];

        updatedContact[event.target.name] = event.target.value;

        if(event.target.value != "") {
            updatedContact[(event.target.name+"Error")] = "";
            updatedContact[(event.target.name+"ErrorText")] = "";
        }

        updatedContacts[index] = updatedContact;
        updatedRequest.contactsInfo = updatedContacts;

        setRequestInfo(updatedRequest);
    }

    function OnAccountInfoNumberChange(event: string | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, index: number) {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedContacts: ContactInfo[] = [...updatedRequest.contactsInfo];
        const updatedContact: ContactInfo = updatedContacts[index];

        updatedContact["phone"] = event;

        if(event != "") {
            updatedContact["phoneError"] = false;
            updatedContact["phoneErrorText"] = "";
        }

        updatedContacts[index] = updatedContact;
        updatedRequest.contactsInfo = updatedContacts;

        setRequestInfo(updatedRequest);
    }

    function OnAddNewContact() {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedContacts: ContactInfo[] = [...updatedRequest.contactsInfo];
        const emptyContactCopy: ContactInfo = { ...emptyContact };
        updatedContacts.push(emptyContactCopy);
        updatedRequest.contactsInfo = updatedContacts;
        setRequestInfo(updatedRequest);
    }

    function OnRemoveContact(index: number) {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedContacts: ContactInfo[] = [...updatedRequest.contactsInfo];

        updatedContacts.splice(index, 1);
        updatedRequest.contactsInfo = updatedContacts;
        setRequestInfo(updatedRequest);
    }

    //#endregion

    //#region Tags Region

    const handleOnDeleteTag = (_: number, tagIndex: number) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        let tempTags = [...updatedRequest.tags];
        if (tagIndex > -1) {
            tempTags.splice(tagIndex, 1);
        }
        updatedRequest.tags = tempTags;
        setRequestInfo(updatedRequest);
    }

    const handleOnAddTag = (_: number, newTag: string) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        let tempTags = [...updatedRequest.tags];
        if (newTag.length > 0) {
            tempTags.push(newTag);
        }
        updatedRequest.tags = tempTags;
        setRequestInfo(updatedRequest);
    }
    //#endregion

    //#region Item Info Region

    function OnAddNewItem() {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const emptyItemCopy: ItemInfo = { ...emptyItem };
        updatedItems.push(emptyItemCopy);

        updatedRequest.itemsInfo = updatedItems;
        setRequestInfo(updatedRequest);

        setItemFiles(prev => [...prev, []]);
    }

    function OnRemoveItem(index: number, disabled : boolean) {
        if(disabled || RequestInformation.itemsInfo[index].generating || isAnyItemGenerating()) {
            return;
        }
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];

        updatedItems.splice(index, 1);
        updatedRequest.itemsInfo = updatedItems;
        setMountedEditItemIndex(-1);
        setMountedEditParentImageIndex(-1);
        setMountedEditImageIndex(-1);
        setRequestInfo(updatedRequest);

        setItemFiles(prev => {
            const newFiles = [...prev];
            newFiles.splice(index, 1);
            setMaxTotalSize(calcRemainingSize(newFiles, maxAllowedSize));
            return newFiles;
        });
    }

    // Helper function to check if any item is currently generating
    function isAnyItemGenerating(): boolean {
        return RequestInformation.itemsInfo.some(item => item.generating);
    }

    const handleBudgetChange = (budget: string, index: number) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[index];
        updatedItem.budget = (budget && budget != '0 USD' && budget != '0 CAD') ? budget : '';
        setRequestInfo(updatedRequest);
    }

    // Helper function to safely get files for an item
    const getItemFiles = (index: number): File[] => {
        return itemFiles[index] || [];
    };

    const handleUpdateItemImages = async (index: number, updatedFiles: File[]) => {
        const newFiles: File[] = [];
        const existingFiles: File[] = [...getItemFiles(index)];
        let tempMaxTotalSize = maxTotalSize;
        let atLeastOneFailed = false;
        let hasCorruptedFile = false;
        const MAX_FILES_PER_ITEM = 5;
        
        // Valid file types for image generation
        const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        const isValidImageType = (file: File): boolean => {
            const fileType = file.type.toLowerCase();
            const fileName = file.name.toLowerCase();
            return validImageTypes.includes(fileType) || 
                   fileName.endsWith('.png') || 
                   fileName.endsWith('.jpg') || 
                   fileName.endsWith('.jpeg');
        };

        // Accepted file types by the dropzone
        const acceptedFileTypes = [
            'image/png', 'image/jpeg', 'image/jpg', 'image/gif',
            'image/x-dwg', 'video/mp4', 'application/pdf',
            'application/x-3dm', 'application/octet-stream'
        ];
        const acceptedFileExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.dwg', '.mp4', '.pdf', '.3dm'];
        const isAcceptedFileType = (file: File): boolean => {
            const fileType = file.type.toLowerCase();
            const fileName = file.name.toLowerCase();
            return acceptedFileTypes.includes(fileType) || 
                   acceptedFileExtensions.some(ext => fileName.endsWith(ext));
        };

        // Calculate how many files can still be added
        const remainingSlots = MAX_FILES_PER_ITEM - existingFiles.length;

        // Check each file for corruption and other validations
        for (const newFile of updatedFiles) {
            // Check if we've reached the file limit
            if (newFiles.length >= remainingSlots) {
                atLeastOneFailed = true;
                break; // Skip remaining files
            }
            
            // Check file size
            if (newFile.size >= maxTotalSize) {
                atLeastOneFailed = true;
                continue;
            }

            // Check if file is corrupted (for JPG/PNG files)
            if (isValidImageType(newFile)) {
                const corrupted = await isImageCorrupted(newFile);
                if (corrupted) {
                    hasCorruptedFile = true;
                    continue; // Skip corrupted files
                }
            }
            
            newFiles.push(newFile);
            tempMaxTotalSize -= newFile.size;
        }

        // Show snackbar if corrupted file detected
        if (hasCorruptedFile) {
            setOpenPopupMessage("The file you uploaded is corrupted");
            setOpenPopupMessageIcon("failure");
            setOpenPopupMessageFlag(true);
        }

        setMaxTotalSize(tempMaxTotalSize);

        // Update files array (include all files)
        const allFilesAfterUpdate = existingFiles.concat(newFiles);
        setItemFiles(prev => {
            const newItemFiles = [...prev];
            newItemFiles[index] = allFilesAfterUpdate;
            return newItemFiles;
        });

        // Check if ALL files are invalid formats (no PNG/JPG files at all)
        const hasAnyValidImageFile = allFilesAfterUpdate.some(file => isValidImageType(file));
        const hasUnsupportedFormat = allFilesAfterUpdate.length > 0 && !hasAnyValidImageFile;

        // Check if any files are completely not supported (not in accepted list)
        const hasNotSupportedFile = allFilesAfterUpdate.some(file => !isAcceptedFileType(file));

        // Check if file limit was exceeded
        const exceededFileLimit = updatedFiles.length > remainingSlots;

        // Update file metadata in request state
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const newFileMetadata: FileMetadata[] = newFiles.map(file => ({
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type
        }));
        
        // Set error messages
        if (exceededFileLimit) {
            updatedRequest.itemsInfo[index].imagesError = true;
            updatedRequest.itemsInfo[index].imagesErrorText = `Maximum ${MAX_FILES_PER_ITEM} files allowed. Some files were not added.`;
        } else {
            updatedRequest.itemsInfo[index].imagesError = atLeastOneFailed;
            updatedRequest.itemsInfo[index].imagesErrorText = (atLeastOneFailed ? `One or more files were not added because they exceed the total allowed size of ${ (maxAllowedSize / (1024 * 1024)).toFixed(2) } MB.` : "");
        }
        
        // Show error only if ALL files are invalid formats (no PNG/JPG files)
        updatedRequest.itemsInfo[index].unsupportedFileFormatError = hasUnsupportedFormat;
        updatedRequest.itemsInfo[index].unsupportedFileFormatErrorText = (hasUnsupportedFormat ? UNSUPPORTED_FILE_FORMAT_ERROR_MESSAGE : "");
        
        // Show error if any files are completely not supported
        // Clear error if no unsupported files found, otherwise set it
        if (!hasNotSupportedFile && allFilesAfterUpdate.length > 0) {
            updatedRequest.itemsInfo[index].notSupportedFileError = false;
            updatedRequest.itemsInfo[index].notSupportedFileErrorText = "";
        } else {
            updatedRequest.itemsInfo[index].notSupportedFileError = hasNotSupportedFile;
            updatedRequest.itemsInfo[index].notSupportedFileErrorText = (hasNotSupportedFile ? NOT_SUPPORTED_FILE_ERROR_MESSAGE : "");
        }
        
        updatedRequest.itemsInfo[index].fileMetadata = [
            ...(updatedRequest.itemsInfo[index].fileMetadata || []),
            ...newFileMetadata,
        ];

        setRequestInfo(updatedRequest);
    };

    const handleRejectedFiles = (index: number, rejectedFiles: any[]) => {
        if (rejectedFiles.length > 0) {
            const updatedRequest: RequestInfo = { ...RequestInformation };
            updatedRequest.itemsInfo[index].notSupportedFileError = true;
            updatedRequest.itemsInfo[index].notSupportedFileErrorText = NOT_SUPPORTED_FILE_ERROR_MESSAGE;
            setRequestInfo(updatedRequest);
        }
    };

    const handleItemImagesDelete = (itemIndex: number, fileIndex: number) => {
        const existingFiles = [...(itemFiles[itemIndex] || [])];
        let tempMaxTotalSize = maxTotalSize;
        const deletedFileSize = existingFiles[fileIndex].size;
        tempMaxTotalSize += deletedFileSize;
        setMaxTotalSize(tempMaxTotalSize);
        existingFiles.splice(fileIndex, 1);

        // Update files array
        setItemFiles(prev => {
            const newItemFiles = [...prev];
            newItemFiles[itemIndex] = existingFiles;
            return newItemFiles;
        });

        // Valid file types for image generation
        const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        const isValidImageType = (file: File): boolean => {
            const fileType = file.type.toLowerCase();
            const fileName = file.name.toLowerCase();
            return validImageTypes.includes(fileType) || 
                   fileName.endsWith('.png') || 
                   fileName.endsWith('.jpg') || 
                   fileName.endsWith('.jpeg');
        };

        // Accepted file types by the dropzone
        const acceptedFileTypes = [
            'image/png', 'image/jpeg', 'image/jpg', 'image/gif',
            'image/x-dwg', 'video/mp4', 'application/pdf',
            'application/x-3dm', 'application/octet-stream'
        ];
        const acceptedFileExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.dwg', '.mp4', '.pdf', '.3dm'];
        const isAcceptedFileType = (file: File): boolean => {
            const fileType = file.type.toLowerCase();
            const fileName = file.name.toLowerCase();
            return acceptedFileTypes.includes(fileType) || 
                   acceptedFileExtensions.some(ext => fileName.endsWith(ext));
        };

        // Check if any remaining files are valid PNG/JPG
        const hasAnyValidImageFile = existingFiles.some(file => isValidImageType(file));
        const hasUnsupportedFormat = existingFiles.length > 0 && !hasAnyValidImageFile;
        
        // Check if any files are completely not supported
        const hasNotSupportedFile = existingFiles.some(file => !isAcceptedFileType(file));

        // Update file metadata in request state
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const existingMetadata = [...(updatedRequest.itemsInfo[itemIndex].fileMetadata || [])];
        existingMetadata.splice(fileIndex, 1);
        updatedRequest.itemsInfo[itemIndex].fileMetadata = existingMetadata;
        updatedRequest.itemsInfo[itemIndex].imagesError = false;
        updatedRequest.itemsInfo[itemIndex].imagesErrorText = "";
        // Update unsupported format error based on remaining files
        updatedRequest.itemsInfo[itemIndex].unsupportedFileFormatError = hasUnsupportedFormat;
        updatedRequest.itemsInfo[itemIndex].unsupportedFileFormatErrorText = (hasUnsupportedFormat ? UNSUPPORTED_FILE_FORMAT_ERROR_MESSAGE : "");
        
        // Update not supported file error based on remaining files
        // Clear error if no files remain, otherwise check if there are unsupported files
        if (existingFiles.length === 0) {
            updatedRequest.itemsInfo[itemIndex].notSupportedFileError = false;
            updatedRequest.itemsInfo[itemIndex].notSupportedFileErrorText = "";
        } else {
            updatedRequest.itemsInfo[itemIndex].notSupportedFileError = hasNotSupportedFile;
            updatedRequest.itemsInfo[itemIndex].notSupportedFileErrorText = (hasNotSupportedFile ? NOT_SUPPORTED_FILE_ERROR_MESSAGE : "");
        }

        setRequestInfo(updatedRequest);
    };

    const OnResetItem = (itemIndex: number) => {
        if (RequestInformation.itemsInfo[itemIndex].generating) {
            return;
        }
        const updatedRequest: RequestInfo = { ...RequestInformation };
        updatedRequest.itemsInfo[itemIndex] = { ...emptyItem };
        setMountedEditItemIndex(-1);
        setMountedEditParentImageIndex(-1);
        setMountedEditImageIndex(-1);
        setRequestInfo(updatedRequest);

        // Clear files for this item
        setItemFiles(prev => {
            const newItemFiles = [...prev];
            newItemFiles[itemIndex] = [];
            setMaxTotalSize(calcRemainingSize(newItemFiles, maxAllowedSize));
            return newItemFiles;
        });
    }

    const OnSelectValueChange = (event: SelectChangeEvent<HTMLInputElement>, index: number) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[index];
        updatedItem[event.target.name] = event.target.value;

        if(event.target.value != "") {
            updatedItem[(event.target.name+"Error")] = "";
            updatedItem[(event.target.name+"ErrorText")] = "";
        }

        if(event.target.name == "type") {
            updatedItem["displayAllValues"] = !(event.target.value == "");

            let foundAttr : AttrType|undefined = itemTypes.find((attrType : AttrType) => attrType.lookupCode === event.target.value);
            updatedItem["typeName"] = foundAttr ? foundAttr.lookupName : "";
            if (foundAttr && foundAttr.lookupCode == "ER") {
                updatedItem["displayCenterStoneFields"] = true;
            } else {
                updatedItem["displayCenterStoneFields"] = false;
                updatedItem["centerStoneShapeName"] = '';
                updatedItem["centerStoneShape"] = '';
                updatedItem["centerStoneDesc"] = '';
            }
        }

        if(event.target.name == "metalType") {
            let foundAttr : AttrType|undefined = metalTypes.find((attrType : AttrType) => attrType.lookupCode === event.target.value);
            updatedItem["metalTypeName"] = (foundAttr && event.target.value != "") ? foundAttr.lookupName : "";
        }

        if(event.target.name == "centerStoneShape") {
            let foundAttr : AttrType|undefined = stoneShapes.find((attrType : AttrType) => attrType.lookupCode === event.target.value);
            updatedItem["centerStoneShapeName"] = (foundAttr && event.target.value != "") ? foundAttr.lookupName : "";
        }

        updatedItems[index] = updatedItem;
        updatedRequest.itemsInfo = updatedItems;

        setRequestInfo(updatedRequest);
    }

    const OnItemInfoChange = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {

        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[index];

        updatedItem[event.target.name] = event.target.value;

        if(event.target.value != "") {
            updatedItem[(event.target.name+"Error")] = "";
            updatedItem[(event.target.name+"ErrorText")] = "";
        }

        updatedItems[index] = updatedItem;
        updatedRequest.itemsInfo = updatedItems;

        setRequestInfo(updatedRequest);
    }

    // Item References
    const onItemReferenceEntered = (index: number, referenceNumber: string) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        
        // Check if reference number already exists in any item's references (case-insensitive)
        const referenceNumberTrimmed = referenceNumber.trim().toUpperCase();
        const isDuplicate = updatedItems.some((item) => 
            item.itemReferences && item.itemReferences.some(ref => 
                ref.itemNumber.trim().toUpperCase() === referenceNumberTrimmed
            )
        );

        // Silently reject duplicates - don't add and don't show error
        if (isDuplicate) {
            return;
        }

        const updatedItem: ItemInfo = updatedItems[index];
        updatedItem["itemReferences"].push({itemNumber: referenceNumber, validated: false});

        updatedItems[index] = updatedItem;
        updatedRequest.itemsInfo = updatedItems;

        setRequestInfo(updatedRequest);
    }

    const onItemReferenceDeleted = (itemIndex: number, referenceIndex: number) => {

        const availableReferenceImages = (RequestInformation && Array.isArray(RequestInformation.itemsInfo) && RequestInformation.itemsInfo[itemIndex] &&
            Array.isArray(RequestInformation.itemsInfo[itemIndex].itemReferences));

        const valid = (
            (availableReferenceImages && RequestInformation.itemsInfo[itemIndex].itemReferences.filter(
                (_: ItemReference, i: number) => i !== referenceIndex
            ).length > 0)
        );

        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, previousItemIndex) =>
                itemIndex === previousItemIndex
                    ? {
                        ...previousRequestStateItem,
                        validItemReference: valid,
                        itemReferences: previousRequestStateItem.itemReferences.filter((_, i) => i !== referenceIndex)
                    }
                    : previousRequestStateItem
            )
        }));
    }

    const onItemReferenceValidation = (itemIndex: number, referenceIndex: number, isValidated: boolean, showInfo: boolean) => {

        const availableReferenceImages = (RequestInformation && Array.isArray(RequestInformation.itemsInfo) && RequestInformation.itemsInfo[itemIndex] &&
            Array.isArray(RequestInformation.itemsInfo[itemIndex].itemReferences));

        const tempReferenceImages = RequestInformation.itemsInfo[itemIndex].itemReferences;

        const valid = ((availableReferenceImages && tempReferenceImages.length <= 1 && isValidated) ||
            (availableReferenceImages && tempReferenceImages.length > 0 && isValidated) ||
            (!isValidated && availableReferenceImages && RequestInformation.itemsInfo[itemIndex].itemReferences.filter(
                (_: ItemReference, i: number) => i !== referenceIndex
            ).length > 0)
        );

        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, idx) => {
                if (idx !== itemIndex) return previousRequestStateItem;

                // Build the new itemReferences array:
                const newItemReferences = isValidated
                    ? previousRequestStateItem.itemReferences.map((ref, i) =>
                        i === referenceIndex
                            ? { ...ref, itemNumber: ref.itemNumber.trim(), validated: true }
                            : ref
                    )
                    : previousRequestStateItem.itemReferences.filter(
                        (_, i) => i !== referenceIndex
                    );

                return {
                    ...previousRequestStateItem,
                    validItemReference: valid,
                    itemReferenceErrorText: valid
                        ? ""
                        : showInfo
                            ? "The item you’re looking for doesn’t exist."
                            : "",
                    itemReferences: newItemReferences
                };
            })
        }));
    }

    //#endregion

    //#region Pages Navigation Region

    const [progress, setProgress] = useState<number>(0);

    const [currentPage, setCurrentPage] = useState<number>(1);

    const [fragmentDisplayValues, setFragmentDisplayValues] = useState<string[]>([
        "block", "none", "none"
    ]);

    const progressValues = [0, 28, 55];

    const [backButtonDisabled, setBackButtonDisabled] = useState<boolean>(true);

    const [timelineItems, setTimelineItems] = useState<any[]>([
        { status: 'active', text: 'Request Info' },
        { status: 'default', text: 'Item Selection' },
        { status: 'default', text: 'Summary' },
    ]);

    //to be updated in case they want to open to other countries. preferably to get the data from a source that is always updating
    const countryCodes: string[] = ['+', '+ ', '+1'];

    function onNextClick() {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        let canProceed: boolean = true;
        let requiresSelectionWithEmptyDescription = false;

        //validation patterns
        const retailerCodePattern : RegExp = /^c\d{5}$/i;
        const referenceNumberPattern : RegExp = /^.{3,}$/;
        const emailAddressPattern : RegExp = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        const phonePattern = /^\d{11}$/; //Works only for US and canadian numbers

        if(currentPage <= 1) {
            //check the account number values
            if(updatedRequest.accountNumber == "" || !retailerCodePattern.test(updatedRequest.accountNumber)) {
                updatedRequest.accountNumberError = true;
                updatedRequest.accountNumberErrorText = "Invalid account number";
                canProceed = false;
            } else {
                updatedRequest.accountNumberError = false;
                updatedRequest.accountNumberErrorText = "";
            }
            //check the reference number values
            if(updatedRequest.referenceNumber == "" || !referenceNumberPattern.test(updatedRequest.referenceNumber)) {
                updatedRequest.referenceNumberError = true;
                updatedRequest.referenceNumberErrorText = "Invalid reference number";
                canProceed = false;
            } else {
                updatedRequest.referenceNumberError = false;
                updatedRequest.referenceNumberErrorText = "";
            }

            updatedRequest.contactsInfo.forEach((_, index: number) => {
                //check the contact info name
                if(updatedRequest.contactsInfo[index].name == "") {
                    updatedRequest.contactsInfo[index].nameError = true;
                    updatedRequest.contactsInfo[index].nameErrorText = "Invalid contact name";
                    canProceed = false;
                } else {
                    updatedRequest.contactsInfo[index].nameError = false;
                    updatedRequest.contactsInfo[index].nameErrorText = "";
                }

                //check the contact info email
                if(updatedRequest.contactsInfo[index].email == "" || !emailAddressPattern.test(updatedRequest.contactsInfo[index].email)) {
                    updatedRequest.contactsInfo[index].emailError = true;
                    updatedRequest.contactsInfo[index].emailErrorText = "Invalid contact email address";
                    canProceed = false;
                } else {
                    updatedRequest.contactsInfo[index].emailError = false;
                    updatedRequest.contactsInfo[index].emailErrorText = "";
                }

                //check the contact info phone
                if(!countryCodes.includes(updatedRequest.contactsInfo[index].phone)) {
                    const replacePattern: RegExp = /[^\d]/g;
                    const tempCleanPhone: string = updatedRequest.contactsInfo[index].phone.replace(replacePattern, '');

                    if(!phonePattern.test(tempCleanPhone)) {
                        updatedRequest.contactsInfo[index].phoneError = true;
                        updatedRequest.contactsInfo[index].phoneErrorText = "Invalid contact phone number";
                        canProceed = false;
                    }
                    else {
                        updatedRequest.contactsInfo[index].phoneError = false;
                        updatedRequest.contactsInfo[index].phoneErrorText = "";
                    }
                } else {
                    updatedRequest.contactsInfo[index].phoneError = false;
                    updatedRequest.contactsInfo[index].phoneErrorText = "";
                }
            });
        } else if(currentPage == 2) {
            updatedRequest.itemsInfo.forEach((_, index: number) => {
                //check the item info type
                if(updatedRequest.itemsInfo[index].type == "") {
                    updatedRequest.itemsInfo[index].typeError = true;
                    updatedRequest.itemsInfo[index].typeErrorText = 'Please select a category';
                    updatedRequest.itemsInfo[index].mainInformationFieldLocked = false;
                    canProceed = false;
                } else {
                    updatedRequest.itemsInfo[index].typeError = false;
                    updatedRequest.itemsInfo[index].typeErrorText = '';

                    if (updatedRequest.itemsInfo[index].type == "other" && updatedRequest.itemsInfo[index].otherType == "") {
                        updatedRequest.itemsInfo[index].otherTypeError = true;
                        updatedRequest.itemsInfo[index].otherTypeErrorText = 'Please enter a category';
                        updatedRequest.itemsInfo[index].mainInformationFieldLocked = false;
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].otherTypeError = false;
                        updatedRequest.itemsInfo[index].otherTypeErrorText = '';
                    }

                    //check for the other fields
                    if(updatedRequest.itemsInfo[index].metalType == "") {
                        updatedRequest.itemsInfo[index].metalTypeError = true;
                        updatedRequest.itemsInfo[index].metalTypeErrorText = 'Invalid metal type';
                        updatedRequest.itemsInfo[index].mainInformationFieldLocked = false;
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].metalTypeError = false;
                        updatedRequest.itemsInfo[index].metalTypeErrorText = '';
                    }

                    //check for the ER center stone fields
                    if(updatedRequest.itemsInfo[index].type == "ER" && updatedRequest.itemsInfo[index].centerStoneShape == "") {
                        updatedRequest.itemsInfo[index].centerStoneShapeError = true;
                        updatedRequest.itemsInfo[index].centerStoneShapeErrorText = 'Please select a center stone shape';
                        updatedRequest.itemsInfo[index].mainInformationFieldLocked = false;
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].centerStoneShapeError = false;
                        updatedRequest.itemsInfo[index].centerStoneShapeErrorText = '';
                    }

                    //check the item additional info - only required if no generated images
                    updatedRequest.itemsInfo[index].additionalInfo = updatedRequest.itemsInfo[index].additionalInfo.trim();
                    const hasGeneratedImages = updatedRequest.itemsInfo[index].generatedImages && updatedRequest.itemsInfo[index].generatedImages.length > 0;
                    const selectedGeneratedImagesCount = hasGeneratedImages
                        ? updatedRequest.itemsInfo[index].generatedImages.filter((generatedImage: GeneratedImage) => generatedImage.checked).length
                        : 0;
                    
                    if(!hasGeneratedImages && updatedRequest.itemsInfo[index].additionalInfo.length < 1) {
                        updatedRequest.itemsInfo[index].additionalInfoError = true;
                        updatedRequest.itemsInfo[index].additionalInfoErrorText = "Description field cannot be empty";
                        updatedRequest.itemsInfo[index].mainInformationFieldLocked = false;
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].additionalInfoError = false;
                        updatedRequest.itemsInfo[index].additionalInfoErrorText = "";
                    }

                    if (hasGeneratedImages && selectedGeneratedImagesCount < 1 && updatedRequest.itemsInfo[index].additionalInfo.length < 1) {
                        requiresSelectionWithEmptyDescription = true;
                    }
                }
            });
        }

        setRequestInfo(updatedRequest);

        if(canProceed) {
            if(currentPage <= 1) {
                setFragmentDisplayValues(["none", "block", "none"]);
                setProgress(progressValues[1]);
                setCurrentPage(2);
                let currentTimeLineItems = [...timelineItems];
                currentTimeLineItems[0].status = 'completed';
                currentTimeLineItems[1].status = 'active';
                setTimelineItems(currentTimeLineItems);
                setBackButtonDisabled(false);
            }
            else if (currentPage == 2) {
                let passedGeneratedImagesSelectionCheck = true;

                updatedRequest.itemsInfo.forEach((item: ItemInfo, _: number) => {
                    if(item.generatedImages.length > 0 && (item.generatedImages.filter((generatedImage: GeneratedImage) => generatedImage.checked).length < 1)) {
                        passedGeneratedImagesSelectionCheck = false;
                    }
                });

                if (passedGeneratedImagesSelectionCheck) {
                    setFragmentDisplayValues(["none", "none", "block"]);
                    setProgress(progressValues[2]);
                    setCurrentPage(3);
                    let currentTimeLineItems = [...timelineItems];
                    currentTimeLineItems[1].status = 'completed';
                    currentTimeLineItems[2].status = 'active';
                    setTimelineItems(currentTimeLineItems);
                    setBackButtonDisabled(false);
                } else {
                    handleClickOpenImagesConfirmationDialog(requiresSelectionWithEmptyDescription);
                }
            }
        }
    }

    function onBackClick() {
        if(currentPage >= 2) {
            if(currentPage == 2) {
                setFragmentDisplayValues(["block", "none", "none"]);
                setProgress(progressValues[0]);
                setCurrentPage(1);
                let currentTimeLineItems = [...timelineItems];
                currentTimeLineItems[0].status = 'active';
                // currentTimeLineItems[1].status = 'completed';
                currentTimeLineItems[1].status = 'default';
                setTimelineItems(currentTimeLineItems);
                setBackButtonDisabled(true);
            } else if(currentPage == 3) {
                setFragmentDisplayValues(["none", "block", "none"]);
                setProgress(progressValues[1]);
                setCurrentPage(2);
                let currentTimeLineItems = [...timelineItems];
                currentTimeLineItems[1].status = 'active';
                // currentTimeLineItems[2].status = 'completed';
                currentTimeLineItems[2].status = 'default';
                setTimelineItems(currentTimeLineItems);
                setBackButtonDisabled(false);
            }
        }
    }

    function onGoToPageClick(page: number) {
        const pagesCount = fragmentDisplayValues.length;
        let tempFragmentDisplayValues = [...fragmentDisplayValues];
        let currentTimeLineItems = [...timelineItems];

        for (let i = 1; i <= pagesCount; i++) {
            tempFragmentDisplayValues[i-1] = (page == i ? 'block' : 'none');
            if(page == i) {
                currentTimeLineItems[i-1].status = 'active';
            } else {
                currentTimeLineItems[i-1].status = (currentTimeLineItems[i-1].status == 'active' ? 'completed' : currentTimeLineItems[i-1].status);
            }
        }
        setFragmentDisplayValues(tempFragmentDisplayValues);
        setProgress(progressValues[page-1]);
        setCurrentPage(page);
        setTimelineItems(currentTimeLineItems);
        setBackButtonDisabled((page == 1));
    }

    //#endregion

    //#region Submit & Cancel Region

    async function onSubmitClick(){

        setTimeout(async () => {
            handleLoadingOpen();
        }, 10);

        const fullInfoCopy = JSON.parse(JSON.stringify(RequestInformation));

        fullInfoCopy.itemsInfo.forEach((item: ItemInfo, itemIndex: number) => {
            if(item.type == "other") {
                fullInfoCopy.itemsInfo[itemIndex].type = item.otherType;
                fullInfoCopy.itemsInfo[itemIndex].typeName = item.otherType;
            }
            if (item.imageDescription) {
                fullInfoCopy.itemsInfo[itemIndex].additionalInfo += `; Image Description: ${item.imageDescription}`;
            }

            if(item.generatedImages.length > 0) {
                item.generatedImages
                    .filter((image: GeneratedImage) => image.checked)
                    .map((image: GeneratedImage, _: number) => (
                        fullInfoCopy.itemsInfo[itemIndex].additionalInfo += `; ${image.version} (${image.imageName}): ${(image.prompt.trim() ? image.prompt : "No prompt provided")}`
                    ))
            }

            if (item.finalNotes) {
                fullInfoCopy.itemsInfo[itemIndex].additionalInfo += `; Final Notes: ${item.finalNotes}`;
            }

            if(item.itemReferences && item.itemReferences.length > 0) {
                fullInfoCopy.itemsInfo[itemIndex].itemReference = item.itemReferences.map((singleReference) => singleReference.itemNumber).join(', ');
            }
        });

        // Prepare the request payload
        const requestPayload = {
            userId: B2B_USER_ID,
            originForm: 'sodv3',
            currency: CURRENCY,
            siteOrigin: SITE_ORIGIN ? SITE_ORIGIN : 'US',
            customRequestInfo: fullInfoCopy
        };
        try {
            axios.post(SOD_API_ENDPOINT + '/save-custom-request', requestPayload, {
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: token,
                }
            })
            .then(async function (response) {
                if(response.data && response.data.affectedRows >= 0) {
                    
                    const uploadsPerItem: UploadGroupByItem[] = response.data.uploadUrlsByItem || [];
                    const uploadResult = await uploadFilesUsingPresignedUrls(SOD_API_ENDPOINT, (token ? token : ''), B2B_USER_ID, response.data.parentRequestNumber, (SITE_ORIGIN ? SITE_ORIGIN : 'US'), uploadsPerItem, itemFiles, 'create');
                    let failedUploadMessageFragment = "";
                    if(uploadResult.failedUploads.length > 0) {
                        failedUploadMessageFragment = ` Some files failed to upload!`;
                    }
                    navigate(`/tracker?message=A New Custom Request has been submitted!${failedUploadMessageFragment}`);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
                handleLoadingClose();
            });
        }
        catch (error) {
            console.log(error);
        } finally {
            handleLoadingClose();
        }
        
    }

    // Cancel Dialog
    const [openCancelDialog, setOpenCancelDialog] = useState(false);

    const handleClickOpenCommentDialog = () => {
        setOpenCancelDialog(true);
    };

    const handleCancelRequest = () => {
        setOpenCancelDialog(false);
    }

    const handleContinueComment = () => {
        setOpenCancelDialog(false);
    }

    //handle loader
    const [openLoading, setOpenLoading] = useState(false);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

    //#endregion

    //#region Image Selection Modal State
    // Track ongoing requests to prevent duplicates
    const [ongoingRequests, setOngoingRequests] = useState<Set<string>>(new Set());
    
    // Track active modals for image selection
    const [activeModals, setActiveModals] = useState<Map<string, ActiveModal>>(new Map());

    // Generate unique request ID
    const generateRequestId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Helper function to add image to state
    const addImageToState = (
        itemIndex: number, 
        editParentIndex: number, 
        imageName: string, 
        prompt: string, 
        version: string,
        genId?: number
    ) => {
        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                index === itemIndex
                    ? {
                        ...previousRequestStateItem,
                        generating: false,
                        editInformation: "",
                        generatedImages: [
                            ...previousRequestStateItem.generatedImages.map(img => ({
                                ...img,
                                selected: false,
                            })),
                            { 
                                imageName, 
                                checked: false, 
                                selected: true, 
                                prompt, 
                                parentIndex: editParentIndex, 
                                version,
                                rated: null,
                                genId: genId,
                            },
                        ],
                    }
                    : previousRequestStateItem
            ),
        }));
    };

    const onKeepAllImages = (requestId: string) => {
        const modalData = activeModals.get(requestId);
        let count = 0;
        if (modalData) {
            modalData.images.forEach((image: string) => {
                const versionNumber = modalData.version.split("-")[0].trim();
                const versionSuffix = modalData.version.split("-")[1].trim();
                const versionNumberClean = versionNumber.split(".")[0].trim();
                const subversionNumberClean = versionNumber.split(".")[1].trim();
                const subVersionNumberInt = parseInt(subversionNumberClean);
                const overrideVersion = `${versionNumberClean}.${subVersionNumberInt + count} - ${versionSuffix}`;
                addImageToState(modalData.itemIndex, modalData.editParentIndex, image, modalData.prompt, overrideVersion, modalData.genId);
                count++;
            });
        }
    }

    const handleVideoJobIdGenerated = (itemIndex: number, imageIndex: number, jobId: string) => {
        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                index === itemIndex
                    ? {
                        ...previousRequestStateItem,
                        generatedImages: previousRequestStateItem.generatedImages.map((img, imgIndex) =>
                            imgIndex === imageIndex
                                ? { ...img, videoJobId: jobId }
                                : img
                        ),
                    }
                    : previousRequestStateItem
            ),
        }));
    };

    const handleVideoJobIdCleared = (itemIndex: number, imageIndex: number) => {
        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                index === itemIndex
                    ? {
                        ...previousRequestStateItem,
                        generatedImages: previousRequestStateItem.generatedImages.map((img, imgIndex) =>
                            imgIndex === imageIndex
                                ? { ...img, videoJobId: undefined }
                                : img
                        ),
                    }
                    : previousRequestStateItem
            ),
        }));
    };

    const handlePriceEstimateCached = (itemIndex: number, imageIndex: number, data: any, priceRange?: string) => {
        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                index === itemIndex
                    ? {
                        ...previousRequestStateItem,
                        generatedImages: previousRequestStateItem.generatedImages.map((img, imgIndex) =>
                            imgIndex === imageIndex
                                ? {
                                    ...img,
                                    priceEstimate: data,
                                    priceEstimateRange: priceRange ?? img.priceEstimateRange
                                }
                                : img
                        ),
                    }
                    : previousRequestStateItem
            ),
        }));
    };

    //#endregion

    //#region Edit Dialog

    const handleImageEditClick = (itemIndex: number, imageParentIndex: number, imageIndex:number) => {
        setMountedEditItemIndex(itemIndex);
        setMountedEditParentImageIndex(imageParentIndex);
        setMountedEditImageIndex(imageIndex);
        handleClickOpenEditDialog();
    }

    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [strictMode] = useState<boolean>(false);
    const [engine, setEngine] = useState<string>('default');

    const handleClickOpenEditDialog = () => {
        setOpenEditDialog(true);
    };

    const handleClickCloseEditDialog = () => {
        // Clear the mask when closing the dialog
        if (editImageRef.current && mountedEditItemIndex > -1) {
            editImageRef.current.clearMask();
        }
        
        setMountedEditItemIndex(-1);
        setMountedEditParentImageIndex(-1);
        setMountedEditImageIndex(-1);
        setCurrentMaskData(null); // Clear mask data
        setOpenEditDialog(false);
    };

    const OnItemEditInfoChange = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {

        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[index];

        updatedItem["editInformation"] = event.target.value;

        if(event.target.value != "") {
            updatedItem["editInformationError"] = false;
            updatedItem["editInformationErrorText"] = "";
        }

        updatedItems[index] = updatedItem;
        updatedRequest.itemsInfo = updatedItems;

        setRequestInfo(updatedRequest);
    }

    //#endregion

    //#region Images Generation Region
    const [mountedEditItemIndex, setMountedEditItemIndex] = useState<number>(-1);
    const [mountedEditParentImageIndex, setMountedEditParentImageIndex] = useState<number>(-1);
    const [mountedEditImageIndex, setMountedEditImageIndex] = useState<number>(-1);
    const [currentMaskData, setCurrentMaskData] = useState<string | null>(null);
    const editImageRef = useRef<EditGeneratedImageRef>(null);

    const getSelectedGeneratedImage = (images: GeneratedImage[]) => {
        if (images && images.length > 0) {
            return images.find((image: GeneratedImage) => image.selected) || images[images.length - 1];
        }
        return null;
    };

    const getSelectedGeneratedImageIndex = (images: GeneratedImage[]): number => {
        const selectedIndex = images.findIndex((image: GeneratedImage) => image.selected);
        return selectedIndex !== -1 ? selectedIndex : images.length - 1;
    };

    const getNumberOfCheckedGeneratedImages = (images: GeneratedImage[]) => {
        if (images && images.length > 0) {
            return images.filter((image: GeneratedImage) => image.checked).length;
        }
        return 0;
    }

    // const getSelectedGeneratedImageName = (images: GeneratedImage[]):string => {
    //     const selectedGeneratedImage = getSelectedGeneratedImage(images);
    //
    //     if (selectedGeneratedImage) {
    //         return selectedGeneratedImage.imageName;
    //     } else {
    //         return ((images && images.length > 0) ? images[images.length-1].imageName : "");
    //     }
    // }

    const handleOnGeneratedThumbnailClicked = (itemIndex: number, imageIndex: number) => {
        if(itemIndex > -1 && imageIndex > -1) {
            window.requestAnimationFrame(() => {
                window.scrollTo({
                    top: 300,
                    behavior: 'smooth'
                });
            });
            const updatedRequest: RequestInfo = { ...RequestInformation };
            const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
            const updatedItem: ItemInfo = updatedItems[itemIndex];
            const updatedGeneratedImages: GeneratedImage[] = [...updatedItem.generatedImages];
            updatedGeneratedImages.forEach((image: GeneratedImage, index: number) => {
                if(index == imageIndex) {
                    image.selected = !image.selected;
                } else {
                    image.selected = false;
                }
            });
            updatedItem.generatedImages = updatedGeneratedImages;
            updatedItems[itemIndex] = updatedItem;
            updatedRequest.itemsInfo = updatedItems;

            setRequestInfo(updatedRequest);
        }
    }

    const handleOnGeneratedThumbnailCheckboxClicked = (_: React.MouseEvent<HTMLButtonElement> | React.ChangeEvent<HTMLInputElement>, itemIndex: number, imageIndex: number) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[itemIndex];
        const updatedGeneratedImages: GeneratedImage[] = [...updatedItem.generatedImages];
        updatedGeneratedImages[imageIndex].checked = !updatedGeneratedImages[imageIndex].checked;

        updatedItem.generatedImages = updatedGeneratedImages;
        updatedItems[itemIndex] = updatedItem;
        updatedRequest.itemsInfo = updatedItems;

        setRequestInfo(updatedRequest);
    }

    const getGeneratingImageVersion = (itemIndex: number, editParentIndex: number) => {
        let version = "";
        const itemInfo = RequestInformation.itemsInfo[itemIndex];
        const totalVersionsCount = itemInfo.generatedImages.filter((img: GeneratedImage) => img.parentIndex === -1).length;
        if (editParentIndex > -1) {
            const totalSubVersionsCount = itemInfo.generatedImages.filter((img: GeneratedImage) => img.parentIndex === editParentIndex).length;
            version = `${itemInfo.generatedImages[editParentIndex].version.split("-")[0].trim()}.${totalSubVersionsCount + 1} - ${itemInfo.type}`;
        } else {
            version = `V${totalVersionsCount + 1} - ${itemInfo.type}`
        }
        return version;
    }

    async function onRegenerateClick(itemIndex: number, editParentIndex: number = -1, activeRegeneratingItem: ActiveModal | null = null) {

        window.requestAnimationFrame(() => {
            window.scrollTo({
                top: 150,
                behavior: 'smooth'
            });
        });

        //Temporarly removed. The user can regenerate without any changes
        if(editParentIndex > -1 && RequestInformation.itemsInfo[itemIndex].editInformation.trim().length < 1) {
            setRequestInfo(previousRequestState => ({
                ...previousRequestState,
                itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                    index === itemIndex ? { ...previousRequestStateItem, editInformationError: true, editInformationErrorText: "Invalid changes"} : previousRequestStateItem
                ),
            }));
            return;
        }

        // Create unique request key to prevent duplicates
        const requestKey = `${itemIndex}_${editParentIndex}`;
        
        // Check if request is already ongoing
        if (editParentIndex > -1 && ongoingRequests.has(requestKey)) {
            console.log('Request already in progress, skipping...');
            return;
        }
        
        // Add to ongoing requests
        setOngoingRequests(prev => new Set(prev).add(requestKey));
        
        // Store the current edit indices before clearing them
        const currentEditImageIndex = (activeRegeneratingItem && activeRegeneratingItem.editImageIndex > -1) ? activeRegeneratingItem.editImageIndex : mountedEditImageIndex;
        const currentMask = currentMaskData;
        
        // Get mask file BEFORE closing the dialog (while component is still mounted)
        let maskFile: File | null = null;

        if(currentEditImageIndex > -1 && editImageRef.current && currentMask) {
            try {
                maskFile = await editImageRef.current.getMaskAsFile(`mask_${itemIndex}_${currentEditImageIndex}.png`);
            } catch (error) {
                console.warn('Failed to get mask file:', error);
                // Continue even if mask file retrieval fails
                maskFile = null;
            }
        } else if (activeRegeneratingItem && activeRegeneratingItem.maskFile) {
            maskFile = activeRegeneratingItem.maskFile;
        }
        
        // Always close the dialog, even if mask file retrieval failed
        handleClickCloseEditDialog();

        if(RequestInformation.itemsInfo[itemIndex].mainInformationFieldLocked && editParentIndex < 0) {
            setRequestInfo(previousRequestState => ({
                ...previousRequestState,
                itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                    index === itemIndex ? { ...previousRequestStateItem, mainInformationFieldLocked:false } : previousRequestStateItem
                ),
            }));
            return;
        }

        const fullInfo: any = RequestInformation;
        const itemInfo: ItemInfo = fullInfo.itemsInfo[itemIndex];
        const fullItemCopy = JSON.parse(JSON.stringify(itemInfo));
        if (itemInfo.generatedImages.length >= totalAllowedGenImagesPerItem) {
            return;
        }
        if (itemInfo.type == "other") {
            fullItemCopy.type = itemInfo.otherType;
            fullItemCopy.typeName = itemInfo.otherType;
        }
        if (itemInfo.imageDescription) {
            fullItemCopy.additionalInfo += `; Image Description: ${itemInfo.imageDescription}`;
        }
        let finalFormData: FormData = new FormData();

        if(mountedEditImageIndex > -1 && fullItemCopy?.generatedImages?.length > 0) {
            finalFormData.append('editImageIndex', mountedEditImageIndex.toString());
        } else if (activeRegeneratingItem && activeRegeneratingItem.editImageIndex > -1) {
            finalFormData.append('editImageIndex', activeRegeneratingItem.editImageIndex.toString());
        }
        finalFormData.append('userID', B2B_USER_ID?.toString());
        finalFormData.append('userEmail', userEmail);
        const sentPrompt: string = (editParentIndex < 0 ? fullItemCopy.additionalInfo : fullItemCopy.editInformation);

        finalFormData.append('itemInfo', JSON.stringify(fullItemCopy));
        if(itemFiles[itemIndex].length > 0) {
            itemFiles[itemIndex].forEach((uploadedFile: File, _: number) => {
                finalFormData.append('uploadedfiles', uploadedFile);
            });
        }
        
        // Add mask file if it exists and we're editing an image
        if (maskFile) {
            finalFormData.append('mask', maskFile);
        }

        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) => {
                if (index !== itemIndex) {
                    return previousRequestStateItem;
                }

                const clearedItem: ItemInfo = { ...previousRequestStateItem };

                Object.keys(clearedItem).forEach((key: string) => {
                    if (key.endsWith('Error')) {
                        const value = clearedItem[key];

                        if (typeof value === 'boolean') {
                            clearedItem[key] = false;
                        } else if (typeof value === 'string') {
                            clearedItem[key] = '';
                        } else {
                            clearedItem[key] = false;
                        }
                    }

                    if (key.endsWith('ErrorText')) {
                        clearedItem[key] = '';
                    }
                });

                const nextGenerationRunId = (previousRequestStateItem.generationRunId ?? 0) + 1;

                return {
                    ...clearedItem,
                    generating: true,
                    generatingVersion: getGeneratingImageVersion(itemIndex, editParentIndex),
                    generatingPrompt: sentPrompt,
                    mainInformationFieldLocked: true,
                    categoryLocked: true,
                    generationRunId: nextGenerationRunId,
                };
            }),
        }));
        let version = getGeneratingImageVersion(itemIndex, editParentIndex);

        /*To be able to add the halo watermark we added this key*/
        finalFormData.append('platform', 'halo');
        
        // Add strictmode flag
        finalFormData.append('strictmode', strictMode.toString());

        // Add engine flag
        finalFormData.append('engine', engine);
        
        axios.post(SOD_IMAGE_GENERATION_API_ENDPOINT + '/edit-image', finalFormData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Accept: 'application/json',
                Authorization: token,
            },
            timeout: 300000
        })
        .then(function (response) {
            
            // Extract gen_id from response
            const genId = response.data.gen_id;
            
            // Handle response - check for single or multiple images
            const imageName = response.data.image;
            const images = response.data.images || [imageName];
            
            if (images.length > 1) {
                // Show modal for multiple images
                const requestId = generateRequestId();
                setActiveModals(prev => new Map(prev).set(requestId, {
                    images,
                    itemIndex,
                    editParentIndex,
                    prompt: sentPrompt,
                    version: version,
                    maskFile: maskFile,
                    editImageIndex: currentEditImageIndex,
                    genId: genId
                }));
            } else if (images.length === 1) {
                // Directly add single image
                addImageToState(itemIndex, editParentIndex, images[0], sentPrompt, version, genId);
            }
        })
        .catch(function (error) {
            setRequestInfo(previousRequestState => ({
                ...previousRequestState,
                itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                    index === itemIndex ? { ...previousRequestStateItem, generating: false } : previousRequestStateItem
                ),
            }));
            alert("Error generating image!");
            console.log(error);
        })
        .finally(function () {
            // Remove from ongoing requests
            setOngoingRequests(prev => {
                const newSet = new Set(prev);
                newSet.delete(requestKey);
                return newSet;
            });
            handleLoadingClose();
        });
    }

    const onRegenerateEditedImage = (requestId: string) => {
        // Get the active modal data for this request
        const modalData = activeModals.get(requestId);
        
        if (!modalData) {
            console.error('Modal data not found for requestId:', requestId);
            return;
        }
        
        // Check if maskFile and editParentIndex exist
        if (modalData.maskFile && modalData.editParentIndex !== undefined) {
            // Clone the modal data to preserve the original request parameters
            const clonedModalData: ActiveModal = {
                images: [...modalData.images],
                itemIndex: modalData.itemIndex,
                editParentIndex: modalData.editParentIndex,
                prompt: modalData.prompt,
                version: modalData.version,
                maskFile: modalData.maskFile,
                editImageIndex: modalData.editImageIndex,
                genId: modalData.genId
            };
            
            // Close the selection modal first
            setActiveModals(prev => {
                const newMap = new Map(prev);
                newMap.delete(requestId);
                return newMap;
            });
            
            // Resend the same request using the stored data
            onRegenerateClick(
                clonedModalData.itemIndex, 
                clonedModalData.editParentIndex, 
                clonedModalData
            );
        } else {
            console.warn('Cannot regenerate: missing maskFile or editParentIndex', {
                hasMaskFile: !!modalData.maskFile,
                editParentIndex: modalData.editParentIndex
            });
        }
    }

    const onCloseImageSelectionModal = (requestId: string, itemIndex: number) => {
        setActiveModals(prev => {
            const newMap = new Map(prev);
            newMap.delete(requestId);
            return newMap;
        });
        setRequestInfo(previousRequestState => ({
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                index === itemIndex ? { ...previousRequestStateItem, generating: false } : previousRequestStateItem
            ),
        }));
    }

    const incompleteItemInfo = (itemIndex: number) => {
        const itemInfo = RequestInformation.itemsInfo[itemIndex];

        if (itemInfo) {
            let atLeastOneValidImageUploaded = false;

            itemInfo.fileMetadata.forEach((uploadedFile: FileMetadata, _: number) => {
                if(uploadedFile.fileType === 'image/jpeg' || uploadedFile.fileType === 'image/jpg' || uploadedFile.fileType === 'image/png') {
                    atLeastOneValidImageUploaded = true;
                }
            });

            return (itemInfo.type == "" || itemInfo.metalType == "" ||
                (itemInfo.type == "ER" && itemInfo.centerStoneShape == "") ||
                (!itemInfo.validItemReference && !atLeastOneValidImageUploaded)
                    || (itemInfo.type == "other" && itemInfo.otherType == "")
            );
        }
    }

    //#endregion

    //#region Summary Region

    // const displayItemImages = (index: number) => {
    //     let tempImagesArray: string[] = [];

    //     if(getItemFiles(index).length > 0) {
    //         getItemFiles(index).forEach((file: File, _: number) => {
    //             tempImagesArray.push(file.name);
    //         });
    //     }

    //     return (tempImagesArray.length > 0 ? tempImagesArray.join(", ") : "None");
    // }

    //#endregion

    //#region Selected Images Confirmation Region

    // const [imagesSelectedChecked, setImagesSelectedChecked] = useState(false);
    const [openImagesConfirmationDialog, setOpenImagesConfirmationDialog] = useState(false);
    const [forceImageSelection, setForceImageSelection] = useState(false);

    const handleClickOpenImagesConfirmationDialog = (forceSelection: boolean = false) => {
        setForceImageSelection(forceSelection);
        setOpenImagesConfirmationDialog(true);
    };

    const handleImagesConfirmationCancel = () => {
        setOpenImagesConfirmationDialog(false);
    }

    const handleImagesConfirmationProceed = () => {
        if (forceImageSelection) {
            return;
        }

        setOpenImagesConfirmationDialog(false);
        setForceImageSelection(false);
        setFragmentDisplayValues(["none", "none", "block"]);
        setProgress(progressValues[2]);
        setCurrentPage(3);
        let currentTimeLineItems = [...timelineItems];
        currentTimeLineItems[1].status = 'completed';
        currentTimeLineItems[2].status = 'active';
        setTimelineItems(currentTimeLineItems);
        setBackButtonDisabled(false);
    }

    //#endregion

    //#region Rating Region

    const handleImageRating = (itemIndex: number, imageIndex: number, rating: boolean) => {
        const imageName = RequestInformation.itemsInfo[itemIndex].generatedImages[imageIndex].imageName;
        const rate = rating ? 1 : 0;

        axios.post(SOD_IMAGE_GENERATION_API_ENDPOINT + '/rate', {
            name: imageName,
            rate: rate
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        setRequestInfo(previousRequestState => ({   
            ...previousRequestState,
            itemsInfo: previousRequestState.itemsInfo.map((previousRequestStateItem, index) =>
                index === itemIndex ? { ...previousRequestStateItem, generatedImages: previousRequestStateItem.generatedImages.map((generatedImage, index) => index === imageIndex ? { ...generatedImage, rated: rating } : generatedImage) } : previousRequestStateItem
            ),
        }));
    }

    //#endregion

    return (
        <>
            <Box sx={{background: theme.palette.quaternary.light12, width: "100%", position: "relative"}}>
                <Box bgcolor={"transparent"} width={"100%"} padding={{xs: "30px 0px 30px 0px", sm: "50px 0px 50px 0px"}}>
                    <Container maxWidth={"xl"}>
                        <GabrielBreadcrumbs links={[{ text: 'Custom Tracker List', url: APP_BASE_PATH + '/tracker' }, { text: 'New Custom Request', url: '' }]}
                                            title={"Add a new custom jewelry request"}
                                            textColor={theme.palette.quaternary.main}/>
                    </Container>
                </Box>

                <Box bgcolor={"transparent"} sx={{
                    position: "relative",
                }}>
                    <Box width={"100%"} height={"100px"} position={"absolute"} left={"0px"} right={"0px"} top={"0px"}
                         bgcolor={"transparent"} zIndex={0}></Box>
                    <Container maxWidth={"xl"}>
                        <Box display={"flex"} flexDirection={{xs: "column", md: "column"}} position={"relative"} alignItems={"stretch"} zIndex={1}>
                            <Box boxSizing={"border-box"} width={{xs: "100%", md: "100%"}} padding={"0px 0px 0px 0px"}
                                 margin={{xs: "0px 0px 40px 0px", md: "0px 20px 20px 0px"}}
                                 display={"flex"} flexDirection={"row"} justifyContent={"center"}
                                 bgcolor={theme.palette.quaternary.light11} borderRadius={"20px"}>
                                <GabrielTimeline progress={progress} items={timelineItems}></GabrielTimeline>
                                <Box display={"flex"} justifyContent={"center"} alignItems={"center"} marginRight={'40px'}>
                                    <HaloLogoBeta />
                                </Box>
                                
                            </Box>
                            <Box boxSizing={"border-box"} width={{xs: "100%", md: "100%"}}
                                 bgcolor={theme.palette.quaternary.light10} borderRadius={"30px"} padding={{xs: "20px", md: "20px"}}>

                                {
                                    //#region Contact Info Region
                                }

                                <Box width={"95%"} height={"100%"} bgcolor={theme.palette.quaternary.light11} borderRadius={"30px"} padding={{xs: "20px", md: "40px"}} display={fragmentDisplayValues[0]}>
                                    <Box width={{xs: "100%", md: "100%", xt: "100%"}}>
                                        {/* <RequestStep>Step 1</RequestStep>
                                        <RequestTitle>Request Info</RequestTitle> */}
                                        <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} gap={"30px"}>
                                            <GabrielTextField disabled={true}
                                                error={RequestInformation["accountNumberError"]}
                                                helperText={RequestInformation["accountNumberErrorText"]} fullWidth
                                                name={"accountNumber"} label={"Account Number"}
                                                value={RequestInformation["accountNumber"]}
                                                sx={{margin: "0px 0px 30px 0px", width: "32%"}} onChange={onAccountMainInfoChange}/>
                                            <GabrielTextField
                                                error={RequestInformation["referenceNumberError"]}
                                                helperText={RequestInformation["referenceNumberErrorText"]} fullWidth
                                                name={"referenceNumber"} label={"Reference Number/PO Number"}
                                                sx={{margin: "0px 0px 20px 0px", width: "32%"}} required
                                                onChange={onAccountMainInfoChange}
                                                value={RequestInformation["referenceNumber"]}/>
                                            {/* <RequestFieldLabelTitle>Tags</RequestFieldLabelTitle> */}
                                            <Box display={"flex"} flexDirection={"column"} width={"32%"}>
                                                <GabrielTags index={0} onAddTagEntered={handleOnAddTag} placeholder={"Press Enter to add a tag."} label={"Tags"} tags={RequestInformation['tags']} onDelete={(requestIndex, tagIndex) => handleOnDeleteTag(requestIndex, tagIndex)}/>
                                            </Box>
                                        </Box>
                                        
                                        {RequestInformation.contactsInfo.map((contact: ContactInfo, index: number) => (
                                            <AdditionalRequestItemBox key={index}>
                                                <Grid container direction={"row"} justifyContent={"space-between"}>
                                                    <Grid
                                                        item><RequestContactFieldsTitle>Contact {index + 1}</RequestContactFieldsTitle></Grid>
                                                    <Grid item>{(index > 0) ? <RequestAddFieldsButton disabledbutton={false} onClick={() => OnRemoveContact(index)}>Remove</RequestAddFieldsButton> : (RequestInformation.contactsInfo.length > 1) ?
                                                        <RequestAddFieldsButton disabledbutton={false} onClick={() => OnRemoveContact(index)}>Remove</RequestAddFieldsButton> : ""}</Grid>
                                                </Grid>
                                                <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} gap={"30px"}>
                                                    <GabrielTextField fullWidth required name={"name"}
                                                                    error={contact.nameError}
                                                                    helperText={contact.nameErrorText}
                                                                    value={contact.name} label={"Contact Name"}
                                                                    sx={{margin: "0px 0px 30px 0px"}}
                                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnAccountInfoChange(e, index)}/>
                                                    <GabrielTextField fullWidth required name={"email"}
                                                                    error={contact.emailError}
                                                                    helperText={contact.emailErrorText}
                                                                    value={contact.email} label={"Email Address"}
                                                                    sx={{margin: "0px 0px 30px 0px"}}
                                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnAccountInfoChange(e, index)}/>
                                                    <GabrielPhoneNumberField fullWidth name={"phone"} defaultCountry={'us'}
                                                                            value={contact.phone}
                                                                            error={contact.phoneError}
                                                                            helperText={contact.phoneErrorText}
                                                                            label="Phone Number"
                                                                            onChange={(e: string | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => OnAccountInfoNumberChange(e, index)}/>
                                                 </Box>
                                            </AdditionalRequestItemBox>
                                        ))}

                                        <RequestAddFieldsButton sx={{color: theme.palette.ember.main , '&:hover': {color: theme.palette.ember.light1},}} disabledbutton={false} onClick={OnAddNewContact}>+Add Another Contact</RequestAddFieldsButton>
                                    </Box>
                                </Box>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Request Items Region
                                }
                                <Box width={"100%"} height={"100%"} minHeight={"550px"} display={fragmentDisplayValues[1]}> 
                                    {/* <Box width={"100%"} display={"flex"} flexDirection={{xs:"column-reverse", sm:"row"}} flexWrap={"wrap"} justifyContent={"space-between"}>
                                        <Box display={"flex"} flexDirection={"column"}>
                                            <RequestStep>Step 2</RequestStep>
                                            <RequestTitle>Item Selection</RequestTitle>
                                        </Box>
                                        <Box width={{xs:"120px", md:"140px", lg:"150px", xt:"165px", xl:"190px"}} margin={"0px 0px 20px 0px"} zIndex={5}>
                                            <img src={`${IMAGES_BASE_URL}gabriel-magic-side.png`} style={{width:"100%"}} alt={"Powered By Gabriel"}/>
                                        </Box>
                                    </Box> */}
                                    <Box width={"100%"} >
                                        {RequestInformation.itemsInfo.map((singleItem: ItemInfo, index: number) => (
                                            <Box width={"100%"} display={"flex"} flexDirection={"row"} flexWrap={"wrap"} alignItems={"stretch"}>
                                                <Box width={{xs: "100%", md: "42%", xt: "537px"}}>
                                                        <Box key={index} borderRadius={"25px"}
                                                            width={"100%"} bgcolor={theme.palette.quaternary.light11}
                                                            padding={{xs: "15px", sm: "30px"}} boxSizing={"border-box"}
                                                            sx={{margin: "0px 0px 20px 0px"}}>
                                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                                <Grid
                                                                    item><RequestContactFieldsTitle>Item {index + 1}</RequestContactFieldsTitle></Grid>
                                                                <Grid item>
                                                                    <Grid container direction={"row"} margin={{xs: "5px 0px 0px 0px", md: "0"}}>
                                                                        <Grid item borderRight={"solid 2px "+(singleItem.displayAllValues ? theme.palette.warning.light5 : theme.palette.quaternary.light3)} margin={"0px 15px 0px 0px"} padding={"0px 15px 0px 0px"}>
                                                                            <RequestAddFieldsButton disabledbutton={(!singleItem.displayAllValues || singleItem.generating)} onClick={() => OnResetItem(index)}>Reset All</RequestAddFieldsButton>
                                                                        </Grid>
                                                                        <Grid item>
                                                                        <RequestAddFieldsButton disabledbutton={(index > 0 && !singleItem.generating && !isAnyItemGenerating()) ? false : (RequestInformation.itemsInfo.length <= 1 || singleItem.generating || isAnyItemGenerating())} onClick={() => OnRemoveItem(index, ((index > 0) ? false : !(RequestInformation.itemsInfo.length > 1)))} { ...(singleItem.displayAllValues ? { disabled : true } : {}) }>Remove</RequestAddFieldsButton>
                                                                        </Grid>
                                                                    </Grid>
                                                                </Grid>
                                                            </Grid>
                                                            <GabrielSelectList required={true} name={"type"} isFullWidth formControlStylesProps={{margin: (singleItem.displayAllValues) ? "0px 0px 30px 0px" : "0px 0px 10px 0px"}} options={
                                                                itemTypes.map((attrType: AttrType, typeIndex: number) => (
                                                                    <GabrielMenuItem key={typeIndex} value={attrType.lookupCode}>{attrType.lookupName}</GabrielMenuItem>
                                                                ))
                                                            } value={singleItem.type} label={"Category"} disabled={singleItem.categoryLocked} warning={singleItem.typeError} helperText={singleItem.typeErrorText} onChange={(e: SelectChangeEvent<HTMLInputElement>) => OnSelectValueChange(e, index)}/>
                                                            <Box width={"100%"} display={(singleItem.displayAllValues) ? "block" : "none"}>
                                                                {singleItem.type == 'other' ?
                                                                    (<GabrielTextField required={true} fullWidth value={singleItem.otherType} helperText={singleItem.otherTypeErrorText}
                                                                                        label="Other Item Type" name={"otherType"} error={singleItem.otherTypeError}
                                                                                        sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                                    ) : ""}
                                                                <GabrielSelectList name={"metalType"} disabled={singleItem.mainInformationFieldLocked}  required={true} isFullWidth formControlStylesProps={{margin: "0px 0px 30px 0px"}} options={
                                                                    metalTypes.map((attrType: AttrType, typeIndex: number) => (
                                                                        <GabrielMenuItem key={typeIndex} value={attrType.lookupCode}>{attrType.lookupName}</GabrielMenuItem>
                                                                    ))
                                                                } value={singleItem.metalType} label={"Metal Type *"} error={singleItem.metalTypeError} helperText={singleItem.metalTypeErrorText} onChange={(e: SelectChangeEvent<HTMLInputElement>) => OnSelectValueChange(e, index)}/>
                                                                <GabrielSelectList disabled={singleItem.mainInformationFieldLocked} required={true} sx={{display: (singleItem.displayCenterStoneFields? 'block' : 'none')}} name={"centerStoneShape"} isFullWidth formControlStylesProps={{margin: "0px 0px 30px 0px", display: (singleItem.displayCenterStoneFields? 'block' : 'none')}} options={
                                                                    stoneShapes.map((attrType: AttrType, typeIndex: number) => (
                                                                        <GabrielMenuItem key={typeIndex} value={attrType.lookupCode}>{attrType.lookupName}</GabrielMenuItem>
                                                                    ))
                                                                } value={singleItem.centerStoneShape} error={singleItem.centerStoneShapeError} helperText={singleItem.centerStoneShapeErrorText} label={"Center Stone Shape *"} onChange={(e: SelectChangeEvent<HTMLInputElement>) => OnSelectValueChange(e, index)}/>
                                                                <RequestFieldLabelTitle>Item References</RequestFieldLabelTitle>
                                                                <ItemReferences onDelete={onItemReferenceDeleted} helperText={singleItem.itemReferenceErrorText} onReferenceEntered={onItemReferenceEntered} label={'Gabriel Reference Style Number'} index={index} OnItemReferenceValidated={onItemReferenceValidation} references={singleItem.itemReferences} allItemsReferences={RequestInformation.itemsInfo.flatMap(item => item.itemReferences || [])} token={token ? token : ''} SOD_API_ENDPOINT={SOD_API_ENDPOINT} disabled={singleItem.generating}/>
                                                                <GabrielFilesDropZoneWithPreview disclaimer={"Only PNG and JPEG files will be used for image generation."} files={getItemFiles(index)} onDrop={(acceptedFiles) => handleUpdateItemImages(index, acceptedFiles)} onRejectedFiles={(rejectedFiles) => handleRejectedFiles(index, rejectedFiles)} index={index} onDelete={(itemIndex, fileIndex) => handleItemImagesDelete(itemIndex, fileIndex)} unsupportedFileFormatError={singleItem.unsupportedFileFormatError} unsupportedFileFormatErrorText={singleItem.unsupportedFileFormatErrorText} notSupportedFileError={singleItem.notSupportedFileError} notSupportedFileErrorText={singleItem.notSupportedFileErrorText}></GabrielFilesDropZoneWithPreview>
                                                                {singleItem.imagesError ? (
                                                                    <FormErrorText>{singleItem.imagesErrorText}</FormErrorText>
                                                                ) : ('') }
                                                                <RequestFieldLabelTitle sx={{margin: "15px 0px 20px 0px"}}>Describe Your Changes</RequestFieldLabelTitle>
                                                                <GabrielTextField required={true} fullWidth value={singleItem.additionalInfo} disabled={singleItem.mainInformationFieldLocked || singleItem.generating} name={"additionalInfo"} error={singleItem.additionalInfoError} helperText={singleItem.additionalInfoErrorText}
                                                                                label="Enter Description" placeholder={"Enter Description. Add as many details as possible."} multiline rows={4} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                                <FieldsInsideInfoWrapper display={"flex"} flexDirection={"column"} alignItems={"flex-start"} columnGap={"10px"} rowGap={"10px"} flexWrap={{xs:"wrap", md:"nowrap"}} margin={"20px 0px 0px 0px"}>
                                                                    <RequestFieldInfoLine letterSpacing={"-0.6px"} maxWidth={"100%"} sx={{ fontSize: "12px", color: theme.palette.quaternary.light1, }}>Use our AI image generator to view instant design that you can add to your request for better accuracy.</RequestFieldInfoLine>
                                                                    <Box display={"flex"} alignItems={"center"} gap={"15px"} flexWrap={"wrap"} justifyContent={"space-between"} width={"100%"}>
                                                                    <GabrielSelectList
                                                                            name={"AI Mode"}
                                                                            value={engine}
                                                                            label={"AI Mode"}
                                                                            disabled={singleItem.generating}
                                                                            isFullWidth={false}
                                                                            formControlStylesProps={{ margin: "0px", minWidth: "120px", borderRadius: "50px" }}
                                                                            options={[
                                                                                <GabrielMenuItem key="default" value="default">Default</GabrielMenuItem>,
                                                                                <GabrielMenuItem key="creative" value="creative">Creative</GabrielMenuItem>,
                                                                                <GabrielMenuItem key="strict" value="strict">Strict</GabrielMenuItem>
                                                                            ]}
                                                                            sx={{borderRadius: "50px"}}
                                                                            onChange={(e: SelectChangeEvent<HTMLInputElement>) => setEngine(e.target.value as string)}
                                                                        />

                                                                    <GenerateButton incompleteItemInfo={incompleteItemInfo} itemIndex={index}
                                                                                    item={RequestInformation.itemsInfo[index]}
                                                                                    totalAllowedGenImagesPerItem={totalAllowedGenImagesPerItem}
                                                                                    onRegenerateClick={() => onRegenerateClick(index, -1)}></GenerateButton>
                                                                        {/* <FormControlLabel
                                                                            control={
                                                                                <GabrielCheckbox
                                                                                    checked={strictMode}
                                                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStrictMode(e.target.checked)}
                                                                                    disabled={singleItem.generating}
                                                                                />
                                                                            }
                                                                            label={
                                                                                <Typography fontFamily="Manrope" fontSize="14px" color={theme.palette.quaternary.main}>
                                                                                    Strict Mode
                                                                                </Typography>
                                                                            }
                                                                        /> */}
                                                                        
                                                                    </Box>
                                                                    {singleItem.generatedImages.length >= totalAllowedGenImagesPerItem ? (
                                                                        <Typography 
                                                                            color={theme.palette.warning.light5} 
                                                                            fontFamily={"Manrope"} 
                                                                            fontWeight={600} 
                                                                            fontSize={"14px"} 
                                                                            lineHeight={"18px"}
                                                                            margin={"8px 0px 0px 0px"}
                                                                        >
                                                                            You've reached your image limit for this session.
                                                                        </Typography>
                                                                    ) : null}
                                                                </FieldsInsideInfoWrapper>
                                                                {/* Additional Details */}
                                                                {/* <Box width={"100%"} height={"1px"} bgcolor={theme.palette.primary.light3} margin={"21px 0px 0px 0px"}/> */}
                                                                <Box display={"flex"} sx={{justifyContent: 'space-between'}} alignItems={"center"} flexDirection={"row"} margin={"21px 0px 21px 0px"} width={"100%"} flexWrap={"wrap"}>
                                                                    <RequestFieldLabelTitle sx={{margin: '0px 0px 0px 0px'}}>Additional Details</RequestFieldLabelTitle>
                                                                </Box>
                                                                <GabrielTextField name={"size"} fullWidth label="Size" value={singleItem.size}
                                                                                sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                                <GabrielTextField fullWidth value={singleItem.centerStoneDesc}
                                                                                label="Center Stone Dimension" multiline name={"centerStoneDesc"}
                                                                                rows={4} sx={{margin: "0px 0px 30px 0px", display: (singleItem.displayCenterStoneFields? 'block' : 'none')}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                                <GabrielTextField fullWidth value={singleItem.sideStone}
                                                                                label={"Request Details, Side stone sizes, shank width, inscription"} name={"sideStone"}
                                                                                multiline rows={4} sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                                <RequestFieldLabelTitle>Budget <span style={{fontWeight: 400}}>(Retail)</span></RequestFieldLabelTitle>
                                                                <GabrielTextAndSelect fullWidth={true} options={["USD","CAD"]} index={index} value={singleItem.budget} onChange={handleBudgetChange} label={'Price'}/>
                                                            </Box>
                                                            <RequestAddFieldsButton sx={{color: theme.palette.ember.main , '&:hover': {color: theme.palette.ember.light1}, mt:"10px"}} disabledbutton={false} onClick={OnAddNewItem}>+Add Another Item</RequestAddFieldsButton>
                                                        </Box>
                                                    
                                                </Box>
                                                {(singleItem.generatedImages.length > 0 && singleItem.displayAllValues) ?
                                                    (<Box width={{xs: "100%", md: "55%", xt: "calc( 100% - 570px )"}} margin={{xs:"0px 0px 0px 10px", mx:"0px 0px 20px 20px"}} padding={"30px"}  boxSizing={"border-box"} position={"relative"} bgcolor={theme.palette.quaternary.light11} borderRadius={"20px"}>
                                                        <Box width={"100%"} position={"relative"} top={"0px"} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} > {/* Switch to sticky to stick :p */}
                                                            {singleItem.generating ? (
                                                                <AnimatedLoader IMAGES_BASE_URL={IMAGES_BASE_URL} isGenerating={singleItem.generating} generationKey={singleItem.generationRunId} />
                                                            ) : (
                                                                <MainGeneratedImage generating={singleItem.generating} imageIndex={getSelectedGeneratedImageIndex(singleItem.generatedImages)} itemIndex={index}
                                                                                    image={getSelectedGeneratedImage(singleItem.generatedImages)} handleEditClicked={handleImageEditClick}
                                                                                    handleImageRating={handleImageRating} isLimitReached={singleItem.generatedImages.length >= totalAllowedGenImagesPerItem}
                                                                                    onDownloadStart={temporarilyDisableBeforeUnload}/>
                                                            )}
                                                            {(singleItem.generatedImages.length > 0) ? (
                                                                <GeneratedImagesWrapper>
                                                                    <Box width={"100%"} boxSizing={"border-box"} padding={"20px 20px 20px 20px"}  display={"flex"} flexDirection={"column"} alignItems={"flex-start"}>
                                                                        <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"} width={"100%"}>
                                                                            <RequestFieldLabelTitle sx={{margin: '0px 0px 10px 0px', lineHeight:"1"}}>Design Simulation</RequestFieldLabelTitle>
                                                                            <GeneratedImagesCounter currentCount={singleItem.generatedImages.length} maxCount={totalAllowedGenImagesPerItem} />
                                                                        </Box>
                                                                        <RequestFieldInfoLine sx={{color: theme.palette.quaternary.light6 , margin: "0px 0px 20px 0px"}}>You can select multiple design styles you like as inspiration. Our designers will use it to create your final 3D model with accurate details and pricing.</RequestFieldInfoLine>
                                                                        
                                                                        
                                                                    </Box>
                                                                    <ScrollableIterations>
                                                                        {singleItem.generatedImages.map((singleGeneratedImage: GeneratedImage, generatedImage: number) => (
                                                                            <GeneratedItemIteration generatedImage={singleGeneratedImage} itemIndex={index} imageIndex={generatedImage} key={generatedImage}
                                                                                                    handleOnGeneratedThumbnailClicked={handleOnGeneratedThumbnailClicked} generating={singleItem.generating}
                                                                                                    handleOnGeneratedThumbnailCheckboxClicked={handleOnGeneratedThumbnailCheckboxClicked} handleEditClicked={handleImageEditClick}
                                                                                                    itemType={singleItem.type} metalType={singleItem.metalType} additionalInfo={singleItem.additionalInfo} 
                                                                                                    isLimitReached={singleItem.generatedImages.length >= totalAllowedGenImagesPerItem}
                                                                                                    onVideoJobIdGenerated={handleVideoJobIdGenerated}
                                                                                                    onVideoJobIdCleared={handleVideoJobIdCleared}
                                                                                                    onDownloadStart={temporarilyDisableBeforeUnload}
                                                                                                    onPriceEstimateCached={handlePriceEstimateCached}
                                                                                                    />
                                                                        ))}
                                                                        {singleItem.generating ? (
                                                                            <GeneratedItemIteration isLoader={true}
                                                                                                    generatedImage={{imageName: "test", checked: false, selected: false, prompt: singleItem.generatingPrompt, parentIndex: 0, version: singleItem.generatingVersion, rated: false}}
                                                                                                    itemIndex={index} imageIndex={-1} key={-1} handleOnGeneratedThumbnailClicked={handleOnGeneratedThumbnailClicked}
                                                                                                    handleOnGeneratedThumbnailCheckboxClicked={handleOnGeneratedThumbnailCheckboxClicked} handleEditClicked={handleImageEditClick}
                                                                                                    itemType={singleItem.type} metalType={singleItem.metalType} isLimitReached={singleItem.generatedImages.length >= totalAllowedGenImagesPerItem}
                                                                                                    onPriceEstimateCached={handlePriceEstimateCached}
                                                                                                    />
                                                                        ) : ""}
                                                                    </ScrollableIterations>
                                                                </GeneratedImagesWrapper>
                                                            ) : ""}
                                                        </Box>
                                                    </Box>)
                                                : ""}
                                                {(singleItem.generatedImages.length <= 0 && singleItem.displayAllValues) ? (
                                                    <>
                                                        {singleItem.generating ? (
                                                            <Box width={{xs: "100%", md: "55%",  xt: "calc( 100% - 570px )"}} bgcolor={theme.palette.quaternary.light11} margin={{xs:"0px 0px 0px 10px", mx:"0px 0px 0px 20px"}} borderRadius={'25px'} boxSizing={"border-box"} position={"relative"} padding={"20px 20px 20px 20px"}>
                                                                <Box width={"100%"} position={"relative"} top={"0px"} > {/* Switch to sticky to stick :p */}
                                                                    <AnimatedLoader IMAGES_BASE_URL={IMAGES_BASE_URL} isGenerating={singleItem.generating} generationKey={singleItem.generationRunId} />
                                                                </Box>
                                                            </Box>
                                                        ) : (
                                                            <Box width={{xs: "100%", md: "55%",  xt: "calc( 100% - 570px )"}} margin={{xs:"0px 0px 0px 10px", mx:"0px 0px 20px 20px"}} bgcolor={theme.palette.quaternary.light11} borderRadius={'25px'} boxSizing={"border-box"} position={"relative"} padding={"20px 20px 20px 20px"}>
                                                                <Box width={"100%"} position={"relative"} top={"0px"}> {/* Switch to sticky to stick :p */}
                                                                    <Box width={{xs: "100%"}} position={"relative"} border={"solid 1px "+theme.palette.quaternary.light8} borderRadius={"20px"} color={theme.palette.tertiary.main} bgcolor={theme.palette.quaternary.light11}>
                                                                        <Box padding={"0px 15px 15px 15px"} position={"relative"}>
                                                                            <TipsTooltip />
                                                                        </Box>
                                                                        <Box paddingTop={"100%"} position={"relative"} display={"flex"} justifyContent={"center"} alignItems={"center"}>
                                                                            <img src={`${IMAGES_BASE_URL}generate-bg.png`} alt={"Generate"} width={"80%"} style={{position:"absolute", top:"10%"}}/>
                                                                            <Box position={"absolute"} top={"0px"} left={"0px"} right={"0px"} bottom={{ xs:"0px"}} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"}
                                                                                 sx={{background:"linear-gradient(to top, rgba(255,255,255,0) 30%, rgba(255,255,255,1) 50%, rgba(255,255,255,0) 70%)"}}>
                                                                                <Typography fontWeight={700} fontSize={{xs:"20px", md:"24px"}} lineHeight={"26px"} color={theme.palette.quaternary.main} fontFamily={"Manrope"}>AI Image Generator</Typography>
                                                                                <Typography fontWeight={500} fontSize={"14px"} lineHeight={"20px"} color={theme.palette.quaternary.light3} fontFamily={"Manrope"} maxWidth={"325px"} textAlign={"center"} padding={"6px 0px 0px 0px"}>
                                                                                    Create photorealistic jewelry images in seconds with our new AI-powered tool!
                                                                                </Typography>
                                                                                {/* <img src={`${IMAGES_BASE_URL}gabriel-magic-center.png`} style={{width:"150px", marginTop:"20px"}} alt={"Powered By Gabriel"}/> */}
                                                                            </Box>
                                                                        </Box>
                                                                        <Disclaimer />
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                        )}
                                                    </>
                                                ) : ""}
                                            </Box>
                                        ))}
                                        {/* <RequestAddFieldsButton sx={{color: theme.palette.secondary.light5 , '&:hover': {color: theme.palette.secondary.light4}, mt:"10px"}} disabledbutton={false} onClick={OnAddNewItem}>+Add Another Item</RequestAddFieldsButton> */}
                                    </Box>
                                </Box>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Summary Tab Content Region
                                }

                                <Box width={"100%"} height={"100%"} display={fragmentDisplayValues[2]} >
                                    {/* <Box width={"100%"} display={"flex"} flexDirection={{xs:"column-reverse", sm:"row"}} justifyContent={"space-between"}>
                                        <Box display={"flex"} flexDirection={"column"}>
                                            <RequestStep>Step 3</RequestStep>
                                            <RequestTitle>Review and confirm the request details</RequestTitle>
                                        </Box>
                                        <Box width={{xs:"120px", md:"140px", lg:"150px", xt:"165px", xl:"190px"}} margin={"0px 0px 20px 0px"} zIndex={5}>
                                            <img src={`${IMAGES_BASE_URL}gabriel-magic-side.png`} style={{width:"100%"}} alt={"Powered By Gabriel"}/>
                                        </Box>
                                    </Box> */}
                                    <Box display={"flex"} flexWrap={"wrap"} boxSizing={"border-box"}  alignItems={"stretch"} padding={"20px"} borderRadius={"20px"}>
                                        <Box width={{xs: "100%", md: "100%", lg: "470px"}} borderRadius={"10px"} border={"none"} bgcolor={theme.palette.quaternary.light11} padding={{xs: "15px", sm: "30px"}} margin={{xs: '0px 0px 0px 0px', lg: '0px 20px 0px 0px'}} boxSizing={"border-box"} >
                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                <Grid item><RequestContactFieldsTitle sx={{margin: "0px 0px 20px 0px"}}>Request Info</RequestContactFieldsTitle></Grid>
                                                <Grid item><RequestAddFieldsButton 
                                                // sx={{color: theme.palette.quaternary.main,
                                                //     '&:hover': {
                                                //         color: theme.palette.quaternary.main,
                                                //     },
                                                // }} 
                                                disabledbutton={false} onClick={() => onGoToPageClick(1)}>Edit</RequestAddFieldsButton></Grid>
                                            </Grid>
                                            <SummaryValueColumnsWrapper>
                                                <SummaryValueFirstColumn width={{xs: "100%", sm: "100%"}} marginBottom={{xs: "15px", sm: "15px"}}>
                                                    <SummaryFieldTitle>Account Number</SummaryFieldTitle>
                                                    <SummaryFieldValue padding={"0px 10px 0px 0px"}>{RequestInformation.accountNumber}{userCompany ? ` - ${userCompany}` : ''}</SummaryFieldValue>
                                                </SummaryValueFirstColumn>
                                                <SummaryValueSecondColumn width={{xs: "100%", sm: "60%"}}>
                                                    <SummaryFieldTitle>Reference Number / PO Number</SummaryFieldTitle>
                                                    <SummaryFieldValue>{RequestInformation.referenceNumber}</SummaryFieldValue>
                                                </SummaryValueSecondColumn>
                                            </SummaryValueColumnsWrapper>
                                            {/* <SummaryFieldSectionTitle sx={{margin: "0px 0px 20px 0px"}}>Contacts</SummaryFieldSectionTitle> */}
                                            {RequestInformation.contactsInfo.map((contact: ContactInfo, index: number) => (
                                                <SummaryContactWrapper key={index}>
                                                    <Typography color={theme.palette.ember.light1} fontSize={"16px"} fontFamily={"Manrope"} fontWeight={"600"} lineHeight={"24px"} margin={"0px 0px 15px 0px"}>Contact {index + 1}</Typography>
                                                    <SummaryValueColumnsWrapper>
                                                        <SummaryValueFirstColumn width={{xs: "100%", sm: "40%"}} marginBottom={{xs: "15px", sm: "0px"}}>
                                                            <SummaryFieldTitle>Contact Name</SummaryFieldTitle>
                                                            <SummaryFieldValue>{contact.name}</SummaryFieldValue>
                                                        </SummaryValueFirstColumn>
                                                        <SummaryValueSecondColumn width={{xs: "100%", sm: "60%"}}>
                                                            <SummaryFieldTitle>Email Address</SummaryFieldTitle>
                                                            <SummaryFieldValue>{contact.email}</SummaryFieldValue>
                                                        </SummaryValueSecondColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueFirstColumn>
                                                        <SummaryFieldTitle>Phone Number</SummaryFieldTitle>
                                                        <SummaryFieldValue>{contact.phone.length < 4 ? '-' : contact.phone}</SummaryFieldValue>
                                                    </SummaryValueFirstColumn>
                                                </SummaryContactWrapper>
                                            ))}
                                        </Box>
                                        <Box width={{xs: "100%", md: "100%", lg: "calc(100% - 490px)"}} bgcolor={theme.palette.quaternary.light11} margin={{xs: '40px 0px 0px 0px', lg: '0px 0px 0px 0px'}} borderRadius={"10px"} border={"none"} padding={{xs: "15px", sm: "30px"}} boxSizing={"border-box"}>
                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                <Grid item><RequestContactFieldsTitle sx={{marginBottom: "0px"}}>Items</RequestContactFieldsTitle></Grid>
                                                <Grid item><RequestAddFieldsButton 
                                                // sx={{color: theme.palette.primary.main,
                                                //     '&:hover': {
                                                //         color: theme.palette.primary.main,
                                                //     },
                                                // }}
                                                 disabledbutton={false} onClick={() => onBackClick()}>Edit</RequestAddFieldsButton></Grid>
                                            </Grid>
                                            {RequestInformation.itemsInfo.map((singleItem: ItemInfo, index: number) => {
                                                const itemFilesForSummary = getItemFiles(index);
                                                return (
                                                <Box key={index} width={"100%"} sx={{margin: "30px 0px 0px 0px"}}>
                                                    <Typography color={theme.palette.ember.light1} fontSize={"16px"} fontFamily={"Manrope"} fontWeight={"700"} lineHeight={"24px"} margin={"0px 0px 15px 0px"}>Item {index + 1}</Typography>
                                                    <SummaryValueItemInfoColumn>
                                                        <SummaryFieldTitle>Category</SummaryFieldTitle>
                                                        <SummaryFieldValue>{singleItem.typeName}{singleItem.type == "other" ? ` - ${singleItem.otherType}` : ""}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    {getNumberOfCheckedGeneratedImages(singleItem.generatedImages) ? (
                                                        <>
                                                            <SummaryFieldTitle>Selected AI-Generated Image(s)</SummaryFieldTitle>
                                                            <SummaryGeneratedImages>
                                                                {(singleItem.generatedImages.length > 0 ? (
                                                                    singleItem.generatedImages
                                                                        .filter((image: GeneratedImage) => image.checked)
                                                                        .map((image: GeneratedImage, index: number) => (
                                                                            <SummaryGeneratedImageWrapper key={index}>
                                                                                {/* <SummaryGeneratedImageTitle title={image.version}>
                                                                                    {image.version}
                                                                                </SummaryGeneratedImageTitle> */}
                                                                                <img style={{alignSelf:"center", width: "100px", height:"100px", objectFit:"contain"}} key={index} src={`${GEN_URL}/${image.imageName}`} alt={image.version} />
                                                                                <Box width={"100%"} display={"flex"} justifyContent={"center"} alignItems={"center"} marginTop={"15px"}>
                                                                                    <Typography fontWeight={500} fontSize={"10px"} lineHeight={"24px"} color={theme.palette.quaternary.main} fontFamily={"Manrope"}>{image.version}</Typography>
                                                                                </Box>
                                                                            </SummaryGeneratedImageWrapper>
                                                                        ))
                                                                ) : "-")}
                                                            </SummaryGeneratedImages>
                                                            <GabrielTextField fullWidth value={singleItem.finalNotes}
                                                                              multiline name={"finalNotes"} placeholder={"Highlight what you’d like to use as inspiration from the selected image(s)."}
                                                                              rows={4} sx={{margin: "0px 0px 20px 0px", width:"100%"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                        </>
                                                    ) : ""}
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Budget (Retail)</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.budget ? singleItem.budget : 'N/A')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn sx={{paddingRight: "0px"}}>
                                                            <SummaryFieldTitle>Tags</SummaryFieldTitle>
                                                            <Box display={"flex"} width={"100%"} flexWrap={"wrap"} margin={"6px 0px 0px 0px"}>
                                                                {RequestInformation.tags && RequestInformation.tags.length > 0 ? (
                                                                    RequestInformation.tags.map((tag: string, tagIndex: number) => (
                                                                        <Box key={tagIndex} bgcolor={theme.palette.quaternary.light10} borderRadius={"16px"} display={"flex"} alignItems={"center"} padding={"4px 12px 4px 12px"} margin={"0px 10px 10px 0px"}>
                                                                            <Typography color={theme.palette.quaternary.light4} fontFamily={"Manrope"} fontWeight={600} fontSize={"14px"} lineHeight={"18px"} overflow={"hidden"} maxWidth={"100%"} sx={{wordBreak: "break-all"}}>{tag}</Typography>
                                                                        </Box>
                                                                    ))
                                                                ) : (<SummaryFieldValue>-</SummaryFieldValue>)}
                                                            </Box>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Item Description</SummaryItemInfoSectionTitle>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "30%"}}>
                                                            <SummaryFieldTitle>Size</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.size ? singleItem.size : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn sx={{
                                                            [theme.breakpoints.down('sm')]: {
                                                                padding: "0px",
                                                            },
                                                        }}>
                                                            <SummaryFieldTitle>Metal Type</SummaryFieldTitle>
                                                            <SummaryFieldValue>{singleItem.metalTypeName}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Stone description</SummaryItemInfoSectionTitle>
                                                    
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "30%"}} sx={{marginBottom: "20px", display: (singleItem.displayCenterStoneFields ? 'block' : 'none')}}>
                                                            <SummaryFieldTitle>Center Stone Shape</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.centerStoneShapeName ? singleItem.centerStoneShapeName : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "30%"}} sx={{display: (singleItem.displayCenterStoneFields ? 'block' : 'none')}} marginBottom={{xs: "15px", sm: "0px"}}>
                                                            <SummaryFieldTitle>Center Stone Dimension & Description</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.centerStoneDesc ? singleItem.centerStoneDesc : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: (singleItem.displayCenterStoneFields ? "30%" : "100%")}}>
                                                            <SummaryFieldTitle>{(singleItem.displayCenterStoneFields ? "Side Stone / Other Stone Dimension & Description" : "Stone Dimension & Description")}</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.sideStone ? singleItem.sideStone : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Item References</SummaryItemInfoSectionTitle>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "30%"}}>
                                                            <SummaryFieldTitle>Gabriel Reference Style Number</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.itemReferences.length > 0 ? singleItem.itemReferences.map((singleReference) => singleReference.itemNumber).join(', ') : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Reference images</SummaryFieldTitle>
                                                        <ReferenceImagesGallery
                                                            images={itemFilesForSummary.map((file: File) => ({file}))}
                                                            emptyContent={<SummaryFieldValue>-</SummaryFieldValue>}
                                                        />
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoColumn sx={{width: "100%", paddingRight: "0px", marginTop:"30px"}}>
                                                        <SummaryFieldTitle>Additional Information</SummaryFieldTitle>
                                                        <SummaryFieldValue>
                                                            {(singleItem.additionalInfo ? singleItem.additionalInfo : '-')}
                                                            {(singleItem.imageDescription? `; Image Description: ${singleItem.imageDescription}` : '')}
                                                            {(singleItem.generatedImages.length > 0 ? (
                                                                singleItem.generatedImages
                                                                    .filter((image: GeneratedImage) => image.checked)
                                                                    .map((image: GeneratedImage, _: number) => (
                                                                        `; ${image.version}: ${(image.prompt.trim() ? image.prompt : "No prompt provided")}`
                                                                    ))
                                                            ) : "-")}
                                                        </SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                </Box>
                                                );
                                            })}
                                        </Box>
                                    </Box>
                                </Box>
                                {
                                    //#endregion
                                }
                            </Box>
                        </Box>
                    </Container>
                </Box>

                {
                    //#region Footer Action Region
                }
                <Box sx={{position: "sticky", left: "0px", right: "0px", bottom: "0px", width: "100%", zIndex: "999", boxShadow: "0px 0px 10px 0px rgba(150, 150, 150, 0.2)"}}
                     bgcolor={theme.palette.quaternary.light11} padding={"20px 0px 20px 0px"} margin={"60px 0px 0px 0px"}>
                    <Container maxWidth={"xl"}>
                        <Grid container columns={{xs: 2}} justifyContent="space-between">
                            <Grid item sx={{[theme.breakpoints.down('sm')]: {
                                    width: "calc(50% - 7px)",
                                },}}>
                                <SecondaryButton buttonsize={"medium"} onClick={handleClickOpenCommentDialog} sx={{[theme.breakpoints.down('sm')]: {
                                        display: "none",
                                    },}}>Cancel</SecondaryButton>
                                {/* Mobile Only */}
                                <SecondaryButton sx={{display: (currentPage <= 1 ? "block" : "none"),
                                    [theme.breakpoints.up('sm')]: {
                                        display: "none",
                                    },}} onClick={handleClickOpenCommentDialog} buttonsize={"medium"}>Cancel</SecondaryButton>
                                <QuaternaryButton disabled={backButtonDisabled} onClick={onBackClick} buttonsize={"medium"}  sx={{display: (backButtonDisabled ? "none" : "block"),
                                    [theme.breakpoints.up('sm')]: {
                                        display: "none",
                                    },}}>Back</QuaternaryButton>
                                {/* Mobile Only */}
                            </Grid>
                            <Grid item sx={{[theme.breakpoints.down('sm')]: {
                                    width: "calc(50% - 7px)",
                                },}}>
                                <Grid container>
                                    <Grid item margin={"0px 15px 0px 0px"}>
                                        <QuaternaryButton disabled={backButtonDisabled} onClick={onBackClick} buttonsize={"medium"} sx={{display: (backButtonDisabled ? "none" : "block"),
                                            [theme.breakpoints.down('sm')]: {
                                                display: "none",
                                            },}}>Back</QuaternaryButton>
                                    </Grid>
                                    <Grid item sx={{[theme.breakpoints.down('sm')]: {
                                                width: "100%",
                                            },}}>
                                        {/* Mobile Only */}
                                        <PrimaryButton onClick={onNextClick} buttonsize={"medium"} sx={{
                                            display: (currentPage < 3) ? "block" : "none",
                                            [theme.breakpoints.up('sm')]: {
                                            display: "none",
                                        },}}>Next</PrimaryButton>
                                        {/* Mobile Only */}
                                        <PrimaryButton disabled={false} onClick={onNextClick} sx={{display: (currentPage < 3) ? "block" : "none",
                                            [theme.breakpoints.down('sm')]: {
                                                display: "none",
                                            },}} buttonsize={"medium"}>Next</PrimaryButton>
                                        <PrimaryButton disabled={!(currentPage >= 3 && canCreateRequest)} onClick={onSubmitClick} buttonsize={"medium"} sx={{display: (currentPage >= 3) ? "block" : "none"}} >Submit</PrimaryButton>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Container>
                </Box>
                {
                    //#endregion
                }

            </Box>

            {
                //#region Dialogs Region
            }

            <CancelConfirmationModal
                open={openCancelDialog}
                onClose={handleCancelRequest}
                onConfirm={() => {}} // Handled by the "Yes" button's href
                onCancel={handleContinueComment}
                appBasePath={APP_BASE_PATH}
            />

            <Modal open={openLoading} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
                <Box width={'100%'} height={'100%'} display={"flex"} alignItems={'center'} justifyContent={'center'}>
                    <CircularProgress sx={{color: theme.palette.tertiary.main}} size={'60px'}/>
                </Box>
            </Modal>


            <ImagesConfirmationModal
                open={openImagesConfirmationDialog}
                onClose={handleImagesConfirmationCancel}
                onCancel={handleImagesConfirmationCancel}
                    onProceed={handleImagesConfirmationProceed}
                    forceImageSelection={forceImageSelection}
            />

            {
                //#endregion
            }

            {
                //#region Edit Dialog
            }
            <EditImageModal
                open={openEditDialog}
                onClose={handleClickCloseEditDialog}
                image={RequestInformation?.itemsInfo[mountedEditItemIndex]?.generatedImages[mountedEditImageIndex]}
                itemInfo={RequestInformation?.itemsInfo[mountedEditItemIndex]}
                editInformation={RequestInformation?.itemsInfo[mountedEditItemIndex]?.editInformation || ""}
                editInformationError={RequestInformation?.itemsInfo[mountedEditItemIndex]?.editInformationError || false}
                editInformationErrorText={RequestInformation?.itemsInfo[mountedEditItemIndex]?.editInformationErrorText || ""}
                generating={RequestInformation?.itemsInfo[mountedEditItemIndex]?.generating || false}
                totalAllowedGenImagesPerItem={totalAllowedGenImagesPerItem}
                onEditInfoChange={OnItemEditInfoChange}
                onRegenerateClick={onRegenerateClick}
                onMaskChange={setCurrentMaskData}
                initialMaskData={currentMaskData}
                incompleteItemInfo={(itemIndex: number) => incompleteItemInfo(itemIndex) || false}
                itemIndex={mountedEditItemIndex}
                editParentIndex={mountedEditParentImageIndex}
                editImageRef={editImageRef}
                onDownloadStart={temporarilyDisableBeforeUnload}
            />
            {
                //#endregion
            }

            {
                //#region Image Selection Modals
            }

            {Array.from(activeModals.entries()).map(([requestId, modalData], index) => (
                <ImageSelectionModal
                    key={requestId}
                    requestId={requestId}
                    images={modalData.images}
                    itemIndex={modalData.itemIndex}
                    editParentIndex={modalData.editParentIndex}
                    prompt={modalData.prompt}
                    version={modalData.version}
                    genId={modalData.genId}
                    apiEndpoint={GEN_URL}
                    onImageSelect={addImageToState}
                    onClose={(requestId) => {
                        setActiveModals(prev => {
                            const newMap = new Map(prev);
                            newMap.delete(requestId);
                            return newMap;
                        });
                    }}
                    onCloseImageSelectionModal={onCloseImageSelectionModal}
                    onRegenerateEditedImage={onRegenerateEditedImage}
                    onKeepAllImages={onKeepAllImages}
                    zIndex={1300 + index}
                />
            ))}
            
            {
                //#endregion
            }

            {
                //#region Snackbar
            }
            <GabrielSnackbar 
                open={openPopupMessageFlag} 
                text={openPopupMessage} 
                icon={openPopupMessageIcon} 
                time={6000} 
                onClose={handlePopupMessageClose}
            />
            {
                //#endregion
            }
        </>
    );
}
export default AdvancedCreatePage;
