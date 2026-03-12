import //React, 
{ useEffect, useMemo, useRef, //useState, 
useImperativeHandle, forwardRef } from "react";
import { GEN_URL } from "../../constants/apiEndpoints.tsx";
import {
  EditAndDownloadButton,
  // EditSummaryItemTagDescription,
  ImageButtonsWrapper,
  ImageSaveAltIcon,
} from "./AdvancedCreatePageComponents.tsx";
import {
  Box,
  // Slider,
  // Stack,
} from "@mui/material";
// import LayersClearIcon from "@mui/icons-material/LayersClear";
// import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
// import AutoFixOffIcon from '@mui/icons-material/AutoFixOff';
// import GestureIcon from '@mui/icons-material/Gesture';
import { theme } from "../../Theme.tsx";
// import { GabrielToolTip, SecondaryButton, SegmentedButton } from "../GabrielComponents/GabrielComponents.tsx";
import { MASKS_ENABLED } from "../../constants/appConstants.tsx";

// type Tool = "brush" | "eraser" | "lasso";

interface GeneratedImage {
  imageName: string;
}
interface EditGeneratedImageProps {
  image: GeneratedImage | null;
  onMaskChange?: (maskData: string | null) => void; // Called when mask changes
  initialMaskData?: string | null; // Initial mask data to restore
  onDownloadStart?: () => void;
}

export interface EditGeneratedImageRef {
  saveMaskAsPNG: (filename?: string) => boolean;
  getMaskAsFile: (filename?: string) => Promise<File | null>;
  clearMask: () => void;
}

/** The visible tint (final, constant opacity). The mask is drawn offscreen, opaque. */
const OVERLAY_TINT_RGBA = "rgba(205, 55, 87, 0.45)";
// const BRUSH_MIN = 2;
// const BRUSH_MAX = 120;

const MainGeneratedImage = forwardRef<EditGeneratedImageRef, EditGeneratedImageProps>(({ image, onMaskChange, initialMaskData, onDownloadStart }, ref) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    // Visible overlay canvas (only shows the tint produced from the mask)
    const overlayRef = useRef<HTMLCanvasElement>(null);
    // Offscreen mask (opaque white where covered, transparent elsewhere)
    const maskRef = useRef<HTMLCanvasElement | null>(null);
    // Offscreen base (the displayed image copy for magic-wand sampling)
    const baseRef = useRef<HTMLCanvasElement | null>(null);
    // Temporary lasso preview canvas
    const lassoPreviewRef = useRef<HTMLCanvasElement>(null);

    // const previewRef = useRef<HTMLDivElement>(null);
    // const rafMove = useRef<number | null>(null);

    // function eventToCssXY(e: React.PointerEvent | React.MouseEvent) {
    //     const c = overlayRef.current!;
    //     const r = c.getBoundingClientRect();
    //     return { x: e.clientX - r.left, y: e.clientY - r.top };
    // }

    // function updatePreviewPos(xCss: number, yCss: number) {
    //     const el = previewRef.current;
    //     if (!el) return;
    //     el.style.left = `${xCss}px`;
    //     el.style.top = `${yCss}px`;
    // }

    const dpr = useMemo(() => window.devicePixelRatio || 1, []);

    // const [tool, setTool] = useState<Tool>("brush");
    // const [brush, setBrush] = useState<number>(24);
    // const [isDrawing, setIsDrawing] = useState(false);
    // const lastPt = useRef<{ x: number; y: number } | null>(null);
    
    // Lasso state
    // const [lassoPath, setLassoPath] = useState<{ x: number; y: number }[]>([]);
    // const [isLassoDrawing, setIsLassoDrawing] = useState(false);

    /** ---------- Sizing: keep overlay/mask/base in sync with rendered image size ---------- */
    useEffect(() => {
        if (!wrapperRef.current) return;
        const ro = new ResizeObserver(() => syncSizesAndRedraw());
        ro.observe(wrapperRef.current);
        return () => ro.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // useEffect(() => {
    //     const el = previewRef.current;
    //     if (!el) return;
    //     el.style.width  = `${brush}px`;
    //     el.style.height = `${brush}px`;
    //   }, [brush]);

    useEffect(() => {
        const img = imgRef.current;
        if (!img) return;
        const onLoad = () => syncSizesAndRedraw();
        if (img.complete) onLoad();
        else img.addEventListener("load", onLoad, { once: true });
        return () => img.removeEventListener("load", onLoad);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [image?.imageName]);

    function syncSizesAndRedraw() {
        const wrap = wrapperRef.current;
        const overlay = overlayRef.current;
        const img = imgRef.current;
        if (!wrap || !overlay || !img) return;

        // Use the wrapper's rendered size, so pointer coords line up perfectly.
        const rect = wrap.getBoundingClientRect();
        const cssW = Math.max(1, Math.floor(rect.width));
        const cssH = Math.max(1, Math.floor(rect.height));

        // Size visible overlay in device pixels for crisp strokes
        overlay.width = Math.floor(cssW * dpr);
        overlay.height = Math.floor(cssH * dpr);
        overlay.style.width = cssW + "px";
        overlay.style.height = cssH + "px";

        // Prepare or resize mask to match overlay
        ensureMaskSizedLikeOverlay();

        // Prepare or resize base canvas and draw the displayed image onto it
        if (!baseRef.current) baseRef.current = document.createElement("canvas");
        const base = baseRef.current;
        base.width = overlay.width;
        base.height = overlay.height;

        const bctx = base.getContext("2d")!;
        bctx.clearRect(0, 0, base.width, base.height);
        try {
            bctx.drawImage(img, 0, 0, base.width, base.height);
        } catch {
            // If CORS is not enabled on the image server, wand/export won't work.
        }

        // Re-render the visible overlay from whatever is currently in the mask (could be empty)
        renderOverlayFromMask();
        
        // Setup lasso preview canvas
        if (lassoPreviewRef.current) {
            lassoPreviewRef.current.width = overlay.width;
            lassoPreviewRef.current.height = overlay.height;
            lassoPreviewRef.current.style.width = cssW + "px";
            lassoPreviewRef.current.style.height = cssH + "px";
        }
    }

    function ensureMaskSizedLikeOverlay() {
        const overlay = overlayRef.current!;
        if (!maskRef.current) maskRef.current = document.createElement("canvas");
        const mask = maskRef.current;
        if (mask.width !== overlay.width || mask.height !== overlay.height) {
            mask.width = overlay.width;
            mask.height = overlay.height;
        }
    }

    /** Derive the visible overlay from the opaque mask so opacity never stacks. */
    function renderOverlayFromMask() {
        const overlay = overlayRef.current!;
        const mask = maskRef.current!;
        const ctx = overlay.getContext("2d")!;
        ctx.clearRect(0, 0, overlay.width, overlay.height);

        // Fill entire overlay with tint at constant alpha
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = OVERLAY_TINT_RGBA;
        ctx.fillRect(0, 0, overlay.width, overlay.height);

        // Keep only where the mask is painted (mask's alpha acts as a stencil)
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(mask, 0, 0);

        // Reset
        ctx.globalCompositeOperation = "source-over";
    }
    
    function saveMaskData() {
        if (onMaskChange && maskRef.current) {
            const maskData = maskRef.current.toDataURL();
            onMaskChange(maskData);
        }
    }
    

    
    function restoreMaskData(maskData: string | null) {
        if (!maskData || !maskRef.current) return;
        
        const img = new Image();
        img.onload = () => {
            const ctx = maskRef.current!.getContext("2d")!;
            ctx.clearRect(0, 0, maskRef.current!.width, maskRef.current!.height);
            ctx.drawImage(img, 0, 0);
            renderOverlayFromMask();
        };
        img.src = maskData;
    }

    /** ---------- Pointer helpers ---------- */
    // function eventToCanvasXY(e: React.PointerEvent): { x: number; y: number } {
    //     const canvas = overlayRef.current!;
    //     const rect = canvas.getBoundingClientRect();
    //     const x = (e.clientX - rect.left) * dpr;
    //     const y = (e.clientY - rect.top) * dpr;
    //     return { x, y };
    // }

    /** ---------- Brush / Eraser: draw ONLY on the MASK, then re-render overlay ---------- */
    // function beginDraw(e: React.PointerEvent) {
    //     if (tool === "lasso") {
    //         const { x, y } = eventToCanvasXY(e);
    //         setLassoPath([{ x, y }]);
    //         setIsLassoDrawing(true);
    //         return;
    //     }
        
    //     if (tool !== "brush" && tool !== "eraser") return;
    //     const { x, y } = eventToCanvasXY(e);
    //     ensureMaskSizedLikeOverlay();
    //     const mctx = maskRef.current!.getContext("2d")!;
    //     mctx.save();
    //     mctx.lineJoin = "round";
    //     mctx.lineCap = "round";
    //     mctx.lineWidth = brush * dpr;
    //     mctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    //     mctx.strokeStyle = "#fff"; // opaque white = covered
    //     mctx.globalAlpha = 1;
    //     mctx.beginPath();
    //     mctx.moveTo(x, y);
    //     mctx.lineTo(x, y);
    //     mctx.stroke();
    //     mctx.restore();

    //     lastPt.current = { x, y };
    //     setIsDrawing(true);
    //     renderOverlayFromMask();
    // }

    // function moveDraw(e: React.PointerEvent) {
    //     if (tool === "lasso" && isLassoDrawing) {
    //         const { x, y } = eventToCanvasXY(e);
    //         setLassoPath(prev => [...prev, { x, y }]);
    //         return;
    //     }
        
    //     if (!isDrawing || (tool !== "brush" && tool !== "eraser")) return;
    //     const { x, y } = eventToCanvasXY(e);
    //     const lp = lastPt.current!;
    //     const mctx = maskRef.current!.getContext("2d")!;
    //     mctx.save();
    //     mctx.lineJoin = "round";
    //     mctx.lineCap = "round";
    //     mctx.lineWidth = brush * dpr;
    //     mctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    //     mctx.strokeStyle = "#fff";
    //     mctx.globalAlpha = 1;
    //     mctx.beginPath();
    //     mctx.moveTo(lp.x, lp.y);
    //     mctx.lineTo(x, y);
    //     mctx.stroke();
    //     mctx.restore();

    //     lastPt.current = { x, y };
    //     renderOverlayFromMask();
    // }

    // function endDraw() {
    //     if (tool === "lasso" && isLassoDrawing) {
    //         fillLassoSelection();
    //         setIsLassoDrawing(false);
    //         setLassoPath([]);
    //         // Save mask data after lasso is completed
    //         saveMaskData();
    //         return;
    //     }
        
    //     setIsDrawing(false);
    //     lastPt.current = null;
    //     // Save mask data after brush/eraser drawing is completed
    //     saveMaskData();
    // }
    
    /** ---------- Lasso: fill selection and clear path ---------- */
    /* function fillLassoSelection() {
        if (lassoPath.length < 3) return;
        
        ensureMaskSizedLikeOverlay();
        const mctx = maskRef.current!.getContext("2d")!;
        mctx.save();
        mctx.globalCompositeOperation = "source-over";
        mctx.fillStyle = "#fff"; // opaque white = covered
        mctx.globalAlpha = 1;
        
        // Draw the lasso path as a closed shape
        mctx.beginPath();
        mctx.moveTo(lassoPath[0].x, lassoPath[0].y);
        for (let i = 1; i < lassoPath.length; i++) {
            mctx.lineTo(lassoPath[i].x, lassoPath[i].y);
        }
        mctx.closePath();
        mctx.fill();
        mctx.restore();
        
        // Re-render
        renderOverlayFromMask();
    } */
    

    
    // function drawLassoPreview() {
    //     const canvas = lassoPreviewRef.current;
    //     if (!canvas) return;
        
    //     const ctx = canvas.getContext("2d")!;
    //     ctx.clearRect(0, 0, canvas.width, canvas.height);
        
    //     if (lassoPath.length === 0) return;
        
    //     ctx.save();
    //     ctx.strokeStyle = "#ff0000";
    //     ctx.lineWidth = 2 * dpr;
        
    //     // Draw the lasso path
    //     if (lassoPath.length > 1) {
    //         ctx.beginPath();
    //         ctx.moveTo(lassoPath[0].x, lassoPath[0].y);
    //         for (let i = 1; i < lassoPath.length; i++) {
    //             ctx.lineTo(lassoPath[i].x, lassoPath[i].y);
    //         }
    //         ctx.stroke();
    //     }
        
    //     ctx.restore();
    // }
    
    // function handleToolChange(newTool: Tool) {
    //     // Reset drawing states when switching tools
    //     setIsDrawing(false);
    //     setIsLassoDrawing(false);
    //     setLassoPath([]);
    //     lastPt.current = null;
    //     setTool(newTool);
    // }

    // Update lasso preview when path changes
    // useEffect(() => {
    //     if (tool === "lasso") {
    //         drawLassoPreview();
    //     }
    // }, [lassoPath, tool]);
    
    // Restore initial mask data when component mounts or initialMaskData changes
    useEffect(() => {
        if (initialMaskData && maskRef.current) {
            restoreMaskData(initialMaskData);
        }
    }, [initialMaskData]);

    /** ---------- Export / Clear ---------- */
    function clearMask() {
        if (!MASKS_ENABLED || !maskRef.current) {
            return;
        }
        ensureMaskSizedLikeOverlay();
        const mctx = maskRef.current!.getContext("2d")!;
        mctx.clearRect(0, 0, maskRef.current!.width, maskRef.current!.height);
        renderOverlayFromMask();
        // Save mask data after clearing
        saveMaskData();
    }

    function saveMaskAsPNG(filename: string = "mask.png"): boolean {
        if (!maskRef.current || !imgRef.current) return false;
        
        const mask = maskRef.current;
        const img = imgRef.current;
        
        // Check if there's any content in the mask
        const ctx = mask.getContext("2d")!;
        const imageData = ctx.getImageData(0, 0, mask.width, mask.height);
        const data = imageData.data;
        
        // Check if mask has any non-transparent pixels
        let hasContent = false;
        for (let i = 3; i < data.length; i += 4) { // Check alpha channel
            if (data[i] > 0) {
                hasContent = true;
                break;
            }
        }
        
        if (!hasContent) {
            return false; // No mask content to save
        }
        
        // Get original image dimensions
        const originalWidth = img.naturalWidth;
        const originalHeight = img.naturalHeight;
        
        // Validate original image dimensions
        if (originalWidth <= 0 || originalHeight <= 0) {
            console.warn('Invalid original image dimensions:', originalWidth, originalHeight);
            return false;
        }
        
        // Check for extremely large images that might cause memory issues
        const maxDimension = 8192; // 8K limit to prevent memory issues
        let outputWidth = mask.width;
        let outputHeight = mask.height;
        
        if (originalWidth <= maxDimension && originalHeight <= maxDimension) {
            // Use original image dimensions for high-resolution output
            outputWidth = originalWidth;
            outputHeight = originalHeight;
        } else {
            console.warn('Image too large for high-res mask processing:', originalWidth, 'x', originalHeight);
        }
        
        const outputCanvas = document.createElement("canvas");
        outputCanvas.width = outputWidth;
        outputCanvas.height = outputHeight;
        const outputCtx = outputCanvas.getContext("2d")!;
        
        // Set high-quality scaling for crisp mask edges
        outputCtx.imageSmoothingEnabled = false;
        
        // Fill with black background
        outputCtx.fillStyle = "#000000";
        outputCtx.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
        
        // Draw the mask as transparent areas (inverted)
        outputCtx.globalCompositeOperation = "destination-out";
        outputCtx.drawImage(mask, 0, 0, outputWidth, outputHeight);
        
        // Download the image
        outputCanvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            a.click();
            URL.revokeObjectURL(url);
        }, "image/png");
        
        return true;
    }

    function getMaskAsFile(filename: string = "mask.png"): Promise<File | null> {
        return new Promise((resolve) => {
            // If masking is disabled or refs are not available, return null
            if (!MASKS_ENABLED || !maskRef.current || !imgRef.current) {
                resolve(null);
                return;
            }
            
            const mask = maskRef.current;
            const img = imgRef.current;
            
            // Check if there's any content in the mask
            const ctx = mask.getContext("2d")!;
            const imageData = ctx.getImageData(0, 0, mask.width, mask.height);
            const data = imageData.data;
            
            // Check if mask has any non-transparent pixels
            let hasContent = false;
            for (let i = 3; i < data.length; i += 4) { // Check alpha channel
                if (data[i] > 0) {
                    hasContent = true;
                    break;
                }
            }
            
            if (!hasContent) {
                resolve(null); // No mask content
                return;
            }
            
            // Get original image dimensions
            const originalWidth = img.naturalWidth;
            const originalHeight = img.naturalHeight;
            
            // Validate original image dimensions
            if (originalWidth <= 0 || originalHeight <= 0) {
                console.warn('Invalid original image dimensions:', originalWidth, originalHeight);
                resolve(null);
                return;
            }
            
            // Check for extremely large images that might cause memory issues
            const maxDimension = 8192; // 8K limit to prevent memory issues
            if (originalWidth > maxDimension || originalHeight > maxDimension) {
                console.warn('Image too large for mask processing:', originalWidth, 'x', originalHeight);
                // Fall back to display resolution
                const outputCanvas = document.createElement("canvas");
                outputCanvas.width = mask.width;
                outputCanvas.height = mask.height;
                const outputCtx = outputCanvas.getContext("2d")!;
                
                // Fill with black background
                outputCtx.fillStyle = "#000000";
                outputCtx.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
                
                // Draw the mask as transparent areas (inverted)
                outputCtx.globalCompositeOperation = "destination-out";
                outputCtx.drawImage(mask, 0, 0);
                
                // Convert canvas to blob and create File object
                outputCanvas.toBlob((blob) => {
                    if (!blob) {
                        resolve(null);
                        return;
                    }
                    const file = new File([blob], filename, { type: "image/png" });
                    resolve(file);
                }, "image/png");
                return;
            }
            
            // Create high-resolution output canvas at original image dimensions
            const outputCanvas = document.createElement("canvas");
            outputCanvas.width = originalWidth;
            outputCanvas.height = originalHeight;
            const outputCtx = outputCanvas.getContext("2d")!;
            
            // Set high-quality scaling
            outputCtx.imageSmoothingEnabled = false; // Use nearest neighbor for crisp mask edges
            
            // Fill with black background
            outputCtx.fillStyle = "#000000";
            outputCtx.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
            
            // Scale the mask from display resolution to original resolution
            // This maps the display mask to the original image coordinates
            outputCtx.globalCompositeOperation = "destination-out";
            outputCtx.drawImage(mask, 0, 0, originalWidth, originalHeight);
            
            // Check if the output canvas has any transparent areas (meaning there was actual mask content)
            const outputImageData = outputCtx.getImageData(0, 0, outputCanvas.width, outputCanvas.height);
            const outputData = outputImageData.data;
            let hasTransparentAreas = false;
            
            for (let i = 3; i < outputData.length; i += 4) { // Check alpha channel
                if (outputData[i] < 255) { // If any pixel is not fully opaque (has transparency)
                    hasTransparentAreas = true;
                    break;
                }
            }
            
            if (!hasTransparentAreas) {
                resolve(null); // No actual mask content after processing
                return;
            }
            
            // Convert canvas to blob and create File object
            outputCanvas.toBlob((blob) => {
                if (!blob) {
                    resolve(null);
                    return;
                }
                const file = new File([blob], filename, { type: "image/png" });
                resolve(file);
            }, "image/png");
        });
    }

    // Expose the functions through the ref
    useImperativeHandle(ref, () => ({
        saveMaskAsPNG,
        getMaskAsFile,
        clearMask
    }));

    return (
    <>
    <Box height={"63%"} width={"100%"} display={"flex"} justifyContent={"center"} border={"none"} borderRadius={"10px"} position={"relative"} bgcolor={theme.palette.quaternary.light10}>
            <Box ref={wrapperRef} maxHeight={"100%"} boxSizing={"border-box"} display={"flex"} flexDirection={"row"} alignItems={"center"} position={"relative"}>
                <img ref={imgRef} src={`${GEN_URL}/${image?.imageName}`} alt={"Main Image"} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "cover", borderRadius: "10px" }} />
                {/* MASKING FEATURE COMMENTED OUT
                {MASKS_ENABLED ? (
                    <>
                        <canvas
                            ref={overlayRef}
                            style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                cursor: tool === "lasso" ? "crosshair" : "none", // hide OS cursor for brush/eraser
                                touchAction: "none", // Prevent default touch behaviors on mobile
                            }}
                            onPointerEnter={(e) => {
                                if (tool === "brush" || tool === "eraser") {
                                    const { x, y } = eventToCssXY(e);
                                    updatePreviewPos(x, y);
                                    previewRef.current!.style.opacity = "1";
                                }
                            }}
                            onPointerLeave={() => {
                                previewRef.current && (previewRef.current.style.opacity = "0");
                            }}
                            onPointerMove={(e) => {
                                if (tool === "lasso" && isLassoDrawing) {
                                    moveDraw(e);
                                } else if ((tool === "brush" || tool === "eraser") && isDrawing) {
                                    const { x, y } = eventToCssXY(e);
                                    if (rafMove.current) cancelAnimationFrame(rafMove.current);
                                    rafMove.current = requestAnimationFrame(() => updatePreviewPos(x, y));
                                    moveDraw(e);
                                } else if (tool === "brush" || tool === "eraser") {
                                    // Just update preview position when not drawing
                                    const { x, y } = eventToCssXY(e);
                                    if (rafMove.current) cancelAnimationFrame(rafMove.current);
                                    rafMove.current = requestAnimationFrame(() => updatePreviewPos(x, y));
                                }
                            }}
                            onPointerDown={(e) => {
                                if (tool === "brush" || tool === "eraser") {
                                    const { x, y } = eventToCssXY(e);
                                    updatePreviewPos(x, y);
                                    previewRef.current!.style.opacity = "1";
                                }
                                beginDraw(e);
                            }}
                            onPointerUp={() => {
                                endDraw();
                            }}
                        />
                        <canvas
                            ref={lassoPreviewRef}
                            style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                pointerEvents: "none",
                                zIndex: 1,
                            }}
                        />
                        <div
                            ref={previewRef}
                            style={{
                                position: "absolute",
                                left: 0, top: 0,
                                width: `${brush}px`,
                                height: `${brush}px`,
                                transform: "translate(-50%, -50%)",
                                borderRadius: "50%",
                                pointerEvents: "none",
                                opacity: 0,
                                boxShadow: "0 0 0 1px #fff, 0 0 0 2px rgba(0,0,0,.6)",
                                mixBlendMode: tool === "eraser" ? "difference" : "normal",
                                zIndex: 6,
                            }}
                        />
                    </>
                ) : ''}
                */}
            </Box>

            <ImageButtonsWrapper position={"absolute"} top={{ xs: "15px", md: "20px" }} right={{ xs: "15px", md: "20px" }} zIndex={5}>
                <a
                    href={`${GEN_URL}/${image?.imageName}`}
                    download
                    style={{ textDecoration: 'none' }}
                    onClick={() => onDownloadStart?.()}
                >
                    <EditAndDownloadButton><ImageSaveAltIcon /></EditAndDownloadButton>
                </a>
            </ImageButtonsWrapper>
        </Box>
        {/* MASKING TOOLS COMMENTED OUT
        <Stack
            display={MASKS_ENABLED ? "flex" : "none"}
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap={"wrap"}
            rowGap={"10px"}
            sx={{
                justifyContent: "center",
                margin: "10px 0px 0px 0px"
            }}
        >
            <Box minWidth={"310px"}>
                <GabrielToolTip title="Brush Tool">
                    <SegmentedButton sx={{color: tool === "brush" ? theme.palette.ember.main : theme.palette.quaternary.light4, 
                        backgroundColor: (tool === "brush" ? theme.palette.ember.light3 : ''), 
                        border: (tool === "brush" ? 'solid 1px '+theme.palette.ember.main : '')}} buttondirection={"left"} pressed={tool === "brush"} onClick={() => handleToolChange("brush")}>
                        <AutoFixHighIcon fontSize="small" style={{ color: "inherit" }} />
                    </SegmentedButton>
                </GabrielToolTip>
                <GabrielToolTip title="Eraser Tool">
                    <SegmentedButton sx={{color: tool === "eraser" ? theme.palette.ember.main : theme.palette.quaternary.light4,
                        backgroundColor:  (tool === "eraser" ? theme.palette.ember.light3 : ''),
                        border: (tool === "eraser" ? 'solid 1px '+theme.palette.ember.main : '')}} buttondirection={"middle"} pressed={tool === "eraser"} onClick={() => handleToolChange("eraser")}>
                        <AutoFixOffIcon fontSize="small" style={{ color: "inherit" }} />
                    </SegmentedButton>
                </GabrielToolTip>
                <GabrielToolTip title="Freehand Tool">
                    <SegmentedButton sx={{color: tool === "lasso" ? theme.palette.ember.main : theme.palette.quaternary.light4,
                        backgroundColor:  (tool === "lasso" ? theme.palette.ember.light3 : ''),
                        border: (tool === "lasso" ? 'solid 1px '+theme.palette.ember.main : '')}} buttondirection={"right"} pressed={tool === "lasso"} onClick={() => handleToolChange("lasso")}>
                        <GestureIcon fontSize="small" style={{ color: "inherit" }} />
                    </SegmentedButton>
                </GabrielToolTip>
            </Box>

            <Box display={"flex"} flexDirection={"row"} alignItems={"center"} justifyContent={"center"} minWidth={tool !== "lasso" ? "310px" : "60px"} columnGap={"10px"}>
                {tool !== "lasso" && (
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 160 }}>
                        <EditSummaryItemTagDescription style={{ color: theme.palette.quaternary.main, opacity: 0.9, whiteSpace: "nowrap"  }}>
                            Brush Size
                        </EditSummaryItemTagDescription>
                        <Slider
                            size="small"
                            value={brush}
                            min={BRUSH_MIN}
                            max={BRUSH_MAX}
                            onChange={(_, v) => setBrush(v as number)}
                            sx={{ width: 120, color: theme.palette.ember.main }}
                        />
                    </Stack>
                )}

                <GabrielToolTip title="Clear mask">
                    <SecondaryButton size="small" onClick={clearMask} sx={{
                        color: theme.palette.quaternary.main,
                        padding: "10px 10px 10px 10px",
                        width: "50px !important",
                        }}>
                        <LayersClearIcon fontSize="small" />
                    </SecondaryButton>
                </GabrielToolTip>
            </Box>
            
        </Stack>
        */}
    </>    
    );
});

MainGeneratedImage.displayName = 'MainGeneratedImage';

export default MainGeneratedImage;