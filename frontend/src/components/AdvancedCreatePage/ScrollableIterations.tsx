import { useRef, useState, useEffect } from "react";
import { Box } from "@mui/material";
import { theme } from "../../Theme.tsx";

interface ScrollableIterationsProps {
    children: React.ReactNode;
    viewHeight?: string;
}

function ScrollableIterations({children, viewHeight = "400px"} : ScrollableIterationsProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [thumbHeight, setThumbHeight] = useState(0);
    const [thumbTop, setThumbTop] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [startY, setStartY] = useState(0);
    const [startScrollTop, setStartScrollTop] = useState(0);
    const [showScrollbar, setShowScrollbar] = useState(false);
    const [isAtTop, setIsAtTop] = useState(true);
    const [isAtBottom, setIsAtBottom] = useState(false);

    const updateThumb = () => {
        const container = scrollRef.current;
        if (!container) return;

        const { scrollHeight, clientHeight, scrollTop } = container;
        const needsScroll = scrollHeight > clientHeight;

        setShowScrollbar(needsScroll);

        // At top
        setIsAtTop(scrollTop === 0);

        // At bottom (allow small margin for float rounding)
        setIsAtBottom(Math.ceil(scrollTop + clientHeight) >= scrollHeight - 1);

        if (!needsScroll) return;

        const ratio = clientHeight / scrollHeight;
        setThumbHeight(clientHeight * ratio);
        setThumbTop((scrollTop / scrollHeight) * clientHeight);
    };

    const onScroll = () => updateThumb();

    const onMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setStartY(e.clientY);
        setStartScrollTop(scrollRef.current?.scrollTop || 0);
        e.preventDefault();
    };

    const onMouseMove = (e: MouseEvent) => {
        if (!isDragging || !scrollRef.current) return;

        const delta = e.clientY - startY;
        const container = scrollRef.current;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;
        const scrollDelta = (delta / clientHeight) * scrollHeight;

        container.scrollTop = startScrollTop + scrollDelta;
    };

    const onMouseUp = () => setIsDragging(false);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        updateThumb();
        container.addEventListener("scroll", onScroll);
        window.addEventListener("resize", updateThumb);
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);

        return () => {
            container.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", updateThumb);
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
        };
    }, [isDragging]);

    return (
        <Box width={"100%"} maxHeight={viewHeight} position={"relative"} overflow={"hidden"} sx={{
            borderBottomLeftRadius: "20px",
            borderBottomRightRadius: "20px",
        }}>

            {/* Scrollable content */}
            <Box ref={scrollRef} width={"100%"} maxHeight={viewHeight}
                sx={{
                    overflowY: "scroll",
                    pr: "10px",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    "&::-webkit-scrollbar": { display: "none" },
                    borderBottomLeftRadius: "20px",
                    borderBottomRightRadius: "20px",
                    '& > .image-iteration:last-of-type': {
                        borderBottomLeftRadius: "20px",
                        borderBottomRightRadius: "20px",
                    },

                }}>
                <Box display={"flex"} flexDirection={"column-reverse"}>
                    {children}
                </Box>
            </Box>
            {showScrollbar && (
                <Box position={"absolute"} top={"0px"} right={"0px"} left={"0px"} height={"0px"} sx={{
                    boxShadow: `0px 1px 50px 10px ${theme.palette.quaternary.light11}`,
                    "-webkit-box-shadow": `0px 1px 50px 10px ${theme.palette.quaternary.light11}`,
                    "-moz-box-shadow": `0px 1px 50px 10px ${theme.palette.quaternary.light11}`,
                    opacity: (isAtTop ? 0 : 1),
                    transition: "opacity 0.2s ease-in-out",
                }}/>
            )}
            {showScrollbar && (
                <Box position={"absolute"} bottom={"0px"} right={"0px"} left={"0px"} height={"0px"} sx={{
                    boxShadow: `0px 1px 80px 80px ${theme.palette.quaternary.light11}`,
                    "-webkit-box-shadow": `0px 1px 80px 80px ${theme.palette.quaternary.light11}`,
                    "-moz-box-shadow": `0px 1px 80px 80px ${theme.palette.quaternary.light11}`,
                    opacity: (isAtBottom ? 0 : 1),
                    transition: "opacity 0.2s ease-in-out",
                }}/>
            )}

            {/* Custom scrollbar */}
            {showScrollbar && (
                <Box position={"absolute"} top={"0px"} right={"2px"} width={"6px"} height={"100%"} bgcolor={"transparent"}>
                    <Box position={"absolute"} top={`${thumbTop}px`} height={`${thumbHeight}px`} width={"100%"} padding={"5px 0px 15px 0px"} boxSizing={"border-box"}
                        onMouseDown={onMouseDown}
                        sx={{
                            cursor: "pointer",
                        }}>
                        <Box bgcolor={theme.palette.quaternary.light9} width={"100%"} height={"100%"} boxSizing={"border-box"} borderRadius={"4px"}></Box>
                    </Box>
                </Box>
            )}

        </Box>
    );
}

export default ScrollableIterations;
