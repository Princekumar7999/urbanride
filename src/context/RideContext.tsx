import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { rideService } from '../services/api';

export interface Ride {
    id: string;
    date: string;
    from: string;
    to: string;
    amount: number;
    mode: string;
    status: 'Completed' | 'Pending' | 'Cancelled';
    carType?: string;
}

interface RideContextType {
    history: Ride[];
    currentRide: Partial<Ride> | null;
    addToHistory: (ride: Ride) => void;
    removeRide: (id: string) => void;
    setCurrentRide: (ride: Partial<Ride> | null) => void;
    clearHistory: () => void;
}

const RideContext = createContext<RideContextType | undefined>(undefined);

export const RideProvider = ({ children }: { children: ReactNode }) => {
    const [history, setHistory] = useState<Ride[]>([]);
    const [currentRide, setCurrentRideState] = useState<Partial<Ride> | null>(null);

    // Load data on mount
    useEffect(() => {
        const loadData = async () => {
            try {
                console.log("[Context] 🔄 Loading data from API...");
                // 1. Load History from Backend
                const rides = await rideService.getAllRides();
                console.log(`[Context] ✅ Loaded ${rides.length} rides from Backend`);
                setHistory(rides);

                // 2. Load Current Ride from Local Storage (Transient state)
                const storedCurrentRide = await AsyncStorage.getItem('current_ride');
                if (storedCurrentRide) {
                    const parsedRide = JSON.parse(storedCurrentRide);
                    console.log("[Context] ✅ Loaded pending ride from storage:", parsedRide);
                    setCurrentRideState(parsedRide);
                }
            } catch (e) {
                console.error("[Context] ❌ Failed to load ride data", e);
            }
        };
        loadData();
    }, []);

    // Helper to update Current Ride and Storage
    const setCurrentRide = async (ride: Partial<Ride> | null) => {
        setCurrentRideState(ride);
        try {
            if (ride) {
                await AsyncStorage.setItem('current_ride', JSON.stringify(ride));
            } else {
                await AsyncStorage.removeItem('current_ride');
            }
        } catch (e) {
            console.error("Failed to save current ride", e);
        }
    };

    // Helper to update History and Backend
    const addToHistory = async (ride: Ride) => {
        console.log(`[Context] ➕ addToHistory called for ride: ${ride.id}`);

        try {
            // Save to Backend
            const savedRide = await rideService.createRide(ride);
            console.log("[Context] ✅ Ride saved to Backend:", savedRide);

            // Update Local State
            setHistory(prev => [savedRide, ...prev]);
        } catch (e) {
            console.error("[Context] ❌ Failed to save ride to Backend", e);
            // Optional: Implement offline queue here if needed
        }
    };

    const removeRide = (id: string) => {
        setHistory(prev => prev.filter(r => r.id !== id));
    };

    const clearHistory = async () => {
        setHistory([]);
        // Ideally we shouldn't clear backend DB from client easily, 
        // effectively just clearing local view for now or call an API to delete all if required.
        // For this assignment, we'll just clear the local state to simulate 'clear'.
        console.warn("[Context] Clear History only clears local view, not backend data.");
    };

    return (
        <RideContext.Provider value={{
            history,
            currentRide,
            addToHistory,
            removeRide,
            setCurrentRide,
            clearHistory
        }}>
            {children}
        </RideContext.Provider>
    );
};

export const useRide = () => {
    const context = useContext(RideContext);
    if (!context) {
        throw new Error('useRide must be used within a RideProvider');
    }
    return context;
};
