import { createContext } from 'react';

// Shared by AuthProvider (context/AuthContext.jsx) and the useAuth hook
export const AuthContext = createContext(null);
