import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput } from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { ArrowLeft, MapPin, Clock } from 'lucide-react-native';

type LocationSearchScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'LocationSearch'>;
};

const SAVED_PLACES = [
    { id: '1', title: 'Work', address: '123 Business Park, Tech City', type: 'saved' },
    { id: '2', title: 'Home', address: '45 Green Avenue, Suburbs', type: 'saved' },
];

const RECENT_SEARCHES_KEY = '@urbanride_recent_searches';

export const LocationSearchScreen: React.FC<LocationSearchScreenProps> = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [suggestions, setSuggestions] = React.useState<any[]>([]);
    const [recentPlaces, setRecentPlaces] = React.useState<any[]>([]);

    React.useEffect(() => {
        loadRecentSearches();
    }, []);

    const loadRecentSearches = async () => {
        try {
            const saved = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
            if (saved) {
                setRecentPlaces(JSON.parse(saved));
            }
        } catch (e) {
            console.log('Failed to load history', e);
        }
    };

    const saveRecentSearch = async (place: any) => {
        try {
            // Create a clean object to save
            const newPlace = {
                // Ensure unique ID for history items to avoid collision with SAVED_PLACES
                id: `recent-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                title: place.title,
                address: place.address,
                type: 'recent',
                latitude: place.latitude,
                longitude: place.longitude
            };

            // Filter out duplicates (by title) and limit to 5
            const updated = [newPlace, ...recentPlaces.filter(p => p.title !== newPlace.title)].slice(0, 5);

            setRecentPlaces(updated);
            await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
        } catch (e) {
            console.log('Failed to save history', e);
        }
    };

    React.useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length > 2) {
                try {
                    const results = await Location.geocodeAsync(searchQuery);

                    if (results.length > 0) {
                        // We need to reverse geocode to get readable addresses, 
                        // but geocodeAsync only gives coords. 
                        // For a better UX without Google Places, we'll try to reverse geocode the result
                        // or just show the coordinates/mock title if needed. 
                        // ACTUALLY: geocodeAsync returns mostly similar coords for same query.
                        // Better approach: Since we don't have Places API, we'll simulate "suggestions"
                        // acting as if we found valid points.

                        // Real implementation note: geocodeAsync is for Address -> Coords.
                        // It does NOT give a list of "suggested place names".
                        // Use reverseGeocodeAsync to get address details from those coords?
                        // Or just trust the top result.

                        const uniqueResults = results.slice(0, 3).map((res, index) => ({
                            id: `geo-${index}-${Date.now()}`,
                            title: searchQuery, // Expo doesn't give place names, so we use query
                            address: `Lat: ${res.latitude.toFixed(4)}, Lon: ${res.longitude.toFixed(4)}`, // Show debug info or just "Search Result"
                            type: 'suggestion',
                            latitude: res.latitude,
                            longitude: res.longitude
                        }));

                        // Improvements: To make it look like real suggestions, we can fetch address...
                        // But for now, let's just enable selecting these valid coordinates.

                        // Actually, let's reverse geocode the first result to show a nice address
                        const reverse = await Location.reverseGeocodeAsync({
                            latitude: results[0].latitude,
                            longitude: results[0].longitude
                        });

                        if (reverse.length > 0) {
                            const addr = reverse[0];
                            const formattedAddress = `${addr.name || ''} ${addr.street || ''}, ${addr.city || ''}`;

                            // Update suggestions with a cleaned up version
                            setSuggestions([{
                                id: `geo-real`,
                                title: searchQuery,
                                address: formattedAddress,
                                type: 'suggestion',
                                // Pass full obj
                                ...results[0]
                            }]);
                        }
                    }
                } catch (e) {
                    console.log("Geocode error", e);
                }
            } else {
                setSuggestions([]);
            }
        }, 1000); // 1s debounce

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const handleSelectLocation = (place: any) => {
        // Save to history
        saveRecentSearch(place);
        // Navigate back with parameters
        navigation.navigate('Home', { destination: place });
    };

    const handleSearchSubmit = () => {
        if (searchQuery.trim().length > 0) {
            handleSelectLocation({
                id: `custom-${Date.now()}`,
                title: searchQuery,
                address: 'Custom Location',
                type: 'custom'
            });
        }
    };

    // Filter or add custom option
    const data = React.useMemo(() => {
        const list = [...SAVED_PLACES, ...recentPlaces];
        const combined = [...suggestions, ...list];

        if (searchQuery.length > 0) {
            // Add "Use 'query'" option at top ONLY if not in suggestions
            const customOption = { id: 'custom-query', title: searchQuery, address: 'Search Result', type: 'custom-query' };
            return [customOption, ...suggestions, ...list.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()))];
        }
        return list;
    }, [searchQuery, suggestions, recentPlaces]);

    return (
        <ScreenWrapper style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Destination</Text>
            </View>

            {/* Box */}
            <View style={styles.inputBox}>
                <View style={styles.dotLineContainer}>
                    <View style={[styles.dot, { backgroundColor: COLORS.textSecondary }]} />
                    <View style={styles.line} />
                    <View style={[styles.dot, { backgroundColor: COLORS.text }]} />
                </View>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Current Location"
                        placeholderTextColor={COLORS.text}
                        editable={false}
                        value="Current Location"
                    />
                    <View style={styles.divider} />
                    <TextInput
                        style={[styles.input, styles.activeInput]}
                        placeholder="Where to?"
                        autoFocus
                        placeholderTextColor={COLORS.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearchSubmit}
                        returnKeyType="search"
                    />
                </View>
            </View>

            {/* Lists */}
            <View style={styles.listContainer}>
                <FlatList
                    data={data}
                    keyExtractor={(item, index) => `${item.id}-${index}`}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.listItem} onPress={() => handleSelectLocation(item)}>
                            <View style={styles.iconContainer}>
                                {item.type === 'saved' ? (
                                    <MapPin size={20} color={COLORS.white} />
                                ) : item.type === 'custom-query' ? (
                                    <MapPin size={20} color={COLORS.white} />
                                ) : (
                                    <Clock size={20} color={COLORS.white} />
                                )}
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={styles.itemTitle}>
                                    {item.type === 'custom-query' ? `Use "${item.title}"` : item.title}
                                </Text>
                                <Text style={styles.itemAddress}>{item.address}</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.m,
    },
    backBtn: {
        marginRight: SPACING.m,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    inputBox: {
        margin: SPACING.m,
        flexDirection: 'row',
        ...SHADOWS.small,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: SPACING.m,
    },
    dotLineContainer: {
        alignItems: 'center',
        marginRight: SPACING.m,
        paddingVertical: 12,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    line: {
        width: 1,
        height: 30, // adjust based on input height
        backgroundColor: COLORS.border,
        marginVertical: SPACING.xs,
    },
    inputContainer: {
        flex: 1,
    },
    input: {
        height: 40,
        fontSize: 16,
        color: COLORS.text,
    },
    activeInput: {
        backgroundColor: '#fff',
        ...SHADOWS.small,
        borderRadius: 8,
        paddingHorizontal: SPACING.s,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: SPACING.s,
    },
    listContainer: {
        flex: 1,
        paddingTop: SPACING.s,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        paddingHorizontal: SPACING.m,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.textSecondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.m,
    },
    textContainer: {
        flex: 1,
    },
    itemTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    itemAddress: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
});
