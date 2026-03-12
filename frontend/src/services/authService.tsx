import axios, { AxiosRequestConfig } from 'axios';

const authenticate = async (userToken: string, authAPIURL: string) => {
    try {
        const defaultHeaders: AxiosRequestConfig['headers'] = {
            Accept: 'application/json, text/plain, */*',
            'Accept-Language': 'en-US,en;q=0.9',
            'Cache-Control': 'no-cache',
            'Content-Type': 'application/json',
        };

        const headers: AxiosRequestConfig['headers'] = {
            ...defaultHeaders,
        };

        const response = await axios.post(authAPIURL, {
            grantType: 'token',
            token: userToken,
            B2B: 'true',
        }, {
            headers,
        });

        const responseData = response.data;
        if (responseData && responseData.token) {
            return 'Bearer ' + responseData.token;
        } else {
            throw new Error('Token not found in response data');
        }
    } catch (error) {
        console.error('Authentication failed:', error);
        throw error;
    }
};

export default authenticate;
