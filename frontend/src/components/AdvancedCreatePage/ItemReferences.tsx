import GabrielTextField from "../GabrielComponents/FormFields/GabrielTextField.tsx";
import {Box} from "@mui/material";
import React, {useState} from "react";
import ReferenceItemCard from "./ReferenceItemCard.tsx";
import axios from "axios";
import {theme} from "../../Theme.tsx";
import {GabrielMenuItem} from "../GabrielComponents/FormFields/GabrielSelectList.tsx";

interface ItemReference {
    itemNumber: string;
    validated: boolean;
}

interface ItemSuggestion {
    itemCode: string;
    status: string;
    division: string;
}

interface ItemReferencesProps {
    fullWidth?: boolean;
    label?: string;
    helperText?: string;
    placeholder?: string;
    references?: ItemReference[];
    allItemsReferences?: ItemReference[]; // All references from all items to check duplicates
    token: string;
    SOD_API_ENDPOINT: string;
    onDelete: (index: number, referenceIndex: number) => void;
    onReferenceEntered: (index: number, referenceNumber: string) => void;
    OnItemReferenceValidated: (index: number, referenceItemNumber: number, isValidated: boolean, showInfo: boolean) => void;
    index: number;
    disabled?: boolean;
}

function ItemReferences({fullWidth = true, label = '', helperText = '', placeholder = '', references, allItemsReferences, onDelete, onReferenceEntered, index, token, SOD_API_ENDPOINT, OnItemReferenceValidated, disabled = false} : ItemReferencesProps) {
    const [referenceTextValue, setReferenceTextValue] = useState<string>('');
    const [suggestions, setSuggestions] = useState<ItemSuggestion[]>([]);

    // Check if reference is duplicate across all items
    const isDuplicate = (referenceNumber: string): boolean => {
        if (!allItemsReferences || allItemsReferences.length === 0) return false;
        const referenceTrimmed = referenceNumber.trim().toUpperCase();
        return allItemsReferences.some(ref => ref.itemNumber.trim().toUpperCase() === referenceTrimmed);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && onReferenceEntered) {
            const trimmedValue = referenceTextValue.trim();
            if (trimmedValue && !isDuplicate(trimmedValue)) {
                onReferenceEntered(index, trimmedValue);
                setReferenceTextValue('');
            } else {
                setReferenceTextValue('');
            }
        }
    }

    const handleReferencesTextFieldChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        const lastChar = value.slice(-1);
        if(value.length < 30 && lastChar !== ',') {
            setReferenceTextValue(value);
        }
        if (value.length > 3)
        {
            fetchItemTypes(value);
        }
    }

    const onBlurHandler = (_: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setTimeout(() => {
            setSuggestions([]);
            const trimmedValue = referenceTextValue.trim();
            if (trimmedValue && !isDuplicate(trimmedValue)) {
                onReferenceEntered(index, trimmedValue);
                setReferenceTextValue('');
            } else {
                setReferenceTextValue('');
            }
        }, 200);
    }

    const handleSuggestionClick = (itemCode: string) => {
        if (!isDuplicate(itemCode)) {
            onReferenceEntered(index, itemCode);
            setReferenceTextValue('');
            setSuggestions([]);
        } else {
            // Silently ignore duplicate - just clear the input
            setReferenceTextValue('');
            setSuggestions([]);
        }
    }

    const fetchItemTypes = async (itemNumber: string) => {
        axios.get(SOD_API_ENDPOINT+'/get-reference-item-suggestions', {
            params: {
                sku:itemNumber.toUpperCase(),
                limit: 10,
            },
            headers: {
                Accept: 'application/json',
                Authorization: token,
            }
        })
            .then(function (response) {
                if(Array.isArray(response.data)) {
                    setSuggestions(response.data);
                }
            })
            .catch(function (error) {
                console.log(error);
            })
            .finally(function () {
            });
    };

    return (
        <Box width={"100%"} display={"flex"} flexDirection={"column"} position={"relative"}>
            <Box width={"100%"} position={"relative"} zIndex={2}>
                <GabrielTextField fullWidth={fullWidth} label={label} onKeyDown={handleKeyDown} placeholder={placeholder} helperText={helperText} onBlurEvent={onBlurHandler} onChange={handleReferencesTextFieldChanged} value={referenceTextValue} disabled={disabled}/>
                {(suggestions.length > 0 ? (
                        <Box position={"absolute"} top={"100%"} width={"100%"}>
                            <Box display={"flex"} flexDirection={"column"} sx={{ backgroundColor: theme.palette.quaternary.light11, width: "100%",
                                borderRadius: '10px !important', marginTop: '5px', maxHeight: "300px", overflowY: "auto",
                                '&::-webkit-scrollbar' : {display: "none !important", scrollbarWidth: 'none !important'},
                                boxShadow: "0px 5px 5px -3px rgba(0,0,0,0.2),0px 8px 10px 1px rgba(0,0,0,0.14),0px 3px 14px 2px rgba(0,0,0,0.12)"
                            }}>
                                {suggestions
                                    .filter(suggestion => !isDuplicate(suggestion.itemCode))
                                    .map((suggestion: ItemSuggestion, index: number) => {
                                        return (<GabrielMenuItem key={index} onClick={() => handleSuggestionClick(suggestion.itemCode)}>
                                            {suggestion.itemCode}
                                        </GabrielMenuItem>);
                                    })}
                            </Box>
                        </Box>
                ) : "")}
            </Box>
            <Box display={"flex"} width={"100%"} flexDirection={"column"} margin={"20px 0px 20px 0px"}>
                {references && references.length > 0 && (
                    references.map((singleItem: ItemReference, referenceIndex: number) => (
                        <ReferenceItemCard index={index} itemNumber={singleItem.itemNumber} token={token} SOD_API_ENDPOINT={SOD_API_ENDPOINT}
                                           OnItemReferenceValidated={OnItemReferenceValidated} onDelete={onDelete} referenceItemIndex={referenceIndex}/>
                    ))
                )}
            </Box>
        </Box>
    );
}
export default ItemReferences;
