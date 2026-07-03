const cloudUtil = require('../../utils/cloud.js')
const planStore = require('../../utils/planStore.js')

Page({
  data: {
    region: '',
    keyword: '',
    results: [],
    searched: false,
    noKey: false,
    loading: false
  },

  onLoad(options) {
    this.setData({ region: decodeURIComponent(options.region || '') })
  },

  onInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearch() {
    const keyword = this.data.keyword.trim()
    if (!keyword) return
    this.setData({ searched: true })
    // 演示模式无云函数：直接走手动添加提示
    if (planStore.isDemo()) {
      this.setData({ results: [], noKey: true, loading: false })
      return
    }
    this.setData({ loading: true })
    cloudUtil.call('searchPOI', { keyword, region: this.data.region })
      .then(res => {
        this.setData({
          results: res.data || [],
          noKey: !!res.noKey,
          loading: false
        })
      })
      .catch(() => this.setData({ loading: false }))
  },

  // 选中一个真实 POI 加入行程
  onPick(e) {
    const poi = this.data.results[e.currentTarget.dataset.idx]
    getApp().globalData.pendingPOI = poi
    wx.navigateBack()
  },

  // 无 key 或搜不到时，手动添加一个自定义地点（poiVerified=false）
  onManualAdd() {
    const name = this.data.keyword.trim()
    if (!name) {
      wx.showToast({ title: '请输入地点名称', icon: 'none' })
      return
    }
    getApp().globalData.pendingPOI = {
      name,
      category: '景点',
      address: '',
      location: null,
      poiVerified: false
    }
    wx.navigateBack()
  }
})
