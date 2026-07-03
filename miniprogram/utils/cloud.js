// 云函数调用统一封装：自动 loading、统一错误提示、返回 data
function call(name, data = {}, { loading = false, loadingText = '处理中...' } = {}) {
  if (loading) {
    wx.showLoading({ title: loadingText, mask: true })
  }
  return wx.cloud.callFunction({ name, data })
    .then(res => {
      if (loading) wx.hideLoading()
      const result = res && res.result
      if (result && result.success === false) {
        const msg = result.error || '服务异常'
        wx.showToast({ title: msg, icon: 'none' })
        return Promise.reject(new Error(msg))
      }
      return result
    })
    .catch(err => {
      if (loading) wx.hideLoading()
      // callFunction 本身失败（网络/未部署）
      if (!(err instanceof Error && err.message)) {
        wx.showToast({ title: '网络异常，请重试', icon: 'none' })
      }
      console.error(`[cloud.call ${name}]`, err)
      return Promise.reject(err)
    })
}

module.exports = { call }
