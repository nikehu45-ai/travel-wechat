const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const https = require('https')
const { URL } = require('url')

function httpGetJSON(fullUrl, timeout = 8000) {
  const url = new URL(fullUrl)
  return new Promise((resolve, reject) => {
    const req = https.request(
      { hostname: url.hostname, path: url.pathname + url.search, method: 'GET', timeout },
      res => {
        let data = ''
        res.on('data', c => { data += c })
        res.on('end', () => {
          try { resolve(JSON.parse(data)) } catch (e) { reject(new Error('解析失败')) }
        })
      }
    )
    req.on('error', reject)
    req.on('timeout', () => req.destroy(new Error('请求超时')))
    req.end()
  })
}

// 无 key 时的降级：返回空列表并提示，前端仍可手动输入
exports.main = async (event) => {
  const keyword = (event.keyword || '').trim()
  const region = (event.region || '').trim()
  if (!keyword) return { success: true, data: [] }

  const key = process.env.TENCENT_MAP_KEY
  if (!key) {
    return { success: true, data: [], noKey: true }
  }

  const params = new URLSearchParams({
    keyword,
    boundary: region ? `region(${region},0)` : 'nearby(39.9,116.4,1000000)',
    page_size: '15',
    page_index: '1',
    key
  })
  const url = 'https://apis.map.qq.com/ws/place/v1/search?' + params.toString()

  try {
    const res = await httpGetJSON(url)
    if (res.status !== 0) {
      return { success: false, error: res.message || '地图服务错误' }
    }
    const list = (res.data || []).map(p => ({
      name: p.title,
      address: p.address || '',
      category: p.category || '景点',
      location: { lat: p.location.lat, lng: p.location.lng },
      poiVerified: true
    }))
    return { success: true, data: list }
  } catch (e) {
    return { success: false, error: e.message }
  }
}
