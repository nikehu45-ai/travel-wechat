const planStore = require('../../utils/planStore.js')
const { countItems } = require('../../utils/format.js')

Page({
  data: {
    plan: null,
    activeDay: 0,
    itemCount: 0,
    saved: false,     // 是否已保存到我的
    from: ''          // generate | mine
  },

  onLoad(options) {
    this.setData({ from: options.from || '' })
    if (options._id) {
      // 从"我的攻略"进来，拉取详情
      this.loadFromDB(options._id)
    } else {
      // 从生成流程进来，读全局
      const plan = getApp().globalData.currentPlan
      if (!plan) {
        wx.showToast({ title: '攻略数据丢失', icon: 'none' })
        setTimeout(() => wx.navigateBack(), 800)
        return
      }
      this.setPlan(plan)
    }
  },

  onShow() {
    // 从编辑页返回时，全局 currentPlan 已更新为新对象（引用不同则刷新）
    const p = getApp().globalData.currentPlan
    if (p && this.data.plan && p !== this.data.plan) {
      this.setPlan(p)
    }
  },

  loadFromDB(id) {
    planStore.detail(id)
      .then(plan => {
        this.setPlan(plan)
        this.setData({ saved: true })
        getApp().globalData.currentPlan = plan
      })
      .catch(() => {})
  },

  setPlan(plan) {
    const dayCount = (plan.dayPlans || []).length
    this.setData({
      plan,
      itemCount: countItems(plan),
      activeDay: Math.max(0, Math.min(this.data.activeDay, dayCount - 1))
    })
  },

  onSwitchDay(e) {
    this.setData({ activeDay: e.currentTarget.dataset.idx })
  },

  onEdit() {
    wx.navigateTo({ url: '/pages/plan-edit/plan-edit' })
  },

  onSave() {
    const plan = getApp().globalData.currentPlan || this.data.plan
    planStore.save(plan)
      .then(res => {
        // 回填 _id，避免重复新增
        plan._id = res._id
        getApp().globalData.currentPlan = plan
        this.setData({ saved: true, plan })
        wx.showToast({ title: '已保存到我的攻略', icon: 'success' })
      })
      .catch(() => {})
  },

  onShare() {
    wx.navigateTo({ url: '/pages/share/share' })
  },

  // 转发给好友
  onShareAppMessage() {
    const plan = this.data.plan || {}
    return {
      title: `${plan.title || '旅行攻略'}｜帮你避坑的行程`,
      path: '/pages/index/index'
    }
  }
})
