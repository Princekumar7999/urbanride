import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList, Dimensions } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { Button } from './Button';
import { CAR_TYPES } from '../utils/mockData';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface RideOptionsSheetProps {
    onConfirm: (selectedRide: any) => void;
    onCancel: () => void;
    distanceKm?: number;
}

export const RideOptionsSheet: React.FC<RideOptionsSheetProps> = ({ onConfirm, onCancel, distanceKm }) => {
    const [selectedId, setSelectedId] = React.useState(CAR_TYPES[0].id);

    const renderItem = ({ item }: { item: any }) => {
        const isSelected = item.id === selectedId;

        // Calculate price based on distance
        // Rate: Specific per car type.
        // removing minimum fare as per user request to show differences clearly.
        const calculatedPrice = distanceKm
            ? Math.round(distanceKm * item.ratePerKm)
            : item.price;

        // Wrapper content
        const content = (
            <>
                <Image source={{ uri: item.image }} style={styles.carImage} resizeMode="contain" />
                <View style={styles.info}>
                    <Text style={[styles.type, isSelected && styles.selectedText]}>{item.type} <Text style={[styles.capacity, isSelected && styles.selectedText]}>• {item.capacity}</Text></Text>
                    <Text style={[styles.time, isSelected && styles.selectedText]}>{item.time} away</Text>
                    <Text style={[styles.desc, isSelected && styles.selectedText]}>{item.description}</Text>
                </View>
                <Text style={[styles.price, isSelected && styles.selectedText]}>₹{calculatedPrice}</Text>
            </>
        );

        return (
            <TouchableOpacity
                onPress={() => setSelectedId(item.id)}
                activeOpacity={0.8}
                style={{ marginBottom: SPACING.s }}
            >
                {isSelected ? (
                    <LinearGradient
                        colors={[COLORS.primary, '#2c2c2c']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.item, styles.selectedItem]}
                    >
                        {content}
                    </LinearGradient>
                ) : (
                    <View style={[styles.item]}>
                        {content}
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.handle} />
            <Text style={styles.title}>
                Choose a ride {distanceKm ? `(${distanceKm.toFixed(1)} km)` : ''}
            </Text>

            <FlatList
                data={CAR_TYPES}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                style={styles.list}
            />

            <View style={styles.footer}>
                <View style={styles.paymentRow}>
                    <Text style={styles.paymentMethod}>Cash</Text>
                </View>
                <Button
                    title={`Confirm ${CAR_TYPES.find(c => c.id === selectedId)?.type}`}
                    onPress={() => onConfirm(CAR_TYPES.find(c => c.id === selectedId))}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: SPACING.m,
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        ...SHADOWS.medium,
        position: 'absolute',
        bottom: 0,
        width: width,
        maxHeight: 450,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: COLORS.border,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: SPACING.m,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.m,
        textAlign: 'center',
    },
    list: {
        marginBottom: SPACING.m,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.m,
        borderRadius: 12,
    },
    selectedItem: {
        // gradient bg
    },
    selectedText: {
        color: COLORS.white,
    },
    carImage: {
        width: 60,
        height: 40,
        marginRight: SPACING.m,
    },
    info: {
        flex: 1,
    },
    type: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    capacity: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    time: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    desc: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    price: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    footer: {
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingTop: SPACING.m,
    },
    paymentRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.m,
    },
    paymentMethod: {
        fontWeight: '600',
    }
});
