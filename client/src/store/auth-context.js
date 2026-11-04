import { createContext } from 'react';

// Kept in its own file so AuthContext.jsx only exports a component (needed for hot reload to work)
export const AuthContext = createContext(null);