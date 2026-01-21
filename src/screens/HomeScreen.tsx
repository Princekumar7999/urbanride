import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text, TouchableOpacity, Alert, Image, ActivityIndicator, Platform } from 'react-native';
import MapView, { PROVIDER_DEFAULT, Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { MAP_STYLE } from '../constants/mapStyle';
import { Search, Menu, ArrowLeft, Clock, LogOut } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { RideOptionsSheet } from '../components/RideOptionsSheet';
import { FindingDriverOverlay } from '../components/FindingDriverOverlay';
import { RiderInfoCard } from '../components/RiderInfoCard';
import { MOCK_NEARBY_CARS } from '../utils/mockData';
import { useRide } from '../context/RideContext';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

// Haversine formula to calculate distance in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180);
}

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type RideState = 'IDLE' | 'SELECTING_RIDE' | 'FINDING_DRIVER' | 'DRIVER_ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';

export const HomeScreen: React.FC<Props> = ({ navigation, route }) => {
    const insets = useSafeAreaInsets();
    const mapRef = useRef<MapView>(null);
    const { setCurrentRide } = useRide();
    const { logout } = useAuth();

    // State
    const [rideState, setRideState] = useState<RideState>('IDLE');
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [region, setRegion] = useState({
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [destination, setDestination] = useState<any>(null);
    const [assignedDriver, setAssignedDriver] = useState<any>(null);
    const [driverLocation, setDriverLocation] = useState<any>(null);

    // Determine if we show ride options
    const showRideOptions = rideState === 'SELECTING_RIDE';

    useEffect(() => {
        (async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setIsLoading(false);
                    return;
                }

                let location = await Location.getCurrentPositionAsync({});
                setLocation(location);
                const initialRegion = {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    latitudeDelta: 0.015,
                    longitudeDelta: 0.0121,
                };
                setRegion(initialRegion);
            } catch (error) {
                console.log("Error fetching location", error);
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    // Handle Incoming Destination
    useEffect(() => {
        if (route.params?.destination) {
            const dest = route.params.destination;

            (async () => {
                try {
                    // Geocode the address/title
                    const query = dest.address === 'Custom Location' || dest.type === 'custom-query'
                        ? dest.title
                        : (dest.address + " " + dest.title);

                    const geocoded = await Location.geocodeAsync(query);

                    if (geocoded.length > 0) {
                        const { latitude, longitude } = geocoded[0];

                        setDestination({
                            ...dest,
                            latitude,
                            longitude
                        });

                        // Fit map to show both points
                        if (location && mapRef.current) {
                            mapRef.current.fitToCoordinates([
                                { latitude: location.coords.latitude, longitude: location.coords.longitude },
                                { latitude, longitude }
                            ], {
                                edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
                                animated: true,
                            });
                        }
                    } else {
                        // Fallback if geocoding fails (e.g. keep current center or alert)
                        Alert.alert("Location not found", "Could not find coordinates for this location.");
                    }
                } catch (error) {
                    console.log("Geocoding error:", error);
                    Alert.alert("Error", "Failed to get location details.");
                }
            })();

            setRideState('SELECTING_RIDE');
        }
    }, [route.params?.destination]);

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    const handleBookRide = (ride: any) => {
        setRideState('FINDING_DRIVER');

        // Calculate price
        let price = ride.price;
        if (location && destination && destination.latitude) {
            const dist = calculateDistance(
                location.coords.latitude,
                location.coords.longitude,
                destination.latitude,
                destination.longitude
            );
            if (dist) {
                price = Math.round(dist * (ride.ratePerKm || 15));
            }
        }

        // Simulate Finding Driver
        setTimeout(() => {
            const mockDriver = {
                name: "Rajesh Kumar",
                rating: 4.8,
                carModel: ride.type + " (White Sedan)",
                plateNumber: "KA 05 MN 1234",
                trips: 1240,
                photoUrl: "https://randomuser.me/api/portraits/men/32.jpg"
            };
            setAssignedDriver(mockDriver);

            // Phase 1: Driver approaching Pickup (User Loc)
            // Start driver slightly away
            const startLat = location!.coords.latitude + 0.005;
            const startLon = location!.coords.longitude + 0.005;

            setDriverLocation({
                latitude: startLat,
                longitude: startLon,
                heading: 0 // Simplification
            });

            setRideState('DRIVER_ASSIGNED');

            // Animate Driver -> Pickup (3 seconds)
            let steps = 30;
            let currentStep = 0;
            const latStep = (location!.coords.latitude - startLat) / steps;
            const lonStep = (location!.coords.longitude - startLon) / steps;

            const approachInterval = setInterval(() => {
                currentStep++;
                setDriverLocation((prev: any) => ({
                    ...prev,
                    latitude: startLat + (latStep * currentStep),
                    longitude: startLon + (lonStep * currentStep)
                }));

                if (currentStep >= steps) {
                    clearInterval(approachInterval);

                    // Phase 2: Start Ride (Pickup -> Drop)
                    setRideState('IN_PROGRESS');
                    Alert.alert("Ride Started", "You are on your way!");

                    const pickupLat = location!.coords.latitude;
                    const pickupLon = location!.coords.longitude;
                    const dropLat = destination.latitude;
                    const dropLon = destination.longitude;

                    // Calculate Heading for Ride
                    // Simple angle calculation
                    const dy = dropLat - pickupLat;
                    const dx = dropLon - pickupLon;
                    const angle = Math.atan2(dy, dx) * (180 / Math.PI); // Not true bearing but rough direction

                    // Reset steps for ride duration (e.g. 8 seconds)
                    steps = 80;
                    currentStep = 0;
                    const rideLatStep = (dropLat - pickupLat) / steps;
                    const rideLonStep = (dropLon - pickupLon) / steps;

                    const rideInterval = setInterval(() => {
                        currentStep++;
                        setDriverLocation((prev: any) => ({
                            latitude: pickupLat + (rideLatStep * currentStep),
                            longitude: pickupLon + (rideLonStep * currentStep),
                            heading: -angle // Adjust based on icon orientation if needed
                        }));

                        if (currentStep >= steps) {
                            clearInterval(rideInterval);
                            setRideState('COMPLETED');
                            Alert.alert("Ride Completed", "You have arrived.");

                            setTimeout(() => {
                                setRideState('IDLE');
                                setDestination(null);
                                setAssignedDriver(null);

                                // Save Ride Details for History (Pending)
                                if (location && destination) {
                                    const newRide = {
                                        id: Date.now().toString(),
                                        from: 'Current Location',
                                        to: destination.address || destination.title || 'South City',
                                        date: new Date().toLocaleString(),
                                        carType: ride.type,
                                        amount: price,
                                        status: 'Pending' as const
                                    };
                                    console.log('Setting Pending Ride:', newRide);
                                    // Use explicit type cast or ensure strict match if needed, but context handles Partial
                                    setCurrentRide(newRide);
                                }

                                navigation.navigate('Payment', { amount: price });
                            }, 2000);
                        }
                    }, 100); // 100ms updates
                }
            }, 100); // 100ms updates

        }, 3000);
    };

    const handleCancel = () => {
        setRideState('IDLE');
        setDestination(null);
        setAssignedDriver(null);
        navigation.setParams({ destination: undefined });
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            {Platform.OS === 'web' ? (
                <View style={[styles.map, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#e1e1e1' }]}>
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.textSecondary }}>Map View (Web Demo)</Text>
                    <Text style={{ color: COLORS.textSecondary, marginTop: 8 }}>Maps are limited on web in this demo.</Text>

                    {/* Render Destination Marker on Web Placeholder if exists */}
                    {destination && (
                        <View style={{ marginTop: 20, alignItems: 'center' }}>
                            <Text style={{ fontWeight: 'bold' }}>Destination Selected:</Text>
                            <Text>{destination.address || destination.title}</Text>
                        </View>
                    )}
                </View>
            ) : (
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    provider={PROVIDER_DEFAULT}
                    region={region}
                    customMapStyle={MAP_STYLE}
                    showsUserLocation={true}
                    showsMyLocationButton={false}
                >
                    {/* Mock Cars (Show only when IDLE or SELECTING) */}
                    {(rideState === 'IDLE' || rideState === 'SELECTING_RIDE') && MOCK_NEARBY_CARS.map(car => (
                        <Marker
                            key={car.id}
                            coordinate={{ latitude: car.latitude, longitude: car.longitude }}
                            rotation={car.heading}
                            anchor={{ x: 0.5, y: 0.5 }}
                        >
                            <Image
                                source={{ uri: 'https://img.icons8.com/color/48/sedan.png' }}
                                style={{ width: 30, height: 30, resizeMode: 'contain' }}
                            />
                        </Marker>
                    ))}

                    {/* Destination Marker */}
                    {destination && destination.latitude && (
                        <Marker
                            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
                            pinColor={COLORS.primary}
                        />
                    )}

                    {/* Assigned Driver Marker */}
                    {(rideState === 'DRIVER_ASSIGNED' || rideState === 'IN_PROGRESS') && driverLocation && (
                        <Marker
                            coordinate={driverLocation}
                            title={assignedDriver?.name}
                        >
                            <Image
                                source={{ uri: 'https://img.icons8.com/color/96/sedan.png' }}
                                style={{ width: 40, height: 40, resizeMode: 'contain' }}
                            />
                        </Marker>
                    )}
                </MapView>
            )}

            {/* SEARCH BAR (IDLE STATE) */}
            {rideState === 'IDLE' && (
                <View style={[styles.headerContainer, { paddingTop: insets.top + SPACING.s }]}>
                    <TouchableOpacity
                        style={styles.menuButton}
                        onPress={() => navigation.navigate('Profile')}
                    >
                        <View style={styles.shadowCircle}>
                            <Menu size={24} color={COLORS.text} />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.searchBar}
                        activeOpacity={0.9}
                        onPress={() => navigation.navigate('LocationSearch')}
                    >
                        <Text style={styles.searchText}>Where to?</Text>
                        <View style={styles.timeButton}>
                            <Search size={20} color={COLORS.text} />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.menuButton, { marginRight: 0, marginLeft: SPACING.m }]}
                        onPress={logout}
                    >
                        <View style={styles.shadowCircle}>
                            <LogOut size={24} color={COLORS.error} />
                        </View>
                    </TouchableOpacity>
                </View>
            )}

            {/* BACK BUTTON (SELECTING STATE) */}
            {rideState === 'SELECTING_RIDE' && (
                <TouchableOpacity
                    style={[styles.backButton, { top: insets.top + SPACING.s }]}
                    onPress={handleCancel}
                >
                    <ArrowLeft size={24} color={COLORS.text} />
                </TouchableOpacity>
            )}

            {/* SHEETS & OVERLAYS */}
            {rideState === 'SELECTING_RIDE' && (
                <RideOptionsSheet
                    onConfirm={handleBookRide}
                    onCancel={handleCancel}
                    distanceKm={
                        (location && destination && destination.latitude)
                            ? calculateDistance(
                                location.coords.latitude,
                                location.coords.longitude,
                                destination.latitude,
                                destination.longitude
                            )
                            : undefined
                    }
                />
            )}

            {rideState === 'FINDING_DRIVER' && (
                <FindingDriverOverlay />
            )}

            {(rideState === 'DRIVER_ASSIGNED' || rideState === 'IN_PROGRESS') && assignedDriver && (
                <RiderInfoCard
                    driver={assignedDriver}
                    otp="4290"
                    status={rideState === 'IN_PROGRESS' ? 'Ride in progress' : 'Arriving in 3 min'}
                    onCancel={handleCancel}
                />
            )}

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    map: {
        width: width,
        height: height,
    },
    headerContainer: {
        position: 'absolute',
        top: 0,
        width: '100%',
        paddingHorizontal: SPACING.m,
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuButton: {
        marginRight: SPACING.m,
    },
    shadowCircle: {
        backgroundColor: COLORS.white,
        padding: SPACING.s,
        borderRadius: 25,
        ...SHADOWS.medium,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.white,
        borderRadius: 30,
        paddingVertical: SPACING.s + 2,
        paddingHorizontal: SPACING.l,
        ...SHADOWS.medium,
    },
    searchText: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    timeButton: {
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        padding: 4,
    },
    backButton: {
        position: 'absolute',
        left: SPACING.m,
        backgroundColor: COLORS.white,
        padding: SPACING.s,
        borderRadius: 25,
        ...SHADOWS.medium,
        zIndex: 10,
    }
});
