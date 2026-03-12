import {
    Box, CircularProgress,
    Container,
    Grid, Modal,
    Typography
} from "@mui/material";
import {theme} from "../../Theme.tsx";
import {useEffect, useState} from "react";
import {
    RequestContactFieldsTitle, SummaryContactWrapper,
    SummaryFieldTitle,
    SummaryFieldValue, SummaryItemInfoSectionTitle,
    SummaryValueColumnsWrapper, SummaryValueFirstColumn, SummaryValueItemInfoColumn, SummaryValueItemInfoSectionDivider,
    SummaryValueSecondColumn,
} from "./ViewOriginalFormPageComponents.tsx";
import axios from 'axios';
import GabrielBreadcrumbs from "../GabrielComponents/GabrielBreadcrumbs.tsx";
import {APP_BASE_PATH} from "../../constants/appConstants.tsx";
import {useGlobalContext} from "../../services/AppContext.tsx";
import {useLocation, useParams} from "react-router-dom";
import {findLookupItem, getFilesArrayFromFiles, getTagsArrayFromString} from "../../utilities/utilities.tsx";
import GabrielSnackbar from "../GabrielComponents/GabrielSnackbar.tsx";
import ReferenceImagesGallery from "../common/ReferenceImagesGallery.tsx";

//#region Interfaces Region

interface AttrType {
    lookupCode: string;
    lookupName: string;
}

//#endregion

function ViewOriginalFormPage ({token} : {token: string | null}) {
    const { globalValues } = useGlobalContext();
    const B2B_USER_ID: number = globalValues.userId ? globalValues.userId : 0;
    const SOD_API_ENDPOINT: string = globalValues.SODAPIEndpoint;
    const SITE_ORIGIN: string = globalValues.country;
    const { search } = useLocation();
    const params = new URLSearchParams(search);
    const alertMessage = params.get('message');

    //request_designNo
    let {designNumber} = useParams();

    useEffect(() => {
        if (token) {
            fetchItemTypes();
            fetchMetalTypes();
            fetchStoneShapes();
            fetchRequestDetails(B2B_USER_ID ,(designNumber ? designNumber : ''));
        }
    }, [token]);

    //#region Request Region
    const [requestParentDetails, setRequestParentDetails] = useState<any>({});
    const [requestContacts, setRequestContacts] = useState<any>([]);
    const [requestTags, setRequestTags] = useState<string[]>([]);
    const [requestItems, setRequestItems] = useState<any>([]);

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
                    setRequestParentDetails((responseObject.requestParentInfo.length > 0 ? responseObject.requestParentInfo[0] : {}));
                    setRequestTags(getTagsArrayFromString(responseObject.requestParentInfo[0].requestTags));
                    setRequestItems(responseObject.requestInfo[0].ItemInfo ? JSON.parse(responseObject.requestInfo[0].ItemInfo) : []);
                    setRequestContacts((responseObject.requestContacts && responseObject.requestContacts.length > 0 ? responseObject.requestContacts : []));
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

    //#region Loader Region

    const [openLoading, setOpenLoading] = useState(true);
    const handleLoadingOpen = () => setOpenLoading(true);
    const handleLoadingClose = () => setOpenLoading(false);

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

    return (
            
        <>
            <Box sx={{background: theme.palette.quaternary.light12}} width={"100%"} position={"relative"}>
                <Box bgcolor={"none"} width={"100%"} padding={{xs: "30px 0px 30px 0px", sm: "50px 0px 50px 0px"}}>
                    <Container maxWidth={"xl"}>
                        <GabrielBreadcrumbs links={[{text: "Custom Tracker List", url: APP_BASE_PATH + "/tracker"}, {text: "Custom Jewelry Details", url: APP_BASE_PATH + `/view/${(designNumber ? designNumber : '')}`}, {text: "Request Info", url: ""}]}
                                            title={`Original Request Form`} textColor={theme.palette.quaternary.main} />
                    </Container>
                </Box>

                <Box bgcolor={"none"} sx={{
                    position: "relative",
                }}>
                    <Box width={"100%"} height={"100px"} position={"absolute"} left={"0px"} right={"0px"} top={"0px"}
                         bgcolor={"none"} zIndex={0}></Box>
                    <Container maxWidth={"xl"} sx={{paddingBottom: "60px"}}>
                        <Box display={"flex"} flexDirection={{xs: "column", md: "row"}} position={"relative"} alignItems={"stretch"} zIndex={1}>
                            <Box boxSizing={"border-box"} width={{xs: "100%"}}
                                 bgcolor={theme.palette.quaternary.light10} borderRadius={"30px"} padding={{xs: "20px", md: "40px"}}>

                                {
                                    //#region Summary Tab Content Region
                                }

                                <Box width={"100%"} height={"100%"}>
                                {/* <RequestTitle>Original Request Form</RequestTitle> */}
                                    <Box display={"flex"} flexWrap={"wrap"} boxSizing={"border-box"} alignItems={"stretch"}>
                                    
                                        <Box width={{xs: "100%", md: "100%", lg: "470px"}} borderRadius={"25px"} border={"none"} bgcolor={theme.palette.quaternary.light11} padding={{xs: "15px", sm: "30px"}} margin={{xs: '0px 0px 0px 0px', lg: '0px 20px 0px 0px'}} boxSizing={"border-box"}>
                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                <Grid item><RequestContactFieldsTitle sx={{margin: "0px 0px 20px 0px"}}>Request Info</RequestContactFieldsTitle></Grid>
                                            </Grid>
                                            <SummaryValueColumnsWrapper>
                                                <SummaryValueFirstColumn width={{xs: "100%", sm: "100%"}} marginBottom={{xs: "15px", sm: "15px"}}>
                                                    <SummaryFieldTitle>Account Number</SummaryFieldTitle>
                                                    <SummaryFieldValue>{requestParentDetails.customerCode}</SummaryFieldValue>
                                                </SummaryValueFirstColumn>
                                                <SummaryValueSecondColumn width={{xs: "100%", sm: "100%"}}>
                                                    <SummaryFieldTitle>Reference Number / PO Number</SummaryFieldTitle>
                                                    <SummaryFieldValue>{requestParentDetails.customerPo}</SummaryFieldValue>
                                                </SummaryValueSecondColumn>
                                            </SummaryValueColumnsWrapper>
                                            {/* <SummaryValueItemInfoColumn sx={{width: "100%", paddingRight: "0px"}}>
                                                <SummaryFieldTitle>Tags</SummaryFieldTitle>
                                                <Box display={"flex"} width={"100%"} flexWrap={"wrap"} margin={"6px 0px 20px 0px"}>
                                                    {requestTags && requestTags.length > 0 ? (
                                                        requestTags.map((tag: string, tagIndex: number) => (
                                                            <Box key={tagIndex} bgcolor={theme.palette.primary.light4} borderRadius={"16px"} display={"flex"} alignItems={"center"} padding={"4px 12px 4px 12px"} margin={"0px 10px 10px 0px"}>
                                                                <Typography color={theme.palette.primary.light1} fontFamily={"Manrope"} fontWeight={600} fontSize={"14px"} lineHeight={"18px"} overflow={"hidden"} maxWidth={"100%"} sx={{wordBreak: "break-all"}}>{tag}</Typography>
                                                            </Box>
                                                        ))
                                                    ) : (<SummaryFieldValue>-</SummaryFieldValue>)}
                                                </Box>
                                            </SummaryValueItemInfoColumn>
                                            <SummaryFieldSectionTitle sx={{margin: "0px 0px 20px 0px"}}>Contacts</SummaryFieldSectionTitle> */}
                                            {requestContacts.map((contact: any, index: number) => (
                                                <SummaryContactWrapper key={index}>
                                                    <Typography color={theme.palette.ember.light1} fontSize={"16px"} fontFamily={"Manrope"} fontWeight={"600"} lineHeight={"24px"} margin={"0px 0px 15px 0px"}>Contact {index + 1}</Typography>
                                                    <SummaryValueColumnsWrapper>
                                                        <SummaryValueFirstColumn width={{xs: "100%", sm: "40%"}} marginBottom={{xs: "15px", sm: "0px"}}>
                                                            <SummaryFieldTitle>Contact Name</SummaryFieldTitle>
                                                            <SummaryFieldValue>{contact.name}</SummaryFieldValue>
                                                        </SummaryValueFirstColumn>
                                                        <SummaryValueSecondColumn width={{xs: "100%", sm: "40%"}}>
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
                                        <Box width={{xs: "100%", md: "100%", lg: "calc(100% - 490px)"}}  margin={{xs: '40px 0px 0px 0px', lg: '0px 0px 0px 0px'}} borderRadius={"25px"} border={"none"} bgcolor={theme.palette.quaternary.light11} padding={{xs: "15px", sm: "30px"}} boxSizing={"border-box"}>
                                            <Grid container direction={"row"} justifyContent={"space-between"}>
                                                <Grid item><RequestContactFieldsTitle sx={{marginBottom: "0px"}}>Items</RequestContactFieldsTitle></Grid>
                                            </Grid>
                                            {requestItems.map((singleItem: any, index: number) => {
                                                const referenceFileUrls: string[] = singleItem.reference_files ? getFilesArrayFromFiles(singleItem.reference_files, true) : [];
                                                return (
                                                    <Box key={index} width={"100%"} sx={{margin: "30px 0px 0px 0px"}}>
                                                    <Typography color={theme.palette.ember.light1} fontSize={"16px"} fontFamily={"Manrope"} fontWeight={"700"} lineHeight={"24px"} margin={"0px 0px 15px 0px"}>Item {index + 1}</Typography>
                                                    <SummaryValueItemInfoColumn>
                                                        <SummaryFieldTitle>Type</SummaryFieldTitle>
                                                        <SummaryFieldValue>{(singleItem.category ? findLookupItem(itemTypes, singleItem.category) : '-')}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    {/* <SummaryValueItemInfoColumn>
                                                        <SummaryFieldTitle>Budget (Retail)</SummaryFieldTitle>
                                                        <SummaryFieldValue>{(singleItem.budget ? singleItem.budget : 'N/A')}</SummaryFieldValue>
                                                    </SummaryValueItemInfoColumn> */}
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Budget (Retail)</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.budget ? singleItem.budget : 'N/A')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn sx={{paddingRight: "0px"}}>
                                                            <SummaryFieldTitle>Tags</SummaryFieldTitle>
                                                            <Box display={"flex"} width={"100%"} flexWrap={"wrap"} margin={"6px 0px 0px 0px"}>
                                                                    {requestTags && requestTags.length > 0 ? (
                                                                        requestTags.map((tag: string, tagIndex: number) => (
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
                                                            <SummaryFieldValue>{(singleItem.metal ? findLookupItem(metalTypes, singleItem.metal) : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Stone description</SummaryItemInfoSectionTitle>
                                                    
                                                    <SummaryValueItemInfoColumn width={"100% !important"}sx={{marginBottom: "20px", display: "flex", justifyContent: "space-between"}}>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "30%", display: (singleItem.category == 'ER' ? 'block' : 'none')}}>
                                                            <SummaryFieldTitle>Center Stone Shape</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.center_stone ? findLookupItem(stoneShapes, singleItem.center_stone) : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: "30%"}} sx={{display: (singleItem.category == 'ER' ? 'block' : 'none')}} marginBottom={{xs: "15px", sm: "0px"}}>
                                                            <SummaryFieldTitle>Center Stone Dimension & Description</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.center_stone_description ? singleItem.center_stone_description : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn width={{xs: "100%", sm: (singleItem.category == 'ER' ? "30%" : "100%")}}>
                                                            <SummaryFieldTitle>{(singleItem.displayCenterStoneFields ? "Side Stone / Other Stone Dimension & Description" : "Stone Dimension & Description")}</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.other_stone_description ? singleItem.other_stone_description : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueItemInfoColumn>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoSectionDivider/>
                                                    <SummaryItemInfoSectionTitle>Item References</SummaryItemInfoSectionTitle>
                                                    <SummaryValueColumnsWrapper sx={{marginBottom: "0px"}}>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Gabriel Reference Style Number</SummaryFieldTitle>
                                                            <SummaryFieldValue>{(singleItem.gabriel_ref_style ? singleItem.gabriel_ref_style : '-')}</SummaryFieldValue>
                                                        </SummaryValueItemInfoColumn>
                                                        <SummaryValueItemInfoColumn>
                                                            <SummaryFieldTitle>Reference images</SummaryFieldTitle>
                                                            <ReferenceImagesGallery
                                                                images={referenceFileUrls.map((fileUrl: string) => ({url: fileUrl}))}
                                                                emptyContent={<SummaryFieldValue>-</SummaryFieldValue>}
                                                            />
                                                        </SummaryValueItemInfoColumn>
                                                    </SummaryValueColumnsWrapper>
                                                    <SummaryValueItemInfoColumn sx={{width: "100%", paddingRight: "0px", marginTop:"30px"}}>
                                                        <SummaryFieldTitle>Additional Information</SummaryFieldTitle>
                                                        <SummaryFieldValue>{(singleItem.special_instructions ? singleItem.special_instructions : '-')}</SummaryFieldValue>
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

            </Box>

        </>
    );
}

export default ViewOriginalFormPage;
