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

// 腾讯地图返回的 polyline 是压缩坐标，需还原
function decodePolyline(coors) {
  const out = []
  const arr = coors.slice()
  for (let i = 2; i < arr.length; i++) {
    arr[i] = arr[i - 2] + arr[i] / 1000000
  }
  for (let i = 0; i < arr.length; i += 2) {
    out.push({ latitude: arr[i], longitude: arr[i + 1] })
  }
  return out
}

// 相邻两点间步行/驾车路线；无 key 或失败时前端会退回直线连线
// event.points: [{lat, lng}, ...]  event.mode: 'driving' | 'walking'
exports.main = async (event) => {
  const points = Array.isArray(event.points) ? event.points.filter(p => p && p.lat && p.lng) : []
  const mode = event.mode === 'walking' ? 'walking' : 'driving'
  const key = process.env.TENCENT_MAP_KEY

  if (points.length < 2) return { success: true, data: { polyline: [] } }
  if (!key) return { success: true, data: { polyline: [] }, noKey: true }

  try {
    let full = []
    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i], to = points[i + 1]
      const params = new URLSearchParams({
        from: `${from.lat},${from.lng}`,
        to: `${to.lat},${to.lng}`,
        key
      })
      const url = `https://apis.map.qq.com/ws/direction/v1/${mode}?` + params.toString()
      const res = await httpGetJSON(url)
      if (res.status === 0 && res.result && res.result.routes && res.result.routes[0]) {
        full = full.concat(decodePolyline(res.result.routes[0].polyline))
      } else {
        // 该段失败，用直线两端点兜底
        full.push({ latitude: from.lat, longitude: from.lng })
        full.push({ latitude: to.lat, longitude: to.lng })
      }
    }
    return { success: true, data: { polyline: full } }
  } catch (e) {
    return { success: false, error: e.message }
  }
}
