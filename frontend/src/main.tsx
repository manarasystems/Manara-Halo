import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {theme} from "./Theme.tsx";
import {createTheme, ThemeProvider} from "@mui/material";
import { CacheProvider } from '@emotion/react';
import createCache from "@emotion/cache";
import {B2B_SITE_COUNTRY, B2B_USER_CURRENCY, B2B_USER_ID, B2B_USER_TOKEN} from "./constants/userConstants.tsx";
import {GABRIEL_ASSETS_URL, STAGING_SITE} from "./constants/appConstants.tsx";
import "@fontsource/nunito";
import "@fontsource/nunito/500.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito-sans";
import "@fontsource/nunito-sans/500.css";
import "@fontsource/nunito-sans/600.css";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/nunito-sans/800.css";
import "@fontsource/nunito-sans/900.css";
import "@fontsource/lora";
import "@fontsource/lora/500.css";
import "@fontsource/lora/600.css";
import "@fontsource/lora/700.css";
import "@fontsource/manrope";  
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import {
    AUTH_LIVE_API_ENDPOINT, AUTH_LIVE_CAD_API_ENDPOINT,
    AUTH_STAGING_API_ENDPOINT, SOD_LIVE_API_ENDPOINT,
    SOD_STAGING_API_ENDPOINT, UOS_LIVE_API_ENDPOINT, UOS_STAGING_API_ENDPOINT
} from "./constants/apiEndpoints.tsx";
import slickCss from 'slick-carousel/slick/slick.css?inline';
import slickThemeCss from 'slick-carousel/slick/slick-theme.css?inline';
import { injectToken } from './auth/interceptResponse.ts';

const rootElement = document.getElementById('SOD-V3-ROOT')!;
const userId = rootElement?.getAttribute('data-user-id');
const token = rootElement?.getAttribute('data-token');
const currency = rootElement?.getAttribute('data-currency');
const country = rootElement?.getAttribute('data-country');
const imagesUrl = rootElement?.getAttribute('data-images-url');
const site = rootElement?.getAttribute('data-site');
const haloPopup = rootElement?.getAttribute('data-halo-popup');

const shadowContainer = rootElement.attachShadow({ mode: 'open' });
const shadowRootElement = document.createElement('div');
shadowContainer.appendChild(shadowRootElement);

let styleTag = document.createElement('style');
styleTag.innerHTML = `.rsw-editor .rsw-ce { overflow: auto; } .rsw-editor .rsw-toolbar{ display: flex}
    ${slickCss}
    ${slickThemeCss}
`;
shadowContainer.appendChild(styleTag);

const cache = createCache({
    key: 'css',
    prepend: true,
    container: shadowContainer,
});

const mergedTheme = createTheme({
    ...theme,
    components: {
        MuiPopover: {
            defaultProps: {
                container: shadowRootElement,
            },
        },
        MuiPopper: {
            defaultProps: {
                container: shadowRootElement,
            },
        },
        MuiModal: {
            defaultProps: {
                container: shadowRootElement,
            },
        }
    }
});

injectToken(token ? token : B2B_USER_TOKEN, country ? country : B2B_SITE_COUNTRY, (site && site == 'LIVE' ? (country && country == 'CA' ? AUTH_LIVE_CAD_API_ENDPOINT : AUTH_LIVE_API_ENDPOINT) : AUTH_STAGING_API_ENDPOINT))
ReactDOM.createRoot((shadowRootElement)!).render(
  <React.StrictMode>
      <CacheProvider value={cache}>
          <ThemeProvider theme={mergedTheme}>
              <App initialValues={{
                  userId: (userId ? parseInt(userId) : B2B_USER_ID),
                  token: (token ? token : B2B_USER_TOKEN),
                  currency: (currency ? currency : B2B_USER_CURRENCY),
                  country: (country ? country : B2B_SITE_COUNTRY),
                  imagesUrl: (imagesUrl ? imagesUrl : GABRIEL_ASSETS_URL),
                  site: (site ? site : STAGING_SITE),
                  authAPIEndPoint: (site && site == 'LIVE' ? (country && country == 'CA' ? AUTH_LIVE_CAD_API_ENDPOINT : AUTH_LIVE_API_ENDPOINT) : AUTH_STAGING_API_ENDPOINT),
                  SODAPIEndpoint: (site && site == 'LIVE' ? SOD_LIVE_API_ENDPOINT : SOD_STAGING_API_ENDPOINT),
                  UOSAPIEndpoint: (site && site == 'LIVE' ? UOS_LIVE_API_ENDPOINT : UOS_STAGING_API_ENDPOINT),
                  haloPopup: (haloPopup === 'true' ? true : false)
              }}/>
          </ThemeProvider>
      </CacheProvider>
  </React.StrictMode>,
)
