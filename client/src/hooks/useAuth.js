import { useContext } from 'react';
import { AuthContext } from '../context/authContextObject';

// const { user, loading, login, register, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
