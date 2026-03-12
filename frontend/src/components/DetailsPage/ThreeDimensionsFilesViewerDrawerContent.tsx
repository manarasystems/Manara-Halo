import {Box, SelectChangeEvent, Typography, useMediaQuery} from "@mui/material";
import {theme} from "../../Theme.tsx";
import GabrielSelectList, {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";
import {useEffect, useState} from "react";
import {SecondaryLink} from "../GabrielComponents/GabrielComponents.tsx";

interface ThreeDimensionsFilesViewerDrawerContentProps {
    items: any;
    versionNumber: number;
    threeDUrl: string;
    parentRequestNumber: string;
    poNumber: string;
}

function ThreeDimensionsFilesViewerDrawerContent({items, threeDUrl, versionNumber, parentRequestNumber, poNumber} : ThreeDimensionsFilesViewerDrawerContentProps) {
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('ms'));
    const [selectedVersionOptions, setSelectedVersionOptions] = useState<number>(1);
    const [versionOptions, setVersionOptions] = useState<{ value: number; text: string }[]>([]);

    const [selectedRevisionOption, setSelectedRevisionOption] = useState<string>('');
    const [revisionOptions, setRevisionsOptions] = useState<{ value: number; text: string }[]>([]);

    useEffect(() => {
        let versions: any = [];
        let gotTheFirstRevisionsSet = false;
        items.forEach((item: any, _:number) => {
            versions.push({ value: item.key, text: (item.key == 0 ? 'Initial' : `Version ${item.key}`) });
            if (!gotTheFirstRevisionsSet) {
                setRevisionsOnVersionChanged(item.items, 0);
                gotTheFirstRevisionsSet = true;
            }
            if(versions.length > 0) {
                setVersionOptions(versions);
                setSelectedVersionOptions(versions[0].value);
            }
        });

    }, [items]);

    useEffect(() => {
        setSelectedVersionOptions(versionNumber);
        const index = items.findIndex((entry: any) => entry.key == versionNumber);
        setRevisionsOnVersionChanged(items[index].items, 0);

        setSelectedRevisionOption(threeDUrl);
    }, [threeDUrl, versionNumber]);

    const onVersionChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        const index = items.findIndex((entry: any) => entry.key == value);

        setRevisionsOnVersionChanged(items[index].items, 0);
        setSelectedVersionOptions(value);
    }

    const setRevisionsOnVersionChanged = (itemVersions: any, selected: number) => {
        let revisions: any = [];
        itemVersions.forEach((revision: any, _: number) => {
            revisions.push({ value: revision.Gabriel_Web3D_URL, text: (revision.CAD_Design_No) });
        });
        if(revisions.length > 0) {
            setRevisionsOptions(revisions);
            setSelectedRevisionOption(revisions[selected].value);
        }
    }

    const onRevisionChanged = (event: SelectChangeEvent<HTMLInputElement>, _:number) => {
        const value: any = event.target.value;
        setSelectedRevisionOption(value);
    }

    return (
        <>
            <Box height={"100%"} display={"flex"} flexDirection={"row"} flexWrap={"wrap"} justifyContent={"space-between"} zIndex={3} position={"relative"} rowGap={"25px"}>
                <Box width={{xs: "100%", ms: "280px"}} >
                    <Typography fontSize={{xs:"18px", sm: "18px"}} lineHeight={{xs:"26px", sm: "26px"}} fontWeight={"600"} fontFamily={"Manrope"} color={theme.palette.quaternary.main}>
                        Design No. {parentRequestNumber}
                    </Typography>
                    <Typography fontSize={{xs:"18px", sm: "18px"}} lineHeight={{xs:"26px", sm: "26px"}} fontWeight={"400"} fontFamily={"Manrope"} color={theme.palette.quaternary.main}>
                        PO No. {poNumber}
                    </Typography>
                    <SecondaryLink disabled={false} href={selectedRevisionOption} target={"_blank"}>Expand View</SecondaryLink>
                </Box>
                <Box display={"flex"} flexDirection={"row"}>
                    <Box marginLeft={{xs: '0px', ms: '20px'}}>
                        <GabrielSelectList options={
                            versionOptions.map((option: any, index: number) => (
                                <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                            ))
                        } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onVersionChanged(e, 0)} label={'Version'} value={selectedVersionOptions} sx={{width: '150px'}}/>
                    </Box>
                    <Box marginLeft={'20px'}>
                        <GabrielSelectList options={
                            revisionOptions.map((option: any, index: number) => (
                                <GabrielMenuItem key={index} value={option.value}>{option.text}</GabrielMenuItem>
                            ))
                        } onChange={(e: SelectChangeEvent<HTMLInputElement>) => onRevisionChanged(e, 0)} label={'Item'} value={selectedRevisionOption} sx={{width: '150px'}}/>
                    </Box>
                </Box>
            </Box>
            <Box display={"flex"} flexDirection={"row"} justifyContent={"center"} position={"relative"} margin={"-120px 0px 0px 0px"} zIndex={"1"}>
                <Box position={"absolute"} left={"0px"} right={"0px"} top={"0px"} width={"100%"} height={{xs: "180px", ms: "150px"}} bgcolor={theme.palette.quaternary.light11}></Box>
                <iframe src={selectedRevisionOption} width={isSmallScreen ? "300px" : "640px"} style={{border: "none", height: "1150px"}}/>
            </Box>
        </>
    )
}

export default ThreeDimensionsFilesViewerDrawerContent;
