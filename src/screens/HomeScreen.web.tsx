import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { Search, Menu, ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { RideOptionsSheet } from '../components/RideOptionsSheet';
import { FindingDriverOverlay } from '../components/FindingDriverOverlay';
import { RiderInfoCard } from '../components/RiderInfoCard';
import { MOCK_NEARBY_CARS } from '../utils/mockData';

// Leaflet Imports
import { MapContainer, TileLayer, Marker as LeafletMarker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in Leaflet + React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom Icons
const carIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/color/48/sedan.png',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
});

const userIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/fluency/48/marker.png', // Or a blue dot
    iconSize: [30, 30],
    iconAnchor: [15, 30],
});

const destIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/color/48/marker.png',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
});


const { width, height } = Dimensions.get('window');

// --- Helper: Update Map Center ---
function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom]);
    return null;
}

// Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180);
}

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;
type RideState = 'IDLE' | 'SELECTING_RIDE' | 'FINDING_DRIVER' | 'DRIVER_ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';

export const HomeScreen: React.FC<Props> = ({ navigation, route }) => {
    const insets = useSafeAreaInsets();

    // State
    const [rideState, setRideState] = useState<RideState>('IDLE');
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [center, setCenter] = useState<[number, number]>([37.78825, -122.4324]); // Default SF

    const [destination, setDestination] = useState<any>(null);
    const [assignedDriver, setAssignedDriver] = useState<any>(null);
    const [driverLocation, setDriverLocation] = useState<any>(null);
    const [routeCoordinates, setRouteCoordinates] = useState<[number, number][]>([]);

    // Initial Load
    useEffect(() => {
        (async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setIsLoading(false);
                    return;
                }
                let loc = await Location.getCurrentPositionAsync({});
                setLocation(loc);
                setCenter([loc.coords.latitude, loc.coords.longitude]);
            } catch (error) {
                console.log("Error fetching location", error);
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    // Handle Destination Params
    useEffect(() => {
        if (route.params?.destination) {
            const dest = route.params.destination;
            (async () => {
                try {
                    let lat = dest.latitude;
                    let lng = dest.longitude;

                    // Geocode if missing
                    if (!lat || !lng) {
                        const query = dest.address === 'Custom Location' || dest.type === 'custom-query'
                            ? dest.title
                            : (dest.address + " " + dest.title);

                        // Try Expo
                        try {
                            const geocoded = await Location.geocodeAsync(query);
                            if (geocoded.length > 0) {
                                lat = geocoded[0].latitude;
                                lng = geocoded[0].longitude;
                            }
                        } catch (e) {
                            console.log("Expo geocode fail, trying fallback");
                        }

                        // Try Nominatim Fallback
                        if (!lat || !lng) {
                            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
                            const data = await response.json();
                            if (data && data.length > 0) {
                                lat = parseFloat(data[0].lat);
                                lng = parseFloat(data[0].lon);
                            }
                        }
                    }

                    if (lat && lng) {
                        setDestination({ ...dest, latitude: lat, longitude: lng });

                        // FETCH ROUTE (OSRM)
                        if (location) {
                            try {
                                const response = await fetch(`http://router.project-osrm.org/route/v1/driving/${location.coords.longitude},${location.coords.latitude};${lng},${lat}?overview=full&geometries=geojson`);
                                const result = await response.json();
                                if (result.routes && result.routes.length > 0) {
                                    // OSRM returns [lon, lat], Leaflet needs [lat, lon]
                                    const coords = result.routes[0].geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);
                                    setRouteCoordinates(coords);

                                    // Fit bounds (simple center update for now, ideally use map.fitBounds)
                                    // Finding midpoint
                                    const midLat = (location.coords.latitude + lat) / 2;
                                    const midLon = (location.coords.longitude + lng) / 2;
                                    setCenter([midLat, midLon]);
                                }
                            } catch (err) {
                                console.log("Routing error:", err);
                            }
                        } else {
                            setCenter([lat, lng]);
                        }

                    } else {
                        Alert.alert("Location not found");
                    }
                } catch (error) {
                    console.log("Geocoding error:", error);
                }
            })();
            setRideState('SELECTING_RIDE');
        }
    }, [route.params?.destination, location]);

    // Booking Logic
    const handleBookRide = (ride: any) => {
        setRideState('FINDING_DRIVER');

        // Calculate Price
        let price = ride.price;
        if (location && destination && destination.latitude) {
            const dist = calculateDistance(
                location.coords.latitude,
                location.coords.longitude,
                destination.latitude,
                destination.longitude
            );
            if (dist) price = Math.round(dist * (ride.ratePerKm || 15));
        }

        // Simulate Flow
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
            // Driver starts near current view center
            const startLat = center[0] + 0.004;
            const startLon = center[1] + 0.004;
            setDriverLocation({ latitude: startLat, longitude: startLon });

            setRideState('DRIVER_ASSIGNED');

            // Move Driver
            const interval = setInterval(() => {
                setDriverLocation((prev: any) => ({
                    latitude: prev.latitude - 0.0001,
                    longitude: prev.longitude - 0.0001
                }));
            }, 1000);

            // Start Ride
            setTimeout(() => {
                clearInterval(interval);
                setRideState('IN_PROGRESS');
                Alert.alert("Ride Started", "You are on your way!");

                // Complete Ride
                setTimeout(() => {
                    setRideState('COMPLETED');
                    Alert.alert("Ride Completed", "You have arrived.");

                    setTimeout(() => {
                        setRideState('IDLE');
                        setDestination(null);
                        setAssignedDriver(null);
                        navigation.navigate('Payment', { amount: price });
                    }, 3000);
                }, 8000);
            }, 3000);
        }, 2000);
    };

    const handleCancel = () => {
        setRideState('IDLE');
        setDestination(null);
        setAssignedDriver(null);
        navigation.setParams({ destination: undefined });
    };

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* LEAFLET MAP */}
            <View style={styles.map}>
                {/* @ts-ignore - React Leaflet types can be finicky with TS */}
                <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                    <ChangeView center={center} zoom={14} />

                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* User Location */}
                    {location && (
                        <LeafletMarker position={[location.coords.latitude, location.coords.longitude]} icon={userIcon}>
                            <Popup>You are here</Popup>
                        </LeafletMarker>
                    )}

                    {/* Mock Cars */}
                    {(rideState === 'IDLE' || rideState === 'SELECTING_RIDE') && MOCK_NEARBY_CARS.map(car => (
                        <LeafletMarker
                            key={car.id}
                            position={[car.latitude, car.longitude]}
                            icon={carIcon}
                        />
                    ))}

                    {/* Destination */}
                    {destination && destination.latitude && (
                        <LeafletMarker position={[destination.latitude, destination.longitude]} icon={destIcon} />
                    )}

                    {/* ROUTE LINE */}
                    {routeCoordinates.length > 0 && (
                        <Polyline positions={routeCoordinates} color={COLORS.primary} weight={5} opacity={0.8} />
                    )}

                    {/* Driver */}
                    {(rideState === 'DRIVER_ASSIGNED' || rideState === 'IN_PROGRESS') && driverLocation && (
                        <LeafletMarker position={[driverLocation.latitude, driverLocation.longitude]} icon={carIcon} />
                    )}

                </MapContainer>
            </View>

            {/* ALL SAME OVERLAYS AS NATIVE ... */}

            {/* SEARCH BAR (IDLE STATE) */}
            {rideState === 'IDLE' && (
                <View style={[styles.headerContainer, { paddingTop: insets.top + SPACING.s }]}>
                    <TouchableOpacity style={styles.menuButton}>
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
                </View>
            )}

            {/* BACK BUTTON */}
            {rideState === 'SELECTING_RIDE' && (
                <TouchableOpacity
                    style={[styles.backButton, { top: insets.top + SPACING.s }]}
                    onPress={handleCancel}
                >
                    <ArrowLeft size={24} color={COLORS.text} />
                </TouchableOpacity>
            )}

            {/* SHEETS */}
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

            {rideState === 'FINDING_DRIVER' && <FindingDriverOverlay />}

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
        // Important for web: ensure map container has zIndex 0 so overlays sit on top if absolute
        zIndex: 0,
    },
    headerContainer: {
        position: 'absolute',
        top: 0,
        width: '100%',
        paddingHorizontal: SPACING.m,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10, // Ensure above Leaflet
        pointerEvents: 'box-none' // Allow clicking map through container? no, we need buttons to be clickable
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
