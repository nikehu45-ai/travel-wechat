const envList = require('./envList.js')

App({
  globalData: {
    userInfo: null,
    // 生成后暂存，供详情/编辑页跨页读取（避免大对象走 url 参数）
    currentPlan: null
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    const env = envList.getCurrentEnv()
    wx.cloud.init({
      env: env || wx.cloud.DYNAMIC_CURRENT_ENV,
      traceUser: true
    })
  }
})
