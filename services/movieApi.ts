import { searchMovies as searchOMDb, type OMDbMovie } from './omdbApi';
import { searchMoviesMultiLanguage, getTMDBImageUrl, type TMDBMovie } from './tmdbApi';
import { Movie } from '@/types/movie';

export const searchMovies = async (query: string): Promise<Movie[]> => {
    try {
        console.log('=== Starting movie search ===');
        console.log('Query:', query);

        // 1. Intentar con TMDB primero (mejor para multiidioma)
        console.log('Trying TMDB first...');
        const tmdbResults = await searchMoviesMultiLanguage(query);

        if (tmdbResults.length > 0) {
            console.log(`✅ TMDB found ${tmdbResults.length} results`);

            const moviesMap = new Map<string, Movie>();

            tmdbResults.forEach((movie: TMDBMovie) => {
                const movieId = `tmdb_${movie.id}`;
                if (!moviesMap.has(movieId)) {
                    moviesMap.set(movieId, {
                        id: movieId,
                        tmdbId: movie.id,
                        title: movie.title,
                        year: movie.release_date ? movie.release_date.split('-')[0] : 'N/A',
                        poster: getTMDBImageUrl(movie.poster_path),
                        rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
                        imdbRating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
                        plot: movie.overview,
                    });
                }
            });

            return Array.from(moviesMap.values());
        }

        // 2. Fallback a OMDb si TMDB no encuentra nada
        console.log('⚠️ TMDB found nothing, trying OMDb...');
        const omdbResults = await searchOMDb(query);

        if (omdbResults.length > 0) {
            console.log(`✅ OMDb found ${omdbResults.length} results`);

            const moviesMap = new Map<string, Movie>();

            omdbResults.forEach((movie: OMDbMovie) => {
                if (!moviesMap.has(movie.imdbID)) {
                    moviesMap.set(movie.imdbID, {
                        id: movie.imdbID,
                        title: movie.Title,
                        year: movie.Year,
                        poster: movie.Poster !== 'N/A'
                            ? movie.Poster
                            : 'https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image',
                        rating: 'N/A',
                        imdbRating: 'N/A',
                    });
                }
            });

            return Array.from(moviesMap.values());
        }

        console.log('❌ No results from any API');
        return [];
    } catch (error) {
        console.error('Error searching movies:', error);
        throw error;
    }
};