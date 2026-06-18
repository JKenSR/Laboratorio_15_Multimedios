import { DatabaseSync } from "node:sqlite"

const db = new DatabaseSync("data/albumes.db")

db.exec(`
  CREATE TABLE IF NOT EXISTS albumes (
    slug TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    artista TEXT NOT NULL,
    anio INTEGER,
    genero TEXT
  )
`)

const count = db.prepare("SELECT COUNT(*) as count FROM albumes").get()
if (count.count === 0) {
  const seedData = [
    { slug: "thriller", titulo: "Thriller", artista: "Michael Jackson", anio: 1982, genero: "Pop" },
    { slug: "dark-side-of-the-moon", titulo: "The Dark Side of the Moon", artista: "Pink Floyd", anio: 1973, genero: "Rock" },
    { slug: "back-in-black", titulo: "Back in Black", artista: "AC/DC", anio: 1980, genero: "Rock" }
  ]
  const insert = db.prepare("INSERT INTO albumes (slug, titulo, artista, anio, genero) VALUES (?, ?, ?, ?, ?)")
  for (const a of seedData) {
    insert.run(a.slug, a.titulo, a.artista, a.anio, a.genero)
  }
}

export function getAll () {
  return db.prepare("SELECT slug FROM albumes ORDER BY slug").all()
}

export function getBySlug (slug) {
  return db.prepare("SELECT * FROM albumes WHERE slug = ?").get(slug)
}

export function search (text) {
  const pattern = `%${text}%`
  return db.prepare("SELECT * FROM albumes WHERE titulo LIKE ? OR artista LIKE ?").all(pattern, pattern)
}

export function create ({ slug, titulo, artista, anio, genero }) {
  db.prepare("INSERT INTO albumes (slug, titulo, artista, anio, genero) VALUES (?, ?, ?, ?, ?)").run(
    slug, titulo, artista, anio ?? null, genero ?? null
  )
  return getBySlug(slug)
}

export function update (slug, data) {
  const fields = []
  const values = []
  if (data.titulo !== undefined) { fields.push("titulo = ?"); values.push(data.titulo) }
  if (data.artista !== undefined) { fields.push("artista = ?"); values.push(data.artista) }
  if (data.anio !== undefined) { fields.push("anio = ?"); values.push(data.anio) }
  if (data.genero !== undefined) { fields.push("genero = ?"); values.push(data.genero) }
  if (fields.length === 0) return getBySlug(slug)
  values.push(slug)
  db.prepare(`UPDATE albumes SET ${fields.join(", ")} WHERE slug = ?`).run(...values)
  return getBySlug(slug)
}

export function remove (slug) {
  db.prepare("DELETE FROM albumes WHERE slug = ?").run(slug)
}
