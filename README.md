# Movie Ranking Game - Phase 1

A web application for couples (Amy and Adam) to compare and rank movies using an ELO rating system. Built with React, TypeScript, and Tailwind CSS.

## Features

### Core Features
- **Dual User System**: Switch between Amy and Adam profiles
- **ELO Ranking System**: Each user maintains individual ELO ratings per movie
- **Comparison Mode**: Side-by-side movie comparison with automatic ELO updates
- **Manual Rating Mode**: Rate movies on a 1-10 scale per user
- **Rankings Dashboard**: View three columns of rankings (Overall, Amy's, Adam's)
- **CSV Import/Export**: Import movies from CSV (including Letterboxd export format) and export your data
- **Data Persistence**: Automatic save to localStorage
- **Sample Data**: Load sample movies to try out the app

### UI/UX Features
- **Responsive Design**: Works seamlessly on mobile and desktop
- **Modern Design**: Gradient backgrounds, smooth animations, proper spacing
- **Loading States**: Clear loading indicators during data operations
- **Error Handling**: Graceful error messages, never crashes
- **Empty States**: Helpful messages when no data exists
- **External Links**: Quick access to IMDB, Rotten Tomatoes, Wikipedia, and Letterboxd

## Tech Stack

- **Frontend**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Data Persistence**: localStorage
- **CSV Parsing**: PapaParse

## Project Structure

```
src/
├── types/              # TypeScript interfaces and types
├── core/              # Core business logic (ELO calculations, constants)
├── data/              # Data layer (DataAdapter, LocalStorage source)
├── features/          # Feature modules (comparison, rankings, ratings)
├── hooks/             # React hooks (useMovies, useExtension)
├── ui/                # Reusable UI components
├── utils/             # Utility functions (CSV, helpers, sample data)
└── App.tsx           # Main application component
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rankyourfilms
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage Guide

### Adding Movies

1. Click the "Add Movie" button
2. Fill in the movie details:
   - **Required**: Title and Year
   - **Optional**: Amy's rating, Adam's rating, external ratings (RT, IMDB), IDs for external services
3. Click "Add Movie" to save

### Comparing Movies

1. Ensure you're on the correct player profile (Amy or Adam)
2. Navigate to the "Compare" view
3. Click on the movie you prefer
4. Your ELO ratings will update automatically
5. Use "Undo Last Choice" if you make a mistake
6. Use "Skip This Pair" to see different movies

### Viewing Rankings

1. Navigate to the "Rankings" view
2. See three columns:
   - **Overall Rankings**: Combined ELO ratings
   - **Amy's Rankings**: Amy's individual ELO ratings
   - **Adam's Rankings**: Adam's individual ELO ratings
3. Filter by decade using the dropdown
4. Search for specific movies using the search bar
5. Click external links to view movie details on other sites

### Importing Movies

#### From CSV

1. Click "Import CSV"
2. Select a CSV file with the following format:
```csv
Title,Year,Amy Rating,Adam Rating,RT Critic,RT Audience,IMDB Rating,Letterboxd ID,TMDB ID,On Watchlist
The Shawshank Redemption,1994,10,9,91,98,9.3,the-shawshank-redemption,278,false
```

3. Download the template CSV for reference by clicking "Download Template"

#### From Sample Data

1. Click "Load Sample Data" (visible when you have no movies)
2. Confirm to add 15 sample movies to your collection

### Exporting Data

1. Click "Export CSV"
2. Your movies will be downloaded as a CSV file with all data including ELO ratings
3. Use this for backups or to share with others

### Resetting Data

1. Click "Reset All"
2. Confirm the action
3. All movies, comparisons, and rankings will be deleted

**Note**: Always export your data before resetting!

## ELO Rating System

The app uses the standard ELO rating system with:
- **Default ELO**: 1500 (starting rating for all movies)
- **K-Factor**: 32 (determines how much ratings change per comparison)
- **Rating Range**: 100-3000

### How It Works

When you choose a winner in a comparison:
1. The winner's ELO increases
2. The loser's ELO decreases
3. The amount of change depends on the rating difference:
   - If a low-rated movie beats a high-rated movie, it gains more points
   - If a high-rated movie beats a low-rated movie, it gains fewer points

### Overall ELO

The Overall ELO is calculated as the average of Amy's and Adam's individual ELO ratings.

## Data Management

### Local Storage

All data is stored in your browser's localStorage:
- Persists between sessions
- Survives page refreshes
- Stays on your device only

### Backup

A backup is automatically created before each save operation. If data becomes corrupted, the app will attempt to load the backup.

### Data Privacy

- No data is sent to any server
- All processing happens in your browser
- Your data never leaves your device (unless you export it)

## Future Phases

This is Phase 1 of a multi-phase architecture:

### Phase 2 (Planned)
- Browser extension for Letterboxd integration
- Automatic sync with Letterboxd watchlist
- Fetch movie details from TMDB API

### Phase 3 (Planned)
- GitHub Gist sync for data backup
- Multi-device synchronization
- Collaborative features

The architecture is designed to support these features while maintaining full functionality in Phase 1.

## Deployment

### GitHub Pages

The app is configured for automatic deployment to GitHub Pages:

1. Push to the `main` branch
2. GitHub Actions will build and deploy automatically
3. Access your app at: `https://<username>.github.io/rankyourfilms/`

### Manual Deployment

```bash
npm run deploy
```

## Development

### Adding a New Feature

1. Create types in `src/types/index.ts`
2. Add business logic in `src/core/` or `src/utils/`
3. Create UI components in `src/ui/components/`
4. Build the feature in `src/features/`
5. Integrate in `src/App.tsx`

### Code Style

- Use TypeScript for all new code
- Follow existing component patterns
- Use Tailwind CSS for styling
- Keep components small and focused
- Document complex logic with comments

## Troubleshooting

### App won't load
- Clear your browser's localStorage and refresh
- Check browser console for errors
- Try in incognito/private mode

### Import fails
- Verify CSV format matches the template
- Check for special characters in movie titles
- Ensure year values are valid numbers

### Ratings not updating
- Check if you're on the correct player profile
- Verify movies exist before comparing
- Try refreshing the page

### Build fails
- Delete `node_modules/` and `package-lock.json`
- Run `npm install` again
- Check Node.js version (18+ required)

## Contributing

This is a personal project, but suggestions and bug reports are welcome!

## License

MIT License - Feel free to use this code for your own movie ranking needs!

## Acknowledgments

- Built with [Vite](https://vitejs.dev/)
- UI components inspired by modern design systems
- ELO system based on the Arpad Elo rating system
- Sample data from popular movie databases

---

**Built with ❤️ for Amy and Adam's movie nights**
