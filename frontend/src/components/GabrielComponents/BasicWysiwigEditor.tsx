import Editor, {ContentEditableEvent} from 'react-simple-wysiwyg';
import {useEffect, useState} from "react";

interface WysiwygEditorProps {
    content: string;
    handleOnChange: (updatedContent: string) => void;
}

function BasicWysiwigEditor({content, handleOnChange}: WysiwygEditorProps) {

    const [HTMLContent, setHTMLContent] = useState(content);

    useEffect(() => {
        if (HTMLContent !== content) {
            setHTMLContent(content)
        }
    }, [content])

    const handleOtherEditorChange = (event: ContentEditableEvent) => {
        setHTMLContent(event.target.value);
    };

    const handleBlur: React.FocusEventHandler<HTMLElement> = () => {
        handleOnChange(HTMLContent);
    };

    return (
        <Editor value={HTMLContent} onChange={handleOtherEditorChange} onBlur={handleBlur}/>
    );
}
export default BasicWysiwigEditor;
