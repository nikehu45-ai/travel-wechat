const { drawPoster } = require('../../utils/poster.js')

Page({
  data: {
    plan: null,
    posterPath: '',
    generating: true
  },

  onLoad() {
    const plan = getApp().globalData.currentPlan
    if (!plan) {
      wx.showToast({ title: '无攻略可分享', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 800)
      return
    }
    this.setData({ plan })
  },

  onReady() {
    // canvas 节点需在页面渲染完成后再查询
    if (this.data.plan) this.makePoster(this.data.plan)
  },

  makePoster(plan) {
    this.setData({ generating: true })
    const query = wx.createSelectorQuery()
    query.select('#posterCanvas')
      .fields({ node: true, size: true })
      .exec(res => {
        if (!res[0] || !res[0].node) {
          this.setData({ generating: false })
          wx.showToast({ title: '海报生成失败', icon: 'none' })
          return
        }
        drawPoster(res[0].node, plan)
          .then(path => this.setData({ posterPath: path, generating: false }))
          .catch(() => {
            this.setData({ generating: false })
            wx.showToast({ title: '海报生成失败', icon: 'none' })
          })
      })
  },

  // 保存海报到相册
  onSavePoster() {
    if (!this.data.posterPath) return
    wx.saveImageToPhotosAlbum({
      filePath: this.data.posterPath,
      success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
      fail: err => {
        if (/auth deny|authorize/.test(err.errMsg || '')) {
          wx.showModal({
            title: '需要相册权限',
            content: '请在设置中允许保存图片到相册',
            confirmText: '去设置',
            success: r => { if (r.confirm) wx.openSetting() }
          })
        } else {
          wx.showToast({ title: '保存失败', icon: 'none' })
        }
      }
    })
  },

  onShareAppMessage() {
    const plan = this.data.plan || {}
    return {
      title: `${plan.title || '旅行攻略'}｜帮你避坑的行程`,
      path: '/pages/index/index',
      imageUrl: this.data.posterPath || ''
    }
  },
  onShareTimeline() {
    const plan = this.data.plan || {}
    return { title: `${plan.title || '旅行攻略'}｜AI 帮我规划的行程` }
  }
})
