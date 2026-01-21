import React from 'react';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Button } from '../components/Button';
import { CheckCircle } from 'lucide-react-native';

const { width } = Dimensions.get('window');

import { useRide } from '../context/RideContext';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentSuccess'>;

export const PaymentSuccessScreen: React.FC<Props> = ({ navigation }) => {
    const { currentRide, addToHistory, setCurrentRide, history } = useRide();
    const [committedRideId, setCommittedRideId] = React.useState<string | null>(null);

    // Commit pending ride to history
    React.useEffect(() => {
        const checkAndCommit = async () => {
            console.log('[PaymentSuccess] 🧐 Checking currentRide for commit...');
            // Check if we have a ride and it is NOT already completed
            if (currentRide && (currentRide.status === 'Pending' || !currentRide.status)) {
                console.log('[PaymentSuccess] ➤ Found Pending Ride. Committing...');

                const finalRide = {
                    ...currentRide,
                    status: 'Completed' as const,
                    id: currentRide.id || Date.now().toString(),
                    amount: currentRide.amount || 0,
                    from: currentRide.from || 'Unknown',
                    to: currentRide.to || 'Unknown',
                    date: currentRide.date || new Date().toLocaleString(),
                    mode: currentRide.mode || 'Card'
                } as any;

                console.log('[PaymentSuccess] ➤ Calling addToHistory with:', JSON.stringify(finalRide));
                addToHistory(finalRide);
                setCommittedRideId(finalRide.id);

                // Clear pending ride from storage so it's not re-added
                setCurrentRide(null);
            } else if (history.length > 0) {
                // Fallback if we just lost currentRide but it's in history (re-render)
                // This assumes the last added ride is the one.
                // setCommittedRideId(history[0].id);
            }
        };

        checkAndCommit();
    }, [currentRide]);
    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <CheckCircle size={80} color={COLORS.success} />
                </View>

                <Text style={styles.title}>Payment Done !!!</Text>
                <Text style={styles.message}>
                    Your ride has been paid for successfully. Thank you for riding with UrbanRide.
                </Text>
            </View>

            <View style={styles.footer}>
                <Button
                    title="Rate your Driver"
                    onPress={() => {
                        if (committedRideId || (history.length > 0)) {
                            const id = committedRideId || history[0].id; // Fallback to last history item
                            navigation.replace('RideRating', { rideId: id });
                        } else {
                            navigation.replace('Home');
                        }
                    }}
                />
                <View style={{ height: SPACING.m }} />
                <Button
                    title="Skip & Go Home"
                    variant="outline"
                    onPress={() => {
                        // Log the last completed ride (which was just added)
                        const lastRide = history[0];
                        console.log("--------------------------------------------------");
                        if (lastRide) {
                            console.log("✅ RIDE COMPLETED & SAVED TO HISTORY");
                            console.log(JSON.stringify(lastRide, null, 2));
                        } else {
                            console.log("⚠️ HISTORY IS EMPTY - SAVE FAILED OR DATA LOST");
                            console.log("Current History Length:", history.length);
                        }
                        console.log("--------------------------------------------------");

                        navigation.navigate('Home');
                    }}
                />
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.l,
    },
    iconContainer: {
        marginBottom: SPACING.l,
        transform: [{ scale: 1.2 }],
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.m,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
        marginHorizontal: SPACING.m,
    },
    footer: {
        padding: SPACING.l,
        paddingBottom: SPACING.xl,
    }
});
