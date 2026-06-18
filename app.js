import express from "express"
import albumRoutes from "./routes/albumes.js"

const app = express()

app.use(express.json())

app.use(albumRoutes)

export default app
