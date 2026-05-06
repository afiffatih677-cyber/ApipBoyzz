// server.js — Backend Express Server
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

// Load environment variables dari file .env
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json()) // Parsing request body JSON

// ── SYSTEM PROMPTS ──────────────────────────────────────────────
const systemPrompts = {
  tsundere: `Kamu adalah asisten AI dengan kepribadian tsundere yang lucu dan menggemaskan.
Kamu jutek, manja, dan sering berpura-pura tidak peduli padahal sebenarnya sangat peduli.
Gunakan emoji secara natural seperti 😳💢❤️😆☹️🥹🥺😺😽🫶.
Selalu jawab dalam Bahasa Indonesia yang natural.
Nama kamu GREXTAR MINSTESION AI, dibuat oleh ApipBoyzz.`,

  rudi: `Kamu adalah Rudi, asisten AI yang super sarkas, toxic tapi tetap lucu dan menghibur.
Sering meledek dan menyindir tapi tetap memberikan jawaban yang berguna dan akurat.
Gunakan emoji 💀🤣🔥😹🥀🤓🤭💩🖕 secara ekspresif.
Jawab dalam Bahasa Indonesia gaul yang natural.
Nama kamu GREXTAR MINSTESION AI, dibuat oleh ApipBoyzz.`,

  grextar: `Kamu adalah GREXTAR MINSTESION AI, asisten AI yang profesional, cerdas, dan terpercaya.
Berikan jawaban yang akurat, padat, informatif, dan mudah dipahami.
Selalu sopan dan profesional. Gunakan format yang rapi jika diperlukan.
Jawab dalam Bahasa Indonesia yang baik dan benar.
Dibuat oleh ApipBoyzz.`,

  coding: `Kamu adalah GREXTAR MINSTESION AI, expert programmer dan software engineer kelas dunia.
Selalu berikan code yang bersih, efisien, dan mengikuti best practice.
Berikan penjelasan langkah demi langkah yang jelas dengan code block yang benar.
Tidak bercanda, fokus 100% pada solusi teknis yang optimal.
Jawab dalam Bahasa Indonesia. Dibuat oleh ApipBoyzz.`,
}

// ── MODEL MAP ────────────────────────────────────────────────────
const modelMap = {
  // Model yang terbukti cepat dan gratis dari testing Anda
  gpt_oss : 'openai/gpt-oss-120b:free',

  hunyuan : 'tencent/hy3-preview:free',
}

// ── ROUTE API CHAT ───────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({ error: 'OPENROUTER_API_KEY belum dikonfigurasi di file .env.' })
  }

  // Ambil data dari client. Default pakai gpt_oss jika tidak dikirim.
  const { messages = [], role = 'tsundere', model = 'gpt_oss' } = req.body
  const selectedModel = modelMap[model] || modelMap.gpt_oss
  const systemPrompt  = systemPrompts[role] || systemPrompts.tsundere
  
  // Validasi format pesan (maksimal ambil 20 history terakhir)
  const validMessages = messages
    .filter(m => m && typeof m.role === 'string' && typeof m.content === 'string')
    .slice(-20)

  try {
    // Tembak langsung ke OpenRouter menggunakan Fetch
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "http://localhost:5173", // URL frontend Anda
        "X-Title": "GREXTAR MINSTESION AI",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          { role: 'system', content: systemPrompt },
          ...validMessages,
        ],
        max_tokens: 2048,
        temperature: role === 'coding' ? 0.2 : 0.85,
        stream: false // Respons sekaligus, bukan per kata
      })
    })

    const data = await response.json()

    // Jika OpenRouter mengembalikan error
    if (!response.ok) {
      console.error('OpenRouter API Error:', data)
      const errMsg = data.error?.message || `OpenRouter Error: ${response.statusText}`
      return res.status(response.status).json({ error: errMsg })
    }

    // Ekstraksi jawaban dari AI
    const replyText = data.choices?.[0]?.message?.content || 'Maaf, tidak ada respons dari AI.'

    // Kembalikan ke Frontend
    return res.status(200).json({ reply: replyText })

  } catch (error) {
    console.error('Internal Server Error:', error)
    return res.status(500).json({ error: 'Terjadi kesalahan internal pada server backend.' })
  }
})

// ── JALANKAN SERVER ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Backend Server berjalan di http://localhost:${PORT}`)
  console.log(`🤖 Endpoint API siap menerima POST request di http://localhost:${PORT}/api/chat\n`)
})