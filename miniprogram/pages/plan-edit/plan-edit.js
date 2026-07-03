const planStore = require('../../utils/planStore.js')
const { clone } = require('../../utils/format.js')

Page({
  data: {
    plan: null,
    activeDay: 0,
    editingTitle: false,
    // 备注编辑弹窗
    tipsModal: { show: false, dayIdx: 0, itemIdx: 0, value: '' }
  },

  onLoad() {
    const src = getApp().globalData.currentPlan
    if (!src) {
      wx.showToast({ title: '无攻略可编辑', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 800)
      return
    }
    // 深拷贝，编辑期间不污染原对象，取消可丢弃
    this.setData({ plan: clone(src) })
  },

  onShow() {
    // 从 poi-picker 返回时，读取待添加的景点
    const app = getApp()
    if (app.globalData.pendingPOI) {
      this.addItem(app.globalData.pendingPOI)
      app.globalData.pendingPOI = null
    }
  },

  onSwitchDay(e) {
    this.setData({ activeDay: e.currentTarget.dataset.idx })
  },

  // 标题编辑
  onEditTitle() { this.setData({ editingTitle: true }) },
  onTitleInput(e) { this.setData({ 'plan.title': e.detail.value }) },
  onTitleBlur() { this.setData({ editingTitle: false }) },

  // 上移/下移景点
  onMoveUp(e) {
    const idx = e.currentTarget.dataset.idx
    if (idx === 0) return
    const items = this.data.plan.dayPlans[this.data.activeDay].items
    const arr = items.slice()
    ;[arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]
    this.updateItems(arr)
  },
  onMoveDown(e) {
    const idx = e.currentTarget.dataset.idx
    const items = this.data.plan.dayPlans[this.data.activeDay].items
    if (idx >= items.length - 1) return
    const arr = items.slice()
    ;[arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]]
    this.updateItems(arr)
  },

  // 删除景点
  onDelete(e) {
    const idx = e.currentTarget.dataset.idx
    wx.showModal({
      title: '删除地点',
      content: '确定从行程中删除该地点吗？',
      confirmColor: '#f5222d',
      success: res => {
        if (res.confirm) {
          const arr = this.data.plan.dayPlans[this.data.activeDay].items.slice()
          arr.splice(idx, 1)
          this.updateItems(arr)
        }
      }
    })
  },

  updateItems(arr) {
    const key = `plan.dayPlans[${this.data.activeDay}].items`
    this.setData({ [key]: arr })
  },

  // 添加景点：跳 POI 搜索页
  onAddPOI() {
    const dest = this.data.plan.destination || ''
    wx.navigateTo({ url: `/pages/poi-picker/poi-picker?region=${encodeURIComponent(dest)}` })
  },
  addItem(poi) {
    const item = {
      name: poi.name,
      category: poi.category || '景点',
      address: poi.address || '',
      location: poi.location || null,
      poiVerified: !!poi.poiVerified,
      recommendTime: '',
      reason: '手动添加',
      pros: [],
      cons: [],
      tips: ''
    }
    const arr = this.data.plan.dayPlans[this.data.activeDay].items.slice()
    arr.push(item)
    this.updateItems(arr)
    wx.showToast({ title: '已添加', icon: 'success' })
  },

  // 备注/贴士编辑
  onEditTips(e) {
    const { didx, iidx } = e.currentTarget.dataset
    const item = this.data.plan.dayPlans[didx].items[iidx]
    this.setData({ tipsModal: { show: true, dayIdx: didx, itemIdx: iidx, value: item.tips || '' } })
  },
  onTipsInput(e) { this.setData({ 'tipsModal.value': e.detail.value }) },
  onTipsSave() {
    const { dayIdx, itemIdx, value } = this.data.tipsModal
    this.setData({
      [`plan.dayPlans[${dayIdx}].items[${itemIdx}].tips`]: value,
      'tipsModal.show': false
    })
  },
  onTipsCancel() { this.setData({ 'tipsModal.show': false }) },

  // 天数主题编辑
  onThemeInput(e) {
    this.setData({ [`plan.dayPlans[${this.data.activeDay}].theme`]: e.detail.value })
  },

  // 增加一天
  onAddDay() {
    const days = this.data.plan.dayPlans.slice()
    days.push({ day: days.length + 1, theme: `第${days.length + 1}天`, items: [] })
    this.setData({ 'plan.dayPlans': days, 'plan.days': days.length, activeDay: days.length - 1 })
  },
  // 删除当前天（至少留一天）
  onRemoveDay() {
    if (this.data.plan.dayPlans.length <= 1) {
      wx.showToast({ title: '至少保留一天', icon: 'none' })
      return
    }
    wx.showModal({
      title: '删除这一天',
      content: '该天所有安排都会被删除',
      confirmColor: '#f5222d',
      success: res => {
        if (!res.confirm) return
        const days = this.data.plan.dayPlans.slice()
        days.splice(this.data.activeDay, 1)
        days.forEach((d, i) => { d.day = i + 1 })
        this.setData({
          'plan.dayPlans': days,
          'plan.days': days.length,
          activeDay: Math.max(0, this.data.activeDay - 1)
        })
      }
    })
  },

  // 保存
  onSaveDone() {
    const plan = this.data.plan
    plan.days = plan.dayPlans.length
    planStore.save(plan)
      .then(res => {
        plan._id = res._id
        getApp().globalData.currentPlan = plan
        wx.showToast({ title: '已保存', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 600)
      })
      .catch(() => {})
  },

  // 仅应用不保存到云（返回详情预览）
  onApply() {
    const plan = this.data.plan
    plan.days = plan.dayPlans.length
    getApp().globalData.currentPlan = plan
    wx.navigateBack()
  }
})
