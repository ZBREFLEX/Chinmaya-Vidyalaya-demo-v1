import { createContext, useContext } from 'react';

export const RouteContext = createContext(null);
export const useAdminRoute = () => useContext(RouteContext);
