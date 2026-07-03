// OpenAI 兼容大模型客户端
// 通过环境变量配置，兼容 DeepSeek / 通义千问 / 混元 / Moonshot / OpenAI 等 chat/completions 接口。
// 环境变量：
//   LLM_BASE_URL  例: https://api.deepseek.com/v1  (不含 /chat/completions)
//   LLM_API_KEY   平台密钥
//   LLM_MODEL     例: deepseek-chat / qwen-plus / gpt-4o-mini
const https = require('https')
const { URL } = require('url')

function isConfigured() {
  return !!(process.env.LLM_BASE_URL && process.env.LLM_API_KEY && process.env.LLM_MODEL)
}

// 调用 chat/completions，返回助手文本内容
function chat(messages, { temperature = 0.7, jsonMode = true, timeout = 55000 } = {}) {
  const base = (process.env.LLM_BASE_URL || '').replace(/\/+$/, '')
  const url = new URL(base + '/chat/completions')

  const payload = {
    model: process.env.LLM_MODEL,
    messages,
    temperature,
    stream: false
  }
  // 尽量走 JSON 模式；部分平台不支持时会忽略，代码侧仍有兜底解析
  if (jsonMode) {
    payload.response_format = { type: 'json_object' }
  }
  const body = JSON.stringify(payload)

  const options = {
    hostname: url.hostname,
    port: url.port || 443,
    path: url.pathname + url.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + process.env.LLM_API_KEY,
      'Content-Length': Buffer.byteLength(body)
    },
    timeout
  }

  return new Promise((resolve, reject) => {
    const req = https.request(options, res => {
      let data = ''
      res.on('data', chunk => { data += chunk })
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`LLM HTTP ${res.statusCode}: ${data.slice(0, 300)}`))
        }
        try {
          const json = JSON.parse(data)
          const content = json.choices && json.choices[0] &&
            json.choices[0].message && json.choices[0].message.content
          if (!content) return reject(new Error('LLM 返回内容为空'))
          resolve(content)
        } catch (e) {
          reject(new Error('LLM 响应解析失败: ' + e.message))
        }
      })
    })
    req.on('error', reject)
    req.on('timeout', () => { req.destroy(new Error('LLM 请求超时')) })
    req.write(body)
    req.end()
  })
}

// 从模型返回文本中稳健地抽取 JSON 对象
function extractJSON(text) {
  if (!text) throw new Error('空响应')
  // 去掉可能的 markdown 代码块围栏
  let s = text.trim()
  s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  // 直接尝试
  try { return JSON.parse(s) } catch (e) {}
  // 截取第一个 { 到最后一个 }
  const start = s.indexOf('{')
  const end = s.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) {
    const sub = s.slice(start, end + 1)
    return JSON.parse(sub)
  }
  throw new Error('无法从模型响应中解析出 JSON')
}

module.exports = { isConfigured, chat, extractJSON }
