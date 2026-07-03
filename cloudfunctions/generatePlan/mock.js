// Mock 兑底数据：未配置大模型 Key 时返回，保证全流程可演示。
// 使用真实存在的成都景点，坐标为真实经纬度（source 标 mock 以示透明）。
// 若配置了腾讯地图 key，这些点也会再经 POI 校验一次。

function makeChengduPlan({ days = 3, budget = '中等', companions = '情侣', interests = [] } = {}) {
  const allDays = [
    {
      day: 1,
      theme: '市中心经典人文',
      items: [
        {
          name: '宽窄巷子', category: '景点',
          address: '成都市青羊区金河路口', recommendTime: '2h',
          location: { lat: 30.669, lng: 104.056 }, poiVerified: false,
          reason: '成都最具代表性的历史街区，第一天用来快速找到"成都的感觉"很合适。',
          pros: ['免费开放', '川西民居出片', '交通便利'],
          cons: ['商业化较重', '节假日人非常多', '巷内餐饮偏贵'],
          tips: '上午 9 点前到人最少，拍照效果最好。'
        },
        {
          name: '人民公园', category: '景点',
          address: '成都市青羊区少城路12号', recommendTime: '1.5h',
          location: { lat: 30.663, lng: 104.055 }, poiVerified: false,
          reason: '感受成都人慢生活的最佳地，和宽窄巷子仅一街之隔，动线顺。',
          pros: ['免费', '鹤鸣茶社体验盖碗茶', '本地氛围浓'],
          cons: ['茶位周末需等位', '采耳等服务需议价'],
          tips: '花 20 元点一碗盖碗茶，坐一下午最惬意。'
        },
        {
          name: '锦里古街', category: '美食',
          address: '成都市武侯区武侯祠大街231号', recommendTime: '2h',
          location: { lat: 30.646, lng: 104.048 }, poiVerified: false,
          reason: '傍晚灯笼亮起最美，适合晚餐+夜游，把第一天收在氛围高点。',
          pros: ['夜景灯笼氛围好', '小吃集中', '紧邻武侯祠'],
          cons: ['小吃价格偏贵份量小', '人流拥挤'],
          tips: '晚上 7 点后灯笼全亮，比白天好看很多。'
        }
      ]
    },
    {
      day: 2,
      theme: '大熊猫 + 博物馆',
      items: [
        {
          name: '成都大熊猫繁育研究基地', category: '景点',
          address: '成都市成华区熊猫大道1375号', recommendTime: '3h',
          location: { lat: 30.734, lng: 104.147 }, poiVerified: false,
          reason: '来成都几乎必看熊猫，早上熊猫最活跃，值得起早。',
          pros: ['熊猫数量多', '环境好适合散步', '亲子友好'],
          cons: ['离市区较远', '10 点后熊猫多在睡觉', '旺季人极多'],
          tips: '务必 7:30 开园就到，10 点后基本只能看睡觉的熊猫。'
        },
        {
          name: '四川博物院', category: '景点',
          address: '成都市青羊区浣花南路251号', recommendTime: '2h',
          location: { lat: 30.660, lng: 104.030 }, poiVerified: false,
          reason: '免费且藏品丰富，下午避暑看展，和第二天上午的自然主题互补。',
          pros: ['免费', '空调舒适', '张大千藏品值得看'],
          cons: ['周一闭馆', '需提前预约'],
          tips: '周一闭馆，出发前先在公众号预约。'
        },
        {
          name: '浣花溪公园', category: '景点',
          address: '成都市青羊区青华路9号', recommendTime: '1h',
          location: { lat: 30.657, lng: 104.028 }, poiVerified: false,
          reason: '紧挨博物院，看完展散步很舒服，节奏松弛。',
          pros: ['免费', '环境清幽', '适合散步'],
          cons: ['餐饮选择少'],
          tips: '傍晚光线柔和，适合随手拍。'
        }
      ]
    },
    {
      day: 3,
      theme: '青城山近郊',
      items: [
        {
          name: '青城山', category: '景点',
          address: '成都市都江堰市青城山镇', recommendTime: '4h',
          location: { lat: 30.905, lng: 103.570 }, poiVerified: false,
          reason: '"青城天下幽"，第三天用一趟近郊爬山收尾，避开市区喧嚣。',
          pros: ['空气好夏天凉快', '道教文化底蕴', '爬山强度适中'],
          cons: ['距市区约1.5小时车程', '索道/船票另收费', '雨天路滑'],
          tips: '坐高铁到青城山站再打车，比自驾省心；带件薄外套。'
        },
        {
          name: '都江堰景区', category: '景点',
          address: '成都市都江堰市公园路', recommendTime: '2.5h',
          location: { lat: 31.004, lng: 103.606 }, poiVerified: false,
          reason: '和青城山同方向，世界文化遗产，古代水利奇迹值得一看。',
          pros: ['世界文化遗产', '鱼嘴/飞沙堰有讲头', '离青城山近'],
          cons: ['门票偏贵', '暴走较累', '讲解另付费'],
          tips: '建议请个讲解或租语音导览，否则容易看不懂门道。'
        }
      ]
    }
  ]

  const chosen = allDays.slice(0, Math.max(1, Math.min(days, allDays.length)))
  // 若请求天数超过样例，循环补足并改天号
  while (chosen.length < days) {
    const base = allDays[chosen.length % allDays.length]
    chosen.push({ ...base, day: chosen.length + 1 })
  }
  chosen.forEach((d, i) => { d.day = i + 1 })

  return {
    title: `成都${days}日${companions === '家庭' ? '亲子' : companions === '情侣' ? '悠闲' : ''}游`,
    destination: '成都',
    days,
    budget,
    companions,
    interests,
    summary: '经典市区人文 + 必看大熊猫 + 青城山近郊，动线由近及远，节奏张弛有度。（示例攻略，配置大模型后为你实时定制）',
    dayPlans: chosen,
    source: 'mock'
  }
}

module.exports = { makeChengduPlan }
