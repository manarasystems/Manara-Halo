import { useState, useEffect, useRef } from 'react';
import {
    Box,
    Modal,
    Typography,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    CircularProgress,
    FormControlLabel
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { PrimaryButton, SecondaryButton } from '../GabrielComponents/GabrielComponents';
import GabrielSelectList, { GabrielMenuItem } from '../GabrielComponents/FormFields/GabrielSelectList';
import GabrielTextField from '../GabrielComponents/FormFields/GabrielTextField';
import { theme } from '../../Theme';
import axios from 'axios';
import { GabrielCheckbox } from '../GabrielComponents/FormFields/GabrielCheckbox';
import {N8N_ESTIMATION_API_ENDPOINT} from "../../constants/apiEndpoints.tsx";

interface PriceEstimatorModalProps {
    open: boolean;
    onClose: () => void;
    imageUrl?: string;
    itemType?: string;
    metalType?: string;
    onPriceEstimated?: (priceRange: string) => void;
    onEstimationStart?: () => void;
    apiData?: any; // Data received from API to prefill the form
}

interface StoneGroup {
    present: boolean;
    stone_type: string;
    estimated_carat_per_stone?: string;
    total_quantity?: number;
    position?: string;
    description?: string;
    stone_shape: {
        code: string;
        name: string;
    };
    stone_cut: {
        code: string;
        name: string;
    };
}

function PriceEstimatorModal({ open, onClose, imageUrl, itemType, metalType, onPriceEstimated, onEstimationStart, apiData }: PriceEstimatorModalProps) {
    const [isEstimating, setIsEstimating] = useState(false);
    const [weightGrams, setWeightGrams] = useState<string>('');
    const [expandedAccordions, setExpandedAccordions] = useState<{ [key: string]: boolean }>({});
    const [stoneData, setStoneData] = useState<{ [key: string]: StoneGroup[] }>({});
    const [excludeCenterStone, setExcludeCenterStone] = useState(true);
    
    // Store editable form values
    const [formValues, setFormValues] = useState<{ [key: string]: any }>({});
    const [accordionWarnings, setAccordionWarnings] = useState<{ [key: string]: string | null }>({});
    const accordionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    useEffect(() => {
        if (apiData) {
            console.log('Processing API data:', apiData);
            
            // Extract weight_grams from Output_2
            if (apiData.Output_2?.Metal_Details?.weight_grams) {
                setWeightGrams(String(apiData.Output_2.Metal_Details.weight_grams));
            }
            
            // Process Output_3 to extract stone groups
            const processedData: { [key: string]: StoneGroup[] } = {};
            const accordionStates: { [key: string]: boolean } = {};
            const initialFormValues: { [key: string]: any } = {};
            
            if (apiData.Output_3) {
                Object.keys(apiData.Output_3).forEach(key => {
                    const data = apiData.Output_3[key];
                    if (Array.isArray(data) && data.length > 0) {
                        processedData[key] = data;
                        // Set accordion expanded state based on 'present' field
                        accordionStates[key] = data.some(item => item.present === true);
                        
                        // Initialize form values for each stone
                        data.forEach((stone, index) => {
                            const formKey = `${key}_${index}`;
                            initialFormValues[formKey] = {
                                stone_type: stone.stone_type || '',
                                stone_shape_code: stone.stone_shape?.code || '',
                                stone_cut_code: stone.stone_cut?.code || '',
                                estimated_carat_per_stone: stone.estimated_carat_per_stone || '',
                                total_quantity: stone.total_quantity !== undefined ? stone.total_quantity : '',
                                position: stone.position || '',
                                description: stone.description || ''
                            };
                        });
                    }
                });
            }
            
            setStoneData(processedData);
            setExpandedAccordions(accordionStates);
            setFormValues(initialFormValues);
            setAccordionWarnings({});
        }
    }, [apiData]);

    const stoneTypes = [
        { name: 'AMETHYST', code: 'AM' },
        { name: 'AQUAMARINE', code: 'AQ' },
        { name: 'BLACK DIAMOND', code: 'BD' },
        { name: 'BLACK SPINEL', code: 'BS' },
        { name: 'SWISS BLUE TOPAZ', code: 'BT' },
        { name: 'VS Clarity, G-H Color', code: 'D3' },
        { name: 'SI2 Clarity, G Color', code: 'D4' },
        { name: 'SI2 Clarity, H Color', code: 'D5' },
        { name: 'EMERALD', code: 'EA' },
        { name: 'GARNET', code: 'GN' },
        { name: 'LABGROWN', code: 'LG' },
        { name: 'LAPIS', code: 'LP' },
        { name: 'ONYX', code: 'OX' },
        { name: 'PERIDOT', code: 'PE' },
        { name: 'CULTURED PEARL', code: 'PL' },
        { name: 'RUBY', code: 'RA' },
        { name: 'SAPPHIRE', code: 'SA' },
        { name: 'WHITE MOTHER PEARL', code: 'WM' },
        { name: 'WHITE SAPPHIRE', code: 'WS' },
        { name: 'ROCK CRYSTAL & TURQUOISE', code: 'XT' }
    ];
    
    const stoneShapes = [
        { name: 'Bead', code: 'BD' },
        { name: 'Baguette', code: 'BG' },
        { name: 'Cushion Cut', code: 'CC' },
        { name: 'Drop', code: 'DP' },
        { name: 'Emerald Cut', code: 'EM' },
        { name: 'Fit Casting', code: 'FC' },
        { name: 'Heart', code: 'HT' },
        { name: 'Marquise', code: 'MQ' },
        { name: 'Octagon', code: 'OT' },
        { name: 'Oval', code: 'OV' },
        { name: 'Pear Shape', code: 'PS' },
        { name: 'Princess Cut', code: 'PR' },
        { name: 'Rectangular', code: 'REC' },
        { name: 'Round', code: 'RD' },
        { name: 'Square', code: 'SQ' }
    ];

    const stoneCuts = [
        { name: 'Regular Cut', code: 'R' },
        { name: 'Checkered board', code: 'C' },
        { name: 'Bar Cut', code: 'BC' },
        { name: 'Briolette', code: 'B' },
        { name: 'Cabochon', code: 'CB' },
        { name: 'Rose Cut', code: 'RC' },
        { name: 'Step Cut', code: 'ST' },
        { name: 'Cushion', code: 'CC' },
        { name: 'Round', code: 'RD' },
        { name: 'Radiant Cut', code: 'RA' },
        { name: 'Octagon', code: 'OT' },
        { name: 'Half Moon', code: 'HM' },
        { name: 'Cushion Cut', code: 'CU' },
        { name: 'Group', code: 'GR' },
        { name: 'Emerald Cut', code: 'EC' },
        { name: 'Double Cabourchon', code: 'DC' },
        { name: 'Fancy Cut', code: 'FC' },
        { name: 'Bead', code: 'BD' },
        { name: 'Flower', code: 'F' },
        { name: 'Hexagon', code: 'HG' }
    ];

    const formatAccordionTitle = (key: string): string => {
        return key
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    };

    const handleAccordionChange = (key: string) => {
        setExpandedAccordions(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const handleResetStoneGroup = (key: string) => {
        setFormValues(prev => {
            const updatedValues = { ...prev };
            const stones = stoneData[key] || [];

            stones.forEach((stone, index) => {
                const formKey = `${key}_${index}`;
                const existingValues = updatedValues[formKey] || {};

                const resetValues: any = {
                    stone_type: '',
                    stone_shape_code: '',
                    stone_cut_code: ''
                };

                if (stone.estimated_carat_per_stone !== undefined || existingValues.estimated_carat_per_stone !== undefined) {
                    resetValues.estimated_carat_per_stone = '0';
                }

                if (stone.total_quantity !== undefined || existingValues.total_quantity !== undefined) {
                    resetValues.total_quantity = '0';
                }

                if (stone.position !== undefined || existingValues.position !== undefined) {
                    resetValues.position = '';
                }

                if (stone.description !== undefined || existingValues.description !== undefined) {
                    resetValues.description = '';
                }

                updatedValues[formKey] = {
                    ...existingValues,
                    ...resetValues
                };
            });

            return updatedValues;
        });

        setAccordionWarnings(prev => ({
            ...prev,
            [key]: null
        }));
    };

    const handleClearStone = (key: string, index: number) => {
        setFormValues(prev => {
            const updatedValues = { ...prev };
            const formKey = `${key}_${index}`;
            const stone = stoneData[key]?.[index];
            const existingValues = updatedValues[formKey] || {};

            if (!stone) {
                return updatedValues;
            }

            const clearValues: any = {
                stone_type: '',
                stone_shape_code: '',
                stone_cut_code: ''
            };

            if (stone.estimated_carat_per_stone !== undefined || existingValues.estimated_carat_per_stone !== undefined) {
                clearValues.estimated_carat_per_stone = '0';
            }

            if (stone.total_quantity !== undefined || existingValues.total_quantity !== undefined) {
                clearValues.total_quantity = '0';
            }

            if (stone.position !== undefined || existingValues.position !== undefined) {
                clearValues.position = '';
            }

            if (stone.description !== undefined || existingValues.description !== undefined) {
                clearValues.description = '';
            }

            updatedValues[formKey] = {
                ...existingValues,
                ...clearValues
            };

            return updatedValues;
        });

        // Clear warning for this accordion if all stones are now cleared
        const stones = stoneData[key] || [];
        const allStonesCleared = stones.every((stone, idx) => {
            const formKey = `${key}_${idx}`;
            const currentValues = formValues[formKey] || {};
            return isStoneBlank({ ...stone, ...currentValues }, stone);
        });

        if (allStonesCleared) {
            setAccordionWarnings(prev => ({
                ...prev,
                [key]: null
            }));
        }
    };

    const getFieldValue = (field: string, source: any, fallback: StoneGroup) => {
        switch (field) {
            case 'stone_type':
                return source?.stone_type ?? fallback.stone_type ?? '';
            case 'stone_shape_code':
                return source?.stone_shape_code ?? fallback.stone_shape?.code ?? '';
            case 'stone_cut_code':
                return source?.stone_cut_code ?? fallback.stone_cut?.code ?? '';
            case 'estimated_carat_per_stone':
                return source?.estimated_carat_per_stone ?? (fallback.estimated_carat_per_stone ?? '');
            case 'total_quantity':
                return source?.total_quantity ?? (fallback.total_quantity ?? '');
            case 'position':
                return source?.position ?? fallback.position ?? '';
            case 'description':
                return source?.description ?? fallback.description ?? '';
            default:
                return '';
        }
    };

    const shouldCheckField = (field: string, stone: StoneGroup): boolean => {
        switch (field) {
            case 'stone_type':
            case 'stone_shape_code':
            case 'stone_cut_code':
                return true;
            case 'estimated_carat_per_stone':
                return Object.prototype.hasOwnProperty.call(stone, 'estimated_carat_per_stone');
            case 'total_quantity':
                return stone.total_quantity !== undefined;
            case 'position':
                return Boolean(stone.position);
            case 'description':
                return Boolean(stone.description);
            default:
                return false;
        }
    };

    const stoneFieldKeys = [
        'stone_type',
        'stone_shape_code',
        'stone_cut_code',
        'estimated_carat_per_stone',
        'total_quantity',
        'position',
        'description'
    ];

    const getStoneFields = (stone: StoneGroup) => {
        return stoneFieldKeys.filter(field => shouldCheckField(field, stone));
    };

    const getStoneObjectFieldValue = (stoneObj: any, field: string) => {
        switch (field) {
            case 'stone_type':
                return stoneObj.stone_type ?? '';
            case 'stone_shape_code':
                return stoneObj.stone_shape?.code ?? '';
            case 'stone_cut_code':
                return stoneObj.stone_cut?.code ?? '';
            case 'estimated_carat_per_stone':
                return stoneObj.estimated_carat_per_stone ?? '';
            case 'total_quantity':
                return stoneObj.total_quantity ?? '';
            case 'position':
                return stoneObj.position ?? '';
            case 'description':
                return stoneObj.description ?? '';
            default:
                return '';
        }
    };

    const isNumericField = (field: string): boolean => {
        return ['estimated_carat_per_stone', 'total_quantity'].includes(field);
    };

    const isNumericGreaterThanZero = (value: any): boolean => {
        if (value === null || value === undefined) {
            return false;
        }
        if (typeof value === 'string') {
            const trimmed = value.trim();
            if (trimmed === '') {
                return false;
            }
            const num = Number(trimmed);
            return !Number.isNaN(num) && num > 0;
        }
        if (typeof value === 'number') {
            return !Number.isNaN(value) && value > 0;
        }
        return false;
    };

    const isTextFilled = (value: any): boolean => {
        if (value === null || value === undefined) {
            return false;
        }
        return String(value).trim() !== '';
    };

    const isFieldFilled = (field: string, value: any): boolean => {
        if (isNumericField(field)) {
            return isNumericGreaterThanZero(value);
        }
        return isTextFilled(value);
    };

    const hasAnyFilledValue = (values: Array<{ field: string; value: any }>): boolean => {
        return values.some(({ field, value }) => isFieldFilled(field, value));
    };

    const isStoneBlank = (stoneObj: any, stone: StoneGroup): boolean => {
        const fieldsToValidate = getStoneFields(stone);
        if (fieldsToValidate.length === 0) {
            return true;
        }

        return fieldsToValidate.every(field => {
            const value = getStoneObjectFieldValue(stoneObj, field);
            return !isFieldFilled(field, value);
        });
    };

    const isStoneComplete = (key: string, index: number, stone: StoneGroup): boolean => {
        const fieldsToValidate = getStoneFields(stone);
        if (fieldsToValidate.length === 0) {
            return false;
        }

        const formKey = `${key}_${index}`;
        const currentValues = formValues[formKey] || {};

        return fieldsToValidate.every(field => {
            const value = getFieldValue(field, currentValues, stone);
            return isFieldFilled(field, value);
        });
    };

    const scrollToAccordion = (key: string) => {
        const element = accordionRefs.current[key];
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const validateAccordionCompletion = (): boolean => {
        const warnings: { [key: string]: string | null } = {};
        let hasErrors = false;
        let firstWarningKey: string | null = null;

        Object.entries(stoneData)
            .filter(([key]) => !excludeCenterStone || key !== 'center_stone')
            .forEach(([key, stones]) => {
                let warning: string | null = null;

                stones.forEach((stone, index) => {
                    if (warning) {
                        return;
                    }

                    const formKey = `${key}_${index}`;
                    const currentValues = formValues[formKey] || {};

                    const fieldsToValidate = getStoneFields(stone);

                    if (fieldsToValidate.length === 0) {
                        return;
                    }

                    const values = fieldsToValidate.map(field => ({
                        field,
                        value: getFieldValue(field, currentValues, stone)
                    }));

                    const anyFilled = hasAnyFilledValue(values);

                    if (!anyFilled) {
                        return;
                    }

                    const missingFields = values.filter(({ field, value }) => !isFieldFilled(field, value));

                    if (missingFields.length > 0) {
                        const containsNumericIssue = missingFields.some(({ field, value }) => {
                            if (!isNumericField(field)) {
                                return false;
                            }
                            if (value === null || value === undefined || value === '') {
                                return false;
                            }
                            const num = Number(value);
                            return !Number.isNaN(num) && num === 0;
                        });

                        warning = containsNumericIssue
                            ? 'Please complete all fields. Numeric values must be greater than zero.'
                            : 'Please complete all fields.';
                    }
                });

                warnings[key] = warning;
                if (warning) {
                    hasErrors = true;
                    if (!firstWarningKey) {
                        firstWarningKey = key;
                    }
                }
            });

        setAccordionWarnings(warnings);
        if (firstWarningKey) {
            scrollToAccordion(firstWarningKey);
        }

        return !hasErrors;
    };

    const handleEstimate = async () => {
        if (!validateAccordionCompletion()) {
            return;
        }

        try {
            setIsEstimating(true);
            if (onEstimationStart) {
                onEstimationStart();
            }
            
            // Build the complete JSON structure from form data
            const buildOutput3 = () => {
                const output3: any = {};
                
                Object.entries(stoneData).forEach(([key, stones]) => {
                    // Handle center_stone exclusion
                    if (key === 'center_stone') {
                        if (excludeCenterStone) {
                            // If excluded, set center_stone with present: false and empty fields
                            output3[key] = stones.map(() => ({
                                present: false,
                                stone_type: '',
                                estimated_carat_per_stone: '',
                                stone_shape: {
                                    code: '',
                                    name: ''
                                },
                                stone_cut: {
                                    code: '',
                                    name: ''
                                }
                            }));
                            return;
                        }
                    }
                    
                    output3[key] = stones.map((stone, index) => {
                        const formKey = `${key}_${index}`;
                        const formValue = formValues[formKey] || {};
                        
                        // Get values from form or use original stone values
                        const stoneType = formValue.stone_type ?? stone.stone_type ?? '';
                        const shapeCode = formValue.stone_shape_code ?? stone.stone_shape.code ?? '';
                        const cutCode = formValue.stone_cut_code ?? stone.stone_cut.code ?? '';
                        
                        // Find the shape and cut details from their codes
                        const shapeData = stoneShapes.find(shape => shape.code === shapeCode);
                        const cutData = stoneCuts.find(cut => cut.code === cutCode);
                        
                        const shapeName = shapeCode
                            ? (shapeData?.name || stone.stone_shape?.name || '')
                            : '';
                        const cutName = cutCode
                            ? (cutData?.name || stone.stone_cut?.name || '')
                            : '';

                        const stoneObj: any = {
                            present: stone.present,
                            stone_type: stoneType,
                            stone_shape: {
                                code: shapeCode,
                                name: shapeName
                            },
                            stone_cut: {
                                code: cutCode,
                                name: cutName
                            }
                        };
                        
                        // Add fields based on stone type
                        if (stone.estimated_carat_per_stone !== undefined) {
                            const inputValue = formValue.estimated_carat_per_stone;
                            if (inputValue !== undefined && inputValue !== '') {
                                const parsed = Number(inputValue);
                                stoneObj.estimated_carat_per_stone = Number.isNaN(parsed)
                                    ? (stone.estimated_carat_per_stone ?? '')
                                    : parsed;
                            } else {
                                stoneObj.estimated_carat_per_stone = stone.estimated_carat_per_stone ?? '';
                            }
                        }
                        if (stone.total_quantity !== undefined) {
                            const inputValue = formValue.total_quantity;
                            if (inputValue !== undefined && inputValue !== '') {
                                const parsed = Number(inputValue);
                                stoneObj.total_quantity = Number.isNaN(parsed)
                                    ? (stone.total_quantity ?? '')
                                    : parsed;
                            } else {
                                stoneObj.total_quantity = stone.total_quantity ?? '';
                            }
                        }
                        if (stone.position !== undefined) {
                            stoneObj.position = formValue.position || stone.position || '';
                        }
                        if (stone.description !== undefined) {
                            stoneObj.description = formValue.description || stone.description || '';
                        }

                        if (isStoneBlank(stoneObj, stone)) {
                            stoneObj.present = false;
                            stoneObj.stone_type = '';
                            stoneObj.stone_shape = {
                                code: '',
                                name: ''
                            };
                            stoneObj.stone_cut = {
                                code: '',
                                name: ''
                            };
                            if (stone.estimated_carat_per_stone !== undefined) {
                                stoneObj.estimated_carat_per_stone = '';
                            }
                            if (stone.total_quantity !== undefined) {
                                stoneObj.total_quantity = '';
                            }
                            if (stone.position !== undefined) {
                                stoneObj.position = '';
                            }
                            if (stone.description !== undefined) {
                                stoneObj.description = '';
                            }
                        } else {
                            stoneObj.present = isStoneComplete(key, index, stone);
                        }
                        
                        return stoneObj;
                    });
                });
                
                return output3;
            };
            
            // Build the request payload
            const requestData = [{
                Output_1: {
                    url: imageUrl || '',
                    item_type: itemType || '',
                    Classification: apiData?.Output_1?.Classification || 'SIMPLE',
                    findings: apiData?.Output_1?.findings || {}
                },
                Output_2: {
                    Metal_Details: {
                        metal_type: metalType || '',
                        weight_grams: weightGrams ? parseFloat(weightGrams) : (apiData?.Output_2?.Metal_Details?.weight_grams || 0)
                    }
                },
                Output_3: buildOutput3()
            }];

            console.log('Sending price estimation request:', requestData);

            const response = await axios.post(N8N_ESTIMATION_API_ENDPOINT, requestData, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 300000
            });

            console.log('Price estimation response:', response.data);
            
            if (response.data && response.data.length > 0 && response.data[0]['Estimated_Price_Range']) {
                const output = response.data[0];
                if (output.price_found && output['Estimated_Price_Range']) {
                    const priceRange = output['Estimated_Price_Range'];
                    if (onPriceEstimated) {
                        onPriceEstimated(priceRange);
                    }
                } else {
                    alert('Price estimation completed, but no price range was found.');
                }
            } else {
                alert('Price estimation completed, but the response format was unexpected.');
            }
            
        } catch (error) {
            console.error('Error estimating price:', error);
            alert('Error estimating price. Please try again.');
        } finally {
            setIsEstimating(false);
            handleClose();
        }
    };

    const handleClose = () => {
        setWeightGrams('');
        setExpandedAccordions({});
        setStoneData({});
        setFormValues({});
        setAccordionWarnings({});
        setExcludeCenterStone(true);
        onClose();
    };

    return (
        <Modal
            open={open}
            onClose={handleClose}
            aria-labelledby="price-estimator-modal"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
            }}
        >
            <Box
                sx={{
                    backgroundColor: theme.palette.quaternary.light11,
                    borderRadius: '20px',
                    width: { xs: '100%', sm: '600px', md: '700px' },
                    height: { xs: '90vh', sm: '90vh', md: '90vh' },
                    maxHeight: '90vh',
                    position: 'relative',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                {/* Content */}
                <Box
                    sx={{
                        padding: '30px',
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                        minHeight: 0
                    }}
                >
                    <Box
                        sx={{
                            flex: 1,
                            overflowY: 'auto',
                            margin: '0 -10px',
                            padding: '0 10px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '20px',
                            minHeight: 0,
                            '&::-webkit-scrollbar': {
                                width: '8px',
                            },
                            '&::-webkit-scrollbar-track': {
                                background: theme.palette.quaternary.light10,
                                borderRadius: '4px',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: theme.palette.quaternary.light7,
                                borderRadius: '4px',
                                '&:hover': {
                                    background: theme.palette.quaternary.light6,
                                },
                            },
                        }}
                    >
                        {/* Header */}
                        <Typography
                            variant="h4"
                            sx={{
                                fontSize: '24px',
                                fontWeight: '600',
                                fontFamily: 'Manrope',
                                color: theme.palette.primary.main,
                            }}
                        >
                            Price Estimator
                        </Typography>

                        {/* Image Display */}
                        {imageUrl && (
                                <Box 
                                    sx={{ 
                                        display: 'flex',
                                        flexDirection: { xs: 'column', sm: 'row' },
                                    gap: '20px',
                                    alignItems: 'center',
                                    backgroundColor: theme.palette.quaternary.light10,
                                    padding: '20px',
                                    borderRadius: '10px'
                                }}
                            >
                                <img 
                                    src={imageUrl} 
                                    alt="Price estimation"
                                    style={{
                                        maxWidth: '100%',
                                        height: 'auto',
                                        maxHeight: '250px',
                                        borderRadius: '10px',
                                        border: `1px solid ${theme.palette.quaternary.light9}`,
                                        objectFit: 'contain'
                                    }}
                                />
                                
                                {/* Disclaimer */}
                                <Box
                                    sx={{
                                        backgroundColor: theme.palette.quaternary.light10,
                                        borderRadius: '10px',
                                        padding: '15px',
                                        width: '100%'
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontSize: '14px',
                                            color: theme.palette.quaternary.main,
                                            fontFamily: 'Manrope',
                                            lineHeight: '20px',
                                            fontWeight: '400'
                                        }}
                                    >
                                        <b>Disclaimer:</b> This price estimation is provided for informational purposes only and does not constitute a binding offer. Actual costs may vary based on final design, materials, and manufacturing requirements.
                                    </Typography>
                                </Box>
                            </Box>
                        )}

                        {/* Weight Grams Field - Show if we have data from API */}
                        {apiData?.Output_2?.Metal_Details && (
                            <GabrielTextField
                                label="Weight (grams)"
                                value={weightGrams}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                                        setWeightGrams(value);
                                    }
                                }}
                                sx={{
                                    width: { xs: '100%', sm: '100%', md: '30%' },
                                    '& .MuiOutlinedInput-input': {
                                        color: `${theme.palette.quaternary.main} !important`,
                                        fontSize: '16px !important',
                                        fontWeight: '400 !important',
                                        lineHeight: '24px !important',
                                        fontFamily: 'Manrope !important',
                                        
                                    }
                                } as any}
                                
                            />
                        )}

                        {itemType === 'ER' && (
                            <FormControlLabel
                            control={
                                <GabrielCheckbox 
                                    checked={excludeCenterStone}
                                    onChange={(e) => setExcludeCenterStone(e.target.checked)}
                                    sx={{
                                        fontSize: '18px',
                                        fontWeight: '600',
                                        fontFamily: 'Manrope',
                                        color: theme.palette.quaternary.main,
                                        marginLeft: '4px',
                                    }}
                                />
                            }
                            label="Exclude center stone"
                        />)}

                        {/* Dynamic Accordions for Stone Groups */}
                        {Object.entries(stoneData)
                            .filter(([key]) => !excludeCenterStone || key !== 'center_stone')
                            .map(([key, stones]) => {
                                const warningText = accordionWarnings[key];
                                return (
                                    <Accordion
                                        key={key}
                                        ref={(el) => {
                                            accordionRefs.current[key] = el;
                                        }}
                                        expanded={expandedAccordions[key] || false}
                                        onChange={() => handleAccordionChange(key)}
                                        sx={{
                                            backgroundColor: 'transparent',
                                            boxShadow: 'none',
                                            marginBottom: '20px',
                                            borderRadius: '5px',
                                            border: `1px solid ${theme.palette.quaternary.light9}`,
                                            padding: '20px',
                                            '&:before': {
                                                display: 'none'
                                            }
                                        }}
                                    >
                                        <AccordionSummary
                                            expandIcon={<ExpandMoreIcon />}
                                            sx={{
                                                padding: '0',
                                                minHeight: 'auto',
                                                margin: '0px 0px 0px 0px',
                                                '& .MuiAccordionSummary-content': {
                                                    margin: '0',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center'
                                                }
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                <Typography
                                                    sx={{
                                                        fontSize: '18px',
                                                        fontWeight: '600',
                                                        fontFamily: 'Manrope',
                                                        color: theme.palette.quaternary.main
                                                    }}
                                                >
                                                    {formatAccordionTitle(key)}
                                                </Typography>
                                                {warningText && (
                                                    <Typography
                                                        sx={{
                                                            fontSize: '14px',
                                                            fontFamily: 'Manrope',
                                                            fontWeight: '500',
                                                            color: theme.palette.warning.light5,
                                                            marginTop: '4px'
                                                        }}
                                                    >
                                                        {warningText}
                                                    </Typography>
                                                )}
                                            </Box>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '12px'
                                                }}
                                            >
                                                {expandedAccordions[key] && (
                                                    <Typography
                                                        sx={{
                                                            fontSize: '14px',
                                                            fontFamily: 'Manrope',
                                                            color: theme.palette.warning.light4,
                                                            cursor: 'pointer',
                                                            textDecoration: 'underline'
                                                        }}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleResetStoneGroup(key);
                                                        }}
                                                    >
                                                        Reset
                                                    </Typography>
                                                )}

                                                <Typography
                                                    sx={{
                                                        fontSize: '14px',
                                                        fontFamily: 'Manrope',
                                                        color: theme.palette.quaternary.light3,
                                                        cursor: 'pointer'
                                                    }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleAccordionChange(key);
                                                    }}
                                                >
                                                    {expandedAccordions[key] ? 'View Less' : 'View More'}
                                                </Typography>
                                            </Box>
                                        </AccordionSummary>
                                        <AccordionDetails sx={{ padding: '0 0 0 0' }}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                                {stones.map((stone, index) => (
                                                    <Box
                                                        key={index}
                                                        sx={{
                                                            borderBottom: index < stones.length - 1 ? `1px solid ${theme.palette.quaternary.light9}` : 'none',
                                                            paddingBottom: index < stones.length - 1 ? '15px' : '0',
                                                            marginBottom: index < stones.length - 1 ? '15px' : '0',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            gap: '15px'
                                                        }}
                                                    >
                                                        {stones.length > 1 && (
                                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '-5px' }}>
                                                                <Typography
                                                                    sx={{
                                                                        fontSize: '14px',
                                                                        fontFamily: 'Manrope',
                                                                        color: theme.palette.warning.light4,
                                                                        cursor: 'pointer',
                                                                        textDecoration: 'underline'
                                                                    }}
                                                                    onClick={() => handleClearStone(key, index)}
                                                                >
                                                                    Clear
                                                                </Typography>
                                                            </Box>
                                                        )}
                                                        <GabrielSelectList
                                                            label="Stone type"
                                                            options={stoneTypes.map(stoneType => (
                                                                <GabrielMenuItem key={stoneType.code} value={stoneType.code}>
                                                                    {stoneType.name}
                                                                </GabrielMenuItem>
                                                            ))}
                                                            value={formValues[`${key}_${index}`]?.stone_type ?? stone.stone_type ?? ''}
                                                            onChange={(e) => {
                                                                setFormValues(prev => ({
                                                                    ...prev,
                                                                    [`${key}_${index}`]: {
                                                                        ...prev[`${key}_${index}`],
                                                                        stone_type: e.target.value
                                                                    }
                                                                }));
                                                            }}
                                                            isFullWidth={true}
                                                        />
                                                        <GabrielSelectList
                                                            label="Stone shape"
                                                            options={stoneShapes.map(shape => (
                                                                <GabrielMenuItem key={shape.code} value={shape.code}>
                                                                    {shape.name}
                                                                </GabrielMenuItem>
                                                            ))}
                                                            value={formValues[`${key}_${index}`]?.stone_shape_code ?? stone.stone_shape.code ?? ''}
                                                            onChange={(e) => {
                                                                setFormValues(prev => ({
                                                                    ...prev,
                                                                    [`${key}_${index}`]: {
                                                                        ...prev[`${key}_${index}`],
                                                                        stone_shape_code: e.target.value
                                                                    }
                                                                }));
                                                            }}
                                                            isFullWidth={true}
                                                        />
                                                        <GabrielSelectList
                                                            label="Stone cut"
                                                            options={stoneCuts.map(cut => (
                                                                <GabrielMenuItem key={cut.code} value={cut.code}>
                                                                    {cut.name}
                                                                </GabrielMenuItem>
                                                            ))}
                                                            value={formValues[`${key}_${index}`]?.stone_cut_code ?? stone.stone_cut.code ?? ''}
                                                            onChange={(e) => {
                                                                setFormValues(prev => ({
                                                                    ...prev,
                                                                    [`${key}_${index}`]: {
                                                                        ...prev[`${key}_${index}`],
                                                                        stone_cut_code: e.target.value
                                                                    }
                                                                }));
                                                            }}
                                                            isFullWidth={true}
                                                        />
                                                        {stone.estimated_carat_per_stone !== undefined && (
                                                            <GabrielTextField
                                                                label="Estimated carat per stone"
                                                                value={formValues[`${key}_${index}`]?.estimated_carat_per_stone || ''}
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                                                                        setFormValues(prev => ({
                                                                            ...prev,
                                                                            [`${key}_${index}`]: {
                                                                                ...prev[`${key}_${index}`],
                                                                                estimated_carat_per_stone: value
                                                                            }
                                                                        }));
                                                                    }
                                                                }}
                                                                sx={{
                                                                    '& .MuiOutlinedInput-input': {
                                                                        color: `${theme.palette.quaternary.main} !important`,
                                                                        fontSize: '16px !important',
                                                                        fontWeight: '400 !important',
                                                                        lineHeight: '24px !important',
                                                                        fontFamily: 'Manrope !important'
                                                                    }
                                                                } as any}
                                                                
                                                            />
                                                        )}
                                                        {stone.total_quantity !== undefined && (
                                                            <GabrielTextField
                                                                label="Total quantity"
                                                                value={formValues[`${key}_${index}`]?.total_quantity || ''}
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    if (value === '' || /^\d+$/.test(value)) {
                                                                        setFormValues(prev => ({
                                                                            ...prev,
                                                                            [`${key}_${index}`]: {
                                                                                ...prev[`${key}_${index}`],
                                                                                total_quantity: value
                                                                            }
                                                                        }));
                                                                    }
                                                                }}
                                                                sx={{
                                                                    '& .MuiOutlinedInput-input': {
                                                                        color: `${theme.palette.quaternary.main} !important`,
                                                                        fontSize: '16px !important',
                                                                        fontWeight: '400 !important',
                                                                        lineHeight: '24px !important',
                                                                        fontFamily: 'Manrope !important'
                                                                    }
                                                                } as any}
                                                                
                                                            />
                                                        )}
                                                        {stone.position && (
                                                            <GabrielTextField
                                                                label="Position"
                                                                value={formValues[`${key}_${index}`]?.position || ''}
                                                                onChange={(e) => {
                                                                    setFormValues(prev => ({
                                                                        ...prev,
                                                                        [`${key}_${index}`]: {
                                                                            ...prev[`${key}_${index}`],
                                                                            position: e.target.value
                                                                        }
                                                                    }));
                                                                }}
                                                                sx={{
                                                                    '& .MuiOutlinedInput-input': {
                                                                        color: `${theme.palette.quaternary.main} !important`,
                                                                        fontSize: '16px !important',
                                                                        fontWeight: '400 !important',
                                                                        lineHeight: '24px !important',
                                                                        fontFamily: 'Manrope !important'
                                                                    }
                                                                } as any}
                                                                
                                                            />
                                                        )}
                                                        {stone.description && (
                                                            <GabrielTextField
                                                                label="Description"
                                                                value={formValues[`${key}_${index}`]?.description || ''}
                                                                onChange={(e) => {
                                                                    setFormValues(prev => ({
                                                                        ...prev,
                                                                        [`${key}_${index}`]: {
                                                                            ...prev[`${key}_${index}`],
                                                                            description: e.target.value
                                                                        }
                                                                    }));
                                                                }}
                                                                multiline
                                                                rows={2}
                                                                sx={{
                                                                    '& .MuiOutlinedInput-input': {
                                                                        color: `${theme.palette.quaternary.main} !important`,
                                                                        fontSize: '16px !important',
                                                                        fontWeight: '400 !important',
                                                                        lineHeight: '24px !important',
                                                                        fontFamily: 'Manrope !important'
                                                                    }
                                                                } as any}
                                                                
                                                            />
                                                        )}
                                                    </Box>
                                                ))}
                                            </Box>
                                        </AccordionDetails>
                                    </Accordion>
                                );
                            })}
                    </Box>
                </Box>

                {/* Sticky Action Buttons */}
                <Box 
                    sx={{ 
                        padding: { xs: '20px', sm: '20px 30px 30px 30px' },
                        backgroundColor: theme.palette.quaternary.light11,
                        borderTop: `1px solid ${theme.palette.quaternary.light9}`,
                        borderRadius: '0 0 20px 20px',
                        display: 'flex', 
                        flexWrap: { xs: 'wrap', sm: 'nowrap' },
                        gap: { xs: '12px', sm: '15px' }, 
                        justifyContent: 'flex-end',
                        alignItems: { xs: 'flex-start', sm: 'center' }
                    }}
                >
                    <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 60%' }, minWidth: '0' }}>
                        <Typography
                            sx={{
                                fontSize: '14px',
                                color: theme.palette.quaternary.main,
                                fontFamily: 'Manrope',
                                lineHeight: '20px',
                                fontWeight: '400',
                            }}
                        >
                            <b>NOTE:</b> These are the product details our AI found. Please verify and correct any inaccuracies before proceeding.
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            gap: '12px',
                            flex: { xs: '1 0 auto', sm: '0 0 auto' },
                            justifyContent: 'flex-end',
                            minWidth: { xs: 'auto', sm: 'auto' }
                        }}
                    >
                        <SecondaryButton
                            buttonsize="medium"
                            onClick={handleClose}
                            disabled={isEstimating}
                            sx={{
                                minWidth: { xs: '90px', sm: '100px' }
                            }}
                        >
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton
                            buttonsize="medium"
                            onClick={handleEstimate}
                            disabled={isEstimating}
                            sx={{
                                minWidth: { xs: '90px', sm: '100px' },
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            {isEstimating && <CircularProgress size={16} sx={{ color: 'white' }} />}
                            Estimate
                        </PrimaryButton>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}

export default PriceEstimatorModal;
