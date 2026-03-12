import axios from "axios";
import {UploadGroupByItem, FileMetadata } from "../Types/CommonTypes";

export async function uploadFilesUsingPresignedUrls (
    SOD_API_ENDPOINT: string, token: string, userId: number, requestNumber: string,
    SITE_ORIGIN: string, uploadsPerItem: UploadGroupByItem[],
    allItemFiles: File[][], operation: string): Promise<any> {
    let successfullyUploadedPublicUrls: string[] = [];
    let failedUploads: any = [];
    for (const uploadGroup of uploadsPerItem) {
            if (uploadGroup && uploadGroup.uploads.length > 0) {
                const itemIndex = uploadGroup.index;
                const generatedImagesIncluded = uploadGroup.generatedImagesIncluded;
                const uploads = uploadGroup.uploads || [];
                const currentItemFiles: File[] = allItemFiles[itemIndex] || [];
                const messageId = uploadGroup.messageId || 0;
                const itemId = uploadGroup.itemId || 0;
                const uploadedFilesPublicUrls: string[] = [];

            // Handle different types of uploads
            for (let i = 0; i < uploads.length; i++) {
                const single = uploads[i];
                const putUrl: string = single.putUrl;

                // For regular file uploads, match by order
                const fileToUpload = currentItemFiles[i];
                const contentType: string = single.contentType || (fileToUpload?.type || 'application/octet-stream');

                if (!fileToUpload || !putUrl) {
                    console.log(`Skipping upload ${i}: missing file or URL`);
                    continue;
                }

                try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

                    // Try without explicit CORS mode first
                    const res = await fetch(putUrl, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': contentType
                        },
                        body: fileToUpload,
                        signal: controller.signal
                    });

                    clearTimeout(timeoutId);

                    if (!res.ok) {
                        failedUploads.push(single);
                    } else {
                        successfullyUploadedPublicUrls.push(single.publicUrl || '');
                        uploadedFilesPublicUrls.push(single.publicUrl || '');
                    }
                } catch (error) {
                    failedUploads.push(single);
                }
            }
            if (messageId > 0 && successfullyUploadedPublicUrls.length > 0) {
                await addFilesToMessage(SOD_API_ENDPOINT, token, userId, requestNumber, itemIndex, messageId, itemId, uploadedFilesPublicUrls, generatedImagesIncluded, SITE_ORIGIN);
            }
            if (failedUploads.length > 0) {
                console.log(`Failed to upload files:`, failedUploads);
                logUploadError(SOD_API_ENDPOINT, token, userId, requestNumber, failedUploads, operation);
            }
        }
    }
    return { sucessUrls: successfullyUploadedPublicUrls, failedUploads: failedUploads };
}

export async function logUploadError(SOD_API_ENDPOINT: string, token: string, userId: number, requestNumber: string, failedUploads: string[], operation: string): Promise<any> {
    const requestPayload = {
        userId: userId,
        requestNumber: requestNumber,
        operation: operation,
        faildUploads: failedUploads,
    }

    try {
        const response = await axios.post(SOD_API_ENDPOINT + '/log-upload-errors', requestPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: token,
            }
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return false;
    }
}

export async function addFilesToMessage(SOD_API_ENDPOINT: string, token: string, userId: number, requestNumber: string, itemIndex: number, messageId: number, itemId: number, files: string[], generatedImagesIncluded: boolean, SITE_ORIGIN: string): Promise<void> {
    const requestPayload = {
        userId: userId,
        requestNumber: requestNumber,
        itemIndex: itemIndex,
        messageId: messageId,
        itemId: itemId,
        files: files,
        generatedImagesIncluded: generatedImagesIncluded,
        siteOrigin: SITE_ORIGIN,
    }
    
    axios.post(SOD_API_ENDPOINT + '/add-files-to-message', requestPayload, {
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
        }
    })
    .then(function (response) {
        const returnedData = response.data;
        if(returnedData && returnedData.affectedRows >= 0) {
            return true;
        } else {
            return false;
        }
    })
    .catch(function (error) {
        console.log(error);
    })
    .finally(function () {
        return true;
    });
}

export async function generatePresignedUrls(SOD_API_ENDPOINT: string, token: string, userId: number, requestNumber: string, filesMetadata: FileMetadata[], SITE_ORIGIN: string): Promise<any> {
    const requestPayload = {
        userId: userId,
        requestNumber: requestNumber,
        siteOrigin: SITE_ORIGIN,
        filesMetaData: filesMetadata,
    }
    
    try {
        const response = await axios.post(SOD_API_ENDPOINT + '/generate-files-upload-urls', requestPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: token,
            }
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return [];
    }
}
