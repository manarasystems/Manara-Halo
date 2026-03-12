import {Box, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import {useEffect, useMemo, useState} from "react";
import AttachFileIcon from '@mui/icons-material/AttachFile';

interface ReferenceImageInput {
    file?: File;
    url?: string;
    name?: string;
}

interface ReferenceImagesGalleryProps {
    images: ReferenceImageInput[];
    emptyContent?: React.ReactNode;
    maxNameLength?: number;
}

interface PreparedImage {
    key: string;
    src: string;
    name: string;
    isObjectUrl: boolean;
    isImage: boolean;
    file?: File;
}

const extractFileNameFromUrl = (url: string): string => {
    if (!url) {
        return "";
    }
    const lastSlash = url.lastIndexOf("/");
    return lastSlash >= 0 ? url.substring(lastSlash + 1) : url;
};

function ReferenceImagesGallery({images, emptyContent, maxNameLength = 20}: ReferenceImagesGalleryProps) {
    const [imageLoadErrors, setImageLoadErrors] = useState<Set<string>>(new Set());

    const preparedImages = useMemo<PreparedImage[]>(() => {
        return images
            .filter(image => !!image)
            .map((image, index) => {
                if (image.file) {
                    const isImage = image.file.type.startsWith("image/");
                    return {
                        key: `file-${index}-${image.file.name}`,
                        src: isImage ? URL.createObjectURL(image.file) : "",
                        name: image.name ?? image.file.name,
                        isObjectUrl: isImage,
                        isImage: isImage,
                        file: image.file,
                    };
                }
                const imageUrl = image.url ?? "";
                // Try to determine if URL is likely an image based on extension
                const urlLower = imageUrl.toLowerCase();
                const isImageUrl = urlLower.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp)(\?|$)/i) !== null;
                return {
                    key: `url-${index}-${imageUrl}`,
                    src: imageUrl,
                    name: image.name ?? extractFileNameFromUrl(imageUrl),
                    isObjectUrl: false,
                    isImage: isImageUrl,
                };
            });
    }, [images]);

    useEffect(() => {
        const objectUrls = preparedImages
            .filter(image => image.isObjectUrl)
            .map(image => image.src);

        return () => {
            objectUrls.forEach(url => {
                URL.revokeObjectURL(url);
            });
        };
    }, [preparedImages]);

    if (!preparedImages.length) {
        return (
            <Box marginTop={"10px"}>
                {emptyContent ?? <Typography fontSize={"14px"} lineHeight={"20px"} color={theme.palette.quaternary.light3}>-</Typography>}
            </Box>
        );
    }

    const handleImageError = (key: string) => {
        setImageLoadErrors(prev => new Set(prev).add(key));
    };

    return (
        <Box display={"flex"} flexWrap={"wrap"} gap={"10px"} marginTop={"10px"}>
            {preparedImages.map(image => {
                const truncatedName = image.name.length > maxNameLength ? "..." + image.name.slice((image.name.length - maxNameLength), image.name.length) : image.name;
                const shouldShowIcon = !image.isImage || imageLoadErrors.has(image.key) || !image.src;
                
                return (
                    <Box key={image.key} width={"120px"} height={"120px"} display={"flex"} flexDirection={"column"} alignItems={"center"} justifyContent={"center"} 
                        bgcolor={theme.palette.quaternary.light10} borderRadius={"8px"} padding={"5px 5px 5px 5px"}>
                        {shouldShowIcon ? (
                            <Box display={"flex"} flexDirection={"column"} alignItems={"center"} justifyContent={"center"} height={"100px"} width={"100px"}>
                                <AttachFileIcon sx={{color: theme.palette.quaternary.light4, fontSize: "40px"}}/>
                            </Box>
                        ) : (
                            <img
                                style={{alignSelf:"center", width: "100px", height:"100px", objectFit:"contain", borderRadius: "8px"}}
                                src={image.src}
                                alt={image.name}
                                onError={() => handleImageError(image.key)}
                            />
                        )}
                        <Box>
                            <Box width={"100%"} >
                                <Typography title={image.name} width={"100%"} fontWeight={500} fontSize={"10px"} lineHeight={"14px"} color={theme.palette.quaternary.light3} fontFamily={"Manrope"} textAlign={"center"} padding={"0px 0px 0px 0px"} marginTop={"5px"}>
                                    {truncatedName}
                                </Typography>
                            </Box>
                            
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

export type {ReferenceImageInput, ReferenceImagesGalleryProps};
export default ReferenceImagesGallery;

