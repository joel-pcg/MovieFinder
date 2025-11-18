import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { getMovieDetailsTMDB, getTMDBImageUrl } from '@/services/tmdbApi';
import { getMovieDetails as getOMDbDetails } from '@/services/omdbApi';
import type { MovieDetails } from '@/types/movie';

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
      resizeMode="cover"
    />
  );
};

export default function MovieDetailScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMovieDetails();
  }, []);

  const loadMovieDetails = async () => {
    try {
      const movieDataString = params.movieData as string;

      if (!movieDataString) {
        throw new Error('No se proporcionaron datos de película');
      }

      const movieData = JSON.parse(movieDataString);
      console.log('Movie data:', movieData);

      // Si es de TMDB, usar TMDB API
      if (movieData.tmdbId) {
        const tmdbDetails = await getMovieDetailsTMDB(movieData.tmdbId);

        if (tmdbDetails) {
          const director = tmdbDetails.credits.crew.find(c => c.job === 'Director');
          const writers = tmdbDetails.credits.crew
            .filter(c => c.job === 'Writer' || c.job === 'Screenplay')
            .slice(0, 3)
            .map(c => c.name)
            .join(', ');
          const cast = tmdbDetails.credits.cast
            .slice(0, 5)
            .map(c => c.name)
            .join(', ');

          const unifiedDetails: MovieDetails = {
            Title: tmdbDetails.title,
            Year: tmdbDetails.release_date?.split('-')[0] || 'N/A',
            Rated: 'N/A',
            Released: tmdbDetails.release_date || 'N/A',
            Runtime: tmdbDetails.runtime ? `${tmdbDetails.runtime} min` : 'N/A',
            Genre: tmdbDetails.genres.map(g => g.name).join(', '),
            Director: director?.name || 'N/A',
            Writer: writers || 'N/A',
            Actors: cast || 'N/A',
            Plot: tmdbDetails.overview || 'Sin sinopsis disponible',
            Language: tmdbDetails.spoken_languages.map(l => l.name).join(', ') || 'N/A',
            Country: tmdbDetails.production_countries.map(c => c.name).join(', ') || 'N/A',
            Awards: 'N/A',
            Poster: getTMDBImageUrl(tmdbDetails.poster_path),
            Ratings: [
              {
                Source: 'TMDB',
                Value: `${tmdbDetails.vote_average.toFixed(1)}/10`
              }
            ],
            Metascore: 'N/A',
            imdbRating: tmdbDetails.vote_average.toFixed(1),
            imdbVotes: tmdbDetails.vote_count.toLocaleString(),
            imdbID: tmdbDetails.imdb_id || 'N/A',
            Type: 'movie',
          };

          setMovie(unifiedDetails);
        }
      } else {
        // Si es de OMDb, usar OMDb API
        const omdbDetails = await getOMDbDetails(movieData.id);
        setMovie(omdbDetails);
      }

      setError(null);
    } catch (err) {
      console.error('Error loading movie details:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar style={theme.statusBar} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Cargando detalles...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !movie) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar style={theme.statusBar} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.textSecondary} />
          <Text style={[styles.errorText, { color: theme.text }]}>
            {error || 'No se pudo cargar la película'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadMovieDetails}
          >
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.statusBar} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
          {movie.Title}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Poster */}
        <PosterImage uri={movie.Poster} style={styles.poster} />

        {/* Content */}
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>{movie.Title}</Text>

          <View style={styles.infoRow}>
            <Text style={[styles.year, { color: theme.textSecondary }]}>{movie.Year}</Text>
            <Text style={[styles.separator, { color: theme.textSecondary }]}>•</Text>
            <Text style={[styles.runtime, { color: theme.textSecondary }]}>{movie.Runtime}</Text>
            {movie.Rated && movie.Rated !== 'N/A' && (
              <>
                <Text style={[styles.separator, { color: theme.textSecondary }]}>•</Text>
                <Text style={[styles.rated, { color: theme.textSecondary }]}>{movie.Rated}</Text>
              </>
            )}
          </View>

          {/* Rating */}
          {movie.imdbRating && movie.imdbRating !== 'N/A' && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={24} color="#FFD700" />
              <Text style={[styles.rating, { color: theme.text }]}>
                {movie.imdbRating}/10
              </Text>
              {movie.imdbVotes && movie.imdbVotes !== 'N/A' && (
                <Text style={[styles.votes, { color: theme.textSecondary }]}>
                  ({movie.imdbVotes} votos)
                </Text>
              )}
            </View>
          )}

          {/* Genre */}
          {movie.Genre && movie.Genre !== 'N/A' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Género</Text>
              <Text style={[styles.sectionText, { color: theme.textSecondary }]}>
                {movie.Genre}
              </Text>
            </View>
          )}

          {/* Plot */}
          {movie.Plot && movie.Plot !== 'N/A' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Sinopsis</Text>
              <Text style={[styles.sectionText, { color: theme.textSecondary }]}>
                {movie.Plot}
              </Text>
            </View>
          )}

          {/* Director */}
          {movie.Director && movie.Director !== 'N/A' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Director</Text>
              <Text style={[styles.sectionText, { color: theme.textSecondary }]}>
                {movie.Director}
              </Text>
            </View>
          )}

          {/* Writers */}
          {movie.Writer && movie.Writer !== 'N/A' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Guionista(s)</Text>
              <Text style={[styles.sectionText, { color: theme.textSecondary }]}>
                {movie.Writer}
              </Text>
            </View>
          )}

          {/* Cast */}
          {movie.Actors && movie.Actors !== 'N/A' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Reparto</Text>
              <Text style={[styles.sectionText, { color: theme.textSecondary }]}>
                {movie.Actors}
              </Text>
            </View>
          )}

          {/* Awards */}
          {movie.Awards && movie.Awards !== 'N/A' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Premios</Text>
              <Text style={[styles.sectionText, { color: theme.textSecondary }]}>
                {movie.Awards}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 16,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  poster: {
    width: '100%',
    height: 500,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  year: {
    fontSize: 16,
  },
  separator: {
    marginHorizontal: 8,
  },
  runtime: {
    fontSize: 16,
  },
  rated: {
    fontSize: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  rating: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  votes: {
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
  },
});