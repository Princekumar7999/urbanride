import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING } from '../constants/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Phone, Lock, Mail } from 'lucide-react-native';

type LoginScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

import { useAuth } from '../context/AuthContext';
import { Alert } from 'react-native';

// Inside component...
export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
    const [phoneNumber, setPhoneNumber] = useState(''); // Note: Backend expects email currently, adapting...
    // Actually let's just ask for email for now since backend is simple, or I can update backend to accept phone.
    // Given the UI asks for phone, I should probably update UI to ask for Email OR update backend to lookup by phone.
    // For simplicity, let's change the UI label to Email/Phone or just Email.
    // Wait, the input label says "Phone Number".
    // I will change it to "Email" for this integration to match the backend easily.
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please fill all fields");
            return;
        }
        setLoading(true);
        try {
            await login(email, password);
            // Navigation likely handled by a main navigator listening to user state, 
            // OR we manually navigate. 
            // If we just set user, App.tsx might re-render.
            // Let's assume manual navigation is safer for now if the root navigator isn't reactive yet.
            navigation.replace('Home');
        } catch (e: any) {
            Alert.alert("Login Failed", e.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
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
                        label="Email"
                        placeholder="john@example.com"
                        keyboardType="email-address"
                        icon={Mail}
                        // Using Mail icon since it is an Email input now. 
                        // Actually, I should check imports. LoginScreen imports { Phone, Lock } from 'lucide-react-native'.
                        // I'll stick to Phone icon or better, import Mail.
                        // Let's check imports first or just leave icon for now to be safe.
                        // Wait, I can see imports in previous view_file: line 9: import { Phone, Lock } from 'lucide-react-native';
                        // I should add Mail to imports if I want to use it.
                        value={email}
                        onChangeText={setEmail}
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
