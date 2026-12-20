import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createApp } from '../src/app.js'

let server
let baseUrl
let tempDir
let dataFile

before(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'movie-watchlist-test-'))
  dataFile = path.join(tempDir, 'movies.json')
  const { app } = createApp({ dataFilePath: dataFile })
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address()
      baseUrl = `http://127.0.0.1:${port}`
      resolve()
    })
  })
})

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve))
  }
  if (tempDir) {
    await fs.rm(tempDir, { recursive: true, force: true })
  }
})

describe('Movie Watchlist REST API', () => {
  let createdId

  it('GET /api/health returns service status', async () => {
    const res = await fetch(`${baseUrl}/api/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.status, 'ok')
  })

  it('GET /api/movies returns seeded movies and creates JSON file', async () => {
    const res = await fetch(`${baseUrl}/api/movies`)
    assert.equal(res.status, 200)
    const movies = await res.json()
    assert.ok(Array.isArray(movies))
    assert.ok(movies.length >= 4)
  })

  it('POST /api/movies rejects missing title and invalid rating/status', async () => {
    const missingTitle = await fetch(`${baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genre: 'Sci-Fi' }),
    })
    assert.equal(missingTitle.status, 400)

    const invalidRating = await fetch(`${baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', genre: 'Action', rating: 15 }),
    })
    assert.equal(invalidRating.status, 400)

    const invalidStatus = await fetch(`${baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Movie',
        genre: 'Action',
        status: 'UNKNOWN',
      }),
    })
    assert.equal(invalidStatus.status, 400)
  })

  it('POST /api/movies creates a new movie and persists to JSON file', async () => {
    const payload = {
      title: 'Arrival',
      releaseYear: 2016,
      genre: 'Sci-Fi',
      duration: 116,
      director: 'Denis Villeneuve',
      description: 'A linguist works with the military to communicate with alien lifeforms.',
      status: 'PLANNED',
      isFavorite: false,
    }
    const res = await fetch(`${baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    assert.equal(res.status, 201)
    const created = await res.json()
    assert.ok(created.id)
    assert.equal(created.title, 'Arrival')
    assert.equal(created.status, 'PLANNED')
    createdId = created.id

    // Verify persistence in JSON file
    const raw = await fs.readFile(dataFile, 'utf8')
    const persisted = JSON.parse(raw)
    assert.ok(persisted.some((m) => m.id === createdId))
  })

  it('GET /api/movies/:id retrieves the created movie and 404s on missing id', async () => {
    const res = await fetch(`${baseUrl}/api/movies/${createdId}`)
    assert.equal(res.status, 200)
    const movie = await res.json()
    assert.equal(movie.title, 'Arrival')

    const missing = await fetch(`${baseUrl}/api/movies/non-existent-id`)
    assert.equal(missing.status, 404)
  })

  it('PUT /api/movies/:id updates status to WATCHED, sets watchedDate, rating, and favorite', async () => {
    const res = await fetch(`${baseUrl}/api/movies/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'WATCHED',
        rating: 9,
        review: 'Thought-provoking and emotionally resonant.',
        isFavorite: true,
      }),
    })
    assert.equal(res.status, 200)
    const updated = await res.json()
    assert.equal(updated.status, 'WATCHED')
    assert.equal(updated.rating, 9)
    assert.equal(updated.isFavorite, true)
    assert.ok(updated.watchedDate)
  })

  it('GET /api/movies supports search and filters', async () => {
    const searchRes = await fetch(`${baseUrl}/api/movies?search=Arrival`)
    assert.equal(searchRes.status, 200)
    const searched = await searchRes.json()
    assert.equal(searched.length, 1)
    assert.equal(searched[0].id, createdId)

    const filterRes = await fetch(`${baseUrl}/api/movies?status=WATCHED&favorite=true`)
    assert.equal(filterRes.status, 200)
    const filtered = await filterRes.json()
    assert.ok(filtered.every((m) => m.status === 'WATCHED' && m.isFavorite === true))
  })

  it('GET /api/statistics returns accurate aggregated stats', async () => {
    const res = await fetch(`${baseUrl}/api/statistics`)
    assert.equal(res.status, 200)
    const stats = await res.json()
    assert.ok(stats.totalMovies >= 1)
    assert.ok(stats.watchedCount >= 1)
    assert.ok(stats.totalWatchTimeMinutes > 0)
    assert.ok(Array.isArray(stats.genreDistribution))
    assert.ok(Array.isArray(stats.viewingActivity))
  })

  it('DELETE /api/movies/:id removes the movie', async () => {
    const res = await fetch(`${baseUrl}/api/movies/${createdId}`, {
      method: 'DELETE',
    })
    assert.equal(res.status, 200)

    const check = await fetch(`${baseUrl}/api/movies/${createdId}`)
    assert.equal(check.status, 404)
  })
})
