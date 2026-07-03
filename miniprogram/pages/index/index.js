const config = require('../../config.js')

Page({
  data: {
    destination: '',
    days: 3,
    budget: '中等',
    companions: '情侣',
    interests: ['美食', '历史文化'],
    budgetOptions: config.budgetOptions,
    companionOptions: config.companionOptions,
    interestOptions: config.interestOptions,
    hotCities: ['成都', '北京', '上海', '西安', '重庆', '杭州', '厦门', '大理']
  },

  onDestInput(e) {
    this.setData({ destination: e.detail.value })
  },
  onPickCity(e) {
    this.setData({ destination: e.currentTarget.dataset.city })
  },
  onDaysChange(e) {
    this.setData({ days: e.detail.value })
  },
  onBudgetChange(e) {
    this.setData({ budget: e.detail.selected[0] })
  },
  onCompanionChange(e) {
    this.setData({ companions: e.detail.selected[0] })
  },
  onInterestChange(e) {
    this.setData({ interests: e.detail.selected })
  },

  onGenerate() {
    const { destination, days, budget, companions, interests } = this.data
    if (!destination.trim()) {
      wx.showToast({ title: '请先填写目的地', icon: 'none' })
      return
    }
    // 参数暂存全局，跳生成页
    getApp().globalData.genParams = { destination: destination.trim(), days, budget, companions, interests }
    wx.navigateTo({ url: '/pages/generating/generating' })
  }
})
