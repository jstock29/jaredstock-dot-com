import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './lab/backgrounds'; // background experiments, only with ?bg= in the URL
import App from './App';
import { createTheme, responsiveFontSizes, ThemeProvider } from '@mui/material/styles';
import { MotionConfig } from 'framer-motion';


let theme = createTheme({
    palette: {
        default:{
            main:'#bdbdbd'
        },
        primary: {
            main: '#09306B',
        },
        secondary: {
            main: '#BAA22B',
        },
        warning: {
            main: '#DE946A',
        },
        info: {
            main: '#05199C'
        },
        neutral: {
            main: 'rgba(0, 0, 0, 0.55)',
            dark: 'rgba(0, 0, 0, 0.81)',
            light: 'rgba(0, 0, 0, 0.05)'
        }
    },
    typography: {
        fontFamily: [
            'Montserrat',
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"',
        ].join(','),
    }
});

theme = responsiveFontSizes(theme);

const root = createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <ThemeProvider theme={theme}>
            {/* Honour the OS "reduce motion" setting for every framer-motion animation. */}
            <MotionConfig reducedMotion="user">
                <App/>
            </MotionConfig>
        </ThemeProvider>
    </React.StrictMode>
);
