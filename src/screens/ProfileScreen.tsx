import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { User, Mail, Phone, LogOut, ChevronRight, MapPin, Shield, Clock } from 'lucide-react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
    };

    const menuItems = [
        {
            icon: Clock,
            label: 'Ride History',
            sub: 'View your past trips',
            onPress: () => navigation.navigate('RideHistory')
        },
        { icon: MapPin, label: 'Saved Places', sub: 'Home, Work' },
        { icon: Shield, label: 'Privacy & Security', sub: 'Manage your data' },
    ];

    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Profile Card */}
                <View style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </Text>
                    </View>
                    <Text style={styles.userName}>{user?.name || 'User'}</Text>
                    <Text style={styles.userPhone}>{user?.phone || '+91 00000 00000'}</Text>
                </View>

                {/* Info Fields */}
                <View style={styles.section}>
                    <View style={styles.infoRow}>
                        <Mail size={20} color={COLORS.textSecondary} />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Email</Text>
                            <Text style={styles.infoValue}>{user?.email}</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoRow}>
                        <Phone size={20} color={COLORS.textSecondary} />
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Phone</Text>
                            <Text style={styles.infoValue}>{user?.phone || 'Not provided'}</Text>
                        </View>
                    </View>
                </View>

                {/* Menu Items */}
                <View style={styles.section}>
                    {menuItems.map((item, index) => (
                        <React.Fragment key={index}>
                            <TouchableOpacity style={styles.menuItem} onPress={item.onPress}>
                                <View style={styles.menuIconBox}>
                                    <item.icon size={20} color={COLORS.primary} />
                                </View>
                                <View style={styles.menuContent}>
                                    <Text style={styles.menuLabel}>{item.label}</Text>
                                    <Text style={styles.menuSub}>{item.sub}</Text>
                                </View>
                                <ChevronRight size={20} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                            {index < menuItems.length - 1 && <View style={styles.divider} />}
                        </React.Fragment>
                    ))}
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <LogOut size={20} color={COLORS.error} />
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                <Text style={styles.version}>Version 1.0.0</Text>
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F5F5F5',
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: SPACING.l,
        backgroundColor: COLORS.white,
    },
    backText: {
        fontSize: 16,
        color: COLORS.primary,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    content: {
        padding: SPACING.m,
    },
    profileCard: {
        alignItems: 'center',
        backgroundColor: COLORS.white,
        padding: SPACING.xl,
        borderRadius: 16,
        marginBottom: SPACING.m,
        ...SHADOWS.small,
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.m,
    },
    avatarText: {
        fontSize: 32,
        color: COLORS.white,
        fontWeight: 'bold',
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    userPhone: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    section: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        ...SHADOWS.small,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.s,
    },
    infoTextContainer: {
        marginLeft: SPACING.m,
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    infoValue: {
        fontSize: 16,
        color: COLORS.text,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginVertical: SPACING.xs,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.s,
    },
    menuIconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F0F5FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.m,
    },
    menuContent: {
        flex: 1,
    },
    menuLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text,
    },
    menuSub: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FEF2F2',
        padding: SPACING.m,
        borderRadius: 16,
        gap: SPACING.s,
        marginTop: SPACING.s,
    },
    logoutText: {
        color: COLORS.error,
        fontWeight: 'bold',
        fontSize: 16,
    },
    version: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        fontSize: 12,
        marginTop: SPACING.xl,
    }
});
