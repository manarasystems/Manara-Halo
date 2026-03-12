import {HashRouter, Routes, Route} from "react-router-dom";
// import CreatePage from "./components/CreatePage/CreatePage.tsx";
import TrackerListPage from "./components/TrackerListPage/TrackerListPage.tsx";
import DashboardPage from "./components/DashboardPage/DashboardPage.tsx";
import './App.css'
import DetailsPage from "./components/DetailsPage/DetailsPage.tsx";
import CheckoutPage from "./components/CheckoutPage/CheckoutPage.tsx";
import TaskManagerPage from "./components/TaskManagerPage/TaskManagerPage.tsx";
import {GlobalProvider} from "./services/AppContext.tsx";
import ViewOriginalFormPage from "./components/ViewOriginalFormPage/ViewOriginalFormPage.tsx";
import {useEffect, useState} from "react";
import authenticate from "./services/authService.tsx";
import StatisticsPage from "./components/StatisticsPage/StatisticsPage.tsx";
import AdvancedCreatePage from "./components/AdvancedCreatePage/AdvancedCreatePage.tsx";
import { setTokenUpdateCallback } from "./auth/interceptResponse.ts";

interface AppProps {
    initialValues: {
        userId: number | null;
        token: string | null;
        currency: string | null;
        country: string;
        imagesUrl: string | null;
        site: string | null;
        authAPIEndPoint: string;
        SODAPIEndpoint: string;
        UOSAPIEndpoint: string;
        haloPopup: boolean;
    };
}

function App({ initialValues }: AppProps) {
    const userToken: string = initialValues.token ? initialValues.token : '';
    const AUTH_API_ENDPOINT: string = initialValues.authAPIEndPoint;
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        const fetchToken = async () => {
            try {
                const token = await authenticate(userToken, AUTH_API_ENDPOINT);
                setToken(token);
            } catch (error) {
                // Handle authentication error
                console.error('Authentication failed:', error);
                window.location.href = `https://b2b.gabrielny.com/login`;
            }
        };

        fetchToken();
    }, [userToken]);

    // Set up callback to update token when it's refreshed by interceptor
    useEffect(() => {
        setTokenUpdateCallback((newToken: string) => {
            setToken(newToken);
        });
    }, []);

  return (
    <GlobalProvider initialValues={initialValues}>
        <HashRouter>
            <Routes>
                <Route path="" element={<DashboardPage token={token}/>} />
                <Route path="tracker" element={<TrackerListPage token={token}/>} />
                {/* <Route path="create" element={<CreatePage token={token}/>} /> */}
                <Route path="dashboard" element={<DashboardPage token={token}/>}/>
                <Route path="view/:designNumber" element={<DetailsPage token={token}/>} />
                <Route path="checkout" element={<CheckoutPage token={token}/>} />
                <Route path="manager" element={<TaskManagerPage token={token}/>} />
                <Route path="original/:designNumber" element={<ViewOriginalFormPage token={token}/>} />
                <Route path="statistics" element={<StatisticsPage token={token}/>} />
                <Route path="advanced-create" element={<AdvancedCreatePage token={token}/>} />
            </Routes>
        </HashRouter>
    </GlobalProvider>
  )
}

export default App;
