const OMDB_API_KEY = '43e95efd';
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

export interface OMDbMovie {
    Title: string;
    Year: string;
    imdbID: string;
    Type: string;
    Poster: string;
}

export interface OMDbMovieDetails {
    Title: string;
    Year: string;
    Rated: string;
    Released: string;
    Runtime: string;
    Genre: string;
    Director: string;
    Writer: string;
    Actors: string;
    Plot: string;
    Language: string;
    Country: string;
    Awards: string;
    Poster: string;
    Ratings: Array<{ Source: string; Value: string }>;
    Metascore: string;
    imdbRating: string;
    imdbVotes: string;
    imdbID: string;
    Type: string;
    DVD: string;
    BoxOffice: string;
    Production: string;
    Website: string;
    Response: string;
}

export const searchMovies = async (query: string): Promise<OMDbMovie[]> => {
    try {
        const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query.toLocaleLowerCase())}`;
        console.log('Fetching URL:', url); // DEBUG

        const response = await fetch(url);
        const data = await response.json();

        console.log('API Response:', data); // DEBUG

        if (data.Response === 'True') {
            console.log('Movies found:', data.Search.length); // DEBUG
            return data.Search;
        } else {
            console.log('API Error:', data.Error); // DEBUG
            throw new Error(data.Error || 'No movies found');
        }
    } catch (error) {
        console.error('Error searching movies:', error);
        throw error;
    }
};

export const getMovieDetails = async (imdbID: string): Promise<OMDbMovieDetails> => {
    try {
        const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${imdbID}&plot=full`;
        console.log('Fetching movie details URL:', url); // DEBUG

        const response = await fetch(url);
        const data = await response.json();

        console.log('Movie details response:', data); // DEBUG

        if (data.Response === 'True') {
            return data;
        } else {
            console.log('API Error:', data.Error); // DEBUG
            throw new Error(data.Error || 'Movie not found');
        }
    } catch (error) {
        console.error('Error getting movie details:', error);
        throw error;
    }
};
/*
## **2. Prueba la API manualmente:**

Abre tu navegador y prueba estas URLs:

https://www.omdbapi.com/?apikey=43e95efd&s=batman
https://www.omdbapi.com/?apikey=43e95efd&i=tt0468569

*/