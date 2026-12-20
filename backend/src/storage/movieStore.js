import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DEFAULT_DATA_FILE = path.resolve(__dirname, '../../data/movies.json')

const SEED_MOVIES = [
  {
    id: 'mov-interstellar-2014',
    title: 'Interstellar',
    releaseYear: 2014,
    genre: 'Sci-Fi',
    duration: 169,
    director: 'Christopher Nolan',
    posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    description:
      'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    status: 'WATCHED',
    rating: 9,
    review: 'Breathtaking visuals, emotional score by Hans Zimmer, and a deeply moving sci-fi story.',
    isFavorite: true,
    addedDate: '2026-10-12',
    watchedDate: '2026-10-15',
  },
  {
    id: 'mov-inception-2010',
    title: 'Inception',
    releaseYear: 2010,
    genre: 'Thriller',
    duration: 148,
    director: 'Christopher Nolan',
    posterUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    description:
      'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.',
    status: 'WATCHED',
    rating: 9,
    review: 'Smart, tightly paced heist inside layered dreams with an unforgettable ending.',
    isFavorite: true,
    addedDate: '2026-10-18',
    watchedDate: '2026-10-20',
  },
  {
    id: 'mov-dark-knight-2008',
    title: 'The Dark Knight',
    releaseYear: 2008,
    genre: 'Action',
    duration: 152,
    director: 'Christopher Nolan',
    posterUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    description:
      'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
    status: 'WATCHED',
    rating: 10,
    review: 'The gold standard for superhero cinema. Heath Ledger\'s performance is iconic.',
    isFavorite: true,
    addedDate: '2026-11-02',
    watchedDate: '2026-11-03',
  },
  {
    id: 'mov-avatar-2009',
    title: 'Avatar',
    releaseYear: 2009,
    genre: 'Sci-Fi',
    duration: 162,
    director: 'James Cameron',
    posterUrl: 'https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg',
    description:
      'A paraplegic Marine dispatched to the moon Pandora on a unique mission becomes torn between following his orders and protecting the world he feels is his home.',
    status: 'WATCHED',
    rating: 8,
    review: 'Incredible world-building on Pandora with groundbreaking visual effects.',
    isFavorite: false,
    addedDate: '2026-11-10',
    watchedDate: '2026-11-12',
  },
  {
    id: 'mov-dune-part-two-2024',
    title: 'Dune: Part Two',
    releaseYear: 2024,
    genre: 'Sci-Fi',
    duration: 166,
    director: 'Denis Villeneuve',
    posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    description:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    status: 'WATCHING',
    rating: null,
    review: '',
    isFavorite: false,
    addedDate: '2026-12-01',
    watchedDate: null,
  },
  {
    id: 'mov-spirited-away-2001',
    title: 'Spirited Away',
    releaseYear: 2001,
    genre: 'Animation',
    duration: 125,
    director: 'Hayao Miyazaki',
    posterUrl: 'https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg',
    description:
      'During her family\'s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.',
    status: 'PLANNED',
    rating: null,
    review: '',
    isFavorite: false,
    addedDate: '2026-12-08',
    watchedDate: null,
  },
  {
    id: 'mov-parasite-2019',
    title: 'Parasite',
    releaseYear: 2019,
    genre: 'Drama',
    duration: 132,
    director: 'Bong Joon-ho',
    posterUrl: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
    description:
      'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    status: 'WATCHED',
    rating: 9,
    review: 'Razor-sharp social satire with brilliant pacing and unforgettable twists.',
    isFavorite: true,
    addedDate: '2026-12-10',
    watchedDate: '2026-12-11',
  },
  {
    id: 'mov-spiderverse-2018',
    title: 'Spider-Man: Into the Spider-Verse',
    releaseYear: 2018,
    genre: 'Animation',
    duration: 117,
    director: 'Bob Persichetti',
    posterUrl: 'https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg',
    description:
      'Teen Miles Morales becomes the Spider-Man of his universe and must join with five spider-powered individuals from other dimensions.',
    status: 'PLANNED',
    rating: null,
    review: '',
    isFavorite: false,
    addedDate: '2026-12-15',
    watchedDate: null,
  },
]

/**
 * File-backed JSON movie repository with serialized atomic writes.
 */
export function createMovieStore(dataFilePath = DEFAULT_DATA_FILE) {
  let writeQueue = Promise.resolve()

  async function ensureFileExists() {
    await fs.mkdir(path.dirname(dataFilePath), { recursive: true })
    try {
      await fs.access(dataFilePath)
    } catch {
      await writeAtomic(SEED_MOVIES)
    }
  }

  async function writeAtomic(movies) {
    const dir = path.dirname(dataFilePath)
    await fs.mkdir(dir, { recursive: true })
    const tempPath = path.join(
      dir,
      `.movies-${process.pid}-${crypto.randomUUID()}.tmp`
    )
    const payload = JSON.stringify(movies, null, 2)
    await fs.writeFile(tempPath, payload, 'utf8')
    await fs.rename(tempPath, dataFilePath)
  }

  function enqueueWrite(task) {
    const next = writeQueue.then(task, task)
    writeQueue = next.catch(() => {})
    return next
  }

  async function readAll() {
    await ensureFileExists()
    const raw = await fs.readFile(dataFilePath, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  }

  async function findById(id) {
    const movies = await readAll()
    return movies.find((movie) => String(movie.id) === String(id)) || null
  }

  async function create(movieData) {
    return enqueueWrite(async () => {
      const movies = await readAll()
      const newMovie = {
        id: `mov-${crypto.randomUUID().slice(0, 8)}`,
        ...movieData,
      }
      movies.unshift(newMovie)
      await writeAtomic(movies)
      return newMovie
    })
  }

  async function update(id, updates) {
    return enqueueWrite(async () => {
      const movies = await readAll()
      const index = movies.findIndex((movie) => String(movie.id) === String(id))
      if (index === -1) {
        return null
      }
      const updated = {
        ...movies[index],
        ...updates,
        id: movies[index].id,
      }
      movies[index] = updated
      await writeAtomic(movies)
      return updated
    })
  }

  async function remove(id) {
    return enqueueWrite(async () => {
      const movies = await readAll()
      const index = movies.findIndex((movie) => String(movie.id) === String(id))
      if (index === -1) {
        return null
      }
      const [removed] = movies.splice(index, 1)
      await writeAtomic(movies)
      return removed
    })
  }

  return {
    dataFilePath,
    readAll,
    findById,
    create,
    update,
    remove,
  }
}

export { SEED_MOVIES }
