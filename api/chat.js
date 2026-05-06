// api/chat.js — Vercel Edge Function
export const config = {
  runtime: 'edge',
}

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

const modelMap = {
  gpt_oss : 'openai/gpt-oss-120b:free',
  llama   : 'meta-llama/llama-3.3-70b-instruct:free',
  gemini  : 'google/gemini-2.0-flash-lite-preview-02-05:free',
  hunyuan : 'tencent/hy3-preview:free',
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export default async function handler(req) {
  // 1. Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Gunakan method POST.' }), {
      status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  // 2. Ambil Env Variable (Di Vercel, process.env tetap jalan)
  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
  if (!OPENROUTER_API_KEY) {
    return new Response(JSON.stringify({ error: 'API_KEY belum di-set.' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  // 3. Parse Body Request
  let body
  try {
    body = await req.json()
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  const { messages = [], role = 'tsundere', model = 'gpt_oss' } = body
  const selectedModel = modelMap[model] || modelMap.gpt_oss
  const systemPrompt  = systemPrompts[role] || systemPrompts.tsundere
  const validMessages = messages.filter(m => m && typeof m.role === 'string').slice(-20)

  try {
    // 4. Fetch ke OpenRouter
    const apiResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://grextar-ai.vercel.app", // Bebas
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
        stream: false
      })
    })

    const data = await apiResponse.json()

    if (!apiResponse.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || 'OpenRouter Error' }), {
        status: apiResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const replyText = data.choices?.[0]?.message?.content || 'Maaf, tidak ada respons.'

    // 5. Kembalikan Jawaban
    return new Response(JSON.stringify({ reply: replyText }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: 'Server Internal Error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
}