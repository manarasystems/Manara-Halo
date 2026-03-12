import {Box, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import axios from "axios";
import {useEffect, useState} from "react";
import {PrimaryLink} from "../GabrielComponents/GabrielComponents.tsx";

interface ReferenceItemCardProps {
    index: number;
    itemNumber: string;
    token: string;
    itemValidated?: string;
    SOD_API_ENDPOINT: string;
    OnItemReferenceValidated: (index: number, referenceIndex: number, isValidated: boolean, showInfo: boolean) => void;
    onDelete: (index: number, referenceIndex: number) => void;
    referenceItemIndex: number;
}

function ReferenceItemCard({index, itemNumber, token, SOD_API_ENDPOINT, OnItemReferenceValidated, referenceItemIndex, onDelete}: ReferenceItemCardProps) {

    const [itemCardElement, setItemCardElement] = useState<JSX.Element>(<></>);

    useEffect(() => {
        checkAndSetItemCard(itemNumber);
    }, [itemNumber]);

    const checkAndSetItemCard = async (itemNumber: string) => {
        const result: JSX.Element = await getItemCard(itemNumber);
        setItemCardElement(result);
    };

    const getItemCard = async (itemNumber: string): Promise<JSX.Element> => {
        if (!itemNumber || itemNumber.length < 6) {
            OnItemReferenceValidated(index, referenceItemIndex, false, !(itemNumber.length < 1));
            return <></>;
        }
        try {
            const response = await axios.get(`${SOD_API_ENDPOINT}/get_eshop_item_data`, {
                params: {
                    sku: itemNumber.trim(),
                },
                headers: {
                    Accept: 'application/json',
                    Authorization: token,
                },
            });
            const itemData = response.data;
            if(itemData.itemType && itemData.itemMetal) {
                OnItemReferenceValidated(index, referenceItemIndex, true, false);
                return response.data ? (
                    <>
                        <Box width={"100%"} border={`1px solid ${theme.palette.quaternary.light9}`} borderRadius={"5px"} padding={"17px"} display={"flex"}
                             flexDirection={{xs:"column", lg:"row"}} boxSizing={"border-box"} margin={"0px 0px 20px 0px"} gap={"15px"}>
                            <Box width={{xs:"100%", lg:"150px"}} display={"flex"} justifyContent={"center"} alignItems={"center"}>
                                <img src={`https://images.gabrielny.com/assets/${itemNumber.toUpperCase()}-1.jpg?w=300&h=300`} alt={itemNumber} style={{width:'100%', maxWidth:'150px', height:'auto', borderRadius:"15px"}}/>
                            </Box>
                            <Box display={"flex"} flexDirection={"column"} flex={"1"} minWidth={"0"}>
                                <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} margin={"0px 0px 10px 0px"}>
                                    <Typography fontSize={"14px"} lineHeight={"18px"} fontWeight={700} color={theme.palette.quaternary.main} fontFamily={"Manrope"}>{itemNumber.toUpperCase()}</Typography>
                                    <PrimaryLink disabled={false} onClick={() => onDelete(index, referenceItemIndex)}>Remove</PrimaryLink>
                                </Box>
                                <Box display={"flex"} flexDirection={"column"} padding={{xs:"10px 10px 10px 10px", sm:"15px 20px 15px 20px"}} borderRadius={"10px"}
                                     flexGrow={1} bgcolor={theme.palette.quaternary.light10}>
                                    <Typography fontSize={"14px"} lineHeight={"20px"} fontWeight={700} color={theme.palette.quaternary.main} fontFamily={"Manrope"}>
                                        Item information
                                    </Typography>
                                    <Box display={"flex"} flexDirection={{xs:"column", sm:"column"}} justifyContent={"space-between"}>
                                        <Box display={"flex"} flexDirection={"column"} margin={"0px 10px 0px 0px"}>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.quaternary.light3} fontFamily={"Manrope"}>
                                                Size: {(itemData.itemSize ? itemData.itemSize : "-")}
                                            </Typography>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.quaternary.light3} fontFamily={"Manrope"}>
                                                Item Type: {(itemData.categoryName ? itemData.categoryName : (itemData.itemType ? itemData.itemType : "-"))}
                                            </Typography>
                                        </Box>
                                        <Box display={"flex"} flexDirection={"column"}>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.quaternary.light3} fontFamily={"Manrope"}>
                                                Metal: {(itemData.metalName ? itemData.metalName : (itemData.itemMetal ? itemData.itemMetal : "-"))}
                                            </Typography>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.quaternary.light3} fontFamily={"Manrope"}>
                                                Stone Shape: {(itemData.itemStone ? itemData.itemStone : (itemData.stoneName ? itemData.stoneName : "-"))}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </>
                ) : <></>;
            } else {
                OnItemReferenceValidated(index, referenceItemIndex, false, true);
                return <></>;
            }
        } catch (error) {
            OnItemReferenceValidated(index, referenceItemIndex, false, true);
            return <></>;
        }
    };

    return (
        <>
            {itemCardElement}
        </>
    );
}
export default ReferenceItemCard;
