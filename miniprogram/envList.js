// 云开发环境配置
// 部署时把 envId 改成你自己的云开发环境 ID（微信开发者工具 -> 云开发 -> 环境ID）
// 若暂时留空字符串，会使用默认环境（DYNAMIC_CURRENT_ENV）。
module.exports = {
  envList: [
    {
      envId: '',          // TODO: 填入你的云开发环境 ID
      alias: '默认环境'
    }
  ],
  // 取第一个作为当前环境；为空则用动态当前环境
  getCurrentEnv() {
    const first = this.envList[0]
    return first && first.envId ? first.envId : ''
  }
}
