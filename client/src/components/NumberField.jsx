import { View, TextInput, StyleSheet } from 'react-native';

import AppText from './AppText';
import IconButton from './IconButton';
import { colors, radius, spacing } from '../theme';

// value is a string ('' when empty) so it fits string-based form state; onChange receives a string.
export default function NumberField({ label, value, onChange, min = 0, max = 999, step = 1, placeholder }) {
    const current = value === '' ? null : Number(value);

    const update = (next) => onChange(String(Math.min(max, Math.max(min, next))));

    const decrement = () => update(current == null ? min : current - step);
    const increment = () => update(current == null ? min + step : current + step);

    // Digits only, so typing can never produce NaN
    const handleText = (text) => onChange(text.replace(/[^0-9]/g, ''));

    return (
        <View style={styles.wrapper}>
            {label && <AppText variant="caption" muted>{label.toUpperCase()}</AppText>}
            <View style={styles.row}>
                <IconButton name="remove" size={44} onPress={decrement} />
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={handleText}
                    keyboardType="numeric"
                    placeholder={placeholder}
                    placeholderTextColor={colors.textMuted}
                    selectionColor={colors.primary}
                    textAlign="center"
                />
                <IconButton name="add" size={44} onPress={increment} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        gap: spacing.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        color: colors.text,
        fontSize: 18,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
});
