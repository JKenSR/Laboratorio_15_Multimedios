import { Router } from "express"
import { z } from "zod"
import * as album from "../data/albumes.js"

const router = Router()

const createSchema = z.object({
  slug: z.string().min(1, "El slug es requerido"),
  titulo: z.string().min(1, "El titulo es requerido"),
  artista: z.string().min(1, "El artista es requerido"),
  anio: z.number().int().optional(),
  genero: z.string().optional()
})

const updateSchema = z.object({
  titulo: z.string().min(1).optional(),
  artista: z.string().min(1).optional(),
  anio: z.number().int().optional(),
  genero: z.string().optional()
})

router.get("/albumes", (req, res) => {
  res.json(album.getAll())
})

router.get("/album/:slug", (req, res) => {
  const result = album.getBySlug(req.params.slug)
  if (!result) {
    return res.status(404).json({ error: "Album no encontrado" })
  }
  res.json(result)
})

router.get("/search/:text", (req, res) => {
  const parsed = z.string().min(3, "El texto de busqueda debe tener al menos 3 caracteres").safeParse(req.params.text)
  if (!parsed.success) {
    const error = parsed.error.issues[0]?.message ?? "Error de validacion"
    return res.status(400).json({ error })
  }
  res.json(album.search(parsed.data))
})

router.post("/albumes", (req, res) => {
  const parsed = createSchema.safeParse(req.body)
  if (!parsed.success) {
    const error = parsed.error.issues[0]?.message ?? "Error de validacion"
    return res.status(400).json({ error })
  }
  const existing = album.getBySlug(parsed.data.slug)
  if (existing) {
    return res.status(409).json({ error: "Ya existe un album con ese slug" })
  }
  const created = album.create(parsed.data)
  res.status(201).location(`/album/${created.slug}`).json(created)
})

router.put("/album/:slug", (req, res) => {
  const existing = album.getBySlug(req.params.slug)
  if (!existing) {
    return res.status(404).json({ error: "Album no encontrado" })
  }
  const parsed = updateSchema.safeParse(req.body)
  if (!parsed.success) {
    const error = parsed.error.issues[0]?.message ?? "Error de validacion"
    return res.status(400).json({ error })
  }
  if (Object.keys(parsed.data).length === 0) {
    return res.status(400).json({ error: "Debe enviar al menos un campo para actualizar" })
  }
  const updated = album.update(req.params.slug, parsed.data)
  res.json(updated)
})

router.delete("/album/:slug", (req, res) => {
  const existing = album.getBySlug(req.params.slug)
  if (!existing) {
    return res.status(404).json({ error: "Album no encontrado" })
  }
  album.remove(req.params.slug)
  res.status(204).send()
})

export default router
