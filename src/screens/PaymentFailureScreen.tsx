import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { Button } from '../components/Button';
import { XCircle } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentFailure'>;

export const PaymentFailureScreen: React.FC<Props> = ({ navigation }) => {
    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <XCircle size={80} color={COLORS.error} />
                </View>

                <Text style={styles.title}>Payment Failed</Text>
                <Text style={styles.subtitle}>
                    The transaction ended. If you cancelled, you can retry.
                </Text>

                <View style={styles.buttonContainer}>
                    <Button
                        title="Retry Payment"
                        onPress={() => navigation.goBack()}
                    />
                    <View style={{ height: SPACING.m }} />
                    <Button
                        title="Cancel Ride"
                        variant="outline"
                        onPress={() => navigation.navigate('Home')}
                    />
                </View>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.xl,
    },
    iconContainer: {
        marginBottom: SPACING.l,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.m,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SPACING.xl,
        lineHeight: 24,
    },
    buttonContainer: {
        width: '100%',
    }
});
