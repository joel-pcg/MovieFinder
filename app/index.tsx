import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/contexts/ThemeContext';
import ThemeToggle from '@/components/ThemeToggle';
import { Movie } from '@/types/movie';
import { searchMovies } from '@/services/movieApi';

const PosterImage: React.FC<{ uri: string; style?: any }> = ({ uri, style }) => {
  const [failed, setFailed] = useState(false);
  const source = failed || !uri || uri === 'N/A'
    ? require('../assets/images/splash-icon.png')
    : { uri };
  return (
    <Image
      source={source}
      style={style}
      onError={() => setFailed(true)}
    />
  );
};

export default function HomeScreen() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [clearHover, setClearHover] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setNoResults(false);

    try {
      const results = await searchMovies(searchQuery);
      setMovies(results);

      if (results.length === 0) {
        setNoResults(true);
      }
    } catch (error) {
      setMovies([]);
      setNoResults(true);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setMovies([]);
    setSearchQuery('');
    setHasSearched(false);
    setNoResults(false);
  };

  const handleMoviePress = (movie: Movie) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    router.push({
      pathname: '/movie-detail',
      params: {
        movieData: JSON.stringify({
          id: movie.id,
          tmdbId: movie.tmdbId,
          title: movie.title,
          poster: movie.poster
        })
      }
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.statusBar} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Movie Finder</Text>
        <ThemeToggle />
      </View>

      {/* Search Section */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrapper}>
            <TextInput
              style={[
                styles.searchInput,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.border,
                  color: theme.text,
                  paddingRight: 56,
                },
              ]}
              placeholder="Buscar película..."
              placeholderTextColor={theme.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <Pressable
                style={[
                  styles.clearIconButton,
                  {
                    backgroundColor:
                      Platform.OS === 'web' && clearHover ? '#E6F0FF' : theme.cardBackground,
                    borderColor: theme.border,
                  },
                ]}
                onPress={clearResults}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onHoverIn={() => {
                  if (Platform.OS === 'web') setClearHover(true);
                }}
                onHoverOut={() => {
                  if (Platform.OS === 'web') setClearHover(false);
                }}
              >
                <Ionicons name="close" size={18} color={theme.textSecondary} />
              </Pressable>
            )}
          </View>
          <TouchableOpacity
            style={[styles.searchButton, { backgroundColor: '#4A90E2' }]}
            onPress={handleSearch}
            activeOpacity={0.8}
          >
            <Ionicons name="search" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      

      {/* Content */}
      <View style={styles.content}>
        {!hasSearched && (
          <View style={styles.emptyState}>
            <Ionicons
              name="film-outline"
              size={80}
              color={theme.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
              Busca tu película favorita{'\n'}
              Ingresa el título en el campo de búsqueda
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4A90E2" />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Buscando películas...
            </Text>
          </View>
        )}

        {!loading && hasSearched && noResults && (
          <View style={styles.emptyState}>
            <Ionicons
              name="search-outline"
              size={80}
              color={theme.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={[styles.noResultsTitle, { color: theme.text }]}>
              No se encontraron películas
            </Text>
            <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
              Intenta buscar con otro título o verifica la ortografía
            </Text>
          </View>
        )}

        {!loading && movies.length > 0 && (
          <FlatList
            data={movies}
            keyExtractor={(item) => item.id}
            numColumns={1}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.moviesList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.movieCard, { backgroundColor: theme.cardBackground }]}
                onPress={() => handleMoviePress(item)}
                activeOpacity={0.8}
              >
                <PosterImage uri={item.poster} style={styles.moviePoster} />
                <View style={styles.movieInfo}>
                  <Text style={[styles.movieTitle, { color: theme.text }]} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={[styles.movieYear, { color: theme.textSecondary }]}>
                    {item.year}
                  </Text>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={[styles.movieRating, { color: theme.text }]}>
                      {item.rating}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </SafeAreaView>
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
    paddingTop: 10,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchInputWrapper: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  searchInput: {
    width: '100%',
    height: 50,
    paddingHorizontal: 20,
    fontSize: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginRight: 12,
  },
  clearIconButton: {
    position: 'absolute',
    right: 14,
    top: 11,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButton: {
    width: 50,
    height: 50,
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 12,
    marginHorizontal: 20,
    gap: 8,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: -80,
  },
  emptyIcon: {
    opacity: 0.3,
    marginBottom: 20,
  },
  emptyMessage: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.6,
  },
  noResultsTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  moviesList: {
    paddingBottom: 20,
  },
  movieCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  moviePoster: {
    width: 60,
    height: 90,
    borderRadius: 6,
    marginRight: 16,
  },
  movieInfo: {
    flex: 1,
    gap: 4,
  },
  movieTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  movieYear: {
    fontSize: 14,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  movieRating: {
    fontSize: 14,
    fontWeight: '500',
  },
});