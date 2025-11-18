const TMDB_API_KEY = 'b9ca25e1c8524aa96bc247c3c854fe8b'; // Reemplaza con tu API key
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

export interface TMDBMovie {
    id: number;
    title: string;
    original_title: string;
    release_date: string;
    poster_path: string;
    backdrop_path: string;
    overview: string;
    vote_average: number;
    vote_count: number;
    original_language: string;
}

export interface TMDBMovieDetails extends TMDBMovie {
    genres: Array<{ id: number; name: string }>;
    runtime: number;
    budget: number;
    revenue: number;
    tagline: string;
    production_companies: Array<{ id: number; name: string }>;
    production_countries: Array<{ iso_3166_1: string; name: string }>;
    spoken_languages: Array<{ iso_639_1: string; name: string }>;
    imdb_id: string;
    credits: {
        cast: Array<{
            id: number;
            name: string;
            character: string;
            profile_path: string;
        }>;
        crew: Array<{
            id: number;
            name: string;
            job: string;
        }>;
    };
}

// Buscar películas en un idioma específico
export const searchMoviesTMDB = async (
    query: string,
    language: string = 'es-ES'
): Promise<TMDBMovie[]> => {
    try {
        const url = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=${language}&include_adult=false`;
        console.log('TMDB Search URL:', url);

        const response = await fetch(url);
        const data = await response.json();

        console.log('TMDB Response:', data);

        if (data.results) {
            return data.results;
        }
        return [];
    } catch (error) {
        console.error('Error searching TMDB:', error);
        return [];
    }
};

// Obtener detalles completos de una película
export const getMovieDetailsTMDB = async (
    movieId: number,
    language: string = 'es-ES'
): Promise<TMDBMovieDetails | null> => {
    try {
        const url = `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=${language}&append_to_response=credits`;
        console.log('TMDB Details URL:', url);

        const response = await fetch(url);
        const data = await response.json();

        console.log('TMDB Details Response:', data);

        return data;
    } catch (error) {
        console.error('Error getting TMDB details:', error);
        return null;
    }
};

// Obtener URL completa de imagen
export const getTMDBImageUrl = (path: string | null): string => {
    if (!path) return 'https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image';
    return `${TMDB_IMAGE_BASE}${path}`;
};

// Búsqueda multi-idioma (busca en español e inglés)
export const searchMoviesMultiLanguage = async (query: string): Promise<TMDBMovie[]> => {
    try {
        // Buscar en español primero
        console.log('Searching in Spanish...');
        const spanishResults = await searchMoviesTMDB(query, 'es-ES');

        if (spanishResults.length > 0) {
            console.log(`Found ${spanishResults.length} results in Spanish`);
            return spanishResults;
        }

        // Si no encuentra nada, buscar en inglés
        console.log('No Spanish results, searching in English...');
        const englishResults = await searchMoviesTMDB(query, 'en-US');
        console.log(`Found ${englishResults.length} results in English`);

        return englishResults;
    } catch (error) {
        console.error('Error in multi-language search:', error);
        return [];
    }
};