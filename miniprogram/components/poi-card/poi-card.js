Component({
  properties: {
    item: { type: Object, value: {} },
    index: { type: Number, value: 0 },
    // 是否显示序号徽标
    showIndex: { type: Boolean, value: true }
  },
  methods: {
    onNavigate() {
      const it = this.data.item
      if (it.location && it.location.lat) {
        wx.openLocation({
          latitude: it.location.lat,
          longitude: it.location.lng,
          name: it.name,
          address: it.address || ''
        })
      } else {
        wx.showToast({ title: '该地点暂无精确坐标', icon: 'none' })
      }
    },
    onTap() {
      this.triggerEvent('tapcard', { index: this.data.index })
    }
  }
})
