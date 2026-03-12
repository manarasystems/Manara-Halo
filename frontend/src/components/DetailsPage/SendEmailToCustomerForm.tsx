import React, {useEffect, useState} from 'react';
import {Box, Dialog, DialogActions, DialogContent, FormControlLabel, Typography, useMediaQuery} from "@mui/material";
import {PrimaryButton, QuaternaryButton} from "../GabrielComponents/GabrielComponents.tsx";
import {theme} from "../../Theme.tsx";
import GabrielTextField from "../GabrielComponents/FormFields/GabrielTextField.tsx";
import GabrielFilesDropZone from "../GabrielComponents/GabrielFilesDropZone.tsx";
import {GabrielCheckbox} from "../GabrielComponents/FormFields/GabrielCheckbox.tsx";
import {FILES_PATH, MAX_EMAIL_UPLOADED_FILES_SIZE} from "../../constants/appConstants.tsx";
import {formatNumberWithThousandSeparators} from "../../utilities/utilities.tsx";
import BasicWysiwigEditor from "../GabrielComponents/BasicWysiwigEditor.tsx";
import { FormErrorText } from '../CreatePage/CreatePageComponents.tsx';

interface SendEmailToCustomerFormProps {
    open: boolean;
    onClose: () => void;
    customerEmail: string;
    parentRequestNumber: string;
    parentRequestCurrency: string;
    items: any[];
    files: string[];
    sendEmailToCustomer: (addresses: string, subject: string, content: string, files: File[]) => void;
}

function SendEmailToCustomerForm({open, onClose, customerEmail, parentRequestNumber, items, files, sendEmailToCustomer} : SendEmailToCustomerFormProps) {
    const emailHelperMessage = 'Enter multiple email addresses separated by a comma';
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));

    // region Email Content Initial Template Region
    const initialEmailTemplate = '<table width="700" align="center" style="margin:0 auto;" cellpadding="0" cellspacing="0">' +
        '  <tr>' +
        '      <td style="padding:5px; color: #fff; background:#18c96e;">' +
        '          <table width="100%" align="center" cellpadding="0" cellspacing="0">' +
        '              <tr>' +
        '                  <td align="center">' +
        '                      <table width="100%" cellpadding="0" cellspacing="0" align="center">' +
        '                          <tr>' +
        '                              <th align="center" style="color: #fff; font-size: 12px; text-align:center;">' +
        '                                  Please do not reply to this email. This is sent from a notification-only email address that cannot accept incoming emails.<br/>Please reply to <!--start-customer-email--><!--end-customer-email-->' +
        '                              </th>' +
        '                          </tr>' +
        '                      </table>' +
        '                  </td>' +
        '              </tr>' +
        '          </table>' +
        '      </td>' +
        '  </tr>' +
        '  <tr>' +
        '    <td height="20"></td>' +
        '  </tr>' +
        '  <tr>' +
        '      <td style="padding:0px;font-family:arial,helvetica,sans-serif;font-size:16px;">' +
        '        <p>Dear Customer, </p>' +
        '        <p>Thank you for your custom design request.</p>' +
        '           <!--start-filesList--><!--end-filesList-->' +
        '        <br/>' +
        '        <h3><strong>Pricing Table</strong></h3>' +
        '        <table border="1">' +
        '         <tbody>' +
        '         <tr>' +
        ' <th><strong>CAD Number</strong></th>' +
        ' <th style="text-align:center;"><strong>Category</strong></th>' +
        ' <th style="text-align:center;"><strong>Metal</strong></th>' +
        ' <th style="text-align:center;"><strong>Stone</strong></th>' +
        ' <th style="text-align:center;"><strong>Price</strong></th>' +
        ' <th style="text-align:center;"><strong>Size</strong></th>' +
        ' <th style="text-align:center;"><strong>Remarks</strong></th>' +
        ' <th style="text-align:center;"><strong>3D Model</strong></th>' +
        '         </tr>' +
        '              <!--start-itemsTableContent--><!--end-itemsTableContent-->' +
        '         </tbody>' +
        '        </table>' +
        ' <br/>' +
        ' <p>Please be informed that the above price quote(s) is your cost and is valid for 2 weeks from this email\'s date.<i>(Shipping and Handling not included)</i></p>' +
        '      </td>' +
        '  </tr>' +
        '</table>';

    // Function to replace content between markers
    const replaceContentBetweenMarkers = (originalContent: string, startMarker: string, endMarker: string, contentToAdd: string) => {
        const startMarkerIndex = originalContent.indexOf(startMarker);
        const endMarkerIndex = originalContent.indexOf(endMarker);

        if (startMarkerIndex === -1 || endMarkerIndex === -1 || startMarkerIndex >= endMarkerIndex) {
            // If markers are not found or in the wrong order, return the original content
            return originalContent;
        }

        return (
            originalContent.substring(0, startMarkerIndex + startMarker.length) +
            contentToAdd +
            originalContent.substring(endMarkerIndex)
        );
    };

    // endregion

    // region Content Region
    const [content, setContent] = useState<string>(
        initialEmailTemplate
    );

    const [filesChecklist, setfilesChecklist] = useState<{name: string; isChecked: boolean}[]>(() =>
        files.map((file) => ({ name: file, isChecked: true }))
    );

    useEffect(() => {
        setfilesChecklist(() => files.map((file) => ({ name: file, isChecked: true })));
    }, [files]);

    useEffect(() => {
        let itemsTableContent = '';

        let filesEmailList = '';

        filesChecklist.map((fileItem, _) => (
            filesEmailList += (fileItem.isChecked ? '<a href="'+FILES_PATH+parentRequestNumber+'/'+fileItem.name+'" target="_blank" data-mce-href="'+FILES_PATH+parentRequestNumber+'/'+fileItem.name+'">'+fileItem.name+'</a><br>' : '')
        ));

        items.map((item, _) => (
            itemsTableContent += '<tr>' +
                ' <td>'+(item.CAD_Design_No ? item.CAD_Design_No : "-")+'</td>' +
                ' <td style="text-align:center;">'+(item.realCategoryName ? item.realCategoryName : "-")+'</td>' +
                ' <td style="text-align:center;">'+(item.realMetalName ? item.realMetalName : "-")+'</td>' +
                ' <td style="text-align:center;">'+((item.realStoneNames != null && item.realStoneNames != '' && item.realStoneNames != ' ') ? item.realStoneNames.toLowerCase() : '-')+'</td>' +
                ' <td style="text-align:center;">'+(item.CanadianPriced ? 'CAD ' : '$')+(item.retailModifiedPrice && item.retailModifiedPrice > 0 ? formatNumberWithThousandSeparators(item.retailModifiedPrice) : (item.CanadianPriced ? formatNumberWithThousandSeparators(item.Retail_CAD_Price) : formatNumberWithThousandSeparators(item.Retail_USA_Price)) )+'</td>' +
                ' <td style="text-align:center;">'+(item.Size_D ? item.Size_D : "-")+'</td>' +
                ' <td style="text-align:center;">'+(item.Remark ? item.Remark : "-")+'</td>' +
                ' <td style="text-align:center;">'+(item.Gabriel_Web3D_URL ? '<a href="'+item.Gabriel_Web3D_URL+'" target="_blank" class="sodlink">View 3D Model >></a>' : "-")+'</td>' +
                ' </tr>'
        ));
        let updatedContent = replaceContentBetweenMarkers(content, '<!--start-customer-email-->', '<!--end-customer-email-->', '<a href="mailto:'+customerEmail+'" style="color: #fff;">'+customerEmail+'</a>')
        updatedContent = replaceContentBetweenMarkers(updatedContent, '<!--start-filesList-->', '<!--end-filesList-->', filesEmailList);
        updatedContent = replaceContentBetweenMarkers(updatedContent, '<!--start-itemsTableContent-->', '<!--end-itemsTableContent-->', itemsTableContent);

        setContent(updatedContent);
    }, [customerEmail, items, filesChecklist]);

    // endregion

    const handleFileChecked = (_: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const modifiedFilesList = filesChecklist.map((file, fileIndex) => ({
            ...file,
            isChecked: fileIndex === index ? !file.isChecked : file.isChecked,
        }));
        setfilesChecklist(modifiedFilesList);
    }



    const validateEmailAddresses = (emails: string) => {
        const emailAddressPattern : RegExp = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        const emailArray = emails.split(',').map(email => email.trim());

        // Check if each email address is valid
        const allValid = emailArray.every(email => emailAddressPattern.test(email));

        // Ensure there is at least one email and all emails are valid
        return emailArray.length > 0 && allValid;
    }

    const handleSendEmailToCustomer = () => {
        if(validateEmailAddresses(emailInputText)) {
            sendEmailToCustomer(emailInputText, emailSubject, content, emailAttachedFiles);
            closeForm();
        } else {
            setEmailInputError(true);
            setEmailInputHelperText('Invalid email address');
        }
    }

    const [emailInputText, setEmailInputText] = useState<string>('');
    const [emailInputError, setEmailInputError] = useState<boolean>(false);
    const [emailSubject, setEmailSubject] = useState<string>('');
    const [emailInputHelperText, setEmailInputHelperText] = useState<string>(emailHelperMessage);
    const [fileUploadErrorText, setFileUploadErrorText] = useState<string>('');

    const handleEmailInputChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setEmailInputText(value);
        if(value.length > 0) {
            setEmailInputError(false);
            setEmailInputHelperText(emailHelperMessage);
        }
    }

    const handleEmailSubjectChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
        setEmailSubject(event.target.value);
    }

    const closeForm = () => {
        setEmailInputError(false);
        setEmailInputText('');
        setEmailInputHelperText(emailHelperMessage);
        setEmailSubject('');
        setEmailMaxTotalSize(MAX_EMAIL_UPLOADED_FILES_SIZE);
        setEmailAttachedFiles([]);
        setContent(initialEmailTemplate);
        setfilesChecklist(files.map((file) => ({ name: file, isChecked: true })));
        setFileUploadErrorText('');
        onClose();
    }

    const [emailMaxTotalSize, setEmailMaxTotalSize] = useState<number>(MAX_EMAIL_UPLOADED_FILES_SIZE);
    const [emailAttachedFiles, setEmailAttachedFiles] = useState<File[]>([]);

    const handleUpdateEmailImages = (updatedFiles: File[]) => {
        const newFiles: File[] = [];
        const existingFiles: File[] = [...emailAttachedFiles];
        let tempMaxTotalSize = emailMaxTotalSize;
        updatedFiles.forEach(function (newFile: File, _: number) {
            if(newFile.size < emailMaxTotalSize) {
                newFiles.push(newFile);
                tempMaxTotalSize -= newFile.size;
            } else {
                setFileUploadErrorText('File size exceeds the maximum allowed size');
            }
        });
        setEmailMaxTotalSize(tempMaxTotalSize);
        setEmailAttachedFiles(existingFiles.concat(newFiles));
    };

    const handleEmailImagesDelete = (_: number, fileIndex: number) => {
        const existingFiles = [...emailAttachedFiles];
        let tempMaxTotalSize = emailMaxTotalSize;
        const deletedFileSize = existingFiles[fileIndex].size;
        tempMaxTotalSize += deletedFileSize;
        setEmailMaxTotalSize(tempMaxTotalSize);
        existingFiles.splice(fileIndex, 1);
        setEmailAttachedFiles(existingFiles);
        setFileUploadErrorText('');
    };

    const handleOtherEditorChange = (changedContent: string) => {
        setContent(changedContent);
    };

    return (
        <>
            <Dialog
                open={open}
                keepMounted
                onClose={closeForm}
                aria-describedby="alert-dialog-slide-description"
                maxWidth={'lg'}
                fullWidth={isSmallScreen}
                PaperProps={{ sx: { borderRadius: "10px", width: "640px"} }}>
                <DialogContent sx={{padding: "40px 30px 0px 30px !important"}}>
                    <Typography fontWeight={"600"} fontSize={{xs: "14px", md: "24px"}} lineHeight={{xs: "18px", md: "32px"}} fontFamily={'Nunito'}
                                maxWidth={{xs: "100%", md: "640px"}} sx={{marginBottom: "30px"}} color={theme.palette.primary.main}>
                        Email to consumer
                    </Typography>
                    <GabrielTextField value={emailInputText} error={emailInputError} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleEmailInputChanged(event)} fullWidth={true}
                                      label={"To"} helperText={emailInputHelperText} sx={{marginBottom: "30px"}}/>
                    <GabrielTextField value={emailSubject} onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleEmailSubjectChanged(event)} fullWidth={true} label={"Email Subject"} sx={{marginBottom: "30px"}}/>
                    <Typography fontWeight={"600"} fontSize={{xs: "16px", md: "16px"}} lineHeight={{xs: "24px", md: "24px"}} fontFamily={'Nunito Sans'}
                                maxWidth={{xs: "100%", md: "640px"}} sx={{marginBottom: "8px"}} color={theme.palette.primary.main}>
                        Email Content
                    </Typography>
                    <Box width={"100%"}>
                        <BasicWysiwigEditor content={content} handleOnChange={handleOtherEditorChange}/>
                    </Box>
                    <Typography fontWeight={"600"} fontSize={{xs: "16px", md: "16px"}} lineHeight={{xs: "24px", md: "24px"}} fontFamily={'Nunito Sans'}
                                maxWidth={{xs: "100%", md: "640px"}} sx={{marginBottom: "8px"}} color={theme.palette.primary.main} marginBottom={"8px"} marginTop={"30px"}>
                        Attach Designer Rendition files
                    </Typography>
                    <Box display={"flex"} flexDirection={"column"}>
                        {filesChecklist.map((file: any, index: number) => (
                            <FormControlLabel sx={{padding: "0px 0px 0px 0px", margin:"0px", transition: 'all ease 250ms', '&:hover': {backgroundColor: theme.palette.primary.light6}}}
                                              control={<GabrielCheckbox checked={file.isChecked} value={file.name} onChange={(event) => handleFileChecked(event, index)}/>} label={
                                <Box display={"flex"} alignItems={"center"} paddingLeft={"10px"}>
                                    <Typography sx={{fontSize: "16px", lineHeight: "24px", fontFamily: 'Nunito Sans', color: theme.palette.primary.main,
                                        [theme.breakpoints.down('sm')]: {
                                            fontSize: "16px",
                                            lineHeight: "24px",
                                        },
                                    }}>{file.name}</Typography>
                                </Box>
                            }/>
                        ))}
                    </Box>
                    <Typography fontWeight={"600"} fontSize={{xs: "16px", md: "16px"}} lineHeight={{xs: "24px", md: "24px"}} fontFamily={'Nunito Sans'}
                                maxWidth={{xs: "100%", md: "640px"}} sx={{marginBottom: "8px"}} color={theme.palette.primary.main} marginBottom={"8px"} marginTop={"30px"}>
                        Attachment(s)
                    </Typography>
                    <GabrielFilesDropZone index={0} onDrop={handleUpdateEmailImages} onDelete={handleEmailImagesDelete} files={emailAttachedFiles}/>
                    {fileUploadErrorText ? (
                        <FormErrorText>{fileUploadErrorText}</FormErrorText>
                    ) : ('') }
                </DialogContent>
                <DialogActions sx={{padding: "30px", justifyContent: 'end'}}>
                    <QuaternaryButton buttonsize={'medium'} onClick={closeForm}>Cancel</QuaternaryButton>
                    <PrimaryButton buttonsize={'medium'} sx={{margin: "0px 0px 0px 15px !important"}} onClick={handleSendEmailToCustomer}>Send</PrimaryButton>
                </DialogActions>
            </Dialog>
        </>
    );
}
export default SendEmailToCustomerForm;
