import { createTheme } from '@mui/material/styles'

export const monoFont = '"JetBrains Mono", ui-monospace, monospace'

export const theme = createTheme({
    cssVariables: { colorSchemeSelector: 'class' },
    defaultColorScheme: 'dark',
    colorSchemes: {
        dark: {
            palette: {
                primary: { main: '#ffffff', contrastText: '#000000' },   // white pill buttons
                secondary: { main: '#ffc72c', contrastText: '#000000' }, // amber accent
                background: { default: '#0b0b0d', paper: '#1c1c1f' },
                text: { primary: '#ffffff', secondary: 'rgba(255,255,255,0.6)' },
                divider: 'rgba(255,255,255,0.08)',
            },
        },
        light: {
            palette: {
                primary: { main: '#111111', contrastText: '#ffffff' },
                secondary: { main: '#e0a800', contrastText: '#000000' },
                background: { default: '#f4f4f5', paper: '#ffffff' },
            },
        },
    },
    typography: {
        fontFamily: '"Inter", system-ui, sans-serif',
        h2: { fontWeight: 800, letterSpacing: '-0.02em' },
        h3: { fontWeight: 800, letterSpacing: '-0.02em' },
        h4: { fontWeight: 700 },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } },
        },
        MuiPaper: {
            styleOverrides: {
                root: ({ theme }) => ({
                    backgroundImage: 'none',          // removes MUI's grey overlay in dark mode
                    borderRadius: 20,
                    border: `1px solid ${theme.palette.divider}`,
                }),
            },
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 600, fontFamily: monoFont } },
        },
    },
})