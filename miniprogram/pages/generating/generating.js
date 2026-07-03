const planStore = require('../../utils/planStore.js')

Page({
  data: {
    steps: [
      '正在分析你的偏好…',
      '筛选靠谱景点，剔除踩雷点…',
      '规划就近动线…',
      '核实景点真实坐标…',
      '整理优劣点评…'
    ],
    stepIdx: 0,
    failed: false,
    errMsg: ''
  },

  onLoad() {
    this.startTicker()
    this.generate()
  },
  onUnload() {
    if (this.timer) clearInterval(this.timer)
  },

  startTicker() {
    this.timer = setInterval(() => {
      const next = this.data.stepIdx + 1
      if (next < this.data.steps.length) {
        this.setData({ stepIdx: next })
      }
    }, 1400)
  },

  generate() {
    const params = getApp().globalData.genParams
    if (!params) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    planStore.generate(params)
      .then(plan => {
        if (this.timer) clearInterval(this.timer)
        getApp().globalData.currentPlan = plan
        // 用 redirectTo，避免返回时回到生成页
        wx.redirectTo({ url: '/pages/plan-detail/plan-detail?from=generate' })
      })
      .catch(err => {
        if (this.timer) clearInterval(this.timer)
        this.setData({ failed: true, errMsg: (err && err.message) || '生成失败，请重试' })
      })
  },

  onRetry() {
    this.setData({ failed: false, stepIdx: 0 })
    this.startTicker()
    this.generate()
  },
  onBack() {
    wx.navigateBack()
  }
})
