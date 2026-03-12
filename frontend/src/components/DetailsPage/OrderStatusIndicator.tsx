import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import HistoryToggleOffIcon from '@mui/icons-material/HistoryToggleOff';
import {theme} from "../../Theme.tsx";
import {GabrielToolTip} from "../GabrielComponents/GabrielComponents.tsx";

interface OrderStatusIndicatorProps {
    status: string;
    text: string;
}

function OrderStatusIndicator({status, text}: OrderStatusIndicatorProps){
    const baseSxAttributes = {fontSize: "20px", marginLeft: "6px", zIndex: 2}
    return (
        <>
            {(status == "success" ?
                (<GabrielToolTip title={text} arrow placement={"top"}><CheckCircleOutlineIcon sx={{color: theme.palette.success.light4, ...baseSxAttributes}} /></GabrielToolTip>)
                : (status == "warning" ? (<GabrielToolTip title={text} arrow placement={"top"}><HistoryToggleOffIcon sx={{color: theme.palette.inProgress.light4, ...baseSxAttributes}} /></GabrielToolTip>)
                        : (<GabrielToolTip title={text} arrow placement={"top"}><HighlightOffIcon sx={{color: theme.palette.warning.light4, ...baseSxAttributes}} /></GabrielToolTip>)
                ))}
        </>
    );
}
export default OrderStatusIndicator;
