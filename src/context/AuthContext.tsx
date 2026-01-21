import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/api';

interface User {
    _id: string;
    name: string;
    email: string;
    phone: string;
    msg?: string;
    token?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, pass: string) => Promise<void>;
    register: (name: string, email: string, phone: string, pass: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        loadStorageData();
    }, []);

    const loadStorageData = async () => {
        try {
            const userJson = await AsyncStorage.getItem('auth_user');
            if (userJson) {
                setUser(JSON.parse(userJson));
            }
        } catch (e) {
            console.error("Failed to load user", e);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, pass: string) => {
        const data = await authService.login({ email, password: pass });
        setUser(data);
        await AsyncStorage.setItem('auth_user', JSON.stringify(data));
    };

    const register = async (name: string, email: string, phone: string, pass: string) => {
        const data = await authService.register({ name, email, phone, password: pass });
        setUser(data);
        await AsyncStorage.setItem('auth_user', JSON.stringify(data));
    };

    const logout = async () => {
        setUser(null);
        await AsyncStorage.removeItem('auth_user');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
