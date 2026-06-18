import { describe, it, expect } from "vitest"
import request from "supertest"
import app from "../app.js"

describe("DiscoStore API", () => {
  describe("GET /albumes", () => {
    it("retorna 200 con un arreglo que contiene al menos un slug sembrado", async () => {
      const res = await request(app).get("/albumes")
      expect(res.status).toBe(200)
      expect(res.body).toBeInstanceOf(Array)
      expect(res.body.length).toBeGreaterThan(0)
      expect(res.body[0]).toHaveProperty("slug")
      expect(res.body.some(a => a.slug === "thriller")).toBe(true)
    })
  })

  describe("GET /album/:slug", () => {
    it("retorna 200 con el objeto del album cuando el slug existe", async () => {
      const res = await request(app).get("/album/thriller")
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty("slug", "thriller")
      expect(res.body).toHaveProperty("titulo")
      expect(res.body).toHaveProperty("artista")
    })

    it("retorna 404 cuando el slug no existe", async () => {
      const res = await request(app).get("/album/slug-inexistente")
      expect(res.status).toBe(404)
      expect(res.body).toHaveProperty("error")
    })
  })

  describe("GET /search/:text", () => {
    it("retorna 400 cuando el texto tiene menos de 3 caracteres", async () => {
      const res = await request(app).get("/search/ab")
      expect(res.status).toBe(400)
      expect(res.body).toHaveProperty("error")
    })
  })

  describe("POST /albumes", () => {
    it("retorna 201, Location y el objeto creado con cuerpo valido", async () => {
      const nuevo = {
        slug: "album-test-001",
        titulo: "Album de Prueba",
        artista: "Artista Test",
        anio: 2024,
        genero: "Rock"
      }
      const res = await request(app).post("/albumes").send(nuevo)
      expect(res.status).toBe(201)
      expect(res.headers.location).toBe(`/album/${nuevo.slug}`)
      expect(res.body).toHaveProperty("slug", nuevo.slug)
      expect(res.body).toHaveProperty("titulo", nuevo.titulo)
      expect(res.body).toHaveProperty("artista", nuevo.artista)
      expect(res.body).toHaveProperty("anio", nuevo.anio)
      expect(res.body).toHaveProperty("genero", nuevo.genero)
    })

    it("retorna 400 con cuerpo invalido", async () => {
      const res = await request(app).post("/albumes").send({ slug: "test" })
      expect(res.status).toBe(400)
      expect(res.body).toHaveProperty("error")
    })

    it("retorna 409 con slug duplicado", async () => {
      const res = await request(app).post("/albumes").send({
        slug: "thriller",
        titulo: "Thriller Again",
        artista: "Michael Jackson",
        anio: 2024
      })
      expect(res.status).toBe(409)
      expect(res.body).toHaveProperty("error", "Ya existe un album con ese slug")
    })
  })

  describe("PUT /album/:slug", () => {
    it("retorna 200 con el objeto actualizado cuando existe y es valido", async () => {
      const res = await request(app).put("/album/album-test-001").send({
        titulo: "Album Actualizado",
        anio: 2025
      })
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty("slug", "album-test-001")
      expect(res.body).toHaveProperty("titulo", "Album Actualizado")
      expect(res.body).toHaveProperty("anio", 2025)
    })

    it("retorna 404 cuando el slug no existe", async () => {
      const res = await request(app).put("/album/slug-inexistente").send({
        titulo: "Nuevo Titulo"
      })
      expect(res.status).toBe(404)
      expect(res.body).toHaveProperty("error")
    })
  })

  describe("DELETE /album/:slug", () => {
    it("retorna 204 sin cuerpo cuando el album existe", async () => {
      const res = await request(app).delete("/album/album-test-001")
      expect(res.status).toBe(204)
      expect(res.body).toEqual({})
    })

    it("retorna 404 cuando el slug no existe", async () => {
      const res = await request(app).delete("/album/slug-inexistente")
      expect(res.status).toBe(404)
      expect(res.body).toHaveProperty("error")
    })
  })
})
