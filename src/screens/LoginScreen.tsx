import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING } from '../constants/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Phone, Lock } from 'lucide-react-native';

type LoginScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = () => {
        // Simulate login
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            navigation.replace('Home');
        }, 1500);
    };

    return (
        <ScreenWrapper style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, justifyContent: 'center' }}
            >
                <View style={styles.logoContainer}>
                    <View style={styles.logo}>
                        <Text style={styles.logoText}>U</Text>
                    </View>
                </View>

                <View style={styles.header}>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Enter your details to continue</Text>
                </View>

                <View style={styles.form}>
                    <Input
                        label="Phone Number"
                        placeholder="+91 98765 43210"
                        keyboardType="phone-pad"
                        icon={Phone}
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                    />

                    <Input
                        label="Password"
                        placeholder="Enter your password"
                        secureTextEntry
                        icon={Lock}
                        value={password}
                        onChangeText={setPassword}
                    />

                    <TouchableOpacity style={styles.forgotPass}>
                        <Text style={styles.forgotPassText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <Button
                        title="Log In"
                        onPress={handleLogin}
                        loading={loading}
                        style={styles.loginBtn}
                    />

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                            <Text style={styles.linkText}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: SPACING.l,
        backgroundColor: COLORS.white,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        // Assuming SHADOWS is defined elsewhere, adding a placeholder for now
        // ...SHADOWS.medium,
    },
    logoText: {
        color: COLORS.secondary,
        fontSize: 40,
        fontWeight: 'bold',
    },
    header: {
        marginBottom: SPACING.xl,
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.xs,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    form: {
        gap: SPACING.m,
    },
    forgotPass: {
        alignSelf: 'flex-end',
        marginBottom: SPACING.s,
    },
    forgotPassText: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    loginBtn: {
        marginTop: SPACING.s,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SPACING.xl,
    },
    footerText: {
        color: COLORS.textSecondary,
        fontSize: 15,
    },
    linkText: {
        color: COLORS.secondary,
        fontWeight: '700',
        fontSize: 15,
    },
});
