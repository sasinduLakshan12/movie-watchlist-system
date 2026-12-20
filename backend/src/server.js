import { createApp } from './app.js'

const PORT = Number(process.env.PORT) || 5000

const { app, store } = createApp()

app.listen(PORT, () => {
  console.log(`Movie Watchlist API running on http://localhost:${PORT}`)
  console.log(`JSON data store: ${store.dataFilePath}`)
})
