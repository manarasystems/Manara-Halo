import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction } from 'react';

interface GlobalValues {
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
}

interface GlobalContextType {
    globalValues: GlobalValues;
    setGlobalValues: Dispatch<SetStateAction<GlobalValues>>;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

interface GlobalProviderProps {
    children: ReactNode;
    initialValues: GlobalValues;
}

export const GlobalProvider = ({ children, initialValues }: GlobalProviderProps) => {
    const [globalValues, setGlobalValues] = useState<GlobalValues>(initialValues);

    return (
        <GlobalContext.Provider value={{ globalValues, setGlobalValues }}>
            {children}
        </GlobalContext.Provider>
    );
};

export const useGlobalContext = () => {
    const context = useContext(GlobalContext);
    if (!context) {
        throw new Error('useGlobalContext must be used within a GlobalProvider');
    }
    return context;
};
