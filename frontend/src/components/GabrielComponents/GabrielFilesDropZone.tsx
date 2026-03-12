import {Box, Typography, useTheme} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import {useDropzone} from "react-dropzone";
import {useCallback, useEffect, useState} from "react";

interface FileUploaderProps {
    index: number;
    onDrop: (acceptedFiles: File[], fileIndex: number) => void;
    onDelete: (index: number, fileIndex: number) => void;
    files: File[];
}

function GabrielFilesDropZone ({ index, onDrop, onDelete, files} : FileUploaderProps) {
    const theme = useTheme();
    const [previews, setPreviews] = useState<string[]>([]);

    useEffect(() => {
        // Create preview URLs for image files
        const newPreviews = files.map(file => {
            if (file.type.startsWith('image/')) {
                return URL.createObjectURL(file);
            }
            return '';
        });
        setPreviews(newPreviews);

        // Cleanup function to revoke object URLs
        return () => {
            newPreviews.forEach(preview => {
                if (preview) URL.revokeObjectURL(preview);
            });
        };
    }, [files]);

    const { getRootProps, getInputProps } = useDropzone({
        onDrop: useCallback(
            (acceptedFiles: File[]) => onDrop(acceptedFiles, index),
            [onDrop, index]
        ),
        accept: {
            'image/png': ['.png'],
            'image/jpeg': ['.jpeg', ".jpg"],
            'image/gif': ['.gif'],
            'image/x-dwg': ['.dwg'],
            'video/mp4': ['.mp4'],
            'application/pdf': ['.pdf'],
            'application/x-3dm': ['.3dm'],
            'application/octet-stream': ['.3dm']},
        multiple: true
    });

    return (
        <Box width={"100%"}>
            <Box {...getRootProps()} width={"100%"} height={"87px"} bgcolor={theme.palette.quaternary.light10} borderRadius={"5px"} border={"dashed 1px "+theme.palette.quaternary.light9} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} sx={{cursor: "pointer"}} margin={"0px 0px 15px 0px"}>
                <input {...getInputProps()} />
                <Typography color={theme.palette.quaternary.light3} fontFamily={"Manrope"} fontWeight={500} fontSize={{xs: "12px", sm:"14px"}} lineHeight={{xs: "24px", sm:"26px"}} textAlign={"center"}>Upload Reference Images</Typography>
                <Typography color={theme.palette.quaternary.light7} fontFamily={"Manrope"} fontWeight={400} fontSize={"12px"} lineHeight={"16px"}>JPEG SVG PNG CAD GIF MP4 PDF 3DM</Typography>
            </Box>
            <Box display={"flex"} width={"100%"} flexWrap={"wrap"} columnGap={"10px"} rowGap={"10px"}>
                {files.map((file, fileIndex) => (
                    <Box width={{xs:"calc( 28% - (20px / 3) )", sm:"calc( 20% - (40px / 5) )"}} key={fileIndex}>
                        <Box border={"none"} bgcolor={theme.palette.quaternary.light10} borderRadius={"10px"} display={"flex"} alignItems={"center"} position={"relative"} boxSizing={"border-box"}>
                            <Box width={"100%"} padding={"100% 0px 0px 0px"} />
                            <Box position={"absolute"} padding={"10px 10px 10px 10px"} width={"100%"} height={"100%"} top={"0px"} bottom={"0px"} left={"0px"} right={"0px"} boxSizing={"border-box"}>
                                {file.type.startsWith("image/") && previews[fileIndex] ? (
                                    <Box display={"flex"} flexDirection={"column"} height={"100%"} justifyContent={"space-between"}>
                                        <img src={previews[fileIndex]} alt={file.name} style={{height: "95%", width: "100%", objectFit: "cover", borderRadius: "10px"}}/>
                                        <Box>
                                            <Typography color={theme.palette.quaternary.light4} fontFamily={"Manrope"} fontWeight={600} fontSize={{xs: "8px", sm:"10px"}} lineHeight={{xs: "14px", sm: "16px"}}
                                                        width={"100%"} sx={{wordBreak: "break-all"}} textAlign={"center"} marginTop={"5px"}>
                                                {file.name}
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

export default GabrielFilesDropZone;
