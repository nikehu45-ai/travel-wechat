// 格式化 & 通用小工具
function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const p = n => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// 统计一份攻略里的景点总数
function countItems(plan) {
  if (!plan || !plan.dayPlans) return 0
  return plan.dayPlans.reduce((sum, d) => sum + (d.items ? d.items.length : 0), 0)
}

// 生成一个客户端临时 id（编辑时给新 item 用）
let seed = 0
function tempId() {
  seed += 1
  return 'tmp_' + seed + '_' + (Date.now ? Date.now() : seed)
}

// 深拷贝（攻略对象都是纯 JSON，可安全用）
function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

module.exports = { formatDate, countItems, tempId, clone }
