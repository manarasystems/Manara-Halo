interface GeneratedImage {
    imageName: string;
    checked: boolean;
    selected: boolean;
    prompt: string;
    parentIndex: number;
    version: string;
    rated: boolean | null;
    genId?: number;
    videoJobId?: string;
    priceEstimate?: any;
    priceEstimateRange?: string;
}

interface ItemInfo {
    [key: string]: any;
    fileMetadata: FileMetadata[];
    generatedImages: GeneratedImage[];
    itemReferences: ItemReference[];
    maskData?: string | null; // Base64 encoded mask data for persistence
}

interface ItemReference {
    itemNumber: string;
    validated: boolean;
}

interface FileMetadata {
    fileName: string;
    fileSize: number;
    fileType: string;
}