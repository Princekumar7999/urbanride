import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform, Linking as RNLinking } from 'react-native';
import * as Linking from 'expo-linking';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Button } from '../components/Button';
import { CreditCard } from 'lucide-react-native';
import { useRide } from '../context/RideContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
    const { amount } = route.params;
    const { currentRide, setCurrentRide } = useRide();
    const [paymentMethod, setPaymentMethod] = useState<'card' | 'amazon_pay' | 'wallet'>('card');
    const [walletBalance, setWalletBalance] = useState(200); // Mock Wallet Balance re-inits on refresh
    const [isProcessing, setIsProcessing] = useState(false);

    // -------------------------------------------------------------------------
    // ⚠️ DEVELOPMENT ONLY: DIRECT STRIPE API CALL
    // In a real app, this MUST be done on a backend server to keep keys secure.
    // -------------------------------------------------------------------------
    const STRIPE_SECRET_KEY = 'sk_test_PLACEHOLDER'; // TODO: Replace with your actual key or use env var

    const createCheckoutSession = async (method: string) => {
        try {
            const formData = new URLSearchParams();
            // Pass ONLY the selected method to Stripe
            formData.append('payment_method_types[]', method);

            // Amazon Pay often requires USD or specific currencies. INR might not be supported.
            const currency = method === 'amazon_pay' ? 'usd' : 'inr';
            formData.append('line_items[0][price_data][currency]', currency);
            formData.append('line_items[0][price_data][product_data][name]', 'UrbanRide Trip');

            // Stripe requires ~50 cents (~₹45-50). forcing min 50 INR for success
            const finalAmount = Math.max(amount, 50);
            formData.append('line_items[0][price_data][unit_amount]', String(Math.round(finalAmount * 100)));

            formData.append('line_items[0][quantity]', '1');
            formData.append('mode', 'payment');

            // Use Expo Linking to get correct redirect URL for Web or Native
            const successUrl = Linking.createURL('payment-success');
            const cancelUrl = Linking.createURL('payment-failure'); // Redirect to Failure Screen

            formData.append('success_url', successUrl);
            formData.append('cancel_url', cancelUrl);

            const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData.toString(),
            });

            const data = await response.json();
            if (data.error) {
                Alert.alert("Stripe Error", data.error.message);
                return null;
            }
            return data.url;
        } catch (error) {
            console.error("Stripe API failed", error);
            Alert.alert("Error", "Failed to create checkout session");
            return null;
        }
    };

    const handleWalletPayment = () => {
        setIsProcessing(true);
        setTimeout(() => {
            if (walletBalance >= amount) {
                setWalletBalance(prev => prev - amount);
                setIsProcessing(false);

                // Update Context
                if (currentRide) {
                    setCurrentRide({ ...currentRide, mode: 'Wallet' });
                }

                Alert.alert("Success", `Paid ₹${amount} from Wallet. Remaining: ₹${walletBalance - amount}`);
                navigation.replace('PaymentSuccess');
            } else {
                setIsProcessing(false);
                Alert.alert("Insufficient Balance", `Your wallet balance is ₹${walletBalance}. Please use another method.`);
            }
        }, 1000);
    };

    const handleStripePayment = async (method: string) => {
        if (STRIPE_SECRET_KEY.includes('PLACEHOLDER')) {
            Alert.alert("Configuration Missing", "Please paste your Stripe Secret Key (sk_test_...) into PaymentScreen.tsx line 19.");
            return;
        }

        setIsProcessing(true);
        const checkoutUrl = await createCheckoutSession(method);

        if (checkoutUrl) {
            // Update Context for Stripe method
            if (currentRide) {
                setCurrentRide({ ...currentRide, mode: method === 'amazon_pay' ? 'Amazon Pay' : 'Card' });
            }

            try {
                if (Platform.OS === 'web') {
                    window.open(checkoutUrl, '_blank');
                    alert("Opening Stripe Checkout...");
                } else {
                    await RNLinking.openURL(checkoutUrl);
                }
            } catch (err) {
                console.log("Could not open URL", err);
            }

            setTimeout(() => {
                setIsProcessing(false);
            }, 3000);

        } else {
            setIsProcessing(false);
        }
    };

    const handlePayment = () => {
        if (paymentMethod === 'wallet') {
            handleWalletPayment();
        } else {
            // Pass the specific method ('card' or 'amazon_pay')
            handleStripePayment(paymentMethod);
        }
    };

    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Payment</Text>

                <View style={styles.amountContainer}>
                    <Text style={styles.amountLabel}>Total to Pay</Text>
                    <Text style={styles.amountValue}>₹{amount}</Text>
                </View>

                <Text style={styles.sectionTitle}>Payment Method</Text>

                {/* Card Option */}
                <TouchableOpacity
                    style={[styles.methodCard, paymentMethod === 'card' && styles.selectedMethod]}
                    onPress={() => setPaymentMethod('card')}
                >
                    <View style={styles.row}>
                        <CreditCard size={24} color={paymentMethod === 'card' ? COLORS.primary : COLORS.text} />
                        <View>
                            <Text style={styles.methodName}>Credit / Debit Card</Text>
                            <Text style={styles.methodSubtext}>Visa, Mastercard, etc.</Text>
                        </View>
                    </View>
                    <View style={paymentMethod === 'card' ? styles.radioSelected : styles.radioUnselected}>
                        {paymentMethod === 'card' && <View style={styles.radioInner} />}
                    </View>
                </TouchableOpacity>

                {/* Amazon Pay Option */}
                <TouchableOpacity
                    style={[styles.methodCard, paymentMethod === 'amazon_pay' && styles.selectedMethod]}
                    onPress={() => setPaymentMethod('amazon_pay')}
                >
                    <View style={styles.row}>
                        <CreditCard size={24} color={paymentMethod === 'amazon_pay' ? COLORS.primary : COLORS.text} />
                        <View>
                            <Text style={styles.methodName}>Amazon Pay</Text>
                            <Text style={styles.methodSubtext}>Pay via your Amazon account</Text>
                        </View>
                    </View>
                    <View style={paymentMethod === 'amazon_pay' ? styles.radioSelected : styles.radioUnselected}>
                        {paymentMethod === 'amazon_pay' && <View style={styles.radioInner} />}
                    </View>
                </TouchableOpacity>

                {/* Wallet Option */}
                <TouchableOpacity
                    style={[styles.methodCard, paymentMethod === 'wallet' && styles.selectedMethod]}
                    onPress={() => setPaymentMethod('wallet')}
                >
                    <View style={styles.row}>
                        <CreditCard size={24} color={paymentMethod === 'wallet' ? COLORS.primary : COLORS.text} />
                        <View>
                            <Text style={styles.methodName}>UrbanRide Wallet</Text>
                            <Text style={styles.walletBalance}>Balance: ₹{walletBalance}</Text>
                        </View>
                    </View>
                    <View style={paymentMethod === 'wallet' ? styles.radioSelected : styles.radioUnselected}>
                        {paymentMethod === 'wallet' && <View style={styles.radioInner} />}
                    </View>
                </TouchableOpacity>

                {(paymentMethod === 'card' || paymentMethod === 'amazon_pay') && (
                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>
                            You will be redirected to a secure Stripe verification page.
                        </Text>
                    </View>
                )}

            </View>

            <View style={styles.footer}>
                <Button
                    title={isProcessing ? "Processing..." : `Pay ₹${amount}`}
                    onPress={handlePayment}
                    disabled={isProcessing}
                />
            </View>

            {/* Overlay for processing state */}
            {isProcessing && (
                <View style={styles.overlay}>
                    <View style={styles.loaderBox}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.processingText}>Redirecting to Stripe...</Text>
                    </View>
                </View>
            )}
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SPACING.m,
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: SPACING.l,
        color: COLORS.text,
    },
    amountContainer: {
        alignItems: 'center',
        padding: SPACING.l,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        marginBottom: SPACING.l,
        ...SHADOWS.small,
    },
    amountLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: SPACING.s,
    },
    amountValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: SPACING.m,
        color: COLORS.text,
    },
    methodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: SPACING.m,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        marginBottom: SPACING.m,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    selectedMethod: {
        borderColor: COLORS.primary,
        backgroundColor: '#f0f5ff',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    methodName: {
        marginLeft: SPACING.m,
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text,
    },
    methodSubtext: {
        marginLeft: SPACING.m,
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    radioSelected: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioUnselected: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: COLORS.textSecondary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.primary,
    },
    walletBalance: {
        marginLeft: SPACING.m,
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    infoBox: {
        marginTop: SPACING.m,
        padding: SPACING.m,
        backgroundColor: '#eef2f6',
        borderRadius: 8,
    },
    infoText: {
        color: COLORS.text,
        lineHeight: 20,
        fontSize: 13,
    },
    footer: {
        padding: SPACING.m,
        backgroundColor: COLORS.white,
        ...SHADOWS.medium,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
    },
    loaderBox: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    processingText: {
        marginTop: 10,
        fontWeight: '600',
        color: '#333',
    }
});
