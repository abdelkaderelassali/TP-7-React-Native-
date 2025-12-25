import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    Student,
    deleteStudent,
    getAllStudents,
    initDatabase,
    searchStudents,
} from '@/services/database';

export default function StudentListScreen() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const colorScheme = useColorScheme();

  const loadStudents = async () => {
    try {
      await initDatabase();
      const data = await getAllStudents();
      setStudents(data);
    } catch (error) {
      console.error('Error loading students:', error);
      Alert.alert('Erreur', 'Impossible de charger les étudiants');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    try {
      if (query.trim() === '') {
        const data = await getAllStudents();
        setStudents(data);
      } else {
        const data = await searchStudents(query);
        setStudents(data);
      }
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleDelete = (student: Student) => {
    Alert.alert(
      'Confirmer la suppression',
      `Voulez-vous vraiment supprimer ${student.prenom} ${student.nom} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteStudent(student.id!);
              loadStudents();
              Alert.alert('Succès', 'Étudiant supprimé avec succès');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer cet étudiant');
            }
          },
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStudents();
    setRefreshing(false);
  };

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadStudents();
    }, [])
  );

  const renderStudent = ({ item }: { item: Student }) => (
    <ThemedView style={styles.studentCard}>
      <View style={styles.studentInfo}>
        <View style={styles.avatarContainer}>
          <ThemedText style={styles.avatarText}>
            {item.prenom[0]}{item.nom[0]}
          </ThemedText>
        </View>
        <View style={styles.textContainer}>
          <ThemedText style={styles.studentName}>
            {item.prenom} {item.nom}
          </ThemedText>
          <ThemedText style={styles.studentEmail}>{item.email}</ThemedText>
          <View style={styles.tagContainer}>
            <View style={[styles.tag, { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' }]}>
              <ThemedText style={[styles.tagText, { color: Colors[colorScheme ?? 'light'].tint }]}>
                {item.filiere}
              </ThemedText>
            </View>
            <ThemedText style={styles.ageText}>{item.age} ans</ThemedText>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item)}
      >
        <IconSymbol name="trash.fill" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">📚 Étudiants</ThemedText>
        <ThemedText style={styles.subtitle}>
          {students.length} étudiant{students.length !== 1 ? 's' : ''} enregistré{students.length !== 1 ? 's' : ''}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.searchContainer}>
        <IconSymbol name="magnifyingglass" size={20} color="#888" />
        <TextInput
          style={[styles.searchInput, { color: Colors[colorScheme ?? 'light'].text }]}
          placeholder="Rechercher un étudiant..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <IconSymbol name="xmark.circle.fill" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </ThemedView>

      {isLoading ? (
        <ThemedView style={styles.emptyContainer}>
          <ThemedText>Chargement...</ThemedText>
        </ThemedView>
      ) : students.length === 0 ? (
        <ThemedView style={styles.emptyContainer}>
          <IconSymbol name="person.3.fill" size={60} color="#888" />
          <ThemedText style={styles.emptyText}>
            {searchQuery ? 'Aucun résultat trouvé' : 'Aucun étudiant enregistré'}
          </ThemedText>
          <ThemedText style={styles.emptySubtext}>
            {searchQuery
              ? 'Essayez une autre recherche'
              : 'Appuyez sur l\'onglet "Ajouter" pour créer un étudiant'}
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id!.toString()}
          renderItem={renderStudent}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.08)',
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '600',
  },
  studentEmail: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  tagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 10,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ageText: {
    fontSize: 12,
    opacity: 0.6,
  },
  deleteButton: {
    padding: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 8,
    textAlign: 'center',
  },
});
