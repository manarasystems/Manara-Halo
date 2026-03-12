import {Box, Link, Typography} from "@mui/material";
import {theme} from "../../Theme.tsx";
import FilePresentIcon from '@mui/icons-material/FilePresent';
import ReplyIcon from '@mui/icons-material/Reply';
import {useEffect, useRef} from "react";

interface ChatBoxProps {
    chatBoxMessages: any;
    isStaff: boolean;
    OnMessageReplyClick: (id: number, text: string, name: string) => void;
    scrollSwitcher: boolean;
}

function ChatBox({chatBoxMessages = [], isStaff= false, OnMessageReplyClick, scrollSwitcher} : ChatBoxProps) {
    let lastDate = '';

    const messagesContainerRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [scrollSwitcher]);

    const replyButton = (id: number, text: string, name: string) => {
        return (
            <Box color={theme.palette.quaternary.light4} borderRadius={"50%"} bgcolor={theme.palette.quaternary.light11} onClick={() => OnMessageReplyClick(id, text, name)} boxSizing={"border-box"}
                 display={"flex"} flexDirection={"row"} justifyContent={"center"} alignItems={"center"} padding={"10px"} sx={{cursor: 'pointer'}} margin={"0px 10px 0px 10px"}
                 data-id={id} data-text={text} data-name={name}>
                <ReplyIcon color={"inherit"}/>
            </Box>
        );
    };

    return (
        <Box ref={messagesContainerRef} width={"100%"} height={"100%"} maxHeight={"100%"} overflow={"auto"} position={"relative"}
             paddingBottom={"20px"} boxSizing={"border-box"}
             sx={{'&::-webkit-scrollbar': {display: "none !important", scrollbarWidth: 'none !important'}}}
             display={"flex"} flexDirection={"column"}>
            {chatBoxMessages.map((message: any) => {
                const messageDate = message.formattedDate;
                const showDateHeader = messageDate !== lastDate;

                const regex = /(?:https?|ftp):\/\/[^\s/$.?#].[^\s]*/gi;
                const tempMessage = message.Message
                    .replace(/\u202F/g, '%E2%80%AF')// Narrow no-break space
                    .replace(/\u00A0/g, '%20')        // Non-breaking space
                    .replace(/\u200B/g, '')           // Zero-width space
                    .replace(/\uFEFF/g, '')           // BOM
                    .replace(/\u200F/g, '')           // RTL mark
                    .replace(/\u2010|\u2013|\u2014/g, '-') // Replace dash-like with normal hyphen;
                const urls = tempMessage.match(regex);
                // const urls = message.Message.match(regex);

                let updatedMessage = message.Message;
                let messageFiles: any[] = [];

                if (urls && Array.isArray(urls)) {
                    urls.forEach((url) => {
                        try {
                            url = url.trim().replace(/,+$/, '');
                            const urlObject = new URL(url);
                            const extension = urlObject.pathname.split('.').pop()?.toLowerCase();
                            const filename = urlObject.pathname.split('/').pop()?.split('.').shift();
                            const fullFilename = `${filename}.${extension}`;

                            const patterns = [
                                `${url}, `,
                                `${url},`,
                                `${url} ,`,
                                `${url} , `,
                                url
                            ];

                            if (extension && ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(extension)) {
                                messageFiles.push((
                                    <Link href={url} target={'_blank'}><img style={{maxWidth: "100%"}} src={url}
                                                                            alt={`SOD Reference Image ${fullFilename}`}/></Link>));
                            } else {
                                messageFiles.push((<Link href={url} target={'_blank'} display={"flex"} alignItems={"center"}
                                                         color={theme.palette.ember.main}><FilePresentIcon
                                    color={"inherit"} sx={{marginRight: "5px"}}/>
                                    <Typography fontSize={{xs: "12px", sm: "12px"}} lineHeight={{xs: "20px", sm: "20px"}}
                                                fontWeight={"400"} fontFamily={"Manrope"} sx={{wordBreak: "break-all"}}
                                                color={theme.palette.ember.main}>{url}</Typography></Link>));
                            }

                            patterns.forEach(pattern => {
                                if (updatedMessage.includes(pattern)) {
                                    updatedMessage = updatedMessage.replace(pattern, '');
                                }
                            });
                        }
                        catch (e) {
                            console.error('Invalid URL:', url);
                        }
                    });
                }
                lastDate = messageDate;
                return (
                    <>
                        {showDateHeader && (
                            <Box key={message.Id} width={"100%"} display={"flex"} position={"relative"}
                                 alignItems={"center"} justifyContent={"center"} padding={"30px 0px 30px 0px"} sx={{
                                 '&:first-child': {
                                    padding: "0px 0px 30px 0px"
                                }
                            }}>
                                <Box bgcolor={"none"} padding={"0px 30px 0px 30px"} zIndex={2}>
                                    <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"600"}
                                                fontFamily={"Manrope"} borderRadius={"10px"}
                                                color={theme.palette.quaternary.light3} position={"relative"}
                                                bgcolor={theme.palette.quaternary.light9}
                                                padding={'9px'}>{messageDate}</Typography>
                                </Box>
                            </Box>
                        )}
                        {(updatedMessage ? (
                            <Box display={"flex"}
                                 flexDirection={(isStaff ? (message.Staff ? "row-reverse" : "row") : (message.Staff ? "row" : "row-reverse"))}
                                 alignItems={"center"} padding={"0px 0px 5px 0px"} width={"100%"}
                                 justifyContent={(isStaff ? (message.Staff ? "end" : "start") : (message.Staff ? "start" : "end"))}>
                                <Box key={message.Id} maxWidth={"400px"}
                                     bgcolor={(isStaff ? (message.Staff ? theme.palette.ember.light3 : theme.palette.quaternary.light10) : (message.Staff ? theme.palette.ember.light3 : theme.palette.quaternary.light10))}
                                     borderRadius={(isStaff ? (message.Staff ? '13px 13px 0px 13px' : '13px 13px 13px 0px') : (message.Staff ? '13px 13px 13px 0px' : '13px 13px 0px 13px'))}>
                                    {/* Reply Message */}
                                    {(message.ReplyMessage ? (
                                        <Box padding={"5px 5px 0px 5px"}>
                                            <Box display={"flex"} overflow={"hidden"} borderRadius={'10px'} alignItems={"stretch"} bgcolor={(isStaff ? (message.Staff ? theme.palette.ember.light3 : theme.palette.quaternary.light10) : (message.Staff ? theme.palette.ember.light3 : theme.palette.quaternary.light10))}>
                                                <Box minWidth={"6px"} borderRadius={"6px"} margin={"2px 0px 2px 0px"} bgcolor={(isStaff ? (message.Staff ? theme.palette.primary.light5 : theme.palette.ember.light3) : (message.Staff ? theme.palette.primary.light4 : theme.palette.ember.light3))}></Box>
                                                <Box padding={"10px 10px 10px 15px"} boxSizing={"border-box"} bgcolor={theme.palette.quaternary.light11}>
                                                    <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                                lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"600"}
                                                                fontFamily={"Manrope"} color={theme.palette.ember.light1}
                                                                marginBottom={"5px"} >{message.ReplyMessageName}</Typography>
                                                    <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                                lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"400"}
                                                                fontFamily={"Manrope"} color={theme.palette.ember.light1}
                                                                sx={{wordBreak: "break-word"}}>{message.ReplyMessage}</Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    ) : '')}
                                    {/* Reply Message */}
                                    <Box padding={"11px 11px 11px 15px"}>
                                        <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                    lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"600"}
                                                    fontFamily={"Manrope"} color={theme.palette.ember.light1}
                                                    marginBottom={"5px"}
                                                    display={(isStaff ? (message.Staff ? "none" : "block") : (message.Staff ? "block" : "none"))}>{message.Name}</Typography>
                                        <Typography fontSize={{xs: "14px", sm: "14px"}}
                                                    lineHeight={{xs: "18px", sm: "18px"}} fontWeight={"400"}
                                                    fontFamily={"Manrope"} color={theme.palette.quaternary.main}
                                                    sx={{wordBreak: "break-word"}}>{updatedMessage}</Typography>
                                        <Typography fontSize={{xs: "12px", sm: "12px"}}
                                                    lineHeight={{xs: "20px", sm: "20px"}} fontWeight={"400"}
                                                    fontFamily={"Manrope"} color={theme.palette.quaternary.light3}
                                                    width={"100%"} textAlign={"right"}
                                                    marginTop={"2px"}>{message.formattedTime}</Typography>
                                    </Box>
                                </Box>
                                {(isStaff ? (message.Staff ? '' : replyButton(message.Id ,message.Message, message.Name)) : (message.Staff ? replyButton(message.Id ,message.Message, message.Name) : ''))}
                            </Box>
                        ) : '')}
                        {messageFiles.length > 0 && (
                            <>
                                {messageFiles.map((fileHtml: any, index: number) => (
                                    <Box display={"flex"} flexDirection={"row"} alignItems={"center"}
                                         padding={"0px 0px 5px 0px"} width={"100%"}
                                         justifyContent={(isStaff ? (message.Staff ? "end" : "start") : (message.Staff ? "start" : "end"))}>
                                        <Box key={index} maxWidth={"400px"}
                                             bgcolor={(isStaff ? (message.Staff ? theme.palette.ember.light3 : theme.palette.ember.light3) : (message.Staff ? theme.palette.ember.light3 : theme.palette.ember.light3))}
                                             borderRadius={(isStaff ? (message.Staff ? '13px 13px 0px 13px' : '13px 13px 13px 0px') : (message.Staff ? '13px 13px 13px 0px' : '13px 13px 0px 13px'))}
                                             padding={"10px 15px 10px 15px"}>
                                            {fileHtml}
                                        </Box>
                                    </Box>
                                ))}
                            </>
                        )}
                    </>
                );
            })}
        </Box>
    );
}

export default ChatBox;
