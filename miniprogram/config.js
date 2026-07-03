// 前端可配项
// 腾讯地图 key：仅用于前端地图组件（如需要）。POI 校验/搜索/路线走云函数，key 存云端。
// 若前端 <map> 组件用到腾讯地图 SDK，可在此填 key（也可留空，map 组件本身不强制需要 key）。
module.exports = {
  // 演示模式：true 时"生成/保存/列表/删除"全走本地样例+本地缓存，
  // 无需开通云开发、无需真实 AppID、无需配 Key，导入工具即可跑通全流程。
  // 正式上线接入云开发后，改为 false 走真实云函数。
  demoMode: true,

  // 前端地图 SDK key（可留空；主要能力都在云函数侧）
  tencentMapKey: '',
  // 兴趣标签选项
  interestOptions: ['美食', '历史文化', '自然风光', '亲子', '购物', '夜景', '小众打卡', '休闲放松'],
  // 预算档位
  budgetOptions: ['经济', '中等', '宽松'],
  // 同行人
  companionOptions: ['独自', '情侣', '家庭', '朋友'],
  // 默认地图中心（未定位时，天安门）
  defaultCenter: { latitude: 39.908, longitude: 116.397 }
}
