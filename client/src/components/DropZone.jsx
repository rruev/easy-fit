import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors, radius, spacing } from '../theme';

const LINE_HEIGHT = 3;
const OUTLINE_OFFSET = spacing.sm;

// A list that dragged ScheduleItems can be dropped on. While a drag is over it, the list is outlined and a line
// shows where the item will be inserted. Dragging from this list lifts it above its siblings so the dragged card
// stays visible. drag is the shared object described in ScheduleItem; zoneRef receives the view for measuring.
export default function DropZone({ index, drag, zoneRef, children }) {
    const zoneStyle = useAnimatedStyle(() => ({
        zIndex: drag.dragSource.value === index ? 10 : 0,
    }));

    const outlineStyle = useAnimatedStyle(() => ({
        opacity: drag.hoverZone.value === index ? 1 : 0,
    }));

    const lineStyle = useAnimatedStyle(() => ({
        opacity: drag.hoverZone.value === index && drag.indicatorY.value >= 0 ? 1 : 0,
        top: drag.indicatorY.value - LINE_HEIGHT / 2,
    }));

    return (
        <Animated.View ref={zoneRef} style={[styles.zone, zoneStyle]}>
            <Animated.View pointerEvents="none" style={[styles.outline, outlineStyle]} />
            {children}
            <Animated.View pointerEvents="none" style={[styles.line, lineStyle]} />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    zone: {
        gap: spacing.lg,
    },
    outline: {
        position: 'absolute',
        top: -OUTLINE_OFFSET,
        bottom: -OUTLINE_OFFSET,
        left: -OUTLINE_OFFSET,
        right: -OUTLINE_OFFSET,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.primary,
        borderRadius: radius.md,
    },
    line: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: LINE_HEIGHT,
        borderRadius: LINE_HEIGHT / 2,
        backgroundColor: colors.primary,
    },
});
