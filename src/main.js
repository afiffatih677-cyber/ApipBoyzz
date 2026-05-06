// ═══════════════════════════════════════════════════════════
// GREXTAR MINSTESION AI — main.js
// JSON Fetch API Version (Non-Streaming)
// Author: ApipBoyzz
// ═══════════════════════════════════════════════════════════

// ── STATE ──────────────────────────────────────────────────
let currentRole  = 'grextar'
let currentModel = 'hunyuan'   // ← default: HunYuan (gratis)
let conversationHistory = []
let isTyping = false

const roleAvatars = {
  grextar : '🤖',
  tsundere: '😺',
  rudi    : '💀',
  coding  : '👨‍💻',
}

const roleNames = {
  grextar : 'Grextar AI',
  tsundere: 'Tsundere Mode',
  rudi    : 'Rudi Mode',
  coding  : 'Coding Mode',
}

const modelNames = {
  chatgpt : 'ChatGPT',
  gemini  : 'Gemini',
  deepseek: 'DeepSeek',
  kimi    : 'Kimi',
  grok    : 'Grok',
  hunyuan : 'HunYuan',
}

// ── DOM REFS ────────────────────────────────────────────────
const introScreen    = document.getElementById('intro-screen')
const introVideo     = document.getElementById('intro-video')
const mainApp        = document.getElementById('main-app')
const skipIntroBtn   = document.getElementById('skip-intro')
const tapToStartBtn  = document.getElementById('tap-to-start')
const sidebar        = document.getElementById('sidebar')
const sidebarOverlay = document.getElementById('sidebar-overlay')
const sidebarClose   = document.getElementById('sidebar-close')
const menuBtn        = document.getElementById('menu-btn')
const chatContainer  = document.getElementById('chat-container')
const chatInput      = document.getElementById('chat-input')
const sendBtn        = document.getElementById('send-btn')
const newChatBtn     = document.getElementById('new-chat-btn')
const headerAvatar   = document.getElementById('header-avatar')
const headerMode     = document.getElementById('header-mode')
const headerModel    = document.getElementById('header-model')
const snaptikBtn     = document.getElementById('snaptik-btn')
const snaptikInput   = document.getElementById('snaptik-input')
const snaptikResult  = document.getElementById('snaptik-result')

// ── INTRO LOGIC ─────────────────────────────────────────────
function launchApp() {
  introScreen.classList.add('intro-exit')
  setTimeout(() => {
    introScreen.style.display = 'none'
    mainApp.style.display = 'flex'
    chatInput.focus()
  }, 800)
}

introVideo.play().catch(() => {
  tapToStartBtn.style.display = 'block'
})

introVideo.addEventListener('ended', launchApp)

tapToStartBtn.addEventListener('click', () => {
  tapToStartBtn.style.display = 'none'
  introVideo.muted = false
  introVideo.play()
})

skipIntroBtn.addEventListener('click', launchApp)

// ── SIDEBAR ─────────────────────────────────────────────────
function openSidebar()  {
  sidebar.classList.add('open')
  sidebarOverlay.classList.add('show')
}
function closeSidebar() {
  sidebar.classList.remove('open')
  sidebarOverlay.classList.remove('show')
}

menuBtn.addEventListener('click', openSidebar)
sidebarClose.addEventListener('click', closeSidebar)
sidebarOverlay.addEventListener('click', closeSidebar)

// ── ROLE SELECTOR ───────────────────────────────────────────
document.querySelectorAll('.role-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    currentRole = btn.dataset.role
    headerAvatar.textContent = roleAvatars[currentRole]
    headerMode.textContent   = roleNames[currentRole]
    if (window.innerWidth <= 768) closeSidebar()
  })
})

// ── MODEL SELECTOR ───────────────────────────────────────────
document.querySelectorAll('.model-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.model-btn').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    currentModel = btn.dataset.model
    headerModel.textContent = `${modelNames[currentModel]} · Online`
    if (window.innerWidth <= 768) closeSidebar()
  })
})

// ── NEW CHAT ─────────────────────────────────────────────────
newChatBtn.addEventListener('click', () => {
  conversationHistory = []
  isTyping = false
  setSendState(true)
  resetWelcomeScreen()
})

function resetWelcomeScreen() {
  chatContainer.innerHTML = `
    <div class="welcome-screen">
      <div class="welcome-logo">
        <img src="https://raw.githubusercontent.com/ucokmyy/UPLOAD/main/uploads/1777732827499.jpg"
             alt="Logo" onerror="this.style.display='none'" />
        <div class="welcome-pulse"></div>
      </div>
      <h1 class="welcome-title">GREXTAR MINSTESION AI</h1>
      <p class="welcome-sub">by ApipBoyzz · Pilih mode & mulai ngobrol</p>
      <div class="quick-prompts">
        <button class="quick-btn" data-prompt="Halo! Siapa kamu dan apa yang bisa kamu lakukan?">👋 Perkenalan</button>
        <button class="quick-btn" data-prompt="Buatkan saya kode Python untuk membuat REST API sederhana">💻 Coding</button>
        <button class="quick-btn" data-prompt="Ceritakan fakta menarik tentang alam semesta">✨ Fakta Unik</button>
        <button class="quick-btn" data-prompt="Apa 5 tips produktivitas yang paling efektif?">🧠 Tips</button>
      </div>
    </div>
  `
  bindQuickPrompts()
}

// ── QUICK PROMPTS ─────────────────────────────────────────────
function bindQuickPrompts() {
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      chatInput.value = btn.dataset.prompt
      chatInput.dispatchEvent(new Event('input'))
      sendMessage()
    })
  })
}
bindQuickPrompts()

// ── CHAT INPUT BEHAVIOR ───────────────────────────────────────
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
})

chatInput.addEventListener('input', () => {
  chatInput.style.height = 'auto'
  chatInput.style.height = Math.min(chatInput.scrollHeight, 160) + 'px'
})

sendBtn.addEventListener('click', sendMessage)

// ── ESCAPE HTML ───────────────────────────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// ── FORMAT MARKDOWN-LITE ──────────────────────────────────────
function formatText(text) {
  // Fenced code blocks
  text = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const escaped = escapeHtml(code.trim())
    const langLabel = lang ? `<span class="code-lang">${lang}</span>` : ''
    return `<div class="code-block">${langLabel}<pre><code>${escaped}</code></pre></div>`
  })
  // Inline code
  text = text.replace(/`([^`\n]+)`/g, (_, c) => `<code class="inline-code">${escapeHtml(c)}</code>`)
  // Bold
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  // Italic
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>')
  // Headers
  text = text.replace(/^### (.*$)/gm, '<h3 class="md-h3">$1</h3>')
  text = text.replace(/^## (.*$)/gm,  '<h2 class="md-h2">$1</h2>')
  text = text.replace(/^# (.*$)/gm,   '<h1 class="md-h1">$1</h1>')
  // Unordered list
  text = text.replace(/^\s*[-*] (.+)/gm, '<li>$1</li>')
  text = text.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
  // Numbered list
  text = text.replace(/^\d+\. (.+)/gm, '<li>$1</li>')
  // Newlines (but not inside code blocks)
  text = text.replace(/\n/g, '<br>')
  return text
}

// ── RENDER BUBBLE ─────────────────────────────────────────────
function appendMessage(role, text = '') {
  const welcome = chatContainer.querySelector('.welcome-screen')
  if (welcome) welcome.remove()

  const wrapper = document.createElement('div')
  wrapper.className = `message ${role}`

  const avatar = document.createElement('div')
  avatar.className = 'msg-avatar'
  avatar.textContent = role === 'user' ? '👤' : roleAvatars[currentRole]

  const bubble = document.createElement('div')
  bubble.className = 'msg-bubble'

  if (text) bubble.innerHTML = formatText(text)

  wrapper.appendChild(avatar)
  wrapper.appendChild(bubble)
  chatContainer.appendChild(wrapper)
  scrollToBottom()

  return bubble 
}

// ── TYPING INDICATOR ─────────────────────────────────────────
function showTypingIndicator() {
  const welcome = chatContainer.querySelector('.welcome-screen')
  if (welcome) welcome.remove()

  const el = document.createElement('div')
  el.className = 'typing-indicator'
  el.id = 'typing-indicator'
  el.innerHTML = `
    <div class="msg-avatar">${roleAvatars[currentRole]}</div>
    <div class="typing-dots"><span></span><span></span><span></span></div>
  `
  chatContainer.appendChild(el)
  scrollToBottom()
}

function hideTypingIndicator() {
  document.getElementById('typing-indicator')?.remove()
}

// ── AUTO SCROLL ───────────────────────────────────────────────
function scrollToBottom() {
  requestAnimationFrame(() => {
    chatContainer.scrollTop = chatContainer.scrollHeight
  })
}

// ── SEND STATE ────────────────────────────────────────────────
function setSendState(enabled) {
  sendBtn.style.opacity  = enabled ? '1' : '0.4'
  sendBtn.style.cursor   = enabled ? 'pointer' : 'not-allowed'
  chatInput.disabled     = !enabled
  if (enabled) chatInput.focus()
}

// ── SEND MESSAGE (JSON API) ──────────────────────────────
async function sendMessage() {
  const text = chatInput.value.trim()
  if (!text || isTyping) return

  chatInput.value = ''
  chatInput.style.height = 'auto'
  isTyping = true
  setSendState(false)

  // Munculkan pesan user
  appendMessage('user', text)
  conversationHistory.push({ role: 'user', content: text })
  
  // Tampilkan animasi AI sedang mengetik
  showTypingIndicator()

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: conversationHistory,
        role: currentRole,
        model: 'gpt_oss',
      }),
    })

    hideTypingIndicator()

    const data = await response.json()

    // Jika API mengembalikan error
    if (!response.ok) {
      appendMessage('ai', `⚠️ **Error:** ${data.error || 'Terjadi kesalahan dari server'}`)
      isTyping = false
      setSendState(true)
      return
    }

    // Ekstrak jawaban JSON non-streaming dari backend
    const replyText = data.reply || 'Maaf, tidak ada respons.'

    // Tampilkan pesan AI yang utuh ke UI
    const aiBubble = appendMessage('ai')
    aiBubble.innerHTML = formatText(replyText)
    
    // Simpan ke history
    conversationHistory.push({ role: 'assistant', content: replyText })

  } catch (error) {
    hideTypingIndicator()
    appendMessage('ai', `⚠️ **Koneksi gagal terhubung ke server.**\n\n${error.message}\n\nPastikan OPENROUTER_API_KEY sudah terpasang.`)
  }

  isTyping = false
  setSendState(true)
  scrollToBottom()
}

// ── SNAPTIK SIMULATOR ─────────────────────────────────────────
snaptikBtn.addEventListener('click', () => {
  const url = snaptikInput.value.trim()
  if (!url) { snaptikInput.focus(); return }

  snaptikResult.style.display = 'block'
  snaptikResult.innerHTML = `<div style="color:#a78bfa;text-align:center">⏳ Memproses link...</div>`

  setTimeout(() => {
    const isValidTikTok = url.includes('tiktok.com') || url.includes('vm.tiktok') || url.includes('vt.tiktok')
    if (!isValidTikTok) {
      snaptikResult.innerHTML = `<div style="color:#f87171">❌ Link tidak valid. Gunakan link TikTok.</div>`
      return
    }
    snaptikResult.innerHTML = `
      <div style="color:#22c55e;font-weight:600;margin-bottom:6px">✅ Video Siap!</div>
      <div style="font-size:0.73rem;color:#8892b0;margin-bottom:8px">No Watermark · HD Quality</div>
      <a href="#" onclick="return false"
         style="display:block;text-align:center;padding:8px 12px;background:linear-gradient(135deg,#6C63FF,#00D4FF);
                border-radius:8px;color:#fff;text-decoration:none;font-size:0.8rem;font-weight:600;margin-bottom:6px">
        ⬇ Download Video (No WM)
      </a>
      <a href="#" onclick="return false"
         style="display:block;text-align:center;padding:7px 12px;background:rgba(255,255,255,0.06);
                border:1px solid rgba(255,255,255,0.1);border-radius:8px;color:#a78bfa;text-decoration:none;font-size:0.78rem">
        🎵 Download Audio MP3
      </a>
      <div style="font-size:0.65rem;color:#546280;margin-top:8px;text-align:center">
        Demo UI · Integrasi RapidAPI TikTok diperlukan untuk fungsi nyata
      </div>
    `
    snaptikInput.value = ''
  }, 1800)
})

// ── CSS INJECT ─────────────────────────────────
const style = document.createElement('style')
style.textContent = `
.code-block { position:relative; margin:10px 0; border-radius:10px; overflow:hidden; background:rgba(0,0,0,0.5); border:1px solid rgba(255,255,255,0.08); }
.code-block pre { padding:14px 16px; overflow-x:auto; margin:0; }
.code-block pre code { font-family:'JetBrains Mono',monospace; font-size:0.79rem; color:#e2e8f0; line-height:1.6; }
.code-lang { display:inline-block; padding:3px 10px; background:rgba(108,99,255,0.3); color:#a78bfa; font-size:0.68rem; font-family:'JetBrains Mono',monospace; border-bottom-right-radius:6px; }
.inline-code { background:rgba(108,99,255,0.18); color:#93c5fd; padding:2px 7px; border-radius:5px; font-family:'JetBrains Mono',monospace; font-size:0.83em; }
.md-h1,.md-h2,.md-h3 { font-family:'Syne',sans-serif; font-weight:700; margin:12px 0 6px; }
.md-h1 { font-size:1.2rem; color:#e0e7ff; }
.md-h2 { font-size:1.05rem; color:#c7d2fe; }
.md-h3 { font-size:0.95rem; color:#a5b4fc; }
.msg-bubble ul { padding-left:18px; margin:6px 0; }
.msg-bubble li { margin:3px 0; line-height:1.6; }
.msg-bubble strong { color:#e2e8f0; font-weight:600; }
.msg-bubble em { color:#94a3b8; font-style:italic; }
`
document.head.appendChild(style)