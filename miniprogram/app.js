const envList = require('./envList.js')
const config = require('./config.js')

App({
  globalData: {
    userInfo: null,
    // 跨页暂存，避免大对象走 url 参数
    genParams: null,      // 首页 -> 生成页：生成参数
    currentPlan: null,    // 生成/编辑 -> 详情/分享：当前攻略
    pendingPOI: null      // POI 搜索页 -> 编辑页：待添加的地点
  },

  onLaunch() {
    // 演示模式不依赖云开发，跳过初始化（避免未配环境时控制台报错）
    if (config.demoMode) return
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
