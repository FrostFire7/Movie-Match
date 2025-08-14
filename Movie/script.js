// TMDB API Configuration
const TMDB_API_KEY = '37d70953ca6cb6886e488637d954b5e2';
const TMDB_BEARER_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzN2Q3MDk1M2NhNmNiNjg4NmU0ODg2MzdkOTU0YjVlMiIsIm5iZiI6MTc1NTA4MzUwNC42NTY5OTk4LCJzdWIiOiI2ODljNzJmMGE0YWFkZWY2YzY4ZGI4MWIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.gbM-SLSpgDt5KgGPzJSCg9deyN6A3cAKmmaZ19jbPJk';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// App state
let currentScreen = 'home-screen';
let currentRoom = null;
let currentMovieIndex = 0;
let likedMovies = [];
let matches = [];
let roomPin = null;
let realMovies = []; // Will store fetched movies from TMDB

// Debug logging
function debugLog(message, data = null) {
    console.log(`[MovieMatch] ${message}`, data || '');
}

// Fetch movies from TMDB API
async function fetchMoviesFromTMDB() {
    debugLog('Fetching movies from TMDB...');
    
    try {
        const url = `${TMDB_BASE_URL}/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc&vote_count.gte=100&vote_average.gte=6`;
        debugLog('API URL:', url);
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${TMDB_BEARER_TOKEN}`,
                'accept': 'application/json'
            }
        });

        debugLog('API Response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        debugLog('API Response data received:', data);
        
        if (!data.results || data.results.length === 0) {
            throw new Error('No movies found in API response');
        }
        
        // Transform TMDB data to our format
        const movies = data.results.slice(0, 20).map(movie => ({
            id: movie.id,
            title: movie.title || 'Unknown Title',
            year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown',
            genre: movie.genre_ids && movie.genre_ids.length > 0 ? getGenreName(movie.genre_ids[0]) : 'Unknown',
            rating: movie.vote_average ? (movie.vote_average / 2).toFixed(1) : 'N/A', // Convert 10-point scale to 5-point
            synopsis: movie.overview && movie.overview.length > 0 ? movie.overview : 'No synopsis available.',
            poster: movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : null
        })).filter(movie => movie.title !== 'Unknown Title' && movie.year !== 'Unknown'); // Filter out invalid movies

        debugLog('Transformed movies:', movies);

        if (movies.length === 0) {
            throw new Error('No valid movies found after filtering');
        }

        debugLog(`Successfully fetched ${movies.length} movies from TMDB`);
        return movies;
    } catch (error) {
        console.error('Error fetching movies from TMDB:', error);
        debugLog('Falling back to mock data due to API error');
        // Fallback to mock data if API fails
        return getMockMovies();
    }
}

// Get genre name from genre ID
function getGenreName(genreId) {
    const genres = {
        28: 'Action',
        12: 'Adventure',
        16: 'Animation',
        35: 'Comedy',
        80: 'Crime',
        99: 'Documentary',
        18: 'Drama',
        10751: 'Family',
        14: 'Fantasy',
        36: 'History',
        27: 'Horror',
        10402: 'Music',
        9648: 'Mystery',
        10749: 'Romance',
        878: 'Science Fiction',
        10770: 'TV Movie',
        53: 'Thriller',
        10752: 'War',
        37: 'Western'
    };
    return genres[genreId] || 'Unknown';
}

// Fallback mock data
function getMockMovies() {
    return [
        {
            id: 1,
            title: "The Shawshank Redemption",
            year: 1994,
            genre: "Drama",
            rating: 9.3,
            synopsis: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
            poster: "https://via.placeholder.com/300x450/4a5568/ffffff?text=Shawshank"
        },
        {
            id: 2,
            title: "Sonic the Hedgehog",
            year: 2024,
            genre: "Action, Science Fiction, Comedy, Family",
            rating: 7.7,
            synopsis: "Sonic, Knuckles, and Tails reunite against a powerful new adversary, Shadow, a mysterious villain with powers unlike anything they've faced before.",
            poster: "https://via.placeholder.com/300x450/4299e1/ffffff?text=Sonic"
        },
        {
            id: 3,
            title: "Spider-Man: No Way Home",
            year: 2021,
            genre: "Action, Adventure, Fantasy",
            rating: 8.2,
            synopsis: "Spider-Man seeks help from Doctor Strange to forget his revealed identity.",
            poster: "https://via.placeholder.com/300x450/ff6b6b/ffffff?text=Spider-Man"
        },
        {
            id: 4,
            title: "Inception",
            year: 2010,
            genre: "Action, Adventure, Sci-Fi",
            rating: 8.8,
            synopsis: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
            poster: "https://via.placeholder.com/300x450/9f7aea/ffffff?text=Inception"
        },
        {
            id: 5,
            title: "The Dark Knight",
            year: 2008,
            genre: "Action, Crime, Drama",
            rating: 9.0,
            synopsis: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
            poster: "https://via.placeholder.com/300x450/2d3748/ffffff?text=Dark+Knight"
        },
        {
            id: 6,
            title: "Pulp Fiction",
            year: 1994,
            genre: "Crime, Drama",
            rating: 8.9,
            synopsis: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
            poster: "https://via.placeholder.com/300x450/ed8936/ffffff?text=Pulp+Fiction"
        },
        {
            id: 7,
            title: "The Matrix",
            year: 1999,
            genre: "Action, Sci-Fi",
            rating: 8.7,
            synopsis: "A computer programmer discovers that reality as he knows it is a simulation created by machines, and joins a rebellion to break free.",
            poster: "https://via.placeholder.com/300x450/38a169/ffffff?text=Matrix"
        },
        {
            id: 8,
            title: "Forrest Gump",
            year: 1994,
            genre: "Drama, Romance",
            rating: 8.8,
            synopsis: "The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
            poster: "https://via.placeholder.com/300x450/e53e3e/ffffff?text=Forrest+Gump"
        },
        {
            id: 9,
            title: "The Lord of the Rings: The Fellowship of the Ring",
            year: 2001,
            genre: "Action, Adventure, Drama",
            rating: 8.8,
            synopsis: "A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.",
            poster: "https://via.placeholder.com/300x450/805ad5/ffffff?text=LOTR"
        },
        {
            id: 10,
            title: "Interstellar",
            year: 2014,
            genre: "Adventure, Drama, Sci-Fi",
            rating: 8.6,
            synopsis: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
            poster: "https://via.placeholder.com/300x450/3182ce/ffffff?text=Interstellar"
        }
    ];
}

// Screen navigation
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show target screen
    document.getElementById(screenId).classList.add('active');
    currentScreen = screenId;
    
    // Update UI based on screen
    if (screenId === 'swiping-screen') {
        loadCurrentMovie();
        updateProgress();
    }
}

// Generate random 4-digit PIN
function generateRoomPin() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

// Create room functionality
async function createRoom() {
    debugLog('Creating room...');
    
    const nameInput = document.getElementById('create-name');
    const name = nameInput ? nameInput.value.trim() : '';
    
    if (!name) {
        debugLog('No name provided');
        alert('Please enter your name');
        return;
    }
    
    debugLog('Creating room for user:', name);
    
    // Show loading state
    const createButton = document.getElementById('create-room-btn');
    if (!createButton) {
        debugLog('Create button not found!');
        alert('Error: Create button not found. Please refresh the page.');
        return;
    }
    
    const originalText = createButton.innerHTML;
    createButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading Movies...';
    createButton.disabled = true;
    
    try {
        debugLog('Fetching movies from TMDB...');
        // Fetch real movies from TMDB with fallback
        realMovies = await safeFetchMovies();
        
        if (!realMovies || realMovies.length === 0) {
            throw new Error('No movies available');
        }
        
        debugLog(`Loaded ${realMovies.length} movies`);
        
        // Generate room PIN
        roomPin = generateRoomPin();
        currentRoom = {
            pin: roomPin,
            creator: name,
            players: [name],
            movies: [...realMovies].sort(() => Math.random() - 0.5) // Shuffle movies
        };
        
        debugLog('Room created:', currentRoom);
        
        // Update PIN display
        const pinElement = document.getElementById('room-pin');
        if (pinElement) {
            pinElement.textContent = roomPin;
        }
        
        // Show room created screen
        showScreen('room-created');
        debugLog('Room created successfully');
    } catch (error) {
        console.error('Error creating room:', error);
        debugLog('Error creating room:', error.message);
        alert(`Failed to load movies: ${error.message}. Please try again.`);
    } finally {
        // Restore button state
        if (createButton) {
            createButton.innerHTML = originalText;
            createButton.disabled = false;
        }
    }
}

// Join room functionality
async function joinRoom() {
    debugLog('Joining room...');
    
    const nameInput = document.getElementById('join-name');
    const pinInput = document.getElementById('room-pin-input');
    
    const name = nameInput ? nameInput.value.trim() : '';
    const pin = pinInput ? pinInput.value.trim() : '';
    
    if (!name) {
        debugLog('No name provided');
        alert('Please enter your name');
        return;
    }
    
    if (!pin || pin.length !== 4) {
        debugLog('Invalid PIN provided:', pin);
        alert('Please enter a valid 4-digit PIN');
        return;
    }
    
    debugLog('Joining room with PIN:', pin, 'for user:', name);
    
    // Show loading state
    const joinButton = document.getElementById('join-room-btn');
    if (!joinButton) {
        debugLog('Join button not found!');
        alert('Error: Join button not found. Please refresh the page.');
        return;
    }
    
    const originalText = joinButton.innerHTML;
    joinButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading Movies...';
    joinButton.disabled = true;
    
    try {
        debugLog('Fetching movies from TMDB...');
        // Fetch real movies from TMDB with fallback
        realMovies = await safeFetchMovies();
        
        if (!realMovies || realMovies.length === 0) {
            throw new Error('No movies available');
        }
        
        debugLog(`Loaded ${realMovies.length} movies`);
        
        // For demo purposes, accept any 4-digit PIN
        currentRoom = {
            pin: pin,
            players: [name],
            movies: [...realMovies].sort(() => Math.random() - 0.5) // Shuffle movies
        };
        
        debugLog('Room joined:', currentRoom);
        
        // Update room info
        const roomElement = document.getElementById('current-room');
        if (roomElement) {
            roomElement.textContent = `Room ${pin}`;
        }
        
        // Start swiping
        startSwiping();
        debugLog('Successfully joined room and started swiping');
    } catch (error) {
        console.error('Error joining room:', error);
        debugLog('Error joining room:', error.message);
        alert(`Failed to load movies: ${error.message}. Please try again.`);
    } finally {
        // Restore button state
        if (joinButton) {
            joinButton.innerHTML = originalText;
            joinButton.disabled = false;
        }
    }
}

// Start swiping functionality
function startSwiping() {
    currentMovieIndex = 0;
    likedMovies = [];
    matches = [];
    
    showScreen('swiping-screen');
    loadCurrentMovie();
    updateProgress();
}

// Load current movie
function loadCurrentMovie() {
    if (currentMovieIndex >= currentRoom.movies.length) {
        showMatches();
        return;
    }
    
    const movie = currentRoom.movies[currentMovieIndex];
    
    document.getElementById('movie-title').textContent = movie.title;
    document.getElementById('movie-year-genre').textContent = `${movie.year} • ${movie.genre}`;
    document.getElementById('movie-rating').textContent = movie.rating;
    document.getElementById('movie-synopsis').textContent = movie.synopsis;
    
    // Update movie poster
    const posterElement = document.querySelector('.movie-poster');
    if (movie.poster && movie.poster !== 'null') {
        posterElement.innerHTML = `<img src="${movie.poster}" alt="${movie.title}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 12px;">`;
    } else {
        posterElement.innerHTML = '<i class="fas fa-film poster-icon"></i>';
    }
    
    // Update progress
    document.getElementById('movie-progress').textContent = `${currentMovieIndex + 1} of ${currentRoom.movies.length}`;
}

// Update progress bar
function updateProgress() {
    const progress = ((currentMovieIndex + 1) / currentRoom.movies.length) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
}

// Swipe right (like)
function swipeRight() {
    const movie = currentRoom.movies[currentMovieIndex];
    likedMovies.push(movie);
    
    // Simulate match (50% chance for demo)
    if (Math.random() > 0.5) {
        matches.push(movie);
        updateMatchesCount();
    }
    
    swipeCard('right');
}

// Swipe left (dislike)
function swipeLeft() {
    swipeCard('left');
}

// Swipe card animation
function swipeCard(direction) {
    const card = document.getElementById('current-movie-card');
    card.classList.add(`swipe-${direction}`);
    
    // Add 3D effect during swipe
    if (direction === 'right') {
        card.style.transform = 'translateZ(50px) rotateY(15deg) scale(1.1)';
    } else {
        card.style.transform = 'translateZ(50px) rotateY(-15deg) scale(1.1)';
    }
    
    setTimeout(() => {
        card.classList.remove(`swipe-${direction}`);
        card.style.transform = '';
        currentMovieIndex++;
        
        if (currentMovieIndex >= currentRoom.movies.length) {
            showMatches();
        } else {
            loadCurrentMovie();
            updateProgress();
        }
    }, 500);
}

// Update matches count
function updateMatchesCount() {
    document.getElementById('matches-number').textContent = matches.length;
}

// Show matches screen
function showMatches() {
    const matchesList = document.getElementById('matches-list');
    matchesList.innerHTML = '';
    
    if (matches.length === 0) {
        matchesList.innerHTML = '<p style="text-align: center; color: #718096;">No matches found. Try again!</p>';
    } else {
        matches.forEach((movie, index) => {
            const matchItem = document.createElement('div');
            matchItem.className = 'match-item';
            matchItem.style.setProperty('--item-index', index);
            
            const posterHtml = movie.poster && movie.poster !== 'null' 
                ? `<img src="${movie.poster}" alt="${movie.title}" style="width: 60px; height: 90px; object-fit: cover; border-radius: 8px; margin-right: 12px;">`
                : `<div style="width: 60px; height: 90px; background: #4a5568; border-radius: 8px; display: flex; align-items: center; justify-content: center; margin-right: 12px;"><i class="fas fa-film" style="color: #718096;"></i></div>`;
            
            matchItem.innerHTML = `
                <div style="display: flex; align-items: center;">
                    ${posterHtml}
                    <div>
                        <div class="match-title">${movie.title}</div>
                        <div class="match-details">${movie.year} • ${movie.genre} • ⭐ ${movie.rating}</div>
                    </div>
                </div>
            `;
            matchesList.appendChild(matchItem);
        });
    }
    
    showScreen('matches-screen');
}

// Touch/swipe functionality for mobile
let startX = 0;
let startY = 0;
let isDragging = false;

// Add touch event listeners
document.addEventListener('DOMContentLoaded', function() {
    const movieCard = document.getElementById('current-movie-card');
    
    if (movieCard) {
        // Touch events
        movieCard.addEventListener('touchstart', handleTouchStart);
        movieCard.addEventListener('touchmove', handleTouchMove);
        movieCard.addEventListener('touchend', handleTouchEnd);
        
        // Mouse events for desktop
        movieCard.addEventListener('mousedown', handleMouseDown);
        movieCard.addEventListener('mousemove', handleMouseMove);
        movieCard.addEventListener('mouseup', handleMouseUp);
        movieCard.addEventListener('mouseleave', handleMouseUp);
    }
    
    // PIN input formatting
    const pinInput = document.getElementById('room-pin-input');
    if (pinInput) {
        pinInput.addEventListener('input', function(e) {
            // Only allow numbers
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
    }
});

function handleTouchStart(e) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    isDragging = true;
}

function handleTouchMove(e) {
    if (!isDragging) return;
    
    e.preventDefault();
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    
    const diffX = currentX - startX;
    const diffY = currentY - startY;
    
    // Only handle horizontal swipes
    if (Math.abs(diffX) > Math.abs(diffY)) {
        const card = document.getElementById('current-movie-card');
        const rotation = diffX * 0.15;
        const scale = 1 + Math.abs(diffX) * 0.001;
        const translateZ = Math.abs(diffX) * 0.5;
        
        card.style.transform = `
            translateX(${diffX}px) 
            translateZ(${translateZ}px) 
            rotateY(${rotation}deg) 
            scale(${scale})
        `;
    }
}

function handleTouchEnd(e) {
    if (!isDragging) return;
    
    const endX = e.changedTouches[0].clientX;
    const diffX = endX - startX;
    
    const card = document.getElementById('current-movie-card');
    card.style.transform = '';
    
    if (Math.abs(diffX) > 100) {
        if (diffX > 0) {
            swipeRight();
        } else {
            swipeLeft();
        }
    }
    
    isDragging = false;
}

function handleMouseDown(e) {
    startX = e.clientX;
    startY = e.clientY;
    isDragging = true;
}

function handleMouseMove(e) {
    if (!isDragging) return;
    
    const currentX = e.clientX;
    const currentY = e.clientY;
    
    const diffX = currentX - startX;
    const diffY = currentY - startY;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
        const card = document.getElementById('current-movie-card');
        const rotation = diffX * 0.15;
        const scale = 1 + Math.abs(diffX) * 0.001;
        const translateZ = Math.abs(diffX) * 0.5;
        
        card.style.transform = `
            translateX(${diffX}px) 
            translateZ(${translateZ}px) 
            rotateY(${rotation}deg) 
            scale(${scale})
        `;
    }
}

function handleMouseUp(e) {
    if (!isDragging) return;
    
    const endX = e.clientX;
    const diffX = endX - startX;
    
    const card = document.getElementById('current-movie-card');
    card.style.transform = '';
    
    if (Math.abs(diffX) > 100) {
        if (diffX > 0) {
            swipeRight();
        } else {
            swipeLeft();
        }
    }
    
    isDragging = false;
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (currentScreen === 'swiping-screen') {
        if (e.key === 'ArrowLeft') {
            swipeLeft();
        } else if (e.key === 'ArrowRight') {
            swipeRight();
        }
    }
});

// Test function to verify app functionality
function testAppFunctionality() {
    debugLog('Testing app functionality...');
    
    // Test DOM elements
    const elements = [
        'create-name',
        'create-room-btn',
        'join-name',
        'join-room-btn',
        'room-pin-input',
        'current-movie-card',
        'movie-title',
        'movie-year-genre',
        'movie-rating',
        'movie-synopsis'
    ];
    
    const missingElements = elements.filter(id => !document.getElementById(id));
    
    if (missingElements.length > 0) {
        debugLog('Missing DOM elements:', missingElements);
        return false;
    }
    
    debugLog('All DOM elements found');
    return true;
}

// Simple fallback mechanism
function initializeWithMockData() {
    debugLog('Initializing with mock data...');
    realMovies = getMockMovies();
    return realMovies;
}

// Enhanced error handling for API failures
async function safeFetchMovies() {
    try {
        const movies = await fetchMoviesFromTMDB();
        if (movies && movies.length > 0) {
            return movies;
        } else {
            throw new Error('No movies returned from API');
        }
    } catch (error) {
        debugLog('API failed, using mock data:', error.message);
        return initializeWithMockData();
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    debugLog('App initializing...');
    
    // Test functionality
    if (!testAppFunctionality()) {
        debugLog('App functionality test failed');
        alert('App initialization failed. Please refresh the page.');
        return;
    }
    
    // Set initial screen
    showScreen('home-screen');
    debugLog('Initial screen set to home-screen');
    
    // Add 3D interactivity to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Add 3D click effect
            this.style.transform = 'translateZ(-10px) scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
        
        // Add hover 3D effect
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateZ(20px) scale(1.02)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
    
    // Add 3D parallax effect to movie cards
    const movieCard = document.getElementById('current-movie-card');
    if (movieCard) {
        document.addEventListener('mousemove', function(e) {
            const card = document.getElementById('current-movie-card');
            if (card && currentScreen === 'swiping-screen') {
                const rect = card.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                const mouseX = e.clientX - centerX;
                const mouseY = e.clientY - centerY;
                
                const rotateX = (mouseY / (rect.height / 2)) * -5;
                const rotateY = (mouseX / (rect.width / 2)) * 5;
                
                card.style.transform = `
                    rotateX(${rotateX}deg) 
                    rotateY(${rotateY}deg) 
                    translateZ(10px)
                `;
            }
        });
    }
    
    // Add floating particles effect
    createFloatingParticles();
    
    debugLog('App initialization complete');
});

// Create floating particles for 3D effect
function createFloatingParticles() {
    const particleContainer = document.createElement('div');
    particleContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
        overflow: hidden;
    `;
    document.body.appendChild(particleContainer);
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            animation: floatParticle ${5 + Math.random() * 10}s linear infinite;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
        `;
        particleContainer.appendChild(particle);
    }
}

// Add CSS for floating particles
const style = document.createElement('style');
style.textContent = `
    @keyframes floatParticle {
        0% {
            transform: translateY(100vh) translateZ(0px) rotateX(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100px) translateZ(200px) rotateX(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
