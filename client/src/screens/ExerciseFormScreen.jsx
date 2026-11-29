import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import TextField from '../components/TextField';
import Chip from '../components/Chip';
import Button from '../components/Button';
import Card from '../components/Card';
import ManageCategories from '../components/ManageCategories';
import CategoryForm from '../components/CategoryForm';

import { useEffect, useState } from 'react';
import useCategories from '../hooks/useCategories';
import useItem from '../hooks/useItem';
import useCategoryManager from '../hooks/useCategoryManager';
import { exerciseCategoriesService } from '../services';
import { exerciseService } from '../services';
import { spacing } from '../theme';


export default function ExerciseFormScreen({ navigation, route }) {
    const exerciseId = route.params?.exerciseId;
    const addMode = exerciseId ? false : true;
    const {
        item: exercise,
        loading: exerciseLoading,
        createItem,
        updateItem,
        deleteItem
    } = useItem(exerciseService, exerciseId, addMode);
    const {
        categories,
        loading: categoriesLoading,
        addCategory,
        error: categoriesError,
        updateCategory,
        deleteCategory
    } = useCategories(exerciseCategoriesService);
    const {
        showCategoryForm,
        managingCategories,
        editingCategory,
        closeCategoryForm,
        toggleCategoryForm,
        toggleManagingCategories,
        handleCategoryEdit,
        handleCategoryDelete,
    } = useCategoryManager();

    const [name, setName] = useState(exercise?.name || '');
    const [selectedCategory, setSelectedCategory] = useState(exercise?.category || '');
    const [validationError, setValidationError] = useState(null);

    useEffect(() => {
        setName(exercise?.name || '');
        setSelectedCategory(exercise?.category?.id || '');
    }, [exercise]);

    const handleChangeName = (text) => {
        setValidationError(null);
        setName(text);
    };

    const handleSelectCategory = (categoryId) => {
        setValidationError(null);
        setSelectedCategory(categoryId);
    };

    const handleSubmit = async () => {
        if (!name) {
            setValidationError({ name: 'Name is required' });
            return;
        }
        if (!selectedCategory) {
            setValidationError({ category: 'Category is required' });
            return;
        }
        setValidationError(null);

        const data = { name, categoryId: selectedCategory };

        const success = exerciseId ? await updateItem(data) : await createItem(data);
        if (success) navigation.goBack();
    };

    const handleExerciseDelete = async () => {
        Alert.alert(
            'Delete',
            'Are you sure you want to delete this exercise?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive', onPress: async () => {
                        await deleteItem(exerciseId);
                        navigation.goBack();
                    }
                }
            ]
        );
    };

    return (
        <Screen scroll edges={['left', 'right', 'bottom']}>
            <TextField
                label="Name"
                placeholder="e.g. Bench Press"
                value={name}
                onChangeText={handleChangeName}
                loading={exerciseLoading}
            />
            {validationError?.name && <AppText variant="error">{validationError.name}</AppText>}

            <View style={styles.group}>
                <AppText variant="caption" muted>CATEGORY</AppText>
                <View style={styles.chips}>
                    {categoriesLoading && <ActivityIndicator size="small" color="primary" />}
                    {categories.map((category) => (
                        <Chip
                            key={category.id}
                            label={category.name}
                            color={category.color}
                            selected={category.id === selectedCategory}
                            onPress={() => handleSelectCategory(category.id)}
                        />
                    ))}
                </View>
                {validationError?.category &&
                    <AppText variant="error">{validationError.category}</AppText>}
                <View style={styles.categoryActions}>
                    <Chip label="+ Add category" onPress={toggleCategoryForm} />
                    <Chip
                        label={managingCategories ? 'Done managing' : 'Manage categories'}
                        onPress={toggleManagingCategories}
                    />
                </View>
            </View>

            {managingCategories && (
                <Card style={styles.group}>
                    <ManageCategories
                        categories={categories}
                        onEdit={handleCategoryEdit}
                        onDelete={handleCategoryDelete}
                        handleDelete={deleteCategory}
                    />
                </Card>
            )}

            {showCategoryForm &&
                <View style={styles.group}>
                    <CategoryForm
                        key={editingCategory?.id ?? 'new'}
                        category={editingCategory}
                        onCancel={closeCategoryForm}
                        onAction={editingCategory ? updateCategory : addCategory}
                        loading={categoriesLoading}
                        error={editingCategory ? null : categoriesError}
                    />
                </View>
            }
            <Button
                title={exercise ? 'Save changes' : 'Add exercise'}
                icon="check"
                onPress={handleSubmit}
                loading={exerciseLoading}
                disabled={exerciseLoading || validationError}
            />
            {exercise &&
                <Button
                    title="Delete exercise"
                    variant="danger"
                    icon="delete-outline"
                    onPress={handleExerciseDelete}
                />}
        </Screen>
    );
}

const styles = StyleSheet.create({
    group: {
        gap: spacing.sm,
    },
    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    categoryActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    row: {
        flexDirection: 'row',
        gap: spacing.lg,
    },
    half: {
        flex: 1,
    },
});
