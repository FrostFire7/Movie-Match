# MovieMatch

A modern, interactive movie matching game where friends can swipe on movies and discover what they both want to watch together!

## Features

- **Real Movie Data**: Fetches current popular movies from The Movie Database (TMDB) API
- **Interactive Swiping**: Swipe right to like, left to pass on movies
- **Room-based Multiplayer**: Create rooms with PIN codes for friends to join
- **Match Discovery**: See which movies you and your friends both liked
- **Beautiful 3D UI**: Modern, responsive design with smooth animations
- **Mobile-Friendly**: Touch gestures and responsive design for all devices

## TMDB API Integration

This application uses The Movie Database (TMDB) API to fetch real movie data including:
- Movie titles and release years
- Genres and ratings
- Movie synopses
- High-quality movie posters

### API Configuration

The app is configured with your TMDB credentials:
- **API Key**: `37d70953ca6cb6886e488637d954b5e2`
- **Bearer Token**: Configured for authentication
- **Base URL**: `https://api.themoviedb.org/3`

### Movie Data Source

Movies are fetched from the TMDB Discover endpoint with the following filters:
- Popular movies (sorted by popularity)
- Minimum vote count of 100
- Minimum vote average of 6.0
- Excludes adult content
- English language

## How to Play

1. **Start the Game**: Click "Start Game" on the home screen
2. **Create a Room**: Enter your name and create a new room
3. **Share the PIN**: Share the 4-digit PIN with your friends
4. **Join the Room**: Friends can join using the PIN
5. **Start Swiping**: Swipe right to like movies, left to pass
6. **Discover Matches**: See which movies you both liked at the end!

## Controls

- **Swipe Right**: Like a movie
- **Swipe Left**: Pass on a movie
- **Arrow Keys**: Use left/right arrow keys on desktop
- **Touch Gestures**: Swipe on mobile devices

## Technical Details

### API Endpoints Used
- `GET /discover/movie` - Fetch popular movies
- Image URLs from TMDB CDN for movie posters

### Error Handling
- Automatic fallback to mock data if API is unavailable
- Loading states with spinner animations
- User-friendly error messages

### Data Transformation
- Converts TMDB 10-point rating scale to 5-point scale
- Maps genre IDs to readable genre names
- Handles missing data gracefully

## Setup

1. Clone or download the project files
2. Open `index.html` in a web browser
3. The app will automatically fetch movies from TMDB when creating or joining a room

## Browser Compatibility

- Modern browsers with ES6+ support
- Mobile browsers with touch gesture support
- Requires internet connection for TMDB API access

## Credits

- **Movie Data**: [The Movie Database (TMDB)](https://www.themoviedb.org/)
- **Icons**: Font Awesome
- **Fonts**: Inter (Google Fonts)

## License

This project is for educational and personal use. Please respect TMDB's terms of service when using their API.
