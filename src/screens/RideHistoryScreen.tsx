import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { Clock, MapPin, CreditCard, Download, Trash2 } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'RideHistory'>;

import { useRide } from '../context/RideContext';


import { rideService } from '../services/api';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export const RideHistoryScreen: React.FC<Props> = ({ navigation }) => {
    const { history, removeRide } = useRide();

    console.log("------------------------------------------");
    console.log("📜 RideHistoryScreen Rendered");
    console.log("📊 History Count:", history.length);
    console.log("📄 History Data:", JSON.stringify(history, null, 2));
    console.log("------------------------------------------");

    const deleteRide = async (id: string) => {
        Alert.alert(
            "Delete Ride",
            "Are you sure you want to delete this ride from history?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            // Call API
                            await rideService.deleteRide(id);
                            // Update Context
                            removeRide(id);
                            Alert.alert("Success", "Ride deleted.");
                        } catch (e) {
                            Alert.alert("Error", "Failed to delete ride");
                        }
                    }
                }
            ]
        );
    };

    const handleDownloadReceipt = async (id: string) => {
        const ride = history.find(r => r.id === id);
        if (!ride) {
            Alert.alert("Error", "Ride details not found.");
            return;
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .title { font-size: 24px; font-weight: bold; color: #4F46E5; }
                    .subtitle { font-size: 14px; color: #666; margin-top: 5px; }
                    .card { border: 1px solid #ddd; padding: 20px; border-radius: 8px; background-color: #f9fafb; }
                    .row { display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
                    .row:last-child { border-bottom: none; }
                    .label { font-weight: 500; color: #6b7280; }
                    .value { font-weight: bold; color: #111827; text-align: right; max-width: 60%; }
                    .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #9ca3af; line-height: 1.5; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="title">UrbanRide</div>
                    <div class="subtitle">Official Trip Receipt</div>
                </div>

                <div class="card">
                    <div class="row">
                        <span class="label">Date</span>
                        <span class="value">${ride.date}</span>
                    </div>
                    <div class="row">
                        <span class="label">Ride ID</span>
                        <span class="value">${ride.id}</span>
                    </div>
                    <div class="row">
                        <span class="label">Pickup</span>
                        <span class="value">${ride.from}</span>
                    </div>
                    <div class="row">
                        <span class="label">Dropoff</span>
                        <span class="value">${ride.to}</span>
                    </div>
                    <div class="row">
                        <span class="label">Car Type</span>
                        <span class="value">${ride.carType || 'Standard'}</span>
                    </div>
                    <div class="row">
                        <span class="label">Payment Mode</span>
                        <span class="value">${ride.mode}</span>
                    </div>
                    <div class="row">
                        <span class="label">Total Paid</span>
                        <span class="value" style="font-size: 18px; color: #4F46E5;">₹${ride.amount}</span>
                    </div>
                </div>

                <div class="footer">
                    Thank you for riding with UrbanRide.<br />
                    This is a computer-generated receipt and does not require a signature.
                </div>
            </body>
            </html>
        `;

        try {
            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Could not generate or share receipt.");
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.dateRow}>
                    <Clock size={14} color={COLORS.textSecondary} />
                    <Text style={styles.dateText}>{item.date}</Text>
                </View>
                <Text style={styles.amountText}>₹{item.amount}</Text>
            </View>

            <View style={styles.routeContainer}>
                <View style={styles.routeRow}>
                    <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
                    <Text style={styles.locationText}>{item.from}</Text>
                </View>
                <View style={styles.verticalLine} />
                <View style={styles.routeRow}>
                    <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
                    <Text style={styles.locationText}>{item.to}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.cardFooter}>
                <View style={styles.paymentInfo}>
                    <CreditCard size={14} color={COLORS.textSecondary} />
                    <Text style={styles.paymentText}>{item.mode}</Text>
                </View>

                <TouchableOpacity
                    style={styles.receiptButton}
                    onPress={() => handleDownloadReceipt(item.id)}
                >
                    <Download size={14} color={COLORS.primary} />
                    <Text style={styles.receiptText}>Receipt</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteRide(item.id)}
                >
                    <Trash2 size={16} color={COLORS.error} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Your Rides</Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.closeButton}>Close</Text>
                </TouchableOpacity>
            </View>

            {history.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>No rides taken yet.</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#f8f9fa',
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.l,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    closeButton: {
        fontSize: 16,
        color: COLORS.primary,
        fontWeight: '600',
    },
    listContent: {
        padding: SPACING.m,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        ...SHADOWS.small,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.m,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    dateText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    amountText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    routeContainer: {
        marginBottom: SPACING.m,
    },
    routeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        height: 24,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    locationText: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '500',
    },
    verticalLine: {
        width: 2,
        height: 12,
        backgroundColor: '#e9ecef',
        marginLeft: 3,
        marginVertical: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f3f5',
        marginBottom: SPACING.m,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    paymentInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    paymentText: {
        color: COLORS.textSecondary,
        fontSize: 13,
    },
    receiptButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: '#f0f5ff',
        borderRadius: 20,
    },
    receiptText: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '600',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    deleteButton: {
        padding: 8,
    }
});
