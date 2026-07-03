// 通用 https 请求封装（前端一般不直接调外部 API，此处备用）
function request(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      ...options,
      success: res => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          reject(new Error('HTTP ' + res.statusCode))
        }
      },
      fail: reject
    })
  })
}

module.exports = { request }
