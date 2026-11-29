import { useState } from 'react';
import { Alert } from 'react-native';

export default function useCategoryManager() {
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [managingCategories, setManagingCategories] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const closeCategoryForm = () => {
        setShowCategoryForm(false);
        setEditingCategory(null);
    };

    const toggleCategoryForm = () => {
        if (showCategoryForm && !editingCategory) {
            closeCategoryForm();
        } else {
            setEditingCategory(null);
            setShowCategoryForm(true);
        }
    };

    const toggleManagingCategories = () => {
        setManagingCategories(!managingCategories);
        if (editingCategory) closeCategoryForm();
    };

    const handleCategoryEdit = (category) => {
        setEditingCategory(category);
        setShowCategoryForm(true);
    };

    const handleCategoryDelete = async (categoryId, deleteCategory) => {
        Alert.alert(
            'Delete',
            'Are you sure you want to delete this category?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive', onPress: async () => {
                        await deleteCategory(categoryId);
                    }
                }
            ]
        );
    };

    return {
        showCategoryForm,
        managingCategories,
        editingCategory,
        closeCategoryForm,
        toggleCategoryForm,
        toggleManagingCategories,
        handleCategoryEdit,
        handleCategoryDelete,
    };
};