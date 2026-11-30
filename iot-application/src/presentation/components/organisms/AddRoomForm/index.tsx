import React, { useState } from 'react';
import { View } from 'react-native';
import { Portal, Modal } from 'react-native-paper';
import { FormField } from '../../molecules/FormField';
import { AppButton } from '../../atoms/AppButton';
import { AppText } from '../../atoms/AppText';
import { styles } from './styles';
import { AddRoomFormProps } from './types';

export const AddRoomForm: React.FC<AddRoomFormProps> = ({
  visible,
  onDismiss,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');

  const handleDismiss = () => {
    setName('');
    setNameError('');
    onDismiss();
  };

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError('Room name is required');
      return;
    }
    onSubmit({ name: trimmedName });
    setName('');
    setNameError('');
    onDismiss();
  };

  return (
    <Portal>
      <Modal visible={visible} onDismiss={handleDismiss} contentContainerStyle={styles.container}>
        <AppText variant="h2" style={styles.title}>
          Add New Room
        </AppText>
        <FormField
          label="Room Name *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError('');
          }}
          placeholder="e.g. Master Bedroom"
          error={nameError}
        />
        <View style={styles.buttonRow}>
          <AppButton label="Cancel" variant="ghost" onPress={handleDismiss} style={styles.button} />
          <AppButton label="Add Room" variant="primary" onPress={handleSubmit} style={styles.button} />
        </View>
      </Modal>
    </Portal>
  );
};
