import { createTheme } from "@mui/material";

declare module '@mui/material/styles' {
    interface Palette {
        tertiary: {
            main: string,
            light: string,
            dark: string,
            contrastText: string,
            base: string,
            light1: string,
            light2: string,
            light3: string,
            light4: string,
            light5: string,
            light6: string,
            light7: string,
            light8: string,
            light9: string,
            light10: string,
            urbanSophisticated: string,
            urbanRomantic: string,
            freshAndFreeSpirited: string,
            CasualCool: string,
            NewHorizonSeeker: string
        };
        quaternary: {
            main: string,
            light1: string,
            light2: string,
            light3: string,
            light4: string,
            light5: string,
            light6: string,
            light7: string,
            light8: string,
            light9: string,
            light10: string,
            light11: string,
            light12: string
        };
        inProgress: {
            main: string,
            light1: string,
            light2: string,
            light3: string,
            light4: string,
            light5: string,
            light6: string,
            light7: string,
            light8: string,
            light9: string,
            light10: string
        };
        submitted: {
            main: string,
            light1: string,
            light2: string,
            light3: string,
            light4: string,
            light5: string,
            light6: string,
            light7: string,
            light8: string,
            light9: string,
            light10: string
        };
        ember: {
            main: string,
            light1: string,
            light2: string,
            light3: string
        };
    }

    // allow configuration using `createTheme`
    interface PaletteOptions {
        tertiary?: {
            main?: string,
            light?: string,
            dark?: string,
            contrastText?: string,
            base?: string,
            light1?: string,
            light2?: string,
            light3?: string,
            light4?: string,
            light5?: string,
            light6?: string,
            light7?: string,
            light8?: string,
            light9?: string,
            light10?: string,
            urbanSophisticated?: string,
            urbanRomantic?: string,
            freshAndFreeSpirited?: string,
            CasualCool?: string,
            NewHorizonSeeker?: string
        };
        quaternary?: {
            main?: string,
            light1?: string,
            light2?: string,
            light3?: string,
            light4?: string,
            light5?: string,
            light6?: string,
            light7?: string,
            light8?: string,
            light9?: string,
            light10?: string,
            light11?: string,
            light12?: string
        };
        inProgress?: {
            main?: string,
            light1?: string,
            light2?: string,
            light3?: string,
            light4?: string,
            light5?: string,
            light6?: string,
            light7?: string,
            light8?: string,
            light9?: string,
            light10?: string
        };
        submitted?: {
            main?: string,
            light1?: string,
            light2?: string,
            light3?: string,
            light4?: string,
            light5?: string,
            light6?: string,
            light7?: string,
            light8?: string,
            light9?: string,
            light10?: string
        };
        ember?: {
            main?: string,
            light1?: string,
            light2?: string,
            light3?: string
        };
    }

    interface PaletteColor {
        base?: string,
        light1?: string,
        light2?: string,
        light3?: string,
        light4?: string,
        light5?: string,
        light6?: string,
        light7?: string,
        light8?: string,
        light9?: string,
        light10?: string,
        urbanSophisticated?: string,
        urbanRomantic?: string,
        freshAndFreeSpirited?: string,
        CasualCool?: string,
        NewHorizonSeeker?: string,
        ember?: string
    }

    interface SimplePaletteColorOptions {
        base?: string,
        light1?: string,
        light2?: string,
        light3?: string,
        light4?: string,
        light5?: string,
        light6?: string,
        light7?: string,
        light8?: string,
        light9?: string,
        light10?: string,
        urbanSophisticated?: string,
        urbanRomantic?: string,
        freshAndFreeSpirited?: string,
        CasualCool?: string,
        NewHorizonSeeker?: string,
        ember?: string
    }

    interface BreakpointOverrides {
        xs:true,
        ss:true,
        sm:true,
        ms:true,
        md:true,
        ml:true,
        lg:true,
        mx:true,
        xt:true,
        xl:true,
        xxl:true
    }
}

export const theme = createTheme({
    palette:{
        primary:{
            main: "#23013C",
            light1: "#3C0266",
            light2: "#540390",
            light3: "#6D04BA",
            light4: "#8605E4",
            light5: "#9812FA",
            light6: "#AD43FB",
            light7: "#C06DFC",
            light8: "#D297FD",
            light9: "#E4C1FE",
            light10: "#F6EBFF",
        },
        secondary:{
            main: "#080D7C",
            light1: "#0B119E",
            light2: "#0D14BF",
            light3: "#0F18E1",
            light4: "#232CF0",
            light5: "#4B52F3",
            light6: "#666CF5",
            light7: "#878CF7",
            light8: "#A9ACF9",
            light9: "#CACCFB",
            light10: "#ECEDFE",
        },
        tertiary: {
            main: "#010D0E",
            light1: "#05353A",
            light2: "#095E65",
            light3: "#0D8691",
            light4: "#11AFBC",
            light5: "#13C3D2",
            light6: "#3EE0EE",
            light7: "#6AE7F2",
            light8: "#95EEF5",
            light9: "#C1F5F9",
            light10: "#ECFCFD",
        },
        quaternary:{
            main: "#1F1F1F",
            light1: "#373737",
            light2: "#494949",
            light3: "#5F5F5F",
            light4: "#747474",
            light5: "#8A8A8A",
            light6: "#9F9F9F",
            light7: "#B5B5B5",
            light8: "#CACACA",
            light9: "#DFDFDF",
            light10: "#F5F5F5",
            light11: "#FFFFFF",
            light12: "rgba(226, 231, 237, 0.40)",
        },
        success: {
            main: "#0E200F",
            light1: "#1B3F1D",
            light2: "#295E2B",
            light3: "#367D39",
            light4: "#449C47",
            light5: "#4CAF50",
            light6: "#75C378",
            light7: "#94D196",
            light8: "#B3DEB5",
            light9: "#D2EBD3",
            light10: "#F1F9F1",
        },
        inProgress: {
            main: "#3D2400",
            light1: "#683E00",
            light2: "#935800",
            light3: "#BE7100",
            light4: "#E98B00",
            light5: "#FF9800",
            light6: "#FFB23F",
            light7: "#FFC36A",
            light8: "#FFD495",
            light9: "#FFE5C0",
            light10: "#FFF7EB",
        },
        submitted: {
            main: "#3D2E00",
            light1: "#684E00",
            light2: "#936E00",
            light3: "#BE8E00",
            light4: "#E9AE00",
            light5: "#FFC107",
            light6: "#FFCF3F",
            light7: "#FFDA6A",
            light8: "#FFE495",
            light9: "#FFEFC0",
            light10: "#FFFAEB",
        },
        warning: {
            main: "#39050F",
            light1: "#600819",
            light2: "#880B23",
            light3: "#AF0E2E",
            light4: "#D71238",
            light5: "#EE3055",
            urbanSophisticated: "#F04E6D",
            urbanRomantic: "#F4758E",
            freshAndFreeSpirited: "#F79DAE",
            CasualCool: "#FAC5CF",
            NewHorizonSeeker: "#FDECF0",
        },
        ember: {
            main: "#91301E",
            light1: "#CD3757",
            light2: "#D78B9C",
            light3: "#F5D7DD",
        }
    }, breakpoints: {
        values: {
            xs: 0,
            ss: 300,
            sm: 600,
            ms: 750,
            md: 900,
            ml: 1000,
            lg: 1200,
            mx: 1300,
            xt: 1440,
            xl: 1728,
            xxl: 1820
        }
    }
});
