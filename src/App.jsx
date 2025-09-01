import React, { useState, useEffect } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [showFav, setShowFav] = useState(false);


  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(favs);
  }, []);


  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  
  const fetchMovies = async (newQuery = query, newPage = page) => {
    if (!newQuery) return;
    setLoading(true);

    try {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=thewdb&s=${newQuery}&page=${newPage}`
      );
      const data = await res.json();

      if (data.Response === "True") {
        
        const detailedMovies = await Promise.all(
          data.Search.map(async (m) => {
            const resDetails = await fetch(
              `https://www.omdbapi.com/?apikey=thewdb&i=${m.imdbID}&plot=short`
            );
            return await resDetails.json();
          })
        );

        setMovies((prev) =>
          newPage === 1 ? detailedMovies : [...prev, ...detailedMovies]
        );
        setHasMore(detailedMovies.length > 0);
      } else {
        if (newPage === 1) setMovies([]);
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error fetching movies", error);
    }

    setLoading(false);
  };

  
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMovies(query, 1);
  };


  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop + 100 >=
          document.documentElement.scrollHeight &&
        !loading &&
        hasMore &&
        !showFav
      ) {
        setPage((prev) => prev + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore, showFav]);


  useEffect(() => {
    if (page > 1) {
      fetchMovies(query, page);
    }
  }, [page]);


  const toggleFavorite = (movie) => {
    const exists = favorites.find((fav) => fav.imdbID === movie.imdbID);
    if (exists) {
      setFavorites(favorites.filter((fav) => fav.imdbID !== movie.imdbID));
    } else {
      setFavorites([...favorites, movie]);
    }
  };


  const displayMovies = showFav ? favorites : movies;

  return (
    <div className="min-h-screen w-full text-white bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700">

      <nav className="w-full p-4 bg-black/30 backdrop-blur-md flex justify-between items-center">
        <h1 className="text-2xl font-bold">🎬 MovieFinder</h1>
        <button
          onClick={() => setShowFav(!showFav)}
          className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-lg font-semibold hover:scale-105 transition-transform"
        >
          ❤️ {showFav ? "All Movies" : "Favorites"} ({favorites.length})
        </button>
      </nav>


      {!showFav && (
        <div className="flex flex-col items-center mt-10 px-4">
          <form
            onSubmit={handleSearch}
            className="flex w-full max-w-xl bg-white/20 rounded-lg overflow-hidden"
          >
            <input
              type="text"
              placeholder="Search movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-grow p-3 bg-transparent outline-none text-white placeholder-white/70"
            />
            <button
              type="submit"
              className="px-5 bg-pink-500  text-white font-semibold cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}


      <div className="max-w-6xl mx-auto mt-10 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 px-4">
        {displayMovies.map((movie) => (
          <div
            key={movie.imdbID}
            className="bg-white/10 rounded-xl shadow-lg p-4 backdrop-blur-md hover:scale-105 transition-transform duration-200"
          >
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://via.placeholder.com/300x400?text=No+Image"
              }
              alt={movie.Title}
              className="w-full h-72 object-cover rounded-lg mb-3"
            />
            <h3 className="text-xl font-bold">{movie.Title}</h3>
            <p className="text-gray-300">{movie.Year}</p>
            <p className="text-sm text-gray-200 mt-2">
              {movie.Plot && movie.Plot !== "N/A"
                ? movie.Plot
                : "No plot available."}
            </p>

            <button
              onClick={() => toggleFavorite(movie)}
              className={`mt-3 px-3 py-1 rounded-lg font-semibold flex items-center justify-center gap-2 ${
                favorites.find((fav) => fav.imdbID === movie.imdbID)
                  ? "bg-yellow-500 text-black"
                  : "bg-gray-700 text-white"
              }`}
            >
              {favorites.find((fav) => fav.imdbID === movie.imdbID)
                ? "❤️ Remove Fav"
                : "🤍 Add Fav"}
            </button>
          </div>
        ))}
      </div>


      {loading && !showFav && (
        <div className="flex justify-center py-6">
          <div className="w-8 h-8 border-4 border-red-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
}
