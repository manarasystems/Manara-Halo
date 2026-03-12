import {Box, SelectChangeEvent, styled, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import {useEffect, useState} from "react";
import {FILES_PATH} from "../../constants/appConstants.tsx";
import ReactPlayer from "react-player";
import {PrimaryLink} from "../GabrielComponents/GabrielComponents.tsx";
import axios from "axios";

interface FilesViewerDrawerContentProps {
    parentRequestNumber: string;
    poNumber: string;
    cadNumber: string;
    versionNumber: number;
    canViewPrice: boolean;
    SOD_API_ENDPOINT: string;
    token: string;
    items: any;
    onItemShare: (fileName: string) => void;
}

const FileTitle = styled(Typography) (() => ({
    fontFamily: "Manrope",
    fontSize: "16px",
    fontWeight: "600",
    lineHeight: "24px",
    textAlign: "left",
    marginBottom: "20px",
    wordBreak: "break-word",
    [theme.breakpoints.down('sm')]: {
        fontSize: "14px",
        lineHeight: "18px",
    },
}));

const FileRoundedBox = styled(Box) (() => ({
    display: "flex",
    flexDirection: "column",
    position: "relative",
    borderRadius: "10px",
    padding: "20px",
    border: "solid 1px " + theme.palette.quaternary.light3,
    backgroundColor: theme.palette.quaternary.light9,
}));

const FileRoundedBoxWrapper = styled(Box) (() => ({
    display: "flex",
    flexDirection: "column",
    position: "relative",
    zIndex: "1",
    marginTop: "30px",
}));

function FilesViewerDrawerContent({parentRequestNumber, canViewPrice = false, items, cadNumber, versionNumber, poNumber, SOD_API_ENDPOINT, token} : FilesViewerDrawerContentProps) {
    const [selectedVersionOptions, setSelectedVersionOptions] = useState<number>(1);
    const [versionOptions, setVersionOptions] = useState<{ value: number; text: string }[]>([]);

    const [selectedRevisionOption, setSelectedRevisionOption] = useState<string>('');
    const [revisionOptions, setRevisionsOptions] = useState<{ value: number; text: string }[]>([]);

    const [videoPlayerUrl, setVideoPlayerUrl] = useState<string>('');

    useEffect(() => {
        let versions: any = [];
        let gotTheFirstRevisionsSet = false;
        items.forEach((item: any, _:number) => {
            versions.push({ value: item.key, text: (item.key == 0 ? 'Initial' : `Version ${item.key}`) });
            if (!gotTheFirstRevisionsSet) {
                setRevisionsOnVersionChanged(item.items, 0, false);
                gotTheFirstRevisionsSet = true;
            }
        });
        if(versions.length > 0) {
            setVersionOptions(versions);
            setSelectedVersionOptions(versions[0].value);
        }
    }, [items]);

    useEffect(() => {
        setSelectedVersionOptions(versionNumber);
        const index = items.findIndex((entry: any) => entry.key == versionNumber);
        setRevisionsOnVersionChanged(items[index].items, 0, false);

        setSelectedRevisionOption(cadNumber);
        setVideoPlayerUrl(`${FILES_PATH}${parentRequestNumber}/${cadNumber}.mp4`);
        checkSTLFile(`${parentRequestNumber}/${cadNumber}.stl`);
    }, [cadNumber, versionNumber]);

    const onVersionChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        const index = items.findIndex((entry: any) => entry.key == value);

        setRevisionsOnVersionChanged(items[index].items, 0);
        setSelectedVersionOptions(value);
    }

    const setRevisionsOnVersionChanged = (itemVersions: any, selected: number, refreshLinks = true) => {
        let revisions: any = [];
        itemVersions.forEach((revision: any, _: number) => {
            revisions.push({ value: revision.CAD_Design_No, text: (revision.CAD_Design_No) });
        });
        if(revisions.length > 0) {
            setRevisionsOptions(revisions);
            setSelectedRevisionOption(revisions[selected].value);
            if (refreshLinks) {
                setVideoPlayerUrl(`${FILES_PATH}${parentRequestNumber}/${revisions[selected].value}.mp4`);
                checkSTLFile(`${parentRequestNumber}/${revisions[selected].value}.stl`);
            }
        }
    }

    const onRevisionChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number, refreshLinks = true) => {
        const value: any = event.target.value;
        setSelectedRevisionOption(value);
        if (refreshLinks) {
            setVideoPlayerUrl(`${FILES_PATH}${parentRequestNumber}/${value}.mp4`);
            checkSTLFile(`${parentRequestNumber}/${value}.stl`);
        }
    }

    const [STLFileElement, setSTLFileElement] = useState<JSX.Element | ''>('');

    const checkSTLFile = async (filePath: string) => {
        const result = await getSTLFile(filePath);
        setSTLFileElement(result);
    };

    const getSTLFile = async (filePath: string): Promise<JSX.Element | ''> => {
        try {
            const response = await axios.get(`${SOD_API_ENDPOINT}/check-file-exists`, {
                params: {
                    filePath: filePath,
                },
                headers: {
                    Accept: 'application/json',
                    Authorization: token,
                },
            });
            return response.data === true ? (
                <FileRoundedBoxWrapper>
                    <PrimaryLink disabled={false} href={`${FILES_PATH}${filePath}`} target={'_blank'} sx={{textDecoration: 'none'}} display={"flex"} alignItems={"center"}
                                   color={theme.palette.primary.light1}><FileTitle>{canViewPrice ? '4' : '3'}. {filePath}</FileTitle></PrimaryLink>
                </FileRoundedBoxWrapper>
            ) : '';
        } catch (error) {
            return '';
        }
    };

    return (
        <>
            <Box display={"flex"} flexDirection={"row"} flexWrap={"wrap"} justifyContent={"space-between"} zIndex={3} position={"relative"} rowGap={"25px"}>
                <Box width={{xs: "100%", ms: "280px"}}>
                    <Typography fontSize={{xs:"18px", sm: "20px"}} lineHeight={{xs:"26px", sm: "26px"}} fontWeight={"600"} fontFamily={"Manrope"} color={theme.palette.quaternary.main}>
                        Design No. {parentRequestNumber}
                    </Typography>
                    <Typography fontSize={{xs:"18px", sm: "18px"}} lineHeight={{xs:"22px", sm: "22px"}} fontWeight={"400"} fontFamily={"Manrope"} color={theme.palette.quaternary.main}>
                        PO No. {poNumber}
                    </Typography>
                </Box>
                <Box display={"flex"} flexDirection={"column"}>
                    <Box  marginBottom={"10px"}>
                        <GabrielSelectList options={
                            versionOptions.map((option: any, index: number) => (
                                <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                            ))
                        } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onVersionChanged(e, 0)} label={'Version'} value={selectedVersionOptions} sx={{width: '300px'}}/>
                    </Box>
                    <Box >
                        <GabrielSelectList options={
                            revisionOptions.map((option: any, index: number) => (
                                <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                            ))
                        } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onRevisionChanged(e, 0)} label={'Item'} value={selectedRevisionOption} sx={{width: '300px'}}/>
                    </Box>
                </Box>
            </Box>
            <FileRoundedBoxWrapper sx={{marginTop: "40px"}}>
                <PrimaryLink disabled={false} href={`${FILES_PATH}${parentRequestNumber}/${selectedRevisionOption}.mp4`} target={'_blank'} >
                    <FileTitle>1. {parentRequestNumber}/{selectedRevisionOption}.mp4</FileTitle></PrimaryLink>
                <FileRoundedBox>
                    <ReactPlayer url={videoPlayerUrl} width={"100%"} controls={true}/>
                </FileRoundedBox>
            </FileRoundedBoxWrapper>
            <FileRoundedBoxWrapper>
                <PrimaryLink disabled={false} href={`${FILES_PATH}${parentRequestNumber}/${selectedRevisionOption}.pdf`} target={'_blank'} sx={{textDecoration: 'none'}}>
                    <FileTitle>2. {parentRequestNumber}/{selectedRevisionOption}.pdf</FileTitle></PrimaryLink>
                <FileRoundedBox>
                    <iframe style={{width:"100%", height: "500px"}} src={`${FILES_PATH}${parentRequestNumber}/${selectedRevisionOption}.pdf`}
                            frameBorder="0"></iframe>
                </FileRoundedBox>
            </FileRoundedBoxWrapper>
            {(canViewPrice ? (
                <FileRoundedBoxWrapper>
                    <PrimaryLink disabled={false} href={`${FILES_PATH}${parentRequestNumber}/${selectedRevisionOption}.xlsx`} target={'_blank'} sx={{textDecoration: 'none'}} display={"flex"} alignItems={"center"}
                          color={theme.palette.primary.light1}><FileTitle>3. {parentRequestNumber}/{selectedRevisionOption}.xlsx</FileTitle></PrimaryLink>
                </FileRoundedBoxWrapper>
            ) : '')}
            {STLFileElement}
        </>
    )
}

export default FilesViewerDrawerContent;
