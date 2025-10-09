import { useState } from 'react';
import { createContext } from 'react';
import { useEffect } from 'react';

export const DataContext = createContext(null)


const DataProvider = ({children}) => {

    // initialize account from sessionStorage so refresh preserves login
    const [account, setAccount] = useState(() => {
        const stored = sessionStorage.getItem('account');
        return stored ? JSON.parse(stored) : { email: '', name: '' };
    });
    // auth flag can be derived from token presence
    const [isAuthenticated, setIsAuthenticated] = useState(() => !!sessionStorage.getItem('accessToken'));

    // persist account changes to sessionStorage
    useEffect(() => {
        if (account?.email) {
            sessionStorage.setItem('account', JSON.stringify(account));
        } else {
            sessionStorage.removeItem('account');
        }
    }, [account]);

    return (
        <DataContext.Provider value={{
            account,
            setAccount,
            isAuthenticated,
            setIsAuthenticated
        }}>
            {children}
        </DataContext.Provider>
    )
}

export default DataProvider