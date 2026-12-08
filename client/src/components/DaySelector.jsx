import { View, Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import AppText from './AppText';
import { colors, radius, spacing } from '../theme';

// hoverDay: shared value with the day index under the dragged item (-1 for none)
// chipRefs: ref whose .current array receives each chip's view, used to measure drop zones
// markers: array indexed like days, each entry a list of workout colors scheduled on that day
function DayChip({ index, hoverDay, chipRefs, children }) {
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: withTiming(hoverDay?.value === index ? 1.12 : 1, { duration: 120 }) }],
    }));

    return (
        <Animated.View
            ref={(el) => { if (chipRefs) chipRefs.current[index] = el; }}
            style={[styles.chip, animatedStyle]}
        >
            {children}
        </Animated.View>
    );
}

export default function DaySelector({ days, selectedKey, onSelect, hoverDay, chipRefs, markers = [] }) {
    return (
        <View style={styles.row}>
            {days.map((day, index) => {
                const selected = day.key === selectedKey;

                return (
                    <DayChip key={day.key} index={index} hoverDay={hoverDay} chipRefs={chipRefs}>
                        <Pressable
                            onPress={() => onSelect?.(day.key)}
                            style={[styles.day, selected && styles.daySelected]}
                        >
                            <AppText
                                variant="caption"
                                color={selected ? colors.onPrimary : colors.textMuted}
                            >
                                {day.label.toUpperCase()}
                            </AppText>
                            <AppText
                                variant="subheading"
                                color={selected ? colors.onPrimary : colors.text}
                            >
                                {day.date}
                            </AppText>
                            <View style={styles.dots}>
                                {(markers[index] ?? []).map((color, dotIndex) => (
                                    <View
                                        key={dotIndex}
                                        style={[styles.dot, { backgroundColor: color }, selected && styles.dotSelected]}
                                    />
                                ))}
                            </View>
                        </Pressable>
                    </DayChip>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    chip: {
        flex: 1,
    },
    day: {
        alignItems: 'center',
        gap: spacing.xs,
        paddingVertical: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
    },
    daySelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    dots: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 3,
        height: 8,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    dotSelected: {
        borderWidth: 1,
        borderColor: colors.onPrimary,
    },
});
