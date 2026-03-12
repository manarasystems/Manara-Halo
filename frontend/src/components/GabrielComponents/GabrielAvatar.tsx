import {theme} from "../../Theme.tsx";
import {Avatar} from "@mui/material";

interface GabrielAvatarProps {
    name: string;
    backgroundColor?: string;
}

function GabrielAvatar ({name, backgroundColor} : GabrielAvatarProps) {

    //Avatars Functions
    const AssigneeColors = [
        theme.palette.primary.light5,
        theme.palette.secondary.light5,
        theme.palette.tertiary.light5,
        theme.palette.secondary.light5,
        theme.palette.warning.light5,
        theme.palette.success.light5,
    ];

    const getColorForName = (name: string): string | undefined => {
        if (!name) {
            return AssigneeColors[0];
        }

        const hashCode: number = name.split('').reduce((acc: number, char: string) => {
            return acc + char.charCodeAt(0);
        }, 0);
        const index: number = hashCode % AssigneeColors.length;

        return AssigneeColors[index];
    };

    const getInitials = (name: string): string => {
        if (!name || !name.trim()) return "UN";

        const words: string[] = name.trim().split(" ");
        const filteredWords: string[] = words.slice(0, 2);
        const initials: string = filteredWords.map(word => word.charAt(0)).join("");

        if (initials.length < 2) {
            return initials.padEnd(2, " ");
        } else {
            return initials.slice(0, 2);
        }
    };

    return (
        <Avatar sx={{ backgroundColor: (backgroundColor ? theme.palette.secondary.light4 : getColorForName(name)),
            fontSize: "14px", lineHeight: "14px", fontFamily: "Manrope", textTransform: "uppercase", width: "34px", height: "34px", border: 'none !important'}}>{getInitials(name)}</Avatar>
    );
}
export default GabrielAvatar;
