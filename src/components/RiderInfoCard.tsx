import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { Phone, MessageCircle, Star, ShieldCheck } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface RiderInfoCardProps {
    driver: {
        name: string;
        rating: number;
        carModel: string;
        plateNumber: string;
        trips: number;
        photoUrl: string; // URL
    };
    otp: string;
    onCancel: () => void;
    status: string; // 'Arriving in 2 min' etc.
}

export const RiderInfoCard: React.FC<RiderInfoCardProps> = ({ driver, otp, onCancel, status }) => {
    return (
        <View style={styles.container}>
            <View style={styles.handle} />

            {/* Status Header */}
            <View style={styles.header}>
                <Text style={styles.statusText}>{status}</Text>
                <View style={styles.otpContainer}>
                    <Text style={styles.otpLabel}>OTP</Text>
                    <Text style={styles.otpValue}>{otp}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Driver Info */}
            <View style={styles.driverRow}>
                <View style={styles.driverProfile}>
                    <Image source={{ uri: driver.photoUrl }} style={styles.avatar} />
                    <View style={styles.ratingBadge}>
                        <Text style={styles.ratingText}>{driver.rating}</Text>
                        <Star size={10} color={COLORS.text} fill={COLORS.text} />
                    </View>
                </View>
                <View style={styles.driverDetails}>
                    <Text style={styles.driverName}>{driver.name}</Text>
                    <Text style={styles.carInfo}>{driver.carModel} • {driver.plateNumber}</Text>
                    <Text style={styles.trips}>{driver.trips} trips</Text>
                </View>
                <View style={styles.carIcon}>
                    <Image
                        source={{ uri: 'https://img.icons8.com/color/96/sedan.png' }}
                        style={{ width: 60, height: 40 }}
                        resizeMode="contain"
                    />
                </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.actionBtn}>
                    <MessageCircle size={20} color={COLORS.text} />
                    <Text style={styles.actionText}>Message</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionBtn, styles.callBtn]}>
                    <Phone size={20} color={COLORS.white} />
                    <Text style={[styles.actionText, { color: COLORS.white }]}>Call</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
                <Text style={styles.cancelText}>Cancel Ride</Text>
            </TouchableOpacity>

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
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: COLORS.border,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: SPACING.m,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.m,
    },
    statusText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    otpContainer: {
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.xs,
        borderRadius: 8,
    },
    otpLabel: {
        fontSize: 10,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
    },
    otpValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.surface,
        marginBottom: SPACING.m,
    },
    driverRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.l,
    },
    driverProfile: {
        marginRight: SPACING.m,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.surface,
    },
    ratingBadge: {
        position: 'absolute',
        bottom: -4,
        alignSelf: 'center',
        backgroundColor: COLORS.white,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        ...SHADOWS.small,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: 'bold',
        marginRight: 2,
    },
    driverDetails: {
        flex: 1,
    },
    driverName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    carInfo: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    trips: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    carIcon: {
        marginLeft: SPACING.s,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: SPACING.m,
        marginBottom: SPACING.l,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.surface,
        paddingVertical: SPACING.m,
        borderRadius: 12,
    },
    callBtn: {
        backgroundColor: COLORS.success,
    },
    actionText: {
        marginLeft: SPACING.s,
        fontWeight: '600',
        color: COLORS.text,
    },
    cancelBtn: {
        alignItems: 'center',
        paddingVertical: SPACING.s,
    },
    cancelText: {
        color: COLORS.error,
        fontWeight: '600',
    }
});
