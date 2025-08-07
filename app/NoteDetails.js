import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  StatusBar,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { db } from '../FirebaseConfig';
import {
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

export default function NoteDetails() {
  const { id, text } = useLocalSearchParams();
  const [noteText, setNoteText] = useState(text || '');
  const [originalText, setOriginalText] = useState(text || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setOriginalText(text || '');
  }, [text]);

  const hasChanges = noteText.trim() !== originalText.trim();

  const handleUpdate = async () => {
    if (!noteText.trim()) {
      Alert.alert('Empty Note', 'Please write something before saving.');
      return;
    }

    if (!hasChanges) {
      router.back();
      return;
    }

    setIsUpdating(true);
    try {
      const noteRef = doc(db, 'notes', id);
      await updateDoc(noteRef, {
        text: noteText.trim(),
        updatedAt: serverTimestamp(),
      });
      Alert.alert('Success', 'Note updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err) {
      console.error('Error updating note:', err);
      Alert.alert('Error', 'Could not update note. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              const noteRef = doc(db, 'notes', id);
              await deleteDoc(noteRef);
              Alert.alert('Success', 'Note deleted successfully!', [
                { text: 'OK', onPress: () => router.back() }
              ]);
            } catch (err) {
              console.error('Error deleting note:', err);
              Alert.alert('Error', 'Could not delete note. Please try again.');
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const goBack = () => {
    if (hasChanges) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. What would you like to do?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Discard Changes', style: 'destructive', onPress: () => router.back() },
          { text: 'Save Changes', onPress: handleUpdate },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <LinearGradient
      colors={['#FDC830', '#F37335']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#F37335" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Note</Text>
        <TouchableOpacity 
          onPress={handleDelete} 
          style={[styles.deleteButton, isDeleting && styles.deleteButtonDisabled]}
          disabled={isDeleting}
        >
          <Ionicons 
            name={isDeleting ? "hourglass-outline" : "trash-outline"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>

      {/* Content Container */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.contentContainer}>
            <View style={styles.textInputContainer}>
              <TextInput
                style={styles.textInput}
                multiline
                placeholder="Edit your note..."
                placeholderTextColor="#999"
                value={noteText}
                onChangeText={setNoteText}
                textAlignVertical="top"
              />
            </View>
            
            {/* Footer */}
            <View style={styles.footer}>
              {/* Character Count and Status */}
              <View style={styles.statusContainer}>
                <Text style={styles.characterCount}>
                  {noteText.length} characters
                </Text>
                {hasChanges && (
                  <View style={styles.unsavedIndicator}>
                    <Ionicons name="ellipse" size={8} color="#F37335" />
                    <Text style={styles.unsavedText}>Unsaved changes</Text>
                  </View>
                )}
              </View>
              
              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  onPress={goBack} 
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={handleUpdate} 
                  style={[
                    styles.primaryButton, 
                    (isUpdating || !hasChanges) && styles.primaryButtonDisabled
                  ]}
                  disabled={isUpdating || !hasChanges}
                >
                  <LinearGradient
                    colors={['#FDC830', '#F37335']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryButtonGradient}
                  >
                    {isUpdating ? (
                      <Text style={styles.primaryButtonText}>Updating...</Text>
                    ) : (
                      <>
                        <Ionicons name="save-outline" size={18} color="#fff" />
                        <Text style={styles.primaryButtonText}>
                          {hasChanges ? 'Update Note' : 'No Changes'}
                        </Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Delete Button */}
              <TouchableOpacity 
                onPress={handleDelete} 
                style={[styles.deleteButtonBottom, isDeleting && styles.deleteButtonBottomDisabled]}
                disabled={isDeleting}
              >
                <Ionicons 
                  name={isDeleting ? "hourglass-outline" : "trash-outline"} 
                  size={18} 
                  color="#dc3545" 
                />
                <Text style={styles.deleteButtonBottomText}>
                  {isDeleting ? 'Deleting...' : 'Delete Note'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 12,
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  deleteButton: {
    backgroundColor: 'rgba(220, 53, 69, 0.3)',
    padding: 12,
    borderRadius: 12,
  },
  deleteButtonDisabled: {
    opacity: 0.6,
  },
  keyboardContainer: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
  },
  textInputContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  characterCount: {
    fontSize: 12,
    color: '#888',
  },
  unsavedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unsavedText: {
    fontSize: 12,
    color: '#F37335',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  primaryButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  deleteButtonBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dc3545',
    gap: 8,
  },
  deleteButtonBottomDisabled: {
    opacity: 0.6,
  },
  deleteButtonBottomText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc3545',
  },
});