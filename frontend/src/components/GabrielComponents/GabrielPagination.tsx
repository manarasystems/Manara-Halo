import {theme} from "../../Theme.tsx";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import ArrowBackIosRoundedIcon from "@mui/icons-material/ArrowBackIosRounded";
import {Box, Typography} from "@mui/material";

interface GabrielPaginationProps {
    currentPage: number;
    totalCount: number;
    itemPerPage: number;
    onArrowClick: (page: number) => void;
}

function GabrielPagination({currentPage, totalCount, itemPerPage, onArrowClick} : GabrielPaginationProps) {
    const getPagesCount = (): number => {
        return Math.ceil(totalCount / itemPerPage);
    }

    const getCurrentCount = (): number => {
        const pagesCount = getPagesCount();
        if(pagesCount == 1) {
            return totalCount;
        }
        return (currentPage < pagesCount ? itemPerPage : totalCount);
    }

    const isLastPage = (): boolean => {

        return (currentPage >= getPagesCount());
    }

    const getOffset = (): number => {
        return ((currentPage - 1) * itemPerPage) + 1;
    }

    const getOfItemsNumber = (): number => {
        const currentCount = parseInt(String(getCurrentCount()));
        const finalOffset: number = parseInt(String(getOffset()));
        const pagesCount = getPagesCount();
        return  (currentPage < pagesCount) ? (currentCount + finalOffset - 1) : currentCount;
    }

    const handlePreviousClicked = () => {
        if(!(currentPage <= 1)) {
            onArrowClick(currentPage - 1);
        }
    }

    const handleNextClicked = () => {
        if (!isLastPage()) {
            onArrowClick(currentPage + 1);
        }
    }

    return (
        <Box boxSizing={'border-box'} display={"flex"} width={"100%"} justifyContent={"center"} alignItems={"center"} color={theme.palette.quaternary.main}>
            <Typography sx={{
                fontSize: '18px',
                fontFamily: 'Manrope',
                fontWeight: '600',
                lineHeight: '20px',
                marginRight: '10px',
                color: theme.palette.primary.main
            }}>Showing {(totalCount <= 0) ? 0 : getOffset()}-{getOfItemsNumber()} of {totalCount}</Typography>
            <ArrowBackIosRoundedIcon sx={{fontSize: "26px", transition: 'color ease 300ms',
                color: (currentPage == 1 ? theme.palette.quaternary.light8 : theme.palette.quaternary.main),
                cursor: (currentPage == 1 ? 'auto' : 'pointer'),
                '&:hover': {
                    color: (currentPage == 1 ? theme.palette.quaternary.light8 : theme.palette.quaternary.main)
                },}} onClick={handlePreviousClicked}/>
            <ArrowForwardIosRoundedIcon sx={{marginLeft: '10px', fontSize: "26px", transition: 'color ease 300ms',
                color: (isLastPage() ? theme.palette.quaternary.light8 : theme.palette.quaternary.main),
                cursor: (isLastPage() ? 'auto' : 'pointer'),
                '&:hover': {
                    color: (isLastPage() ? theme.palette.quaternary.light8 : theme.palette.quaternary.main)
                },}} onClick={handleNextClicked}/>
        </Box>
    );
}
export default GabrielPagination;