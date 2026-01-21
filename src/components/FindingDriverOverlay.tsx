import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';

const { width } = Dimensions.get('window');

export const FindingDriverOverlay: React.FC = () => {
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.text}>Finding you the best ride...</Text>
            <Text style={styles.subtext}>Connecting to nearby drivers</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        width: width,
        backgroundColor: COLORS.white,
        paddingVertical: SPACING.xl,
        paddingHorizontal: SPACING.l,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        alignItems: 'center',
        ...SHADOWS.medium,
    },
    text: {
        marginTop: SPACING.m,
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    subtext: {
        marginTop: SPACING.xs,
        fontSize: 14,
        color: COLORS.textSecondary,
    },
});
