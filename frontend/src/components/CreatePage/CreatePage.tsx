import {
    Box, CircularProgress,
    Container, Dialog, DialogActions, DialogContent,
    Grid, Modal, SelectChangeEvent,
    Typography, useMediaQuery, useTheme
} from "@mui/material";
import GabrielTimeline from "../GabrielComponents/GabrielTimeline.tsx";
import React, {useEffect, useState} from "react";
import {
    PrimaryButton, QuaternaryButton,
    SecondaryButton
} from "../GabrielComponents/GabrielComponents.tsx";
import {
    AdditionalRequestItemBox, FormErrorText,
    RequestAddFieldsButton,
    RequestContactFieldsTitle,
    RequestFieldLabelTitle,
    RequestStep,
    RequestTitle, SummaryContactWrapper, SummaryFieldSectionTitle,
    SummaryFieldTitle,
    SummaryFieldValue, SummaryItemInfoSectionTitle,
    SummaryValueColumnsWrapper, SummaryValueFirstColumn, SummaryValueItemInfoColumn, SummaryValueItemInfoSectionDivider,
    SummaryValueSecondColumn,
} from "./CreatePageComponents.tsx";
import GabrielFilesDropZone from "../GabrielComponents/GabrielFilesDropZone.tsx";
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
import ReferenceItemCard from "../CreatePage/ReferenceItemCard.tsx";
import { uploadFilesUsingPresignedUrls } from "../../utilities/Common.tsx";
import { calcRemainingSize } from "../../utilities/utilities.tsx";
import { UploadGroupByItem } from "../../Types/CommonTypes.tsx";
import HaloLogoBeta from "../DesignElements/HaloLogoBeta.tsx";

//#region Interfaces Region

interface RequestInfo {
    [key: string]: any;
    contactsInfo: ContactInfo[];
    itemsInfo: ItemInfo[];
}

interface ContactInfo {
    [key: string]: any;
}

interface ItemInfo {
    [key: string]: any;
    fileMetadata: FileMetadata[];
}

interface AttrType {
    lookupCode: string;
    lookupName: string;
}

//#endregion

function CreatePage ({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const CURRENCY: string = globalValues.currency ? globalValues.currency : 'USD';
    const navigate = useNavigate();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));
    const maxAllowedSize = MAX_UPLOADED_FILES_SIZE;
    const [maxTotalSize, setMaxTotalSize] = useState<number>(maxAllowedSize);
    const { search } = useLocation();
    const params = new URLSearchParams(search);
    const prefillData = params.get('prefill');
    const decodedPrefillObject: RequestInfo = JSON.parse(decodeURIComponent(prefillData ? prefillData : '{}'));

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
        itemReference: "", itemReferenceError: "", itemReferenceErrorText: "", itemSearchReference: "", validItemReference: false,
        fileMetadata: [], imagesError: "", imagesErrorText: "",
        additionalInfo:"", additionalInfoError: "", additionalInfoErrorText: "",
        displayAllValues: false};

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

    // Separate state for files - mirrors the itemsInfo structure
    const [itemFiles, setItemFiles] = useState<File[][]>([[]]);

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

    //#region User Info Region

    const [userCompany, setUserCompany] = useState<string>('');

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

        // Keep files array in sync
        setItemFiles(prev => [...prev, []]);
    }

    function OnRemoveItem(index: number, disabled : boolean) {
        if(disabled) {
            return;
        }
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];

        updatedItems.splice(index, 1);
        updatedRequest.itemsInfo = updatedItems;
        setRequestInfo(updatedRequest);

        // Keep files array in sync
        setItemFiles(prev => {
            const newFiles = [...prev];
            newFiles.splice(index, 1);
            setMaxTotalSize(calcRemainingSize(newFiles, maxAllowedSize));
            return newFiles;
        });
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

    const handleUpdateItemImages = (index: number, updatedFiles: File[]) => {
        const newFiles: File[] = [];
        const existingFiles: File[] = [...(itemFiles[index] || [])];
        let tempMaxTotalSize = maxTotalSize;
        let atLeastOneFailed = false;
        updatedFiles.forEach(function (newFile: File, _: number) {
            if(newFile.size < maxTotalSize) {
                newFiles.push(newFile);
                tempMaxTotalSize -= newFile.size;
            } else {
                atLeastOneFailed = true;
            }
        });
        setMaxTotalSize(tempMaxTotalSize);

        // Update files array
        setItemFiles(prev => {
            const newItemFiles = [...prev];
            newItemFiles[index] = existingFiles.concat(newFiles);
            return newItemFiles;
        });

        // Update file metadata in request state
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const newFileMetadata: FileMetadata[] = newFiles.map(file => ({
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type
        }));
        updatedRequest.itemsInfo[index].imagesError = atLeastOneFailed;
        updatedRequest.itemsInfo[index].imagesErrorText = (atLeastOneFailed ? `One or more files were not added because they exceed the total allowed size of ${ (maxAllowedSize / (1024 * 1024)).toFixed(2) } MB.` : "");
        updatedRequest.itemsInfo[index].fileMetadata = [
            ...(updatedRequest.itemsInfo[index].fileMetadata || []),
            ...newFileMetadata,
        ];
        setRequestInfo(updatedRequest);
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

        // Update file metadata in request state
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const existingMetadata = [...(updatedRequest.itemsInfo[itemIndex].fileMetadata || [])];
        existingMetadata.splice(fileIndex, 1);
        updatedRequest.itemsInfo[itemIndex].fileMetadata = existingMetadata;
        updatedRequest.itemsInfo[itemIndex].imagesError = false;
        updatedRequest.itemsInfo[itemIndex].imagesErrorText = "";
        setRequestInfo(updatedRequest);
    };

    const OnResetItem = (itemIndex: number) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        updatedRequest.itemsInfo[itemIndex] = { ...emptyItem };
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

    const onReferenceItemBlur = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>, itemIndex: number) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[itemIndex];

        if(updatedItem.itemSearchReference != event.target.value) {
            updatedItem.itemSearchReference = event.target.value;
            setRequestInfo(updatedRequest);
        }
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
                    canProceed = false;
                } else {
                    updatedRequest.itemsInfo[index].typeError = false;
                    updatedRequest.itemsInfo[index].typeErrorText = '';

                    if (updatedRequest.itemsInfo[index].type == "other" && updatedRequest.itemsInfo[index].otherType == "") {
                        updatedRequest.itemsInfo[index].otherTypeError = true;
                        updatedRequest.itemsInfo[index].otherTypeErrorText = 'Please enter a category';
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].otherTypeError = false;
                        updatedRequest.itemsInfo[index].otherTypeErrorText = '';
                    }

                    //check for the other fields
                    if(updatedRequest.itemsInfo[index].metalType == "") {
                        updatedRequest.itemsInfo[index].metalTypeError = true;
                        updatedRequest.itemsInfo[index].metalTypeErrorText = 'Invalid metal type';
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].metalTypeError = false;
                        updatedRequest.itemsInfo[index].metalTypeErrorText = '';
                    }

                    //check for the ER center stone fields
                    if(updatedRequest.itemsInfo[index].type == "ER" && updatedRequest.itemsInfo[index].centerStoneShape == "") {
                        updatedRequest.itemsInfo[index].centerStoneShapeError = true;
                        updatedRequest.itemsInfo[index].centerStoneShapeErrorText = 'Please select a center stone shape';
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].centerStoneShapeError = false;
                        updatedRequest.itemsInfo[index].centerStoneShapeErrorText = '';
                    }

                    //check the item additional info
                    updatedRequest.itemsInfo[index].additionalInfo = updatedRequest.itemsInfo[index].additionalInfo.trim();
                    if(updatedRequest.itemsInfo[index].additionalInfo.length < 1) {
                        updatedRequest.itemsInfo[index].additionalInfoError = true;
                        updatedRequest.itemsInfo[index].additionalInfoErrorText = "Invalid Additional info";
                        canProceed = false;
                    } else {
                        updatedRequest.itemsInfo[index].additionalInfoError = false;
                        updatedRequest.itemsInfo[index].additionalInfoErrorText = "";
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
                setFragmentDisplayValues(["none", "none", "block"]);
                setProgress(progressValues[2]);
                setCurrentPage(3);
                let currentTimeLineItems = [...timelineItems];
                currentTimeLineItems[1].status = 'completed';
                currentTimeLineItems[2].status = 'active';
                setTimelineItems(currentTimeLineItems);
                setBackButtonDisabled(false);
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
        handleLoadingOpen();
        
        // Defer heavy operations until after the next paint cycle
        await new Promise(resolve => requestAnimationFrame(resolve));

        const fullInfoCopy = JSON.parse(JSON.stringify(RequestInformation));

        // Process each item to include file metadata
        fullInfoCopy.itemsInfo.forEach((item: ItemInfo, itemIndex: number) => {
            if(item.type == "other") {
                fullInfoCopy.itemsInfo[itemIndex].type = item.otherType;
                fullInfoCopy.itemsInfo[itemIndex].typeName = item.otherType;
            }
            // File metadata is already included in the item from our handlers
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
            const response = await axios.post(SOD_API_ENDPOINT + '/save-custom-request', requestPayload, {
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: token,
                }
            });

            if(response.data && response.data.affectedRows >= 0) {
                const uploadsPerItem: UploadGroupByItem[] = response.data.uploadUrlsByItem || [];
                const uploadResult = await uploadFilesUsingPresignedUrls(SOD_API_ENDPOINT, (token ? token : ''), B2B_USER_ID, response.data.parentRequestNumber, (SITE_ORIGIN ? SITE_ORIGIN : 'US'), uploadsPerItem, itemFiles, 'create');
                let failedUploadMessageFragment = "";
                if(uploadResult.failedUploads.length > 0) {
                    failedUploadMessageFragment = ` Some files failed to upload!`;
                }
                navigate(`/tracker?message=A New Custom Request has been submitted!${failedUploadMessageFragment}`);
            }
        } catch (error) {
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

    //#region reference Validation Region

    const onItemReferenceValidation = (itemIndex: number, isValidated: boolean, showInfo: boolean) => {
        const updatedRequest: RequestInfo = { ...RequestInformation };
        const updatedItems: ItemInfo[] = [...updatedRequest.itemsInfo];
        const updatedItem: ItemInfo = updatedItems[itemIndex];

        updatedItem.validItemReference = isValidated;
        updatedItem.itemReferenceErrorText = (isValidated ? "" : (showInfo ? "The item you’re looking for doesn’t exist." : ""));

        updatedItems[itemIndex] = updatedItem;
        updatedRequest.itemsInfo = updatedItems;

        setRequestInfo(updatedRequest);
    }

    //#endregion

    return (
        <>
            <Box sx={{background: `linear-gradient(95deg, ${theme.palette.secondary.light5}1A 25.4%, ${theme.palette.primary.light4}1A 68.96%, ${theme.palette.primary.light5}1A 122.07%)`, width: "100%", position: "relative"}}>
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
                            <Box boxSizing={"border-box"} width={{xs: "100%", md: "100%"}} padding={"0px 0px 0px 0px"} boxShadow={"0 0 20px 0 rgba(0, 0, 0, 0.20)"}
                                 margin={{xs: "0px 0px 40px 0px", md: "0px 20px 20px 0px"}}
                                 display={"flex"} flexDirection={"row"} justifyContent={"center"}
                                 bgcolor={theme.palette.quaternary.light11} borderRadius={"20px"}>
                                <GabrielTimeline progress={progress} items={timelineItems}></GabrielTimeline>
                                <Box display={"flex"} justifyContent={"center"} alignItems={"center"} marginRight={'40px'}>
                                    <HaloLogoBeta />
                                </Box>
                                
                            </Box>
                            <Box boxSizing={"border-box"} width={{xs: "100%", md: "100%"}}
                                 bgcolor={theme.palette.quaternary.light10} borderRadius={"30px"} padding={{xs: "20px", md: "40px"}}>

                                {
                                    //#region Contact Info Region
                                }

                                <Box width={"95%"} height={"100%"} bgcolor={theme.palette.quaternary.light11} borderRadius={"30px"} padding={{xs: "20px", md: "40px"}} display={fragmentDisplayValues[0]}>
                                    <Box width={{xs: "100%", md: "100%", xt: "100%"}}>
                                        <RequestStep>Step 1</RequestStep>
                                        <RequestTitle>Request Info</RequestTitle>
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
                                                <GabrielTags index={0} onAddTagEntered={handleOnAddTag} helperText={"Press Enter to add a tag."} placeholder={"Press Enter to add a tag."} label={"Tags"} tags={RequestInformation['tags']} onDelete={(requestIndex, tagIndex) => handleOnDeleteTag(requestIndex, tagIndex)}/>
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

                                        <RequestAddFieldsButton sx={{color: theme.palette.secondary.light5 , '&:hover': {color: theme.palette.secondary.light4},}} disabledbutton={false} onClick={OnAddNewContact}>+Add Another Contact</RequestAddFieldsButton>
                                    </Box>
                                </Box>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Request Items Region
                                }
                                <Box width={"100%"} height={"100%"} minHeight={"550px"} display={fragmentDisplayValues[1]}>
                                    <Box width={"100%"}>
                                        <RequestStep>Step 2</RequestStep>
                                        <RequestTitle>Item Selection</RequestTitle>
                                        {RequestInformation.itemsInfo.map((singleItem: ItemInfo, index: number) => (
                                            <Box width={{xs: "100%", md: "570px", xt: "615px"}}>
                                                <Box key={index} borderRadius={"10px"}
                                                     border={"solid 1px " + theme.palette.primary.light3} width={"100%"}
                                                     padding={{xs: "15px", sm: "30px"}} boxSizing={"border-box"}
                                                     sx={{margin: "0px 0px 40px 0px"}}>
                                                    <Grid container direction={"row"} justifyContent={"space-between"}>
                                                        <Grid
                                                            item><RequestContactFieldsTitle>Item {index + 1}</RequestContactFieldsTitle></Grid>
                                                        <Grid item>
                                                            <Grid container direction={"row"} margin={{xs: "5px 0px 0px 0px", md: "0"}}>
                                                                <Grid item borderRight={"solid 2px "+(singleItem.displayAllValues ? theme.palette.primary.light4 : theme.palette.primary.light4)} margin={"0px 15px 0px 0px"} padding={"0px 15px 0px 0px"}>
                                                                    <RequestAddFieldsButton disabledbutton={!singleItem.displayAllValues} onClick={() => OnResetItem(index)}>Reset All</RequestAddFieldsButton>
                                                                </Grid>
                                                                <Grid item>
                                                                    <RequestAddFieldsButton disabledbutton={(index > 0) ? false : (RequestInformation.itemsInfo.length <= 1)} onClick={() => OnRemoveItem(index, ((index > 0) ? false : !(RequestInformation.itemsInfo.length > 1)))} { ...(singleItem.displayAllValues ? { disabled : true } : {}) }>Remove</RequestAddFieldsButton>
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>
                                                    <GabrielSelectList name={"type"} isFullWidth formControlStylesProps={{margin: (singleItem.displayAllValues) ? "0px 0px 30px 0px" : "0px 0px 10px 0px"}} options={
                                                        itemTypes.map((attrType: AttrType, typeIndex: number) => (
                                                            <GabrielMenuItem key={typeIndex} value={attrType.lookupCode}>{attrType.lookupName}</GabrielMenuItem>
                                                        ))
                                                    } value={singleItem.type} label={"Type"} error={singleItem.typeError} helperText={singleItem.typeErrorText} onChange={(e: SelectChangeEvent<HTMLInputElement>) => OnSelectValueChange(e, index)}/>
                                                    <Box width={"100%"} display={(singleItem.displayAllValues) ? "block" : "none"}>
                                                        {singleItem.type == 'other' ?
                                                            (<GabrielTextField required={true} fullWidth value={singleItem.otherType} helperText={singleItem.otherTypeErrorText}
                                                                               label="Other Item Type" name={"otherType"} error={singleItem.otherTypeError}
                                                                               sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                            ) : ""}
                                                        <RequestFieldLabelTitle>Budget <span style={{fontWeight: 400}}>(Retail)</span></RequestFieldLabelTitle>
                                                        <GabrielTextAndSelect sx={{marginBottom: "30px"}} fullWidth={true} options={["USD","CAD"]} index={index} value={singleItem.budget} onChange={handleBudgetChange} label={'Price'}/>
                                                        <RequestFieldLabelTitle>Item Description</RequestFieldLabelTitle>
                                                        <GabrielTextField name={"size"} fullWidth label="Size" value={singleItem.size}
                                                                          sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                        <GabrielSelectList name={"metalType"} required={true} isFullWidth formControlStylesProps={{margin: "0px 0px 30px 0px"}} options={
                                                            metalTypes.map((attrType: AttrType, typeIndex: number) => (
                                                                <GabrielMenuItem key={typeIndex} value={attrType.lookupCode}>{attrType.lookupName}</GabrielMenuItem>
                                                            ))
                                                        } value={singleItem.metalType} label={"Metal Type *"} error={singleItem.metalTypeError} helperText={singleItem.metalTypeErrorText} onChange={(e: SelectChangeEvent<HTMLInputElement>) => OnSelectValueChange(e, index)}/>
                                                        <RequestFieldLabelTitle>Stone Description</RequestFieldLabelTitle>
                                                        <GabrielSelectList required={true} sx={{display: (singleItem.displayCenterStoneFields? 'block' : 'none')}} name={"centerStoneShape"} isFullWidth formControlStylesProps={{margin: "0px 0px 30px 0px", display: (singleItem.displayCenterStoneFields? 'block' : 'none')}} options={
                                                            stoneShapes.map((attrType: AttrType, typeIndex: number) => (
                                                                <GabrielMenuItem key={typeIndex} value={attrType.lookupCode}>{attrType.lookupName}</GabrielMenuItem>
                                                            ))
                                                        } value={singleItem.centerStoneShape} error={singleItem.centerStoneShapeError} helperText={singleItem.centerStoneShapeErrorText} label={"Center Stone Shape *"} onChange={(e: SelectChangeEvent<HTMLInputElement>) => OnSelectValueChange(e, index)}/>
                                                        <GabrielTextField fullWidth value={singleItem.centerStoneDesc}
                                                                          label="Center Stone Dimension & Description" multiline name={"centerStoneDesc"}
                                                                          rows={4} sx={{margin: "0px 0px 30px 0px", display: (singleItem.displayCenterStoneFields? 'block' : 'none')}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                        <GabrielTextField fullWidth value={singleItem.sideStone}
                                                                          label={(singleItem.displayCenterStoneFields ? "Side Stone / Other Stone Dimension & Description" : "Stone Dimension & Description")} name={"sideStone"}
                                                                          multiline rows={4} sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                        <RequestFieldLabelTitle>Item Reference</RequestFieldLabelTitle>
                                                        <GabrielTextField fullWidth value={singleItem.itemReference} helperText={singleItem.itemReferenceErrorText}
                                                                          label="Gabriel Reference Style Number" name={"itemReference"} onBlurEvent={(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => onReferenceItemBlur(e, index)}
                                                                          sx={{margin: "0px 0px 30px 0px"}} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                        <ReferenceItemCard index={index} OnItemReferenceValidated={onItemReferenceValidation} itemNumber={singleItem.itemSearchReference} token={token ? token : ''} SOD_API_ENDPOINT={SOD_API_ENDPOINT}/>
                                                        <GabrielFilesDropZone files={getItemFiles(index)} onDrop={(acceptedFiles) => handleUpdateItemImages(index, acceptedFiles)} index={index} onDelete={(itemIndex, fileIndex) => handleItemImagesDelete(itemIndex, fileIndex)} ></GabrielFilesDropZone>
                                                        {singleItem.imagesError ? (
                                                            <FormErrorText>{singleItem.imagesErrorText}</FormErrorText>
                                                        ) : ('') }
                                                        <RequestFieldLabelTitle sx={{margin: "15px 0px 20px 0px"}}>Additional Details</RequestFieldLabelTitle>
                                                        <GabrielTextField required={true} fullWidth value={singleItem.additionalInfo} name={"additionalInfo"} error={singleItem.additionalInfoError} helperText={singleItem.additionalInfoErrorText}
                                                                          label="Additional Instructions" multiline rows={4} onChange={(e: React.ChangeEvent<HTMLInputElement>) => OnItemInfoChange(e, index)}/>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        ))}
                                        <RequestAddFieldsButton disabledbutton={false} onClick={OnAddNewItem}>+Add Another Item</RequestAddFieldsButton>
                                    </Box>
                                </Box>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Summary Tab Content Region
                                }

                                <Box width={"100%"} height={"100%"} display={fragmentDisplayValues[2]}>
                                    <RequestStep>Step 3</RequestStep>
                                    <RequestTitle>Review and confirm the request details</RequestTitle>
                                    <Box display={"flex"} flexWrap={"wrap"} boxSizing={"border-box"} alignItems={"stretch"}>
                                        <Box width={{xs: "100%", md: "570px", lg: "470px"}} borderRadius={"10px"} border={"solid 1px "+theme.palette.primary.light3} padding={{xs: "15px", sm: "30px"}} margin={{xs: '0px 0px 0px 0px', lg: '0px 20px 0px 0px'}} boxSizing={"border-box"}>
                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                <Grid item><RequestContactFieldsTitle sx={{margin: "0px 0px 20px 0px"}}>Request Info</RequestContactFieldsTitle></Grid>
                                                <Grid item><RequestAddFieldsButton disabledbutton={false} onClick={() => onGoToPageClick(1)}>Edit</RequestAddFieldsButton></Grid>
                                            </Grid>
                                            <SummaryValueColumnsWrapper>
                                                <SummaryValueFirstColumn width={{xs: "100%", sm: "40%"}} marginBottom={{xs: "15px", sm: "0px"}}>
                                                    <SummaryFieldTitle>Account Number</SummaryFieldTitle>
                                                    <SummaryFieldValue padding={"0px 10px 0px 0px"}>{RequestInformation.accountNumber}{userCompany ? ` - ${userCompany}` : ''}</SummaryFieldValue>
                                                </SummaryValueFirstColumn>
                                                <SummaryValueSecondColumn width={{xs: "100%", sm: "60%"}}>
                                                    <SummaryFieldTitle>Reference Number / PO Number</SummaryFieldTitle>
                                                    <SummaryFieldValue>{RequestInformation.referenceNumber}</SummaryFieldValue>
                                                </SummaryValueSecondColumn>
                                            </SummaryValueColumnsWrapper>
                                            <SummaryValueItemInfoColumn sx={{width: "100%", paddingRight: "0px"}}>
                                                <SummaryFieldTitle>Tags</SummaryFieldTitle>
                                                <Box display={"flex"} width={"100%"} flexWrap={"wrap"} margin={"6px 0px 20px 0px"}>
                                                    {RequestInformation.tags && RequestInformation.tags.length > 0 ? (
                                                        RequestInformation.tags.map((tag: string, tagIndex: number) => (
                                                            <Box key={tagIndex} bgcolor={theme.palette.primary.light4} borderRadius={"16px"} display={"flex"} alignItems={"center"} padding={"4px 12px 4px 12px"} margin={"0px 10px 10px 0px"}>
                                                                <Typography color={theme.palette.primary.light1} fontFamily={"Nunito Sans"} fontWeight={600} fontSize={"14px"} lineHeight={"18px"} overflow={"hidden"} maxWidth={"100%"} sx={{wordBreak: "break-all"}}>{tag}</Typography>
                                                            </Box>
                                                        ))
                                                    ) : (<SummaryFieldValue>-</SummaryFieldValue>)}
                                                </Box>
                                            </SummaryValueItemInfoColumn>
                                            <SummaryFieldSectionTitle sx={{margin: "0px 0px 20px 0px"}}>Contacts</SummaryFieldSectionTitle>
                                            {RequestInformation.contactsInfo.map((contact: ContactInfo, index: number) => (
                                                <SummaryContactWrapper key={index}>
                                                    <Typography color={theme.palette.primary.main} fontSize={"16px"} fontFamily={"Nunito Sans"} fontWeight={"600"} lineHeight={"24px"} margin={"0px 0px 15px 0px"}>Contact {index + 1}</Typography>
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
                                        <Box width={{xs: "100%", md: "570px", lg: "calc(100% - 490px)"}} margin={{xs: '40px 0px 0px 0px', lg: '0px 0px 0px 0px'}} borderRadius={"10px"} border={"solid 1px "+theme.palette.primary.light3} padding={{xs: "15px", sm: "30px"}} boxSizing={"border-box"}>
                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                <Grid item><RequestContactFieldsTitle sx={{marginBottom: "0px"}}>Items</RequestContactFieldsTitle></Grid>
                                                <Grid item><RequestAddFieldsButton disabledbutton={false} onClick={() => onBackClick()}>Edit</RequestAddFieldsButton></Grid>
                                            </Grid>
                                            {RequestInformation.itemsInfo.map((singleItem: ItemInfo, index: number) => (
                                                <Box key={index} width={"100%"} sx={{margin: "30px 0px 0px 0px"}}>
                                                    <Typography color={theme.palette.tertiary.main} fontSize={"16px"} fontFamily={"Nunito Sans"} fontWeight={"700"} lineHeight={"24px"} margin={"0px 0px 15px 0px"}>Item {index + 1}</Typography>
                                                    <SummaryValueItemInfoColumn>
                                                        <SummaryFieldTitle>Type</SummaryFieldTitle>
                                                        <SummaryFieldValue>{singleItem.typeName}{singleItem.type == "other" ? ` - ${singleItem.otherType}` : ""}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryValueItemInfoColumn>
                                                        <SummaryFieldTitle>Budget (Retail)</SummaryFieldTitle>
                                                        <SummaryFieldValue>{(singleItem.budget ? singleItem.budget : 'N/A')}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Item Description</SummaryItemInfoSectionTitle>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn>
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
                                                    <SummaryValueItemInfoColumn sx={{marginBottom: "20px", display: (singleItem.displayCenterStoneFields ? 'block' : 'none')}}>
                                                        <SummaryFieldTitle>Center Stone Shape</SummaryFieldTitle>
                                                        <SummaryFieldValue>{(singleItem.centerStoneShapeName ? singleItem.centerStoneShapeName : '-')}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "50%"}} sx={{display: (singleItem.displayCenterStoneFields ? 'block' : 'none')}} marginBottom={{xs: "15px", sm: "0px"}}>
                                                            <SummaryFieldTitle>Center Stone Dimension & Description</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.centerStoneDesc ? singleItem.centerStoneDesc : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: (singleItem.displayCenterStoneFields ? "50%" : "100%")}}>
                                                            <SummaryFieldTitle>{(singleItem.displayCenterStoneFields ? "Side Stone / Other Stone Dimension & Description" : "Stone Dimension & Description")}</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.sideStone ? singleItem.sideStone : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Item References</SummaryItemInfoSectionTitle>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Gabriel Reference Style Number</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.itemReference ? singleItem.itemReference : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Reference images</SummaryFieldTitle>
                                                            <SummaryFieldValue>
                                                                {getItemFiles(index).length > 0 ?
                                                                    (getItemFiles(index).map((file : File, fileIndex : number) => (
                                                                        <span key={fileIndex}>{(fileIndex > 0) ? ', ' : ''}{file.name}</span>
                                                                    ))) : 'None' }
                                                            </SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoColumn sx={{width: "100%", paddingRight: "0px", marginTop:"30px"}}>
                                                        <SummaryFieldTitle>Additional Information</SummaryFieldTitle>
                                                        <SummaryFieldValue>{(singleItem.additionalInfo ? singleItem.additionalInfo : '-')}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                </Box>
                                            ))}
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
                                <SecondaryButton disabled={backButtonDisabled} onClick={onBackClick} buttonsize={"medium"} sx={{
                                    display: (backButtonDisabled ? "none" : "block"),
                                    [theme.breakpoints.up('sm')]: {
                                        display: "none",
                                    },}}>Back</SecondaryButton>
                                {/* Mobile Only */}
                            </Grid>
                            <Grid item sx={{[theme.breakpoints.down('sm')]: {
                                    width: "calc(50% - 7px)",
                                },}}>
                                <Grid container>
                                    <Grid item margin={"0px 15px 0px 0px"}>
                                        <SecondaryButton disabled={backButtonDisabled} onClick={onBackClick} buttonsize={"medium"} sx={{
                                            display: (backButtonDisabled ? "none" : "block"),
                                            [theme.breakpoints.down('sm')]: {
                                                display: "none",
                                            },}}>Back</SecondaryButton>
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
                                        <PrimaryButton disabled={!(currentPage >= 3 && canCreateRequest) || openLoading} onClick={onSubmitClick} buttonsize={"medium"} sx={{display: (currentPage >= 3) ? "block" : "none"}} >Submit</PrimaryButton>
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

            <Dialog
                open={openCancelDialog}
                keepMounted
                onClose={handleCancelRequest}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}
            >
                <DialogContent sx={{padding: "40px 30px 0px 30px !important"}}>
                    <Typography fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Nunito'} maxWidth={"570px"} textAlign={"center"}>
                        Are you sure you want to cancel the new custom request? All the progress will be lost.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{padding: "30px", justifyContent: 'center'}}>
                    <QuaternaryButton buttonsize={'medium'} href={APP_BASE_PATH + "/tracker"}>Yes</QuaternaryButton>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleContinueComment}>No</PrimaryButton>

                </DialogActions>
            </Dialog>

            <Modal open={openLoading} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
                <Box width={'100%'} height={'100%'} display={"flex"} alignItems={'center'} justifyContent={'center'}>
                    <CircularProgress sx={{color: theme.palette.tertiary.main}} size={'60px'}/>
                </Box>
            </Modal>

            {
                //#endregion
            }

        </>
    );
}

export default CreatePage;
