import { View, Image, StyleSheet } from "react-native";
import { useState } from "react";
import Icon from '@expo/vector-icons/MaterialIcons';

import { useCameraPermissions, useMediaLibraryPermissions, launchCameraAsync, launchImageLibraryAsync } from 'expo-image-picker';
import { File, Paths } from "expo-file-system";

import Screen from '../components/Screen';
import Button from '../components/Button';
import AppText from '../components/AppText';

import { useUser } from "../hooks/useUser";
import { colors, spacing } from '../theme';

const PREVIEW_SIZE = 200;

export default function ChangePhotoScreen({ navigation }) {
    const { user, updateUser, loading } = useUser();
    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const [mediaLibraryPermission, requestMediaLibraryPermission] = useMediaLibraryPermissions();
    const [photo, setPhoto] = useState(null);

    const handleTakePhoto = async () => {
        if (!cameraPermission?.granted) {
            await requestCameraPermission();
        }

        // Logic to take photo goes here
        const result = await launchCameraAsync();
        if (!result.canceled) {

            setPhoto(result.assets[0]);
        }
    };

    const handleChooseFromLibrary = async () => {
        if (!mediaLibraryPermission?.granted) {
            await requestMediaLibraryPermission();
        }
        // Logic to choose photo from library goes here
        const result = await launchImageLibraryAsync();
        if (!result.canceled) {
            setPhoto(result.assets[0]);
        }
    };

    const handleSavePhoto = async () => {
        if (!photo) return;
        try {
            const dest = new File(Paths.document, `avatar-${user.id}-${Date.now()}.jpg`);
            new File(photo.uri).copy(dest);

            const oldUri = user.photoUrl;
            await updateUser(user.id, { photoUrl: dest.uri });

            if (oldUri?.startsWith(Paths.document.uri)) {
                const oldFile = new File(oldUri);
                if (oldFile.exists) oldFile.delete();
            }

            navigation.goBack();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Screen scroll>
            <View style={styles.header}>
                <AppText variant="title">Change photo</AppText>
                <AppText muted>Take a new photo or pick one from your library.</AppText>
            </View>

            <View style={styles.previewWrap}>
                <View style={styles.preview}>
                    {photo ? (
                        <Image source={{ uri: photo.uri }} style={styles.image} />
                    ) : (
                        <View style={styles.placeholder}>
                            <Icon name="person" size={64} color={colors.textMuted} />
                            <AppText variant="caption" muted>NO PHOTO SELECTED</AppText>
                        </View>
                    )}
                </View>
            </View>

            {photo && (
                <View style={styles.actions}>
                    {/* No backend support yet, so saving is intentionally a no-op */}
                    <Button title="Save Photo" icon="check" onPress={handleSavePhoto} loading={loading} />
                    <Button title="Discard" icon="delete-outline" variant="danger" onPress={() => setPhoto(null)} />
                </View>
            )}

            <View style={styles.actions}>
                <Button title="Take Photo" icon="photo-camera" variant="secondary" onPress={handleTakePhoto} />
                <Button title="Choose from Library" icon="photo-library" variant="secondary" onPress={handleChooseFromLibrary} />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        gap: spacing.xs,
    },
    previewWrap: {
        alignItems: 'center',
        marginVertical: spacing.md,
    },
    preview: {
        width: PREVIEW_SIZE,
        height: PREVIEW_SIZE,
        borderRadius: PREVIEW_SIZE / 2,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
    },
    actions: {
        gap: spacing.md,
    },
});