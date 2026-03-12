import React from "react";
import plyr from "plyr";
import "plyr/dist/plyr.css";

interface Props {
    videoUrl: string;
}

const VideoPlayer: React.FC<Props> = ({ videoUrl }) => {
    const videoRef = React.useRef<HTMLVideoElement>(document.createElement('video'));

    React.useEffect(() => {
        const player = new plyr(videoUrl);
            player.source = {
                type: "video",
                title: "Example title",
                sources: [
                    {
                        src: videoUrl,
                        type: "video/mp4",
                    },
                ],
            };
    }, [videoUrl]);

    return (
        <video ref={videoRef} webkit-playsinline></video>
    );
};

export default VideoPlayer;
