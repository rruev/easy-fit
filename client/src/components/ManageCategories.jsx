import { StyleSheet, View } from "react-native";

import AppText from "./AppText";
import Chip from "./Chip";

import { spacing } from "../theme";

export default function ManageCategories({ categories, onEdit, onDelete, handleDelete }) {
    return (
        <>
            <AppText variant="subheading">Manage categories</AppText>
            {categories.map((category) => (
                <View key={category.id} style={styles.categoryRow}>
                    <View style={styles.categoryName}>
                        <AppText>{category.name}</AppText>
                    </View>
                    <Chip label="Edit" onPress={() => {
                        onEdit(category);
                    }} />
                    <Chip label="Delete" onPress={() => {
                        onDelete(category.id, handleDelete);
                    }} />
                </View>
            ))}
        </>
    );
}

const styles = StyleSheet.create({
    group: {
        gap: spacing.sm,
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    categoryName: {
        flex: 1,
    },
});