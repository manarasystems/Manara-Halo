export interface PresignedUploadInfo {
    fileName: string;
    contentType: string;
    putUrl: string;
    publicUrl?: string;
    key?: string;
}

export interface UploadGroupByItem {
    index: number;
    generatedImagesIncluded: boolean;
    uploads: PresignedUploadInfo[];
    messageId: number;
    itemId: number;
}

export interface FileMetadata {
    fileName: string;
    fileSize: number;
    fileType: string;
}