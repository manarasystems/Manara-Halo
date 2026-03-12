import { Box, Dialog, IconButton, Typography, useTheme } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import HaloLogoBeta from '../DesignElements/HaloLogoBeta';

interface WelcomePopupProps {
    open: boolean;
    onClose: () => void;
}

function WelcomePopup({ open, onClose }: WelcomePopupProps) {
    const theme = useTheme();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '20px',
                    backgroundColor: theme.palette.quaternary.light9,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                    maxWidth: '900px',
                    padding: '0px',
                }
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    padding: '40px 30px',
                    [theme.breakpoints.down('sm')]: {
                        padding: '30px 25px',
                    },
                }}
            >
                {/* Close Button */}
                <IconButton
                    onClick={onClose}
                    sx={{
                        position: 'absolute',
                        top: '20px',
                        right: '20px',
                        color: theme.palette.quaternary.light3,
                        '&:hover': {
                            backgroundColor: theme.palette.quaternary.light10,
                        }
                    }}
                >
                    <CloseIcon />
                </IconButton>

                {/* Header */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        marginBottom: '20px',
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: '18px',
                            fontFamily: 'Manrope',
                            fontWeight: 400,
                            color: theme.palette.quaternary.main,
                            marginBottom: '8px',
                        }}
                    >
                        Welcome to
                    </Typography>
                    <Box>
                        <HaloLogoBeta />
                    </Box>
                </Box>

                {/* Main Title */}
                <Typography
                    sx={{
                        fontSize: { xs: '20px', sm: '24px' },
                        fontFamily: 'Manrope',
                        fontWeight: 500,
                        color: theme.palette.quaternary.main,
                        textAlign: 'center',
                        marginBottom: '10px',
                        lineHeight: { xs: '36px', sm: '40px' },
                    }}
                >
                    Your Jewelry Design, <b>Reimagined!</b>
                </Typography>

                {/* Description */}
                <Typography
                    sx={{
                        width: '80%',
                        margin: '0 auto',
                        fontSize: '16px',
                        fontFamily: 'Manrope',
                        fontWeight: 400,
                        color: theme.palette.quaternary.main,
                        textAlign: 'center',
                        marginBottom: '30px',
                        lineHeight: '24px',
                    }}
                >
                    You're in the right place! We've introduced a fresh look and powerful new tools to make your custom jewelry experience faster, smarter, and more inspiring.
                </Typography>

                {/* What's New Section */}
                <Typography
                    sx={{
                        fontSize: '22px',
                        fontFamily: 'Manrope',
                        fontWeight: 600,
                        color: theme.palette.ember.main,
                        textAlign: 'center',
                        marginBottom: '24px',
                    }}
                >
                    What's new?
                </Typography>

                {/* Feature Cards */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        
                        alignItems: { xs: 'center', sm: 'normal' },
                        gap: '10px',
                    }}
                >
                    {/* Feature Card 1 */}
                    <Box
                        sx={{
                            width: { xs: '100%', sm: '32%' },
                            borderRadius: '15px',
                            padding: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            border: `solid 1px ${theme.palette.quaternary.light11}`,
                        }}
                    >
                        <Typography
                            sx={{
                                width: '60%',
                                fontSize: '18px',
                                fontFamily: 'Manrope',
                                fontWeight: 700,
                                color: theme.palette.quaternary.main,
                                marginBottom: '12px',
                            }}
                        >
                            Instant Design Generation
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: '14px',
                                fontFamily: 'Manrope',
                                fontWeight: 400,
                                color: theme.palette.quaternary.main,
                                lineHeight: '20px',
                            }}
                        >
                            Transform your ideas into stunning designs in seconds; just add text and reference images.
                        </Typography>
                    </Box>

                    {/* Feature Card 2 */}
                    <Box
                        sx={{
                            width: { xs: '100%', sm: '32%' },
                            borderRadius: '15px',
                            padding: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            border: `solid 1px ${theme.palette.quaternary.light11}`,
                        }}
                    >
                        <Typography
                            sx={{
                                width: '60%',
                                fontSize: '18px',
                                fontFamily: 'Manrope',
                                fontWeight: 700,
                                color: theme.palette.quaternary.main,
                                marginBottom: '12px',
                            }}
                        >
                            Real-Time Price Estimates
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: '14px',
                                fontFamily: 'Manrope',
                                fontWeight: 400,
                                color: theme.palette.quaternary.main,
                                lineHeight: '20px',
                            }}
                        >
                            No more guesswork. Get instant estimate pricing for your custom piece as you create.
                        </Typography>
                    </Box>

                    {/* Feature Card 3 */}
                    <Box
                        sx={{
                            width: { xs: '100%', sm: '32%' },
                            borderRadius: '15px',
                            padding: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            border: `solid 1px ${theme.palette.quaternary.light11}`,
                        }}
                    >
                        <Typography
                            sx={{
                                width: '60%',
                                fontSize: '18px',
                                fontFamily: 'Manrope',
                                fontWeight: 700,
                                color: theme.palette.quaternary.main,
                                marginBottom: '12px',
                            }}
                        >
                            360° Design Preview
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: '14px',
                                fontFamily: 'Manrope',
                                fontWeight: 400,
                                color: theme.palette.quaternary.main,
                                lineHeight: '20px',
                            }}
                        >
                            View your masterpiece from multiple angles with rotating video previews.
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Dialog>
    );
}

export default WelcomePopup;

