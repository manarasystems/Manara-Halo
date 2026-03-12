import {Box, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import axios from "axios";
import {useEffect, useState} from "react";

interface ReferenceItemCardProps {
    index: number;
    itemNumber: string;
    token: string;
    SOD_API_ENDPOINT: string;
    OnItemReferenceValidated: (index: number, isValidated: boolean, showInfo: boolean) => void;
}

function ReferenceItemCard({index, itemNumber, token, SOD_API_ENDPOINT, OnItemReferenceValidated}: ReferenceItemCardProps) {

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
            OnItemReferenceValidated(index, false, !(itemNumber.length < 1));
            return <></>;
        }
        try {
            const response = await axios.get(`${SOD_API_ENDPOINT}/get_eshop_item_data`, {
                params: {
                    sku: itemNumber,
                },
                headers: {
                    Accept: 'application/json',
                    Authorization: token,
                },
            });
            const itemData = response.data;
            if(itemData.itemType && itemData.itemMetal) {
                OnItemReferenceValidated(index, true, false);
                return response.data ? (
                    <>
                        <Box width={"100%"} border={`1px solid ${theme.palette.primary.light3}`} borderRadius={"5px"} padding={"17px"} display={"flex"}
                             flexDirection={"row"} flexWrap={{xs:"wrap", sm:"nowrap"}} boxSizing={"border-box"} margin={"0px 0px 20px 0px"}>
                            <Box width={{xs:"100%", sm:"max-content"}} display={"flex"} justifyContent={"center"} padding={{xs:"0px 0px 10px 0px", sm:"0px 0px 0px 0px"}}>
                                <img src={`https://images.gabrielny.com/assets/${itemNumber}-1.jpg?w=300&h=300`} alt={itemNumber} style={{width:'150px', borderRadius:"15px"}}/>
                            </Box>
                            <Box display={"flex"} flexDirection={"column"} padding={{xs:"0px 0px 0px 0px", sm:"0px 0px 0px 10px"}}  width={{xs:"100%", sm:"calc( 100% - 150px )"}}>
                                <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} margin={"0px 0px 10px 0px"}>
                                    <Typography fontSize={"14px"} lineHeight={"18px"} fontWeight={700} color={theme.palette.primary.main} fontFamily={"Nunito Sans"}>{itemNumber}</Typography>
                                    {/*<PrimaryLink disabled={false} href={`https://b2b.gabrielny.com/product/${itemNumber}`}>CONFIGURE</PrimaryLink>*/}
                                </Box>
                                <Box display={"flex"} flexDirection={"column"} padding={{xs:"10px 10px 10px 10px", sm:"15px 20px 15px 20px"}} borderRadius={"10px"}
                                     flexGrow={1} bgcolor={theme.palette.primary.light6}>
                                    <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={700} color={theme.palette.primary.main} fontFamily={"Nunito Sans"}>
                                        Item information
                                    </Typography>
                                    <Box display={"flex"} flexDirection={{xs:"column", sm:"row"}} justifyContent={"space-between"}>
                                        <Box display={"flex"} flexDirection={"column"} margin={"0px 10px 0px 0px"}>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.primary.main} fontFamily={"Nunito Sans"}>
                                                Size: {(itemData.itemSize ? itemData.itemSize : "-")}
                                            </Typography>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.primary.main} fontFamily={"Nunito Sans"}>
                                                Item Type: {(itemData.categoryName ? itemData.categoryName : (itemData.itemType ? itemData.itemType : "-"))}
                                            </Typography>
                                        </Box>
                                        <Box display={"flex"} flexDirection={"column"}>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.primary.main} fontFamily={"Nunito Sans"}>
                                                Metal: {(itemData.metalName ? itemData.metalName : (itemData.itemMetal ? itemData.itemMetal : "-"))}
                                            </Typography>
                                            <Typography fontSize={"12px"} lineHeight={"20px"} fontWeight={400} color={theme.palette.primary.main} fontFamily={"Nunito Sans"}>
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
                OnItemReferenceValidated(index, false, true);
                return <></>;
            }
        } catch (error) {
            OnItemReferenceValidated(index, false, true);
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
