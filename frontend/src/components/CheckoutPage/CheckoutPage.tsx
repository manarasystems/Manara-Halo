import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import {APP_BASE_PATH} from "../../constants/appConstants.tsx";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box, CircularProgress,
    Container, Dialog, DialogActions, DialogContent, Grid, Modal,
    SelectChangeEvent, Typography, useMediaQuery, useTheme,
} from "@mui/material";
import {useLocation} from "react-router-dom";
import {
    AddressSubtitle,
    AddressText,
    BillingAddressInfoBox,
    BillingAddressInfoBoxWrapper,
    ContentInnerRoundedBox,
    ContentRoundedBox,
    DisclaimerText,
    DisclaimerTextSemiBoldSpan,
    InputSubtitle,
    InputTitle,
    ItemContentInnerRoundedBox, ItemTextInfo,
    PriceDetailsWrapper,
    PriceTags, PriceTagsTitle,
    PriceText,
    PriceWrapper,
    TinyExpandText
} from "./CheckoutPageComponents.tsx";
import React, {useEffect, useState} from "react";
import {PrimaryButton, PrimaryLink, QuaternaryButton, TertiaryButton} from "../GabrielComponents/GabrielComponents.tsx";
import axios from "axios";
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import GabrielSnackbar from "../GabrielComponents/GabrielSnackbar.tsx";
import GabrielTextField from "../GabrielComponents/FormFields/GabrielTextField.tsx";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import {
    checkIfCanadianPriceExist,
    formatNumberWithThousandSeparators,
    transformDate
} from "../../utilities/utilities.tsx";
import FilesViewerDrawerContent from "../DetailsPage/FilesViewerDrawerContent.tsx";
import GabrielDrawer from "../GabrielComponents/GabrielDrawer.tsx";
import {useNavigate} from 'react-router-dom';
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {useGlobalContext} from "../../services/AppContext.tsx";

function CheckoutPage({token} : {token: string | null}) {
    const theme = useTheme();
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const navigate = useNavigate();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));

    const { search } = useLocation();
    const params = new URLSearchParams(search);
    const selectedItemsString = params.get('items');
    const alertMessage = params.get('message');
    const selectedItemsStringArray: string[] = selectedItemsString ? selectedItemsString.split(",").map(value => value
        .replace(' ', '')
        .replace(',', '').trim())
        .filter(value => value !== '') : [];
    const selectedRequestString = params.get('request');

    useEffect(() => {
        if (token) {
            fetchRequestItems(B2B_USER_ID, (selectedRequestString ? selectedRequestString : ''));
            fetchAddresses(B2B_USER_ID, (selectedRequestString ? selectedRequestString : ''));
            fetchUserPermissions(B2B_USER_ID);
            fetchRequestDetails(B2B_USER_ID, (selectedRequestString ? selectedRequestString : ''));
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
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };
    //#endregion

    //#region Request Details Region

    const [requestDetails, setRequestDetails] = useState<any>({});
    const [requestRetailerInfo, setRequestRetailerInfo] = useState<any>({});
    const [requestParentInfo, setRequestParentInfo] = useState<any>({});
    // const [requestStatusDetails, setRequestStatusDetails] = useState<any>({});

    const fetchRequestDetails = async (userID: number, requestNumber: string) => {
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
                    // setRequestStatusDetails((responseObject.requestParentStatus.length > 0 ? responseObject.requestParentStatus[0] : {}));
                    setRequestRetailerInfo((responseObject.requestRetailer.length > 0 ? responseObject.requestRetailer[0] : {}));
                    setRequestParentInfo((responseObject.requestParentInfo.length > 0 ? responseObject.requestParentInfo[0] : {}));
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Shipping Addresses Region

    const [addresses, setAddresses] = useState<any>([]);
    const [prettyAddresses, setPrettyAddresses] = useState<string[]>([]);

    const fetchAddresses = async (userID: number, requestNumber: string) => {
        axios.get(SOD_API_ENDPOINT+'/get-retailer-addresses', {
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
                if(responseObject && responseObject.length > 0) {
                    const tempAddresses: string[] = [];
                    responseObject.forEach((address: any, _: number) => {
                        tempAddresses.push(`${(address.Code && address.Code != 'MAIN CARD') ? `#${address.Code}; ` : ""}${address.CountryRegionCode ? address.CountryRegionCode : ""}${address.City ? ` - ${address.City}` : ""}${address.State ? ` - ${address.State}` : ""}${address.Address ? ` - ${address.Address}` : ""}${address.SecondAddress ? ` - ${address.SecondAddress}` : ""}`);
                    });
                    setAddresses(responseObject);
                    setPrettyAddresses(tempAddresses);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
                handleLoadingClose();
            });
    };

    const [selectedShippingAddressOption, setSelectedShippingAddressOption] = useState<number>(0);

    const onShippingAddressChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        setSelectedShippingAddressOption(value);
    }

    //#endregion

    //#region Permissions Region
    const [canViewPricingFiles, setCanViewPricingFiles] = useState<boolean>(false);
    const [canViewWholeSalePrice, setCanViewWholeSalePrice] = useState<boolean>(false);

    const fetchUserPermissions = async (userID: number) => {
        axios.get(SOD_API_ENDPOINT+'/get-user-permissions', {
            params: {
                userId: userID,
                permissions: [
                    {group: 'sod_admin', name: 'view_pricing_file'},
                    {group: 'sod', name: 'view_wholesale_price'},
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
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    //#endregion

    //#region Items Region

    // Fetch the request Items
    const [requestParts, setRequestParts] = useState<any>([]);
    const [labGrownItemsCount, setLabGrownItemsCount] = useState<number>(0);
    const [requestCurrency, setRequestCurrency] = useState<string>('USD');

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
                if(responseObject && responseObject.length > 0) {
                    let tempRequestCurrency = 'USD';
                    let tempLabGrownItems = 0;
                    const parts = responseObject.map((part: any) => {
                        if (Array.isArray(part.items) && part.items.length > 0) {
                            part.items = part.items.filter((item: any) => {
                                if (selectedItemsStringArray.includes(item.Id)) {
                                    item.cartQuantity = 1;
                                    item.manufacturingNotes = '';
                                    if(checkIfCanadianPriceExist(item.Canadian_Price)) {
                                        item.Canadian_Price = parseInt(String(parseFloat(item.Canadian_Price)));
                                        item.CanadianPriced = true;
                                        tempRequestCurrency = 'CAD';
                                    }
                                    if (item.realStoneNames && item.realStoneNames.includes('LABGROWN')) {
                                        tempLabGrownItems++;
                                    }
                                    return true;
                                }
                                return false;
                            });
                        }
                        return part;
                    }).filter((part: any) => part.items.length > 0);
                    setRequestCurrency(tempRequestCurrency);
                    setLabGrownItemsCount(tempLabGrownItems);
                    setRequestParts(parts);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    const handleItemQuantityChanged = (key: number, index: number, isSubtracting: boolean) => {
        let tempParts:any = [...requestParts];
        const versionIndex = tempParts.findIndex((entry: any) => entry.key == key);
        let tempQuantity = parseInt(tempParts[versionIndex].items[index].cartQuantity);
        if(isSubtracting && tempQuantity > 1) {
            tempQuantity--;
        }
        if( !isSubtracting && tempQuantity < 10) {
            tempQuantity++;
        }
        tempParts[versionIndex].items[index].cartQuantity = tempQuantity;
        setRequestParts(tempParts);
    }

    //#endregion

    //#region Price Calculation Region

    const[retailPriceTotal, setRetailPriceTotal] = useState<number>(0);
    const[wholePriceTotal, setWholePriceTotal] = useState<number>(0);
    const[quantityTotal, setQuantityTotal] = useState<number>(0);

    useEffect(() => {
        if (requestParts) {
            let tempQuantityTotal = 0;
            let tempRetailTotal = 0;
            let tempWholesaleTotal = 0;
            requestParts.forEach((part: any) => {
                if(Array.isArray(part.items)) {
                    part.items.forEach((item: any, _: number) => {
                        if (selectedItemsStringArray.includes(item.Id)) {
                            tempQuantityTotal += parseInt(item.cartQuantity);
                            tempRetailTotal += ( parseInt(item.cartQuantity) * (item.CanadianPriced ? parseInt(item.Retail_CAD_Price) : parseInt(item.Retail_USA_Price)));
                            tempWholesaleTotal += (parseInt(item.cartQuantity) * (canViewWholeSalePrice ? (item.CanadianPriced ? parseInt(item.Canadian_Price) : parseInt(item.Wholesale_Price)) : 0));
                        }
                    });
                }
            });
            setQuantityTotal(tempQuantityTotal);
            setRetailPriceTotal(tempRetailTotal);
            setWholePriceTotal(tempWholesaleTotal);
        }
    }, [requestParts, requestRetailerInfo, canViewWholeSalePrice]);

    //#endregion

    //#region Files Drawer Region

    const [mountedItemCADNumber, setMountedItemCADNumber] = useState<string>('');
    const [mountedVersion, setMountedVersion] = useState<number>(0);
    const [filesDrawerOpen, setFilesDrawerOpen] = useState<boolean>(false);

    const toggleFilesDrawer = (isOpen: boolean, cadNumber: string = '', version: string = '') => {
        if(isOpen) {
            setMountedItemCADNumber(cadNumber ? cadNumber : '');
            setMountedVersion(version ? parseInt(version, 10) : 1);
        }
        setFilesDrawerOpen(isOpen);
    }
    //#endregion

    //#region Email Region
    const [emailInputText, setEmailInputText] = useState<string>('');

    const handleEmailInputChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setEmailInputText(value);
    }
    //#endregion

    //#region Submit Order Region

    const [submitButtonDisabled, setSubmitButtonDisabled] = useState<boolean>(false);
    const [sentEmailsAddresses, setSentEmailsAddresses] = useState<string>('');

    const handleSubmitRequest = () => {
        setOpenLabGrownDialog(false);
        const items: any = [];
        requestParts.forEach((part: any) => {
            part.items.forEach((item: any) => {
                items.push({key: part.key, id: item.Id, designNo: item.DesignNo, quantity: item.cartQuantity, manufacturingNotes: item.manufacturingNotes});
            })
        });

        submitRequest( (isGabrielStaff ? requestParentInfo.customerCode : requestRetailerInfo.retCode), (selectedRequestString ? selectedRequestString : ''), /*commentInputText*/ '', emailInputText, items, selectedShippingAddressOption, requestDetails.customerPo);
    }

    const submitRequest = async (retailerCode: string, sodRequestNumber: string, commentText: string, emails: string, items: any, shippingAddressIndex: number, customerPOReferenceNumber: string) => {
        handleLoadingOpen();
        axios.post(SOD_API_ENDPOINT+'/place-order', {
            params: {
                userId: B2B_USER_ID,
                retailerCode: retailerCode,
                requestNumber: sodRequestNumber,
                comment: commentText,
                ccEmails: emails,
                items: items,
                shippingAddress: shippingAddressIndex,
                customerPOReferenceNumber: customerPOReferenceNumber,
                siteOrigin: SITE_ORIGIN
            }
        }, {
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(response.data && response.data.status && response.data.status == 'success') {
                    setSentEmailsAddresses(response.data.confirmationEmails);
                    handleClickOpenSuccessDialog();
                } else if(response.data && response.data.bannedStatus){
                    setFailDialogText(`We regret to inform you that your account is currently ${response.data.bannedStatus.status.pretty ? response.data.bannedStatus.status.pretty : "unable to place custom orders"}. Please reach out to our Account Receivables team at 212-519-1400!`);
                    handleClickOpenFailDialog();
                } else {
                    setFailDialogText(`Unable to place this order. Please contact support for further assistance.`);
                    console.log(response);
                    handleClickOpenFailDialog();
                }
            })
            .catch(function (error) {
                handleClickOpenFailDialog();
                console.log(error);
            })
            .finally(function () {
                handleLoadingClose();
            });
    };

    //#endregion

    //#region Loader Region

    const [openLoading, setOpenLoading] = useState(true);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

    //#endregion

    //#region PO Change Region

    const [PONumberError, setPONumberError] = useState<boolean>(false);
    const [PONumberErrorText, setPONumberErrorText] = useState<string>('');

    const handlePOChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
        let tempRequestDetails:any = {...requestDetails};
        if (event.target.value.length < 3) {
            setPONumberError(true);
            setPONumberErrorText('Please enter at least 3 characters');
            setSubmitButtonDisabled(true);
        } else {
            setPONumberError(false);
            setPONumberErrorText('');
            setSubmitButtonDisabled(false);
        }
        tempRequestDetails.customerPo = event.target.value;
        setRequestDetails(tempRequestDetails);
    }

    //#endregion

    //#region Comment Region
    // This might be re-added later
    // const [commentInputText, setCommentInputText] = useState<string>('');
    // const handleCommentInputChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
    //     const value = event.target.value;
    //     if (value.length < 1000) {
    //         setCommentInputText(value);
    //     }
    // }
    //#endregion

    //#region Popup Message Region

    const [openPopupMessageFlag, setOpenPopupMessageFlag] = useState((alertMessage != null && alertMessage != ''));
    const [openPopupMessage, setOpenPopupMessage] = useState((alertMessage != null && alertMessage != '') ? alertMessage : '');
    const [openPopupMessageIcon, setOpenPopupMessageIcon] = useState<string>('none');

    const handlePopupMessageClose = () => {
        setOpenPopupMessageFlag(false);
        setOpenPopupMessage('');
        setOpenPopupMessageIcon('none');
    }

    //#endregion

    //#region Fail Order Region

    const [openFailDialog, setOpenFailDialog] = useState(false);
    const [failDialogText, setFailDialogText] = useState('Unable to place this order. Please contact support for further assistance.');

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

    //#region Lab Grown Disclaimer Region

    const [openLabGrownDialog, setOpenLabGrownDialog] = useState(false);

    const handleClickOpenLabGrownDialog = () => {
        setOpenLabGrownDialog(true);
    };

    const handleCloseLabGrownRequest = () => {
        setOpenLabGrownDialog(false);
    }

    //#endregion

    //#region Manufacturing Notes Region

    const handleManufacturingNotesInputChanged = (event: React.ChangeEvent<HTMLInputElement>, key: number, index: number) => {
        const value = event.target.value;
        let tempParts:any = [...requestParts];
        const versionIndex = tempParts.findIndex((entry: any) => entry.key == key);

        if (value.length < 250) {
            tempParts[versionIndex].items[index].manufacturingNotes = value;
            setRequestParts(tempParts);
        }
    }
    //#endregion

    //#region Success Disclaimer Region

    const [openSuccessDialog, setOpenSuccessDialog] = useState(false);

    const handleClickOpenSuccessDialog = () => {
        setOpenSuccessDialog(true);
    };

    const handleRedirectWithSuccess = () => {
        setOpenSuccessDialog(false);
        navigate(`/view/${selectedRequestString}?message=Your order has been submitted!`);
    }

    //#endregion

    return (
        <Box width={"100%"} padding={"1px 0px 1px 0px"}>
            <Box bgcolor={'none'} sx={{position: "relative", padding: "40px 0px 0px 0px", background: `linear-gradient(95deg, ${theme.palette.secondary.light5}1A 25.4%, ${theme.palette.primary.light4}1A 68.96%, ${theme.palette.primary.light5}1A 122.07%)`}}>
                <Container maxWidth={"xl"} sx={{marginBottom:"40px"}}>
                    <Box boxSizing={"border-box"} display={"flex"} flexWrap={"wrap"} flexDirection={"row"} alignItems={"start"} bgcolor={theme.palette.secondary.light10} padding={{xs: "30px 0px 30px 0px", sm: "40px 30px 30px 30px"}} borderRadius={"30px"}>
                        <Box width={"100%"} marginBottom={"52px"}>
                            <GabrielBreadcrumbs links={[{text: "Custom Tracker List", url: APP_BASE_PATH + "/tracker"}, {text: "Custom Jewelry Details", url: APP_BASE_PATH + `/view/${selectedRequestString}`}, {text: "Request Info", url: ""}]}
                                                title={`Checkout`} textColor={theme.palette.quaternary.main} />
                        </Box>

                        <Box boxSizing={"border-box"} width={"100%"} display={"flex"} flexWrap={"wrap"} flexDirection={"row"} rowGap={"30px"}>
                            {
                                //#region Items Region
                            }

                            <Box width={{xs: "100%", xl: "1060px"}} marginRight={{xs: "0px", xl: "30px"}}>

                                {
                                    //#region Main Info Region
                                }

                                <ContentRoundedBox margin={"0px 0px 0px 0px"} >
                                    <Box padding={{xs: "20px 20px 20px 20px", sm: "30px 30px 56px 30px"}} bgcolor={theme.palette.quaternary.light11} display={'flex'} flexDirection={"row"} flexWrap={"wrap"} 
                                    boxSizing={"border-box"} columnGap={"80px"} rowGap={"25px"} sx={{ borderRadius: "30px 30px 0px 0px !important"}}>
                                        <Box width={{xs: "460px", sm: "460px"}}>
                                            <InputTitle>Reference / PO number</InputTitle>
                                            <GabrielTextField required error={PONumberError} helperText={PONumberErrorText} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handlePOChanged(event)} value={requestDetails.customerPo} fullWidth={true}/>
                                        </Box>
                                        <Box width={{xs: "460px", sm: "460px"}}>
                                            <InputTitle>Request Creation Date</InputTitle>
                                            <GabrielTextField disabled={true} value={transformDate(requestDetails.createDate)} fullWidth={true}/>
                                        </Box>
                                    </Box>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Billing Address Region
                                }

                                <ContentRoundedBox margin={"0px 0px 0px 0px"}>
                                    <Box padding={{xs: "18px 20px 18px 20px", sm: "18px 30px 18px 30px"}} display={'flex'} flexDirection={"row"} bgcolor={theme.palette.quaternary.light11} flexWrap={"wrap"} boxSizing={"border-box"} justifyContent={"space-between"} margin={"0px 0px 0px 0px"}>
                                        <Box width={"100%"} boxSizing={"border-box"} display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"space-between"}>
                                            <Accordion sx={{border: "none", boxShadow: "none", width: "100%"}} disableGutters={true} defaultExpanded={true}>
                                                <AccordionSummary
                                                    expandIcon={<ExpandMoreIcon />}
                                                    sx={{padding: "0px"}}
                                                >
                                                    <InputTitle sx={{margin: "0px 0px 0px 0px"}}>Billing Address</InputTitle>
                                                </AccordionSummary>
                                                <AccordionDetails sx={{padding: "0px 0px 12px 0px"}}>
                                                    <Box display={"flex"} flexDirection={"column"} padding={"8px 0px 0px 0px"}>
                                                        <BillingAddressInfoBoxWrapper>
                                                            <BillingAddressInfoBox sx={{padding: "0px 0px 0px 0px"}}>
                                                                <AddressSubtitle >Account Number</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].CustomerNumber ? addresses[0].CustomerNumber : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox sx={{padding: "0px 0px 0px 0px"}}>
                                                                <AddressSubtitle>Company Name</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].Name ? addresses[0].Name : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                        </BillingAddressInfoBoxWrapper>
                                                        <InputTitle sx={{margin: "25px 0px 0px 0px"}}>Address Info</InputTitle>
                                                        <BillingAddressInfoBoxWrapper>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>Address 1</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].Address ? addresses[0].Address : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>Address 2</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].SecondAddress ? addresses[0].SecondAddress : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>City</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].City ? addresses[0].City : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>State</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].State ? addresses[0].State : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>Zip</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].PostCode ? addresses[0].PostCode : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>Country</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].CountryRegionCode ? addresses[0].CountryRegionCode : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>Phone</AddressSubtitle>
                                                                <AddressText>{addresses[0] && addresses[0].CustomerPhoneNumber ? addresses[0].CustomerPhoneNumber : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                            <BillingAddressInfoBox>
                                                                <AddressSubtitle>Email</AddressSubtitle>
                                                                <AddressText>{requestRetailerInfo.addAppointment ? requestRetailerInfo.addAppointment : '-'}</AddressText>
                                                            </BillingAddressInfoBox>
                                                        </BillingAddressInfoBoxWrapper>
                                                    </Box>
                                                </AccordionDetails>
                                            </Accordion>
                                        </Box>
                                        <ContentInnerRoundedBox sx={{marginTop: "13px"}}>
                                            <DisclaimerText>
                                                <b>Disclaimer:</b> Before proceeding further, carefully ensure that all the address and contact details provided are accurate, complete, and up-to-date.
                                            </DisclaimerText>
                                        </ContentInnerRoundedBox>
                                    </Box>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Shipping Address Region
                                }

                                <ContentRoundedBox margin={"0px 0px 0px 0px"}>
                                    <Box padding={{xs: "20px 20px 20px 20px", sm: "30px 30px 30px 30px"}} bgcolor={theme.palette.quaternary.light11} display={'flex'} flexDirection={"column"} flexWrap={"wrap"} boxSizing={"border-box"} margin={"0px 0px 0px 0px"}>
                                        <Box width={"100%"} boxSizing={"border-box"} display={"flex"} flexDirection={"column"} alignItems={"start"}>
                                            <InputTitle>Shipping Address</InputTitle>
                                            <GabrielSelectList isFullWidth={true} options={
                                                prettyAddresses.map((option: any, index: number) => (
                                                    <GabrielMenuItem key={index} value={index}>{option}</GabrielMenuItem>
                                                ))} onChange={onShippingAddressChanged} value={selectedShippingAddressOption}/>
                                        </Box>
                                    </Box>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                                {
                                    //#region Comment Region
                                }
                                {/* This might be added later */}
                                {/*{(isGabrielStaff) ? (*/}
                                {/*    <ContentRoundedBox margin={"0px 0px 30px 0px"}>*/}
                                {/*        <Box padding={{xs: "20px 20px 20px 20px", sm: "30px 30px 30px 30px"}} display={'flex'} flexDirection={"column"} flexWrap={"wrap"} boxSizing={"border-box"} margin={"0px 0px 30px 0px"}>*/}
                                {/*            <Box width={"100%"} boxSizing={"border-box"} display={"flex"} flexDirection={"column"} alignItems={"start"}>*/}
                                {/*                <Box display={"flex"} flexDirection={"row"} alignItems={"center"} sx={{margin:"0px 0px 18px 0px"}}>*/}
                                {/*                    <InputTitle sx={{margin:"0px 0px 0px 0px"}}>Comments</InputTitle>*/}
                                {/*                    <InputSubtitle sx={{fontWeight:"400px", margin:"0px 0px 0px 8px"}}>(Optional)</InputSubtitle>*/}
                                {/*                </Box>*/}
                                {/*                <GabrielTextField rows={4} value={commentInputText} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleCommentInputChanged(event)} fullWidth={true} multiline={true}/>*/}
                                {/*            </Box>*/}
                                {/*        </Box>*/}
                                {/*    </ContentRoundedBox>*/}
                                {/*) : ''}*/}

                                {
                                    //#endregion
                                }

                                {
                                    //#region Items Region
                                }

                                <ContentRoundedBox>
                                    <Box padding={{xs: "18px 20px 18px 20px", sm: "18px 30px 18px 30px"}} display={'flex'} flexDirection={"row"} flexWrap={"wrap"} boxSizing={"border-box"} 
                                        bgcolor={theme.palette.quaternary.light11} justifyContent={"space-between"} margin={"0px 0px 0px 0px"} borderRadius={"0px 0px 30px 30px"}>
                                        <Box width={"100%"} boxSizing={"border-box"} display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"space-between"} >
                                            <Accordion sx={{border: "none", boxShadow: "none", width: "100%"}} disableGutters={true} defaultExpanded={true}>
                                                <AccordionSummary
                                                    expandIcon={<ExpandMoreIcon />}
                                                    sx={{padding: "0px"}}
                                                >
                                                    <Box display={"flex"} flexDirection={"row"} alignItems={"center"} sx={{margin:"0px 0px 0px 0px"}}>
                                                        <InputTitle sx={{margin:"0px 0px 0px 0px"}}>Items Ordered</InputTitle>
                                                        <InputSubtitle sx={{fontWeight:"400px", margin:"0px 0px 0px 8px"}}>({quantityTotal})</InputSubtitle>
                                                    </Box>
                                                </AccordionSummary>
                                                <AccordionDetails sx={{padding: "0px 0px 12px 0px"}}>
                                                    <Box display={"flex"} flexDirection={"column"} padding={"30px 0px 0px 0px"} margin={"18px 0px 0px 0px"}  boxSizing={"border-box"}>
                                                        {(requestParts.length > 0) ? (
                                                            <>
                                                                {requestParts.map((requestPart: any) =>(
                                                                    <>
                                                                        {requestPart.items.map((requestItem: any, itemIndex: number) => (
                                                                            selectedItemsStringArray.includes(requestItem.Id) ? (
                                                                            <Box key={itemIndex} width={"100%"} borderRadius={"15px"} border={"solid 1px " + theme.palette.quaternary.light9} padding={"22px 20px 22px 20px"} display={"flex"} flexWrap={"wrap"} alignContent={"start"} boxSizing={"border-box"} margin={"0px 0px 15px 0px"}>
                                                                                <Box width={"100%"} display={"flex"} flexWrap={"wrap"} justifyContent={"space-between"} padding={"0px 0px 5px 0px"} rowGap={"10px"}>
                                                                                    <Box display={"flex"} flexWrap={"wrap"} alignContent={"top"} columnGap={"8px"} rowGap={"10px"}>
                                                                                        <TinyExpandText sx={{color: theme.palette.primary.main, fontWeight:"700", margin:"0px 0px 0px 0px"}}>Design Number: {requestItem.DesignNo} {(requestItem.requestVersion && requestItem.requestVersion != '0') ? `Version ${requestItem.requestVersion}` : 'Initial Version'}</TinyExpandText>
                                                                                    </Box>
                                                                                    <PrimaryLink disabled={false} onClick={() => toggleFilesDrawer(true, requestItem.CAD_Design_No, requestPart.key)}>VIEW CAD</PrimaryLink>
                                                                                </Box>
                                                                                <DisclaimerText padding={"0px 0px 20px 0px"} sx={{color: theme.palette.warning.urbanSophisticated, fontWeight:"600", lineHeight: "18px"}}>Last Update Date: {requestItem.lastUpdatedDate}</DisclaimerText>
                                                                                <Box display={"flex"} boxSizing={"border-box"} flexWrap={"wrap"} alignItems={"stretch"} columnGap={"16px"} rowGap={"25px"}>
                                                                                    <Box display={"flex"} boxSizing={"border-box"} flexWrap={"wrap"} alignItems={"stretch"} columnGap={"10px"} rowGap={{xs: "10px", ml:"15px"}} width={{xs: "100%"}}>
                                                                                        <ItemContentInnerRoundedBox sx={{flexWrap: "wrap", overflowY: "auto", maxHeight: "90px"}} width={{xs: "100%", ml:"41%"}}  height={"90px"}>
                                                                                            <Box width={"100%"}><DisclaimerText sx={{fontWeight:"600"}}>Item information</DisclaimerText></Box>
                                                                                            <Box display={"flex"} flexDirection={"row"} alignItems={"flex-start"}>
                                                                                                <Box boxSizing={"border-box"} display={"flex"} flexDirection={"row"} columnGap={"30px"} flexWrap={"wrap"} padding={"4px 0px 0px 0px"} width={{xs: "100%"}}>
                                                                                                    <ItemTextInfo minWidth={{xs: "auto", ml:"160px"}}><DisclaimerTextSemiBoldSpan variant={"body2"}>Size:</DisclaimerTextSemiBoldSpan> {requestItem.Size_D}</ItemTextInfo>
                                                                                                    <ItemTextInfo minWidth={{xs: "auto", ml:"160px"}}><DisclaimerTextSemiBoldSpan variant={"body2"}>Item Type:</DisclaimerTextSemiBoldSpan> {requestItem.realCategoryName}</ItemTextInfo>
                                                                                                </Box>
                                                                                                <Box boxSizing={"border-box"} display={"flex"} flexDirection={"column"} flexWrap={"wrap"} padding={"4px 0px 0px 0px"} width={{xs: "100%"}}>
                                                                                                    <ItemTextInfo minWidth={{xs: "auto", ml:"160px"}}><DisclaimerTextSemiBoldSpan variant={"body2"}>Metal:</DisclaimerTextSemiBoldSpan> {requestItem.realMetalName}</ItemTextInfo>
                                                                                                    <ItemTextInfo><DisclaimerTextSemiBoldSpan variant={"body2"}>Stone Type:</DisclaimerTextSemiBoldSpan> {(requestItem.realStoneNames != null && requestItem.realStoneNames != '' && requestItem.realStoneNames != ' ') ? requestItem.realStoneNames.toLowerCase() : '-'}</ItemTextInfo>
                                                                                                </Box>
                                                                                            </Box>
                                                                                        </ItemContentInnerRoundedBox>
                                                                                        <ItemContentInnerRoundedBox width={{xs: "100%", ml:"41%"}} height={"90px"} sx={{
                                                                                            padding: "20px 15px 15px 15px",
                                                                                            flexDirection: "row",
                                                                                            [theme.breakpoints.down('ml')]: {
                                                                                                flexDirection: "column"
                                                                                            },}} rowGap={"10px"}>
                                                                                            <Box  display={"flex"} flexDirection={"column"} alignItems={"flex-start"} >
                                                                                                <Box>
                                                                                                    <DisclaimerText sx={{fontWeight:"600"}}>Price information</DisclaimerText>
                                                                                                </Box>
                                                                                                <Box boxSizing={"border-box"} display={"flex"} flexDirection={{xs: "row", ml:"column"}} flexWrap={"wrap"} columnGap={"40px"}>
                                                                                                    <PriceDetailsWrapper>
                                                                                                        <PriceTagsTitle sx={{textAlign: "right"}}>Retail Price</PriceTagsTitle>
                                                                                                        <PriceTags>{requestItem.CanadianPriced ? 'CAD ' : '$'}{(requestItem.CanadianPriced ? formatNumberWithThousandSeparators(requestItem.Retail_CAD_Price) : formatNumberWithThousandSeparators(requestItem.Retail_USA_Price))}</PriceTags>
                                                                                                    </PriceDetailsWrapper>
                                                                                                    {canViewWholeSalePrice ? (
                                                                                                        <PriceDetailsWrapper>
                                                                                                            <PriceTagsTitle sx={{textAlign: "right"}}>Wholesale Price</PriceTagsTitle>
                                                                                                            <PriceTags>{requestItem.CanadianPriced ? 'CAD ' : '$'}{(requestItem.CanadianPriced ? formatNumberWithThousandSeparators(requestItem.Canadian_Price) : formatNumberWithThousandSeparators(requestItem.Wholesale_Price))}</PriceTags>
                                                                                                        </PriceDetailsWrapper>) : ''}
                                                                                                </Box>
                                                                                            </Box>
                                                                                            <Box width={"50%"} boxSizing={"border-box"} display={"flex"} flexDirection={"column"} flexWrap={"wrap"} padding={"0px 0px 0px 0px"}>
                                                                                                <Box><DisclaimerText sx={{fontWeight:"700"}}>Design team remark</DisclaimerText></Box>
                                                                                                <Box maxHeight={"40px"}  boxSizing={"border-box"} display={"flex"} flexDirection={"column"} flexWrap={"wrap"} padding={"4px 0px 0px 0px"} overflow={"auto"}>
                                                                                                    <ItemTextInfo padding={"0px 0px 4px 0px"}>{(requestItem.Remark != null && requestItem.Remark != '' && requestItem.Remark != ' ') ? requestItem.Remark : '-'}</ItemTextInfo>
                                                                                                </Box>
                                                                                            </Box>
                                                                                        </ItemContentInnerRoundedBox>
                                                                                        <ItemContentInnerRoundedBox width={{xs: "100%", ml:"15%"}} height={"90px"} sx={{backgroundColor: theme.palette.quaternary.light11}}>
                                                                                        <Box display={"flex"} flexDirection={"column"} alignItems={"center"} justifyContent={"center"}>
                                                                                                <Box>
                                                                                                    <DisclaimerText sx={{fontWeight:"600"}}>Quantity</DisclaimerText>
                                                                                                </Box>
                                                                                                <Box display={"flex"}>
                                                                                                    <Box display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"center"} borderRadius={"50px"}
                                                                                                         border={"solid 1px " + theme.palette.quaternary.light8} padding={"11px 11px 11px 11px"} bgcolor={theme.palette.quaternary.light10}>
                                                                                                        <RemoveIcon sx={{fontSize: '16px', cursor:'pointer', marginRight:'20px', color:theme.palette.quaternary.light4}} onClick={() => handleItemQuantityChanged(requestPart.key, itemIndex, true)}/>
                                                                                                        <TinyExpandText sx={{fontWeight:"600", lineHeight:"14px", margin:"0px", color:theme.palette.quaternary.light4}}>{requestItem.cartQuantity}</TinyExpandText>
                                                                                                        <AddIcon onClick={() => handleItemQuantityChanged(requestPart.key, itemIndex,false)} sx={{fontSize: '16px', cursor:'pointer', marginLeft:'20px',  color:theme.palette.quaternary.light4}}/>
                                                                                                    </Box>
                                                                                                </Box>
                                                                                            </Box>
                                                                                        </ItemContentInnerRoundedBox>
                                                                                        {isGabrielStaff ? (
                                                                                            <GabrielTextField label={"Notes"} placeholder={"Write a note"} rows={3} value={requestItem.manufacturingNotes} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleManufacturingNotesInputChanged(event, requestPart.key, itemIndex)} fullWidth={true} multiline={true}/>
                                                                                        ) : ''}
                                                                                    </Box>


                                                                                </Box>
                                                                            </Box>
                                                                            ) : ''
                                                                        ))}
                                                                    </>
                                                                ))}
                                                            </>
                                                        ) : (<PriceText sx={{margin: "0px 0px 0px 0px"}}>No items to show.</PriceText>) }
                                                    </Box>
                                                </AccordionDetails>
                                            </Accordion>
                                        </Box>
                                    </Box>
                                </ContentRoundedBox>

                                {
                                    //#endregion
                                }

                            </Box>

                            {
                                //#endregion
                            }

                            {
                                //#region Order Summary Region
                            }

                            <Box width={{xs: "100%", xl: "calc( 100% - 1090px )"}} position={"relative"}>
                                <ContentRoundedBox width={"100%"} position={"sticky"} top={"30px"}>
                                    <Box padding={{xs: "20px", sm: "30px"}} bgcolor={theme.palette.quaternary.light11} borderRadius={"30px 30px 30px 30px"}>
                                        <InputTitle sx={{fontSize: "24px",marginBottom: "25px"}}>Order Summary</InputTitle>
                                        <InputSubtitle sx={{marginBottom: "0px"}}>Total Quantity</InputSubtitle>
                                        <TinyExpandText sx={{color: theme.palette.primary.main, marginBottom: "30px"}}>{quantityTotal} Items</TinyExpandText>
                                        <GabrielTextField sx={{marginBottom: "30px"}} value={emailInputText} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleEmailInputChanged(event)} placeholder={'Email Receipt (CC)'} fullWidth={true}/>
                                        <Box display={"flex"} flexDirection={"row"} alignItems={"start"} justifyContent={"start"}>
                                            <ContentInnerRoundedBox sx={{marginBottom: "30px"}}>
                                                <PriceWrapper>
                                                    <PriceText sx={{marginBottom: "0px"}}>Retail Total</PriceText>
                                                    <InputTitle sx={{marginBottom: "0px"}}>{requestCurrency == 'CAD' ? 'CAD ' : '$'}{formatNumberWithThousandSeparators(retailPriceTotal)}</InputTitle>
                                                </PriceWrapper>
                                            </ContentInnerRoundedBox>
                                            { canViewWholeSalePrice ? (
                                                <ContentInnerRoundedBox sx={{marginBottom: "30px"}}>
                                                    <PriceWrapper>
                                                        <PriceText sx={{marginBottom: "0px"}}>Wholesale Total</PriceText>
                                                        <InputTitle sx={{marginBottom: "0px"}}>{requestCurrency == 'CAD' ? 'CAD ' : '$'}{formatNumberWithThousandSeparators(wholePriceTotal)}</InputTitle>
                                                    </PriceWrapper>
                                                </ContentInnerRoundedBox>
                                            ) : ''}
                                        </Box>
                                            <ContentInnerRoundedBox sx={{marginBottom: "30px", backgroundColor: theme.palette.quaternary.light10, padding: "20px"}}>
                                                <DisclaimerText>
                                                    <b>Disclaimer:</b> Due to the natural product variation of metals and stones inherent in all hand crafted designs, there may be slight discrepancies from time to time. Gabriel & Co. cannot be held responsible for this or guarantee that each item will be identical to that shown on the website and collateral or that multiple orders of the same item would be a complete match as all of our processes are done by hand. Therefore, allow for an approximate measurement tolerance of 10%.
                                                </DisclaimerText>
                                            </ContentInnerRoundedBox>
                                            <ContentInnerRoundedBox sx={{marginBottom: "30px", backgroundColor: theme.palette.quaternary.light10, padding: "20px"}}>
                                                <DisclaimerText>
                                                    <b>Disclaimer (Lab grown):</b> Lab grown diamonds can't be returned.
                                                </DisclaimerText>
                                            </ContentInnerRoundedBox>
                                            <ContentInnerRoundedBox sx={{backgroundColor: theme.palette.quaternary.light10, padding: "20px"}}>
                                                <DisclaimerText>
                                                    <b>Please Note:</b> Special order pricing may change during order processing.
                                                </DisclaimerText>
                                            </ContentInnerRoundedBox>
                                        
                                    </Box>
                                </ContentRoundedBox>
                            </Box>

                            {
                                //#endregion
                            }
                        </Box>
                    </Box>
                </Container>
            </Box>

            <GabrielDrawer content={
                <FilesViewerDrawerContent parentRequestNumber={(selectedRequestString ? selectedRequestString : '')} poNumber={requestDetails.customerPo} cadNumber={mountedItemCADNumber} versionNumber={mountedVersion} items={requestParts} canViewPrice={canViewPricingFiles} SOD_API_ENDPOINT={SOD_API_ENDPOINT} token={token ? token : ""} onItemShare={() => {}}/>
            } open={filesDrawerOpen} anchor={'right'} title={"CAD Files Viewer"} onClose={() => toggleFilesDrawer(false)}/>

            {
                //#region Footer Action Region
            }
            <Box sx={{position: "sticky", left: "0px", right: "0px", bottom: "0px", width: "100%", zIndex: "999", boxShadow: "0px 0px 10px 0px rgba(0, 0, 0, 0.2)"}}
                 bgcolor={theme.palette.quaternary.light11} padding={"20px 0px 20px 0px"} margin={"50px 0px 0px 0px"}>
                <Container maxWidth={"xl"}>
                    <Grid container columns={{xs: 2}} justifyContent="space-between">
                        <Grid item sx={{[theme.breakpoints.down('sm')]: {
                                width: "calc(50% - 7px)",
                            },}}>
                            <TertiaryButton buttonsize={"medium"} sx={{[theme.breakpoints.down('sm')]: {
                                },}} href={APP_BASE_PATH + `/view/${selectedRequestString}`}>Cancel</TertiaryButton>
                        </Grid>
                        <Grid item sx={{[theme.breakpoints.down('sm')]: {
                                width: "calc(50% - 7px)",
                            },}}>
                            <PrimaryButton fullWidth={true} disabled={!(requestParts.length > 0 && prettyAddresses.length > 0 && requestRetailerInfo.retId && !submitButtonDisabled)} buttonsize={"medium"} sx={{
                                [theme.breakpoints.down('sm')]: {
                                    width: "100%"
                                },}} onClick={() => handleClickOpenLabGrownDialog()}>Submit</PrimaryButton>
                        </Grid>
                    </Grid>
                </Container>
            </Box>
            {
                //#endregion
            }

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
                    <Typography maxWidth={{xs: "100%", md: "560px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Nunito'} textAlign={"center"}>
                        {`Order failed!`}
                    </Typography>
                    <Box maxWidth={{xs: "100%", md: "570px"}} bgcolor={theme.palette.error.light5} padding={"15px 20px 15px 20px"} borderRadius={"4px"} sx={{boxSizing: "border-box"}} margin={"40px 0px 20px 0px"}
                         display={"flex"} justifyContent={"start"} alignItems={"center"}>
                        <Box width={"38px"} height={"38px"} minHeight={"38px"} minWidth={"38px"} bgcolor={theme.palette.error.light3} color={theme.palette.error.main} fontSize={"24px"} lineHeight={"24px"} borderRadius={"50%"}
                             display={"flex"} justifyContent={"center"} alignItems={"center"} marginRight={"13px"}>
                            <WarningAmberIcon fontSize={"inherit"}/>
                        </Box>
                        <Typography fontWeight={"400"} fontSize={{xs: "12px", md: "14px"}} lineHeight={{xs: "16px", md: "18px"}} fontFamily={'Nunito Sans'} color={theme.palette.primary.light1}>
                            {failDialogText}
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

            {
                //#region Lab Grown Request Dialog
            }
            <Dialog
                open={openLabGrownDialog}
                keepMounted
                onClose={handleCloseLabGrownRequest}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}>
                <DialogContent sx={{padding: "55px 30px 0px 30px !important", boxSizing:"border-box", width: "700px", [theme.breakpoints.down('md')]: {
                    width: "100%",
                },}}>
                    <Typography maxWidth={{xs: "100%", md: "650px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Nunito'} textAlign={"center"}>
                        Are you sure you want to submit your order?
                    </Typography>
                    {(labGrownItemsCount > 0) ? (
                        <Typography maxWidth={{xs: "100%", md: "650px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Nunito'} textAlign={"center"}>
                            Please note lab grown diamonds are not refundable
                        </Typography>
                    ) : ''}
                </DialogContent>
                <DialogActions sx={{padding: "45px 30px 40px 30px", justifyContent: 'center'}}>
                    <QuaternaryButton buttonsize={'medium'} onClick={handleCloseLabGrownRequest}>No</QuaternaryButton>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleSubmitRequest}>Yes</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }

            {
                //#region Success Request Dialog
            }
            <Dialog
                open={openSuccessDialog}
                keepMounted
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px" } }}>
                <DialogContent sx={{padding: "55px 30px 0px 30px !important", boxSizing:"border-box", width: "700px", [theme.breakpoints.down('md')]: {
                        width: "100%",
                    },}}>
                    <Typography maxWidth={{xs: "100%", md: "650px"}} boxSizing={"border-box"}  fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Nunito'} textAlign={"center"}>
                        Your order was placed successfully, and a confirmation was sent to {sentEmailsAddresses}.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{padding: "45px 30px 40px 30px", justifyContent: 'center'}}>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleRedirectWithSuccess}>Ok</PrimaryButton>
                </DialogActions>
            </Dialog>
            {
                //#endregion
            }

        </Box>
    );
}
export default CheckoutPage;
