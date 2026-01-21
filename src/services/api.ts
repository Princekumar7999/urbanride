import axios from 'axios';
import { Platform } from 'react-native';

// ------------------------------------------------------------------
// 🔧 CONFIGURATION:
// If you are using a PHYSICAL DEVICE, set your computer's IP here:
// Example: const LAN_IP = '192.168.1.5';
// Example: const LAN_IP = '192.168.1.5';
const LAN_IP = '10.51.14.159'; // Updated to machine IP for device access
// ------------------------------------------------------------------

const BASE_URL = `http://${LAN_IP}:5001/api`;
// NOTE: We are using LAN_IP for Android too, because on physical devices 10.0.2.2 won't work.
// If you are on an Emulator and this fails, check your firewall or use 10.0.2.2 manually.

console.log('[API] 📡 Initialized with Base URL:', BASE_URL);

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(request => {
    console.log('[API Request]', request.method?.toUpperCase(), request.url);
    return request;
});

api.interceptors.response.use(
    response => {
        console.log('[API Response]', response.status, response.config.url);
        return response;
    },
    error => {
        console.error('[API Error]', error?.message, error?.config?.url);
        if (error.response) {
            console.error('[API Error Response]', error.response.status, error.response.data);
        }
        return Promise.reject(error);
    }
);

export const rideService = {
    getAllRides: async () => {
        try {
            const response = await api.get('/rides');
            return response.data;
        } catch (error) {
            console.error('API Error (getAllRides):', error);
            throw error;
        }
    },

    createRide: async (rideData: any) => {
        try {
            const response = await api.post('/rides', rideData);
            return response.data;
        } catch (error) {
            console.error('API Error (createRide):', error);
            throw error;
        }
    },

    updateRide: async (id: string, updates: any) => {
        try {
            const response = await api.patch(`/rides/${id}`, updates);
            return response.data;
        } catch (error) {
            console.error('API Error (updateRide):', error);
            throw error;
        }
    },

    deleteRide: async (id: string) => {
        try {
            const response = await api.delete(`/rides/${id}`);
            return response.data;
        } catch (error) {
            console.error('API Error (deleteRide):', error);
            throw error;
        }
    }
};

export const authService = {
    register: async (userData: any) => {
        try {
            const response = await api.post('/auth/register', userData);
            return response.data;
        } catch (error) {
            console.error('API Error (register):', error);
            throw error;
        }
    },
    login: async (credentials: any) => {
        try {
            const response = await api.post('/auth/login', credentials);
            return response.data;
        } catch (error) {
            console.error('API Error (login):', error);
            throw error;
        }
    }
};

export const paymentService = {
    createPaymentSession: async (amount: number, method: string, successUrl: string, cancelUrl: string) => {
        try {
            const response = await api.post('/payments/create-checkout-session', {
                amount,
                method,
                success_url: successUrl,
                cancel_url: cancelUrl
            });
            return response.data;
        } catch (error) {
            console.error('API Error (createPaymentSession):', error);
            throw error;
        }
    }
};

export default api;
