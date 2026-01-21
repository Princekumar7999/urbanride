import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { Button } from '../components/Button';
import { Star, User, MapPin } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

import { rideService } from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'RideRating'>;

export const RideRatingScreen: React.FC<Props> = ({ navigation, route }) => {
    const { rideId } = route.params || {};
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) {
            Alert.alert("Rate your ride", "Please select a star rating to continue.");
            return;
        }

        if (!rideId) {
            Alert.alert("Error", "Ride ID missing.");
            navigation.navigate('Home');
            return;
        }

        setSubmitting(true);
        try {
            await rideService.updateRide(rideId, { rating, feedback });
            Alert.alert(
                "Thank you!",
                "Your feedback helps us improve.",
                [{ text: "OK", onPress: () => navigation.navigate('Home') }]
            );
        } catch (e: any) {
            console.error("Rating Error", e);
            Alert.alert("Error", "Failed to submit rating. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScreenWrapper style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>

                    <View style={styles.header}>
                        <Text style={styles.title}>Ride Completed!</Text>
                        <Text style={styles.subtitle}>How was your trip with Rahul?</Text>
                    </View>

                    <View style={styles.driverCard}>
                        <View style={styles.avatar}>
                            <User size={40} color={COLORS.textSecondary} />
                        </View>
                        <View style={styles.driverInfo}>
                            <Text style={styles.driverName}>Rahul Kumar</Text>
                            <Text style={styles.vehicleInfo}>White Swift Dzire • MH 12 AB 1234</Text>
                        </View>
                    </View>

                    <View style={styles.ratingContainer}>
                        <Text style={styles.ratingLabel}>Rate your experience</Text>
                        <View style={styles.starsRow}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <TouchableOpacity
                                    key={star}
                                    onPress={() => setRating(star)}
                                    style={styles.starButton}
                                >
                                    <Star
                                        size={40}
                                        color={rating >= star ? "#FFD700" : COLORS.border}
                                        fill={rating >= star ? "#FFD700" : "none"}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Comments (Optional)</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="Clean car, good driving, polite..."
                            placeholderTextColor={COLORS.textSecondary}
                            multiline
                            numberOfLines={4}
                            value={feedback}
                            onChangeText={setFeedback}
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.footer}>
                        <Button title="Submit Feedback" onPress={handleSubmit} />
                        <TouchableOpacity style={styles.skipButton} onPress={() => navigation.navigate('Home')}>
                            <Text style={styles.skipText}>Skip</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
        flex: 1,
    },
    scrollContent: {
        padding: SPACING.l,
        flexGrow: 1,
    },
    header: {
        alignItems: 'center',
        marginTop: SPACING.xl,
        marginBottom: SPACING.xl,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.s,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    driverCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        padding: SPACING.m,
        borderRadius: 16,
        marginBottom: SPACING.xl,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#e9ecef',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: SPACING.m,
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    vehicleInfo: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    ratingContainer: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    ratingLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SPACING.m,
    },
    starsRow: {
        flexDirection: 'row',
        gap: SPACING.m,
    },
    starButton: {
        padding: SPACING.xs,
    },
    inputContainer: {
        marginBottom: SPACING.xl,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
        marginBottom: SPACING.s,
    },
    textInput: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: SPACING.m,
        height: 120,
        fontSize: 16,
        color: COLORS.text,
        backgroundColor: COLORS.white,
    },
    footer: {
        marginTop: 'auto',
    },
    skipButton: {
        alignItems: 'center',
        padding: SPACING.m,
        marginTop: SPACING.s,
    },
    skipText: {
        color: COLORS.textSecondary,
        fontSize: 16,
        fontWeight: '500',
    }
});
