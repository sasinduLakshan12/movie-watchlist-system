export const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED']

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/**
 * Validates and normalizes movie payloads for POST (create) and PUT (update).
 * Returns { errors: string[], data: object }.
 */
export function validateMoviePayload(payload, { isUpdate = false, existing = null } = {}) {
  const errors = []
  const body = payload && typeof payload === 'object' ? payload : {}
  const data = {}

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty string.')
    } else if (body.title.trim().length > 200) {
      errors.push('Title must be 200 characters or fewer.')
    } else {
      data.title = body.title.trim()
    }
  }

  if (!isUpdate || body.genre !== undefined) {
    if (typeof body.genre !== 'string' || body.genre.trim().length === 0) {
      errors.push('Genre is required and must be a non-empty string.')
    } else {
      data.genre = body.genre.trim()
    }
  }

  const maxYear = new Date().getFullYear() + 5
  if (body.releaseYear !== undefined && body.releaseYear !== null && body.releaseYear !== '') {
    const year = Number(body.releaseYear)
    if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
      errors.push(`Release year must be an integer between 1888 and ${maxYear}.`)
    } else {
      data.releaseYear = year
    }
  } else if (!isUpdate) {
    data.releaseYear = new Date().getFullYear()
  }

  if (body.duration !== undefined) {
    if (body.duration === null || body.duration === '') {
      data.duration = null
    } else {
      const duration = Number(body.duration)
      if (!Number.isInteger(duration) || duration <= 0 || duration > 1500) {
        errors.push('Duration must be a positive integer (minutes).')
      } else {
        data.duration = duration
      }
    }
  } else if (!isUpdate) {
    data.duration = null
  }

  for (const field of ['director', 'posterUrl', 'description', 'review']) {
    if (body[field] !== undefined) {
      if (body[field] === null) {
        data[field] = ''
      } else if (typeof body[field] !== 'string') {
        errors.push(`${field} must be a string.`)
      } else {
        data[field] = body[field].trim()
      }
    } else if (!isUpdate) {
      data[field] = ''
    }
  }

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !VALID_STATUSES.includes(body.status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`)
    } else {
      data.status = body.status
    }
  } else if (!isUpdate) {
    data.status = 'PLANNED'
  }

  if (body.rating !== undefined) {
    if (body.rating === null || body.rating === '') {
      data.rating = null
    } else {
      const rating = Number(body.rating)
      if (Number.isNaN(rating) || rating < 1 || rating > 10) {
        errors.push('Rating must be a number between 1 and 10.')
      } else {
        data.rating = Math.round(rating * 10) / 10
      }
    }
  } else if (!isUpdate) {
    data.rating = null
  }

  if (body.isFavorite !== undefined) {
    if (typeof body.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean.')
    } else {
      data.isFavorite = body.isFavorite
    }
  } else if (!isUpdate) {
    data.isFavorite = false
  }

  if (body.addedDate !== undefined) {
    if (!isValidIsoDate(body.addedDate)) {
      errors.push('addedDate must be a valid YYYY-MM-DD date.')
    } else {
      data.addedDate = body.addedDate
    }
  } else if (!isUpdate) {
    data.addedDate = todayIsoDate()
  }

  const effectiveStatus = data.status ?? existing?.status ?? 'PLANNED'
  if (body.watchedDate !== undefined) {
    if (body.watchedDate === null || body.watchedDate === '') {
      data.watchedDate = null
    } else if (!isValidIsoDate(body.watchedDate)) {
      errors.push('watchedDate must be a valid YYYY-MM-DD date.')
    } else {
      data.watchedDate = body.watchedDate
    }
  } else if (!isUpdate) {
    data.watchedDate = effectiveStatus === 'WATCHED' ? todayIsoDate() : null
  } else if (data.status === 'WATCHED' && !existing?.watchedDate) {
    data.watchedDate = todayIsoDate()
  } else if (data.status && data.status !== 'WATCHED' && body.watchedDate === undefined) {
    data.watchedDate = null
  }

  return { errors, data }
}
