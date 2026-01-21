import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, View } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline';
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    loading = false,
    disabled = false,
    style
}) => {
    const isOutline = variant === 'outline';

    // Define Gradient Colors based on variant
    const getGradientColors = () => {
        if (disabled) return [COLORS.border, COLORS.border];
        if (variant === 'primary') return ['#141414', '#2c2c2c']; // Dark gradient
        if (variant === 'secondary') return ['#fca311', '#e09100']; // Gold gradient
        return ['transparent', 'transparent'];
    };

    const getTextColor = () => {
        if (disabled) return COLORS.textSecondary;
        if (variant === 'primary') return COLORS.white;
        if (variant === 'secondary') return COLORS.white;
        return COLORS.primary;
    };

    const content = (
        <>
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
            )}
        </>
    );

    if (isOutline) {
        return (
            <TouchableOpacity
                style={[styles.container, styles.outline, style, disabled && styles.disabled]}
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.8}
            >
                {content}
            </TouchableOpacity>
        )
    }

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            disabled={disabled || loading}
            style={[styles.wrapper, style, disabled && styles.disabled]}
        >
            <LinearGradient
                colors={getGradientColors() as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.container}
            >
                {content}
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        width: '100%',
        ...SHADOWS.small,
    },
    container: {
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        paddingHorizontal: SPACING.xl,
        width: '100%',
    },
    outline: {
        borderWidth: 1.5,
        borderColor: COLORS.primary,
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
    },
    disabled: {
        elevation: 0,
        shadowOpacity: 0,
    },
    text: {
        fontSize: 16,
        fontWeight: '700',
    },
});
