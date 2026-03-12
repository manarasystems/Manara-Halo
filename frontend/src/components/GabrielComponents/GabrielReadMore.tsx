import {SecondaryLink} from "./GabrielComponents.tsx";
import {useState} from "react";

interface GabrielReadMoreProps {
    content: string;
    clipMode: string;
    count: number;
    moreToggleText?: string;
    lessToggleText?: string;
    sx?: any;
    ellipsis?: boolean;
}

function GabrielReadMore({content, clipMode, count, moreToggleText, lessToggleText, sx, ellipsis} : GabrielReadMoreProps) {
    const [contentHidden, setContentHidden] = useState<boolean>(true);

    const getContentModeCount = (text: string, mode: string) => {
        return (mode == 'words') ? text.split(' ').length : text.length;
    }

    const getClippedText = (text: string, clipMode: string, count: number) => {
        return (clipMode == 'words') ? clipTextOnWords(content, count) : text.substring(0, count);
    }

    const clipTextOnWords = (text: string, numberOfWords: number) => {
        let words = text.split(' ');
        return words.slice(0, numberOfWords).join(' ');
    }

    const handleReadMoreClicked = () => {
        setContentHidden(!contentHidden);
    }

    return (
        <>
            {contentHidden ? ((getContentModeCount(content, clipMode) > count) ? getClippedText(content, clipMode, count) + `${ellipsis ? "... " : " "}` : content) : content + ' '}
            {(getContentModeCount(content, clipMode) > count) ?
                <>
                    <SecondaryLink sx={{padding: '0px !important', display: 'inline-block', ...sx}}
                                                         onClick={handleReadMoreClicked} disabled={false}>{
                    contentHidden ?
                        (moreToggleText ? moreToggleText: 'READ MORE') :
                        (lessToggleText ? lessToggleText :'READ LESS')
                }</SecondaryLink></> : ''}
        </>
    );
}

export default GabrielReadMore;
