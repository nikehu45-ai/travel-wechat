const cloudUtil = require('../../utils/cloud.js')

Component({
  properties: {
    // 当天景点列表 [{name, location:{lat,lng}}]
    items: { type: Array, value: [] },
    height: { type: String, value: '380rpx' },
    // 是否请求真实路线（否则直线连线）
    useRoute: { type: Boolean, value: false }
  },
  data: {
    markers: [],
    polyline: [],
    center: { latitude: 30.66, longitude: 104.06 },
    scale: 12,
    hasPoints: false
  },
  observers: {
    'items': function (items) {
      this.build(items)
    }
  },
  methods: {
    build(items) {
      const pts = (items || []).filter(it => it.location && it.location.lat)
      if (!pts.length) {
        this.setData({ markers: [], polyline: [], hasPoints: false })
        return
      }
      const markers = pts.map((it, i) => ({
        id: i,
        latitude: it.location.lat,
        longitude: it.location.lng,
        width: 30,
        height: 30,
        callout: {
          content: (i + 1) + '. ' + it.name,
          fontSize: 12,
          borderRadius: 6,
          padding: 6,
          bgColor: '#ffffff',
          color: '#1f2329',
          display: 'BYCLICK'
        }
      }))

      // 计算中心（取经纬度均值）
      const avgLat = pts.reduce((s, p) => s + p.location.lat, 0) / pts.length
      const avgLng = pts.reduce((s, p) => s + p.location.lng, 0) / pts.length

      // 直线连线兜底
      const straight = pts.map(p => ({ latitude: p.location.lat, longitude: p.location.lng }))

      this.setData({
        markers,
        center: { latitude: avgLat, longitude: avgLng },
        polyline: [{ points: straight, color: '#1aad7fAA', width: 4, arrowLine: true }],
        hasPoints: true
      })

      // 用 map 上下文自动缩放到包含所有点
      this.fitPoints(straight)

      // 可选：请求真实道路路线替换直线
      if (this.data.useRoute && pts.length >= 2) {
        cloudUtil.call('routePlan', {
          points: pts.map(p => ({ lat: p.location.lat, lng: p.location.lng })),
          mode: 'driving'
        }).then(res => {
          const line = res && res.data && res.data.polyline
          if (line && line.length) {
            this.setData({
              polyline: [{ points: line, color: '#1aad7f', width: 5 }]
            })
          }
        }).catch(() => {})
      }
    },
    fitPoints(points) {
      if (!points || points.length < 2) return
      const ctx = wx.createMapContext('planMap', this)
      ctx.includePoints({
        points,
        padding: [60, 60, 60, 60]
      })
    }
  }
})
