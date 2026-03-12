import React from 'react';
import {
    Box,
    Paper,
    Typography,
    Link,
    useTheme
} from '@mui/material';
import { GabrielCheckbox } from './FormFields/GabrielCheckbox';

// Interface for individual field configuration
interface HaloRequestCardField {
    label: string;
    value: React.ReactNode;
    type?: 'text' | 'badge' | 'link' | 'chips' | 'custom';
    gridColumn?: string; // For custom grid positioning
    badgeStyle?: {
        color: string;
        backgroundColor: string;
    };
}

// Interface for the main component props
interface HaloRequestCardProps {
    // Header section
    title: string;
    titleLink?: string;
    statusBadge?: {
        label: string;
        color: string;
        backgroundColor: string;
    };
    actionLink?: {
        text: string;
        href: string;
    };
    
    // Checkbox and status indicators
    checkbox?: {
        checked: boolean;
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
        dataVersion?: string;
    };
    statusIndicators?: React.ReactNode[];
    
    // Content sections
    mainFields: HaloRequestCardField[];
    bottomFields: HaloRequestCardField[];
    
    // Styling
    sx?: any;
    onCardClick?: () => void;
    children?: React.ReactNode;
}

function HaloRequestCard({
    title,
    titleLink,
    statusBadge,
    actionLink,
    checkbox,
    statusIndicators,
    mainFields,
    bottomFields,
    sx = {},
    onCardClick,
    children
}: HaloRequestCardProps) {
    const theme = useTheme();

    const renderFieldValue = (field: HaloRequestCardField) => {
        switch (field.type) {
            case 'badge':
                return (
                    <Box
                        sx={{
                            display: 'inline-block',
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            fontFamily: 'Manrope',
                            color: field.badgeStyle?.color || theme.palette.primary.main,
                            backgroundColor: field.badgeStyle?.backgroundColor || theme.palette.quaternary.light10
                        }}
                    >
                        {field.value}
                    </Box>
                );
            case 'chips':
                return field.value;
            case 'link':
                return (
                    <Link sx={{ 
                        textDecoration: 'none', 
                        color: theme.palette.quaternary.main,
                        fontSize: '14px',
                        fontWeight: '500',
                        fontFamily: 'Manrope'
                    }} href={(field.value as any)?.href || '#'}>
                        {(field.value as any)?.text || field.value}
                    </Link>
                );
            default:
                return (
                    <Typography sx={{
                        fontSize: '16px',
                        color: theme.palette.quaternary.main,
                        fontFamily: 'Manrope',
                        fontWeight: '400'
                    }}>
                        {field.value}
                    </Typography>
                );
        }
    };

    const renderField = (field: HaloRequestCardField, index: number) => (
        <Box key={index} sx={field.gridColumn ? { gridColumn: field.gridColumn } : {}}>
            <Typography sx={{
                fontSize: '16px',
                color: theme.palette.quaternary.main,
                fontFamily: 'Manrope',
                marginBottom: '4px',
                fontWeight: '600'
            }}>
                {field.label}
            </Typography>
            {renderFieldValue(field)}
        </Box>
    );

    return (
        <Paper 
            onClick={onCardClick}
            sx={{
                backgroundColor: theme.palette.quaternary.light11,
                borderRadius: '15px',
                padding: '20px',
                boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)',
                transition: "all ease 250ms",
                cursor: onCardClick ? 'pointer' : 'default',
                // '&:hover': {
                //     backgroundColor: theme.palette.quaternary.light10,
                //     boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.12)',
                //     transform: 'translateY(-2px)'
                // },
                ...sx
            }}
        >
            {/* Header Section */}
            <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '20px' 
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Checkbox before title */}
                    {checkbox && (
                        <GabrielCheckbox 
                            checked={checkbox.checked} 
                            onChange={checkbox.onChange}
                            data-version={checkbox.dataVersion}
                        />
                    )}
                    
                    {/* Title */}
                    {titleLink ? (
                        <Link sx={{
                            textDecoration: 'none',
                            fontSize: '18px',
                            fontWeight: '600',
                            color: theme.palette.quaternary.main,
                            fontFamily: 'Manrope'
                        }} href={titleLink}>
                            {title}
                        </Link>
                    ) : (
                        <Typography sx={{
                            fontSize: '18px',
                            fontWeight: '600',
                            color: theme.palette.quaternary.main,
                            fontFamily: 'Manrope'
                        }}>
                            {title}
                        </Typography>
                    )}
                    
                    
                    {/* Status indicators after title */}
                    {statusIndicators && statusIndicators.map((indicator, index) => (
                        <Box key={index}>
                            {indicator}
                        </Box>
                    ))}
                    
                    {/* Status badge */}
                    {statusBadge && (
                        <Box
                            sx={{
                                display: 'inline-block',
                                padding: '4px 8px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: '600',
                                fontFamily: 'Manrope',
                                color: statusBadge.color,
                                backgroundColor: statusBadge.backgroundColor
                            }}
                        >
                            {statusBadge.label}
                        </Box>
                    )}
                </Box>
                
                {/* Action Link on the right */}
                {actionLink && (
                    <Link sx={{
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.palette.ember.main,
                        textDecorationColor: theme.palette.ember.main,
                        fontFamily: 'Manrope',
                        '&:hover': {
                            color: theme.palette.ember.light1,
                            textDecorationColor: theme.palette.ember.light1
                        }
                    }} href={actionLink.href}>
                        {actionLink.text}
                    </Link>
                )}
            </Box>

            {/* Main Content Grid */}
            <Box sx={{ 
                display: 'grid', 
                gridTemplateColumns: { 
                    xs: '1fr', 
                    sm: 'repeat(2, 1fr)', 
                    md: 'repeat(3, 1fr)', 
                    lg: 'repeat(3, 1fr)',
                    xl: 'repeat(5, 1fr)'
                },
                gap: '15px',
                marginBottom: '20px',
                padding: '0px 0px 0px 20px'
            }}>
                {mainFields.map((field, index) => renderField(field, index))}
            </Box>

            {/* Bottom Section */}
            {bottomFields.length > 0 && (
                <Box sx={{ 
                    display: 'grid', 
                    gridTemplateColumns: {xs: '1fr', 
                        sm: 'repeat(2, 1fr)', 
                        md: 'repeat(3, 1fr)', 
                        lg: 'repeat(4, 1fr)',
                        xl: 'repeat(5, 1fr)' },
                    gap: '15px',
                    padding: '20px',
                    backgroundColor: theme.palette.quaternary.light10,
                    borderRadius: '15px'
                }}>
                    {bottomFields.map((field, index) => renderField(field, index))}
                </Box>
            )}
            
            {/* Custom Children Content (for action buttons, etc.) */}
            {children}
        </Paper>
    );
}

export default HaloRequestCard;
