const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const llm = require('./llm.js')
const { buildSystemPrompt, buildUserPrompt } = require('./prompt.js')
const { verifyPlan } = require('./poiVerify.js')
const { makeChengduPlan } = require('./mock.js')

// 归一化并校验模型返回的攻略结构，补默认字段
function normalizePlan(raw, input) {
  const plan = raw && typeof raw === 'object' ? raw : {}
  plan.destination = plan.destination || input.destination
  plan.days = input.days
  plan.budget = input.budget
  plan.companions = input.companions
  plan.interests = input.interests || []
  plan.title = plan.title || `${input.destination}${input.days}日游`
  plan.summary = plan.summary || ''
  if (!Array.isArray(plan.dayPlans)) plan.dayPlans = []
  plan.dayPlans.forEach((d, i) => {
    d.day = i + 1
    d.theme = d.theme || `第${i + 1}天`
    if (!Array.isArray(d.items)) d.items = []
    d.items.forEach(it => {
      it.name = it.name || '未命名地点'
      it.category = it.category || '景点'
      it.address = it.address || ''
      it.recommendTime = it.recommendTime || ''
      it.reason = it.reason || ''
      it.pros = Array.isArray(it.pros) ? it.pros : []
      it.cons = Array.isArray(it.cons) ? it.cons : []
      it.tips = it.tips || ''
      if (typeof it.poiVerified !== 'boolean') it.poiVerified = false
      if (!it.location) it.location = null
    })
  })
  return plan
}

exports.main = async (event) => {
  const input = {
    destination: (event.destination || '').trim(),
    days: Math.max(1, Math.min(parseInt(event.days, 10) || 3, 10)),
    budget: event.budget || '中等',
    companions: event.companions || '不限',
    interests: Array.isArray(event.interests) ? event.interests : []
  }

  if (!input.destination) {
    return { success: false, error: '请填写目的地' }
  }

  let plan
  let source = 'mock'

  if (llm.isConfigured()) {
    try {
      const content = await llm.chat([
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: buildUserPrompt(input) }
      ], { temperature: 0.7, jsonMode: true })
      const raw = llm.extractJSON(content)
      plan = normalizePlan(raw, input)
      source = 'ai'
    } catch (e) {
      console.error('LLM 生成失败，降级到 mock：', e.message)
      // mock 保持成都样例的完整一致性（含真实坐标），summary 已说明是示例
      plan = makeChengduPlan(input)
      plan._llmError = e.message
      source = 'mock'
    }
  } else {
    // 未配置大模型：mock 兑底（成都真实景点样例）
    plan = makeChengduPlan(input)
    source = 'mock'
  }

  plan.source = source

  // POI 校验补全真实坐标（有 key 才生效，否则原样返回）
  try {
    plan = await verifyPlan(plan)
  } catch (e) {
    console.error('POI 校验异常（忽略）：', e.message)
  }

  return { success: true, data: plan, source }
}
