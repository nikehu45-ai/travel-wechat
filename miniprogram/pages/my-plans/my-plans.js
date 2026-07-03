const planStore = require('../../utils/planStore.js')
const { formatDate, countItems } = require('../../utils/format.js')

Page({
  data: {
    plans: [],
    loading: true,
    loaded: false
  },

  onShow() {
    this.fetch()
  },

  onPullDownRefresh() {
    this.fetch(() => wx.stopPullDownRefresh())
  },

  fetch(done) {
    planStore.list()
      .then(data => {
        const plans = (data || []).map(p => ({
          ...p,
          itemCount: countItems(p),
          dateStr: formatDate(p.updatedAt || p.createdAt)
        }))
        this.setData({ plans, loading: false, loaded: true })
        if (done) done()
      })
      .catch(() => {
        this.setData({ loading: false, loaded: true })
        if (done) done()
      })
  },

  onOpen(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/plan-detail/plan-detail?_id=${id}&from=mine` })
  },

  onDelete(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除攻略',
      content: '确定删除这份攻略吗？删除后无法恢复',
      confirmColor: '#f5222d',
      success: res => {
        if (!res.confirm) return
        planStore.remove(id)
          .then(() => {
            this.setData({ plans: this.data.plans.filter(p => p._id !== id) })
            wx.showToast({ title: '已删除', icon: 'success' })
          })
          .catch(() => {})
      }
    })
  },

  onGoCreate() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
