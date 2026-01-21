import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING } from '../constants/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { User, Mail, Phone, Lock, ArrowLeft } from 'lucide-react-native';

type SignupScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Signup'>;
};

export const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            // For now, go to Login
            navigation.navigate('Login');
        }, 1500);
    };

    return (
        <ScreenWrapper style={styles.container}>
            <TouchableOpacity
                style={styles.backBtn}
                onPress={() => navigation.goBack()}
            >
                <ArrowLeft size={24} color={COLORS.primary} />
            </TouchableOpacity>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>Sign up to start your journey</Text>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="Full Name"
                            placeholder="John Doe"
                            icon={User}
                            value={name}
                            onChangeText={setName}
                        />

                        <Input
                            label="Email"
                            placeholder="john@example.com"
                            keyboardType="email-address"
                            icon={Mail}
                            value={email}
                            onChangeText={setEmail}
                        />

                        <Input
                            label="Phone Number"
                            placeholder="+91 98765 43210"
                            keyboardType="phone-pad"
                            icon={Phone}
                            value={phone}
                            onChangeText={setPhone}
                        />

                        <Input
                            label="Password"
                            placeholder="Create a strong password"
                            secureTextEntry
                            icon={Lock}
                            value={password}
                            onChangeText={setPassword}
                        />

                        <Button
                            title="Sign Up"
                            onPress={handleSignup}
                            loading={loading}
                            style={styles.signupBtn}
                        />

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text style={styles.linkText}>Log In</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: SPACING.l,
    },
    backBtn: {
        marginTop: SPACING.s,
        marginBottom: SPACING.m,
    },
    scrollContent: {
        paddingBottom: SPACING.xxl,
    },
    header: {
        marginBottom: SPACING.xl,
    },
    title: {
        fontSize: 32,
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
    signupBtn: {
        marginTop: SPACING.m,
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
