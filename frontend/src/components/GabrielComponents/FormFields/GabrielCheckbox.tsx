import {styled, Checkbox, checkboxClasses, CheckboxProps} from "@mui/material";
import {theme} from "../../../Theme.tsx";

export const GabrielCheckbox = styled(({ className, checked,...props}: CheckboxProps) => (
    <Checkbox {...props} className={className} checked={checked} icon={
        <svg width="16" height="16" viewBox="0 0 16 17" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0.5" y="1" width="15" height="15" rx="3.5" stroke="#898280"/>
        </svg>
    } checkedIcon={
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="16" height="16" rx="4" fill={theme.palette.ember.main}/>
            <path
                d="M11.7304 5.34011C11.6788 5.28804 11.6173 5.24671 11.5496 5.21851C11.4819 5.1903 11.4093 5.17578 11.336 5.17578C11.2626 5.17578 11.19 5.1903 11.1223 5.21851C11.0546 5.24671 10.9932 5.28804 10.9415 5.34011L6.80263 9.48456L5.06374 7.74011C5.01012 7.68831 4.94682 7.64758 4.87745 7.62025C4.80809 7.59291 4.73402 7.57951 4.65948 7.5808C4.58493 7.58209 4.51137 7.59805 4.44299 7.62777C4.37462 7.65748 4.31276 7.70038 4.26096 7.754C4.20916 7.80763 4.16843 7.87093 4.1411 7.94029C4.11376 8.00965 4.10036 8.08372 4.10165 8.15827C4.10294 8.23281 4.1189 8.30637 4.14862 8.37475C4.17833 8.44313 4.22123 8.50498 4.27485 8.55678L6.40819 10.6901C6.45983 10.7422 6.52128 10.7835 6.58898 10.8117C6.65668 10.8399 6.72929 10.8544 6.80263 10.8544C6.87597 10.8544 6.94858 10.8399 7.01628 10.8117C7.08398 10.7835 7.14543 10.7422 7.19707 10.6901L11.7304 6.15678C11.7868 6.10476 11.8318 6.04162 11.8626 5.97134C11.8934 5.90106 11.9093 5.82517 11.9093 5.74845C11.9093 5.67172 11.8934 5.59583 11.8626 5.52555C11.8318 5.45528 11.7868 5.39214 11.7304 5.34011Z"
                fill="white"/>
        </svg>
    }/>
))(({theme}) => ({
    [`&.${checkboxClasses.root}`]: {
        color: theme.palette.ember.main,
        '&.Mui-checked': {
            color: theme.palette.ember.main,
        },
        '& .MuiSvgIcon-root': {
            fontSize: "18px",
            borderRadius: "4px",
        }
    },
}));