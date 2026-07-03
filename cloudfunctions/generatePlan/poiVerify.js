// 腾讯地图 POI 校验与坐标补全
// 用地点搜索 API 核验 AI 产出的景点是否真实存在，并补全真实坐标/地址/官方名。
// 环境变量：TENCENT_MAP_KEY
// 文档：https://lbs.qq.com/service/webService/webServiceGuide/search/webServiceSearch
const https = require('https')
const { URL } = require('url')

function hasKey() {
  return !!process.env.TENCENT_MAP_KEY
}

function httpGetJSON(fullUrl, timeout = 8000) {
  const url = new URL(fullUrl)
  const options = {
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: 'GET',
    timeout
  }
  return new Promise((resolve, reject) => {
    const req = https.request(options, res => {
      let data = ''
      res.on('data', c => { data += c })
      res.on('end', () => {
        try { resolve(JSON.parse(data)) }
        catch (e) { reject(new Error('POI 响应解析失败')) }
      })
    })
    req.on('error', reject)
    req.on('timeout', () => req.destroy(new Error('POI 请求超时')))
    req.end()
  })
}

// 搜索单个关键词，region 限定城市，返回第一条命中
async function searchOne(keyword, region) {
  const key = process.env.TENCENT_MAP_KEY
  const params = new URLSearchParams({
    keyword,
    boundary: region ? `region(${region},0)` : 'nearby(39.9,116.4,100000)',
    page_size: '1',
    page_index: '1',
    key
  })
  const url = 'https://apis.map.qq.com/ws/place/v1/search?' + params.toString()
  const res = await httpGetJSON(url)
  if (res.status === 0 && res.data && res.data.length) {
    const p = res.data[0]
    return {
      poiVerified: true,
      name: p.title || keyword,
      address: p.address || '',
      location: { lat: p.location.lat, lng: p.location.lng },
      category: p.category || ''
    }
  }
  return { poiVerified: false }
}

// 对整份攻略做校验补全；失败/无 key 时安全降级（标 poiVerified:false，不阻断）
async function verifyPlan(plan) {
  if (!hasKey() || !plan || !plan.dayPlans) return plan
  const region = plan.destination || ''
  // 收集所有景点，并行校验（串行会因请求过多超出云函数超时）
  const tasks = []
  for (const day of plan.dayPlans) {
    if (!day.items) continue
    for (const item of day.items) {
      tasks.push(
        searchOne(item.name, region)
          .then(hit => {
            if (hit.poiVerified) {
              item.poiVerified = true
              item.location = hit.location
              if (hit.address) item.address = hit.address
              // 官方名若明显更完整则采用
              if (hit.name && hit.name.length >= item.name.length) item.name = hit.name
            } else {
              item.poiVerified = false
            }
          })
          .catch(() => { item.poiVerified = false })
      )
    }
  }
  await Promise.all(tasks)
  return plan
}

module.exports = { hasKey, searchOne, verifyPlan }
