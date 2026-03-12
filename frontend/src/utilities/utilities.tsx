import {GabrielToolTip, PrimaryLink} from "../components/GabrielComponents/GabrielComponents.tsx";
import {Box, Chip, styled, Typography} from "@mui/material";
import {theme} from "../Theme.tsx";

export const formatNumberWithThousandSeparators = (num: string | number): string => {
    let finalNumber = '0';
    if (typeof num === 'number') {
        finalNumber = num ? num.toString() : '0';
    } else {
        finalNumber = (num ? num : '0');
    }
    return finalNumber.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export const getTrackingAndQuotesNumbersLinks = (values: string, url: string = '#') => {
    const valuesList = Array.from(new Set(values
        .split(',')
        .map(value => value
            .replace('|', '')
            .replace(' ', '')
            .replace(',', '').trim())
        .filter(value => value !== '')));

    return valuesList.map((value: string, index: number) => (
        (url ?
            (<PrimaryLink disabled={false} target={'_blank'} href={url+value} key={index} sx={{ padding:'0px !important', marginRight: '8px', marginBottom: '4px', '&:last-child': {
                marginRight: '0px',
                marginBottom: '0px'
            }, }}>
                {value}
            </PrimaryLink>) :
            (
                <Typography sx={{color: theme.palette.primary.main,
                    fontSize: "16px",
                    fontFamily: "Manrope",
                    fontWeight: "400",
                    lineHeight: "24px",
                    [theme.breakpoints.down('sm')]: {
                        fontSize: "14px",
                        lineHeight: "18px",
                    },'&:last-child': {
                        marginRight: '0px',
                        marginBottom: '0px'
                    },}}>
                    {value}
                </Typography>
            ))
    ));
};

export const getShipmentDates = (values: string) => {
    const valuesList = Array.from(new Set(values
        .split(',')
        .map(value => value.replace(',', ''))
        .filter(value => value !== '')));

    return valuesList.map((value: string, index: number) => (
        <Typography key={index} sx={{color: theme.palette.primary.main,
             fontSize: "16px",
             fontFamily: "Manrope",
             fontWeight: "400",
             lineHeight: "24px",
             [theme.breakpoints.down('sm')]: {
                 fontSize: "14px",
                 lineHeight: "18px",
             },'&:last-child': {
                 marginRight: '0px',
                 marginBottom: '0px'
             },}}>
             {formatNavShipmentDate(value)}
         </Typography>

    ));
};

export const getTimeFromUnixTimestamp = (unixTimestamp: number): string => {
    if (unixTimestamp) {
        const rawDate = new Date(unixTimestamp * 1000);

        const date = rawDate.toDateString();
        const time = rawDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return `${date} ${time}`;
    }
    return '';
};


export const formatNavShipmentDate = (dateString: string) => {
    const date = new Date(dateString);

    if (isNaN(date.getTime()) || (date.getFullYear() === 1 && date.getMonth() === 0 && date.getDate() === 1 && date.getHours() === 0 && date.getMinutes() === 0 && date.getSeconds() === 0)) {
        return '';
    }

    const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth() is 0-based, so add 1
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${month}-${day}-${year}`;
};

export const getTagsArrayFromString = (values: string) => {
    if(values) {
        return values
            .split(',')
            .map(value => value.trim())
            .filter(value => value !== '');
    }
    return [];
};

const TagText= styled(Typography)(() => ({
    color: theme.palette.primary.main,
    fontSize: "16px",
    fontFamily: "Manrope",
    fontWeight: "400",
    lineHeight: "24px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

const TagChipText= styled(Chip)(() => ({
    color: theme.palette.primary.main,
    fontSize: "14px",
    fontFamily: "Manrope",
    fontWeight: "600",
    lineHeight: "18px",
    padding: "4px 3px 4px 3px",
    [theme.breakpoints.down('sm')]: {
        fontSize: "12px",
        lineHeight: "14px",
    },
}));

export const getTagsChips = (values: string | null, numberOfVisibleTags: number = 1) => {
    if(!values) {
        return '';
    }

    const valuesList = getTagsArrayFromString(values);

    if(valuesList.length > 0) {
        return (
            <Box display={"flex"} flexDirection={"row"} alignContent={"center"} rowGap={"5px"} columnGap={"5px"}>
                {valuesList.map((value: string, index: number) => (
                    (index < numberOfVisibleTags) ? (
                        <TagChipText label={value} sx={{
                            color: theme.palette.quaternary.light5,
                            backgroundColor: theme.palette.quaternary.light10
                        }} />
                    ) : ''
                ))} {valuesList.length > numberOfVisibleTags ? (<TagText sx={{lineHeight: "2"}}><GabrielToolTip title={valuesList.slice(numberOfVisibleTags).join(', ')}><span>+{valuesList.length-numberOfVisibleTags}</span></GabrielToolTip></TagText>) : ''}
            </Box>
        );
    }
};

export const containsNonAlphanumeric = (str: string): boolean => {
    const regex = /[^a-zA-Z0-9 -]/;
    return regex.test(str);
};


// Date Function
export const transformDate = (dateString: string): string => {
    if (dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // months are zero-indexed
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }
    return '';
};

export const getFilesArrayFromFiles = (filesString: string | null, full = false) => {
    const fileNames: string[] = [];
    if (filesString) {
        const filesArray = filesString.split(',')
            .map(value => value.replace(',', '').trim())
            .filter(value => value !== '');
        filesArray.map((fileUrl : string, _: number) => {
            const lastSlashIndex = fileUrl.lastIndexOf('/');
            const fileName = fileUrl.substring(lastSlashIndex + 1);
            fileNames.push(full ? fileUrl : (fileName ? fileName : ''));
        });
    }
    return fileNames;
}

export const findLookupItem = (lookup: any, itemToFind: string): string => {
    if (Array.isArray(lookup) && lookup.length > 0 && itemToFind) {
        const foundItem = lookup.find(item => item.lookupCode === itemToFind.slice(0, 2));
        return foundItem && foundItem.lookupName ? foundItem.lookupName : itemToFind;
    }
    return itemToFind;
}

export const checkIfCanadianPriceExist = (canadianPrice: any): boolean => {
    const number = Number(canadianPrice);
    return (!isNaN(number) && number > 0);
}

  // Max allowed across the whole request (e.g., 200 * 1024 * 1024 for 200MB)
  export const calcRemainingSize = (allItemFiles: File[][], maxAllowedSize: number): number => {
    const used = (allItemFiles || []).reduce((sum, files) => {
        if (!files) return sum;
        return sum + files.reduce((s, f) => s + (f?.size ?? 0), 0);
    }, 0);
    const remaining = maxAllowedSize - used;
    return remaining > 0 ? remaining : 0;
};

export const truncateFileName = (fileName: string, maxLength: number = 16): string => {
    if (!fileName || fileName.length <= maxLength) {
        return fileName;
    }
    const lastDotIndex = fileName.lastIndexOf('.');
    const hasExtension = lastDotIndex > 0 && lastDotIndex < fileName.length - 1;
    const extension = hasExtension ? fileName.slice(lastDotIndex) : '';
    const baseName = hasExtension ? fileName.slice(0, lastDotIndex) : fileName;

    const reservedLength = extension.length + 3; // account for "..."
    if (reservedLength >= maxLength) {
        return `...${extension.slice(-(maxLength - 3))}`;
    }

    const remainingLength = maxLength - reservedLength;
    const startLength = Math.min(3, remainingLength);
    const endLength = remainingLength - startLength;

    const start = baseName.slice(0, startLength);
    const end = endLength > 0 ? baseName.slice(-endLength) : '';

    return `${start}...${end}${extension}`;
};

/**
 * Checks if a JPG or PNG file is corrupted by validating file headers and attempting to load the image
 * @param file - The file to check
 * @returns Promise<boolean> - true if file is corrupted, false if valid
 */
export const isImageCorrupted = async (file: File): Promise<boolean> => {
    const fileName = file.name.toLowerCase();
    const isJpg = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') || file.type === 'image/jpeg';
    const isPng = fileName.endsWith('.png') || file.type === 'image/png';

    // Only check JPG and PNG files
    if (!isJpg && !isPng) {
        return false;
    }

    // Check file headers first (faster check)
    return new Promise((resolve) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const arrayBuffer = e.target?.result as ArrayBuffer;
            if (!arrayBuffer) {
                resolve(true);
                return;
            }

            const uint8Array = new Uint8Array(arrayBuffer);
            
            // Check PNG header: 89 50 4E 47 0D 0A 1A 0A
            if (isPng) {
                const pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
                const isPngHeaderValid = pngHeader.every((byte, index) => uint8Array[index] === byte);
                if (!isPngHeaderValid) {
                    resolve(true);
                    return;
                }
            }
            
            // Check JPEG header: FF D8 FF
            if (isJpg) {
                const jpegHeader = [0xFF, 0xD8, 0xFF];
                const isJpegHeaderValid = jpegHeader.every((byte, index) => uint8Array[index] === byte);
                if (!isJpegHeaderValid) {
                    resolve(true);
                    return;
                }
            }

            // Additional check: Try to load the image
            const blob = new Blob([arrayBuffer], { type: file.type });
            const imageUrl = URL.createObjectURL(blob);
            const img = new Image();
            let resolved = false;
            
            // Set a timeout to avoid hanging
            const timeoutId = setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    URL.revokeObjectURL(imageUrl);
                    resolve(true); // Assume corrupted if timeout
                }
            }, 5000);
            
            img.onload = () => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeoutId);
                    URL.revokeObjectURL(imageUrl);
                    // If image loads successfully, it's not corrupted
                    resolve(false);
                }
            };
            
            img.onerror = () => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeoutId);
                    URL.revokeObjectURL(imageUrl);
                    // If image fails to load, it's corrupted
                    resolve(true);
                }
            };
            
            img.src = imageUrl;
        };
        
        reader.onerror = () => {
            resolve(true); // If we can't read the file, assume it's corrupted
        };
        
        // Read only the first few bytes for header check, but we need more for image loading
        reader.readAsArrayBuffer(file);
    });
};