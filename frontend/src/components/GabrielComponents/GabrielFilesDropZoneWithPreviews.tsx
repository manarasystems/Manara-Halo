import { Box, Typography } from "@mui/material";
import { theme } from "../../Theme.tsx";
import CloseIcon from "@mui/icons-material/Close";
import { useDropzone, FileRejection } from "react-dropzone";
import { useCallback, useEffect, useState } from "react";
import AttachFileIcon from '@mui/icons-material/AttachFile';

interface FileUploaderProps {
    index: number;
    onDrop: (acceptedFiles: File[], fileIndex: number) => void;
    onRejectedFiles?: (rejectedFiles: FileRejection[], fileIndex: number) => void;
    onDelete: (index: number, fileIndex: number) => void;
    files: File[];
    disclaimer?: string;
    unsupportedFileFormatError?: boolean;
    unsupportedFileFormatErrorText?: string;
    notSupportedFileError?: boolean;
    notSupportedFileErrorText?: string;
}

function GabrielFilesDropZoneWithPreview({ index, onDrop, onRejectedFiles, onDelete, files, unsupportedFileFormatError = false, unsupportedFileFormatErrorText = "", notSupportedFileError = false, notSupportedFileErrorText = ""}: FileUploaderProps) {
    const [previews, setPreviews] = useState<string[]>([]);

    const { getRootProps, getInputProps } = useDropzone({
        onDrop: useCallback(
            (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
                onDrop(acceptedFiles, index);
                if (onRejectedFiles && rejectedFiles.length > 0) {
                    onRejectedFiles(rejectedFiles, index);
                }
            },
            [onDrop, onRejectedFiles, index]
        ),
        accept: {
            'image/png': ['.png'],
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/gif': ['.gif'],
            'image/x-dwg': ['.dwg'],
            'video/mp4': ['.mp4'],
            'application/pdf': ['.pdf'],
            'application/x-3dm': ['.3dm'],
            'application/octet-stream': ['.3dm']
        },
        multiple: true
    });

    // Generate previews for image files
    useEffect(() => {
        const newPreviews = files.map(file => {
            if (file.type.startsWith("image/")) {
                return URL.createObjectURL(file);
            }
            return ""; // fallback for non-image files
        });
        setPreviews(newPreviews);

        return () => {
            newPreviews.forEach(url => url && URL.revokeObjectURL(url));
        };
    }, [files]);

    return (
        <Box width={"100%"}>
            <Box {...getRootProps()} width={"100%"} height={"87px"} bgcolor={theme.palette.quaternary.light10} borderRadius={"5px"} border={"dashed 1px "+theme.palette.quaternary.light9} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} sx={{cursor: "pointer"}} margin={"0px 0px 15px 0px"}>
                <input {...getInputProps()} />
                <Typography color={theme.palette.quaternary.light3} fontFamily={"Manrope"} fontWeight={600} fontSize={{xs: "16px", sm:"18px"}} lineHeight={{xs: "24px", sm:"26px"}} textAlign={"center"}>Upload Reference Images</Typography>
                <Typography color={theme.palette.quaternary.light7} fontFamily={"Manrope"} fontWeight={400} fontSize={"12px"} lineHeight={"16px"} textAlign={"center"}>Only JPEG and PNG files will be used for instant image generation</Typography>
                {/* {disclaimer ? (
                    <Typography color={theme.palette.primary.light2} fontFamily={"Manrope"} fontWeight={400} fontSize={"12px"} lineHeight={"16px"} textAlign={"center"}>{disclaimer}</Typography>
                ) : ''} */}
            </Box>
            {notSupportedFileError && notSupportedFileErrorText ? (
                <Box 
                    width={"100%"} 
                    border={`1px solid ${theme.palette.warning.light5}`}
                    bgcolor={theme.palette.warning.NewHorizonSeeker}
                    borderRadius={"4px"} 
                    padding={"10px 20px"} 
                    margin={"0px 0px 15px 0px"}
                    boxSizing={"border-box"}
                    display={"flex"}
                    flexDirection={"row"}
                    alignItems={"center"}
                    gap={"12px"}
                >
                    <Box 
                        display={"flex"} 
                        alignItems={"center"} 
                        justifyContent={"center"}
                        flexShrink={0}
                        sx={{ marginTop: "2px" }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fillRule="evenodd" clipRule="evenodd" d="M2.25 12C2.25 6.61522 6.61522 2.25 12 2.25C17.3848 2.25 21.75 6.61522 21.75 12C21.75 17.3848 17.3848 21.75 12 21.75C6.61522 21.75 2.25 17.3848 2.25 12ZM12 8.25C12.4142 8.25 12.75 8.58579 12.75 9V12.75C12.75 13.1642 12.4142 13.5 12 13.5C11.5858 13.5 11.25 13.1642 11.25 12.75V9C11.25 8.58579 11.5858 8.25 12 8.25ZM12 16.5C12.4142 16.5 12.75 16.1642 12.75 15.75C12.75 15.3358 12.4142 15 12 15C11.5858 15 11.25 15.3358 11.25 15.75C11.25 16.1642 11.5858 16.5 12 16.5Z" fill={theme.palette.warning.light5}/>
                        </svg>
                    </Box>
                    <Typography 
                        color={theme.palette.warning.light5} 
                        fontFamily={"Manrope"} 
                        fontWeight={600} 
                        fontSize={"14px"} 
                        lineHeight={"18px"}
                        flex={1}
                    >
                        {notSupportedFileErrorText}
                    </Typography>
                </Box>
            ) : null}
            {unsupportedFileFormatError && unsupportedFileFormatErrorText ? (
                <Box 
                    width={"100%"} 
                    border={`1px solid ${theme.palette.inProgress.light5}`}
                    bgcolor={theme.palette.inProgress.light10}
                    borderRadius={"4px"} 
                    padding={"10px 20px"} 
                    margin={"0px 0px 15px 0px"}
                    boxSizing={"border-box"}
                    display={"flex"}
                    flexDirection={"row"}
                    alignItems={"center"}
                    gap={"12px"}
                >
                    <Box 
                        display={"flex"} 
                        alignItems={"center"} 
                        justifyContent={"center"}
                        flexShrink={0}
                        sx={{ marginTop: "2px" }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fillRule="evenodd" clipRule="evenodd" d="M2.25 12C2.25 6.61522 6.61522 2.25 12 2.25C17.3848 2.25 21.75 6.61522 21.75 12C21.75 17.3848 17.3848 21.75 12 21.75C6.61522 21.75 2.25 17.3848 2.25 12ZM12 8.25C12.4142 8.25 12.75 8.58579 12.75 9V12.75C12.75 13.1642 12.4142 13.5 12 13.5C11.5858 13.5 11.25 13.1642 11.25 12.75V9C11.25 8.58579 11.5858 8.25 12 8.25ZM12 16.5C12.4142 16.5 12.75 16.1642 12.75 15.75C12.75 15.3358 12.4142 15 12 15C11.5858 15 11.25 15.3358 11.25 15.75C11.25 16.1642 11.5858 16.5 12 16.5Z" fill="#FF9800"/>
                        </svg>
                    </Box>
                    <Typography 
                        color={theme.palette.inProgress.light5} 
                        fontFamily={"Manrope"} 
                        fontWeight={600} 
                        fontSize={"14px"} 
                        lineHeight={"18px"}
                        flex={1}
                    >
                        {unsupportedFileFormatErrorText}
                    </Typography>
                </Box>
            ) : null}
            <Box display={"flex"} width={"100%"} flexWrap={"wrap"} columnGap={"10px"} rowGap={"10px"} marginBottom={"30px"}>
                {files.map((file, fileIndex) => (
                    <Box width={{xs:"calc( 33% - (20px / 3) )", sm:"calc( 25% - (40px / 5) )"}} marginBottom={"25px"}>
                        <Box key={fileIndex} border={"none"} height={{xs:"calc( 100% + 15px )", sm:"calc( 100% + 25px )"}} bgcolor={theme.palette.quaternary.light10} borderRadius={"10px"} display={"flex"} alignItems={"center"} position={"relative"} boxSizing={"border-box"}>
                            <Box width={"100%"} padding={"100% 0px 0px 0px"} />
                            <Box position={"absolute"} padding={"5px 10px 5px 10px"} width={"100%"} height={"100%"} top={"0px"} bottom={"0px"} left={"0px"} right={"0px"} boxSizing={"border-box"}>
                                {file.type.startsWith("image/") && previews[fileIndex] ? (
                                    <Box display={"flex"} flexDirection={"column"} height={"100%"} justifyContent={"flex-start"}>
                                        <Box height={"80%"}>
                                            <img src={previews[fileIndex]} alt={file.name} style={{height: "90%", width: "100%", objectFit: "cover", borderRadius: "10px",}}/>
                                        </Box>
                                        <Box height={"20%"} display={"flex"} flexDirection={"column"} justifyContent={"flex-start"} padding={"0px 0px 10px 0px"}>
                                            <Typography color={theme.palette.quaternary.light4} fontFamily={"Manrope"} fontWeight={600} fontSize={{xs: "8px", sm:"10px"}} lineHeight={{xs: "14px", sm: "16px"}}
                                                        width={"100%"} sx={{wordBreak: "break-all"}} textAlign={"center"} >
                                                            {/* {file.name} */}
                                                {file.name.length > 20 ? "..." + file.name.slice((file.name.length -20), file.name.length)  : file.name}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ) : (
                                    <Box display={"flex"} flexDirection={"column"} color={theme.palette.quaternary.light4} alignItems={"center"} justifyContent={"center"} height={"100%"}>
                                        <AttachFileIcon sx={{color:"inherit", fontSize:"30px"}}/>
                                        <Typography color={theme.palette.quaternary.light4} fontFamily={"Manrope"} fontWeight={600} fontSize={{xs: "11px", sm:"12px"}} lineHeight={{xs: "16px", sm: "20px"}}
                                                    overflow={"hidden"} maxWidth={"100%"} sx={{wordBreak: "break-all"}} height={"auto"} textAlign={"center"}>
                                            {file.name.length > 20 ? "..." + file.name.slice((file.name.length -20), file.name.length)  : file.name}
                                        </Typography>
                                    </Box>
                                )}
                                <CloseIcon onClick={() => onDelete(index, fileIndex)} sx={{
                                    fontSize: "20px",
                                    color: theme.palette.quaternary.light4,
                                    cursor: "pointer",
                                    margin: "0px 0px 0px 7px",
                                    position: "absolute",
                                    top: "4px",
                                    right: "4px",
                                }}/>
                            </Box>
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default GabrielFilesDropZoneWithPreview;
