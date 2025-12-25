import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { addStudent, initDatabase } from '@/services/database';

const FILIERES = [
  'Informatique',
  'Mathématiques',
  'Physique',
  'Chimie',
  'Biologie',
  'Économie',
  'Droit',
  'Médecine',
];

export default function AddStudentScreen() {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [filiere, setFiliere] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const colorScheme = useColorScheme();
  const router = useRouter();

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    // Validation
    if (!nom.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer le nom');
      return;
    }
    if (!prenom.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer le prénom');
      return;
    }
    if (!email.trim() || !validateEmail(email)) {
      Alert.alert('Erreur', 'Veuillez entrer un email valide');
      return;
    }
    if (!age.trim() || isNaN(Number(age)) || Number(age) < 16 || Number(age) > 100) {
      Alert.alert('Erreur', 'Veuillez entrer un âge valide (16-100)');
      return;
    }
    if (!filiere) {
      Alert.alert('Erreur', 'Veuillez sélectionner une filière');
      return;
    }

    setIsLoading(true);
    try {
      await initDatabase();
      await addStudent({
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: email.trim().toLowerCase(),
        age: Number(age),
        filiere,
      });

      Alert.alert('Succès', 'Étudiant ajouté avec succès!', [
        {
          text: 'OK',
          onPress: () => {
            // Clear form
            setNom('');
            setPrenom('');
            setEmail('');
            setAge('');
            setFiliere('');
            // Navigate to list
            router.push('/(tabs)');
          },
        },
      ]);
    } catch (error: any) {
      if (error.message?.includes('UNIQUE constraint failed')) {
        Alert.alert('Erreur', 'Cet email est déjà utilisé');
      } else {
        Alert.alert('Erreur', 'Impossible d\'ajouter l\'étudiant');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const clearForm = () => {
    setNom('');
    setPrenom('');
    setEmail('');
    setAge('');
    setFiliere('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ThemedView style={styles.container}>
          <ThemedView style={styles.header}>
            <ThemedText type="title">✏️ Ajouter un Étudiant</ThemedText>
            <ThemedText style={styles.subtitle}>
              Remplissez le formulaire ci-dessous
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.form}>
            {/* Prénom */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Prénom *</ThemedText>
              <ThemedView style={styles.inputContainer}>
                <IconSymbol name="person.fill" size={20} color="#888" />
                <TextInput
                  style={[styles.input, { color: Colors[colorScheme ?? 'light'].text }]}
                  placeholder="Entrez le prénom"
                  placeholderTextColor="#888"
                  value={prenom}
                  onChangeText={setPrenom}
                  autoCapitalize="words"
                />
              </ThemedView>
            </ThemedView>

            {/* Nom */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Nom *</ThemedText>
              <ThemedView style={styles.inputContainer}>
                <IconSymbol name="person.fill" size={20} color="#888" />
                <TextInput
                  style={[styles.input, { color: Colors[colorScheme ?? 'light'].text }]}
                  placeholder="Entrez le nom"
                  placeholderTextColor="#888"
                  value={nom}
                  onChangeText={setNom}
                  autoCapitalize="words"
                />
              </ThemedView>
            </ThemedView>

            {/* Email */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Email *</ThemedText>
              <ThemedView style={styles.inputContainer}>
                <IconSymbol name="envelope.fill" size={20} color="#888" />
                <TextInput
                  style={[styles.input, { color: Colors[colorScheme ?? 'light'].text }]}
                  placeholder="exemple@email.com"
                  placeholderTextColor="#888"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </ThemedView>
            </ThemedView>

            {/* Age */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Âge *</ThemedText>
              <ThemedView style={styles.inputContainer}>
                <IconSymbol name="calendar" size={20} color="#888" />
                <TextInput
                  style={[styles.input, { color: Colors[colorScheme ?? 'light'].text }]}
                  placeholder="Entrez l'âge"
                  placeholderTextColor="#888"
                  value={age}
                  onChangeText={setAge}
                  keyboardType="number-pad"
                  maxLength={3}
                />
              </ThemedView>
            </ThemedView>

            {/* Filière */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Filière *</ThemedText>
              <ThemedView style={styles.filiereContainer}>
                {FILIERES.map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[
                      styles.filiereOption,
                      filiere === f && {
                        backgroundColor: Colors[colorScheme ?? 'light'].tint,
                        borderColor: Colors[colorScheme ?? 'light'].tint,
                      },
                    ]}
                    onPress={() => setFiliere(f)}
                  >
                    <ThemedText
                      style={[
                        styles.filiereText,
                        filiere === f && { color: '#fff' },
                      ]}
                    >
                      {f}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ThemedView>
            </ThemedView>

            {/* Buttons */}
            <ThemedView style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.clearButton]}
                onPress={clearForm}
              >
                <IconSymbol name="arrow.counterclockwise" size={20} color="#888" />
                <ThemedText style={styles.clearButtonText}>Effacer</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.submitButton,
                  { backgroundColor: Colors[colorScheme ?? 'light'].tint },
                  isLoading && styles.buttonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                <IconSymbol name="plus.circle.fill" size={20} color="#fff" />
                <ThemedText style={styles.submitButtonText}>
                  {isLoading ? 'Ajout...' : 'Ajouter'}
                </ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
  form: {
    paddingHorizontal: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  filiereContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  filiereOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
  },
  filiereText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 30,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  clearButton: {
    flex: 1,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  submitButton: {
    flex: 2,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
