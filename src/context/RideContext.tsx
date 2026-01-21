import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
                console.log("[Context] 🔄 Loading data from storage...");
                const storedHistory = await AsyncStorage.getItem('ride_history');
                const storedCurrentRide = await AsyncStorage.getItem('current_ride');

                console.log("[Context] 📦 Stored History Raw:", storedHistory ? "Found data" : "Empty");
                console.log("[Context] 🚕 Stored CurrentRide Raw:", storedCurrentRide);

                if (storedHistory) {
                    const parsedHistory = JSON.parse(storedHistory);
                    console.log(`[Context] ✅ Loaded ${parsedHistory.length} rides into history`);
                    setHistory(parsedHistory);
                }
                if (storedCurrentRide) {
                    const parsedRide = JSON.parse(storedCurrentRide);
                    console.log("[Context] ✅ Loaded pending ride:", parsedRide);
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

    // Helper to update History and Storage
    const addToHistory = async (ride: Ride) => {
        console.log(`[Context] ➕ addToHistory called for ride: ${ride.id}`);
        setHistory(prev => {
            if (prev.some(r => r.id === ride.id)) {
                console.log(`[Context] ⚠️ Duplicate ride ID ${ride.id} ignored.`);
                return prev;
            }
            const newHistory = [ride, ...prev];
            console.log(`[Context] 💾 Saving updated history to storage. New Count: ${newHistory.length}`);

            AsyncStorage.setItem('ride_history', JSON.stringify(newHistory))
                .then(() => console.log("[Context] ✅ Storage Save Success"))
                .catch(e => console.error("[Context] ❌ Storage Save Failed", e));

            return newHistory;
        });
    };

    const clearHistory = async () => {
        setHistory([]);
        await AsyncStorage.removeItem('ride_history');
    };

    return (
        <RideContext.Provider value={{
            history,
            currentRide,
            addToHistory,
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
