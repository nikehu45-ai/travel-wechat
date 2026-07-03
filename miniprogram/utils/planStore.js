// 统一数据层：屏蔽"演示模式(本地) vs 真实模式(云函数)"的差异，页面只调这里。
// 演示模式(config.demoMode=true)：生成走本地样例，保存/列表/删除走 wx.storage。
// 真实模式：走云函数；若云函数调用失败，生成会兜底本地样例，避免白屏。
const config = require('../config.js')
const cloudUtil = require('./cloud.js')
const { buildDemoPlan } = require('./demoData.js')

const STORAGE_KEY = 'demo_plans'

function isDemo() {
  return !!config.demoMode
}

// ---- 本地存储（演示模式）----
function localList() {
  return wx.getStorageSync(STORAGE_KEY) || []
}
function localSave(plan) {
  const list = localList()
  const now = Date.now()
  if (plan._id) {
    const idx = list.findIndex(p => p._id === plan._id)
    plan.updatedAt = now
    if (idx >= 0) list[idx] = plan
    else list.unshift(plan)
  } else {
    plan._id = 'local_' + now + '_' + Math.floor(now % 100000)
    plan.createdAt = now
    plan.updatedAt = now
    list.unshift(plan)
  }
  wx.setStorageSync(STORAGE_KEY, list)
  return plan._id
}
function localDetail(id) {
  return localList().find(p => p._id === id) || null
}
function localRemove(id) {
  wx.setStorageSync(STORAGE_KEY, localList().filter(p => p._id !== id))
}

// ---- 对外统一 API ----

// 生成攻略：{destination, days, budget, companions, interests} -> plan
function generate(params) {
  if (isDemo()) {
    // 本地即时生成，加一点延迟让"生成中"动画有意义
    return new Promise(resolve => {
      setTimeout(() => resolve(buildDemoPlan(params)), 900)
    })
  }
  return cloudUtil.call('generatePlan', params)
    .then(res => res.data)
    .catch(() => {
      // 真实模式云函数失败：兜底本地样例，保证不白屏
      wx.showToast({ title: '云端不可用，已用示例攻略', icon: 'none' })
      return buildDemoPlan(params)
    })
}

// 保存攻略 -> 返回 _id
function save(plan) {
  if (isDemo()) {
    return Promise.resolve({ _id: localSave(plan) })
  }
  return cloudUtil.call('planCRUD', { action: 'save', plan }, { loading: true, loadingText: '保存中' })
    .then(res => res.data)
}

// 列表
function list() {
  if (isDemo()) {
    return Promise.resolve(localList())
  }
  return cloudUtil.call('planCRUD', { action: 'list' }).then(res => res.data || [])
}

// 详情
function detail(id) {
  if (isDemo()) {
    const p = localDetail(id)
    return p ? Promise.resolve(p) : Promise.reject(new Error('攻略不存在'))
  }
  return cloudUtil.call('planCRUD', { action: 'detail', _id: id }, { loading: true, loadingText: '加载中' })
    .then(res => res.data)
}

// 删除
function remove(id) {
  if (isDemo()) {
    localRemove(id)
    return Promise.resolve()
  }
  return cloudUtil.call('planCRUD', { action: 'remove', _id: id }, { loading: true, loadingText: '删除中' })
}

module.exports = { isDemo, generate, save, list, detail, remove }
