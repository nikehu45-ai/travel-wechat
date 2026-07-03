// 前端本地样例攻略数据（演示模式用，真实景点，坐标为真实经纬度 GCJ-02）
// 用于：未开通云开发/未配 Key 时，导入工具即可跑通全流程。

const CHENGDU = {
  title: '成都悠闲3日游',
  destination: '成都',
  days: 3,
  budget: '中等',
  companions: '情侣',
  interests: ['美食', '历史文化'],
  summary: '经典市区人文 + 必看大熊猫 + 青城山近郊，动线由近及远，节奏张弛有度。（本地示例，配置大模型后为你实时定制）',
  source: 'mock',
  dayPlans: [
    {
      day: 1, theme: '市中心经典人文',
      items: [
        { name: '宽窄巷子', category: '景点', address: '成都市青羊区金河路口', recommendTime: '2h', location: { lat: 30.669, lng: 104.056 }, poiVerified: false, reason: '成都最具代表性的历史街区，第一天用来快速找到"成都的感觉"很合适。', pros: ['免费开放', '川西民居出片', '交通便利'], cons: ['商业化较重', '节假日人非常多', '巷内餐饮偏贵'], tips: '上午 9 点前到人最少，拍照效果最好。' },
        { name: '人民公园', category: '景点', address: '成都市青羊区少城路12号', recommendTime: '1.5h', location: { lat: 30.663, lng: 104.055 }, poiVerified: false, reason: '感受成都人慢生活的最佳地，和宽窄巷子仅一街之隔，动线顺。', pros: ['免费', '鹤鸣茶社体验盖碗茶', '本地氛围浓'], cons: ['茶位周末需等位', '采耳等服务需议价'], tips: '花 20 元点一碗盖碗茶，坐一下午最惬意。' },
        { name: '锦里古街', category: '美食', address: '成都市武侯区武侯祠大街231号', recommendTime: '2h', location: { lat: 30.646, lng: 104.048 }, poiVerified: false, reason: '傍晚灯笼亮起最美，适合晚餐+夜游，把第一天收在氛围高点。', pros: ['夜景灯笼氛围好', '小吃集中', '紧邻武侯祠'], cons: ['小吃价格偏贵份量小', '人流拥挤'], tips: '晚上 7 点后灯笼全亮，比白天好看很多。' }
      ]
    },
    {
      day: 2, theme: '大熊猫 + 博物馆',
      items: [
        { name: '成都大熊猫繁育研究基地', category: '景点', address: '成都市成华区熊猫大道1375号', recommendTime: '3h', location: { lat: 30.734, lng: 104.147 }, poiVerified: false, reason: '来成都几乎必看熊猫，早上熊猫最活跃，值得起早。', pros: ['熊猫数量多', '环境好适合散步', '亲子友好'], cons: ['离市区较远', '10 点后熊猫多在睡觉', '旺季人极多'], tips: '务必 7:30 开园就到，10 点后基本只能看睡觉的熊猫。' },
        { name: '四川博物院', category: '景点', address: '成都市青羊区浣花南路251号', recommendTime: '2h', location: { lat: 30.660, lng: 104.030 }, poiVerified: false, reason: '免费且藏品丰富，下午避暑看展，和上午的自然主题互补。', pros: ['免费', '空调舒适', '张大千藏品值得看'], cons: ['周一闭馆', '需提前预约'], tips: '周一闭馆，出发前先在公众号预约。' },
        { name: '浣花溪公园', category: '景点', address: '成都市青羊区青华路9号', recommendTime: '1h', location: { lat: 30.657, lng: 104.028 }, poiVerified: false, reason: '紧挨博物院，看完展散步很舒服，节奏松弛。', pros: ['免费', '环境清幽', '适合散步'], cons: ['餐饮选择少'], tips: '傍晚光线柔和，适合随手拍。' }
      ]
    },
    {
      day: 3, theme: '青城山近郊',
      items: [
        { name: '青城山', category: '景点', address: '成都市都江堰市青城山镇', recommendTime: '4h', location: { lat: 30.905, lng: 103.570 }, poiVerified: false, reason: '"青城天下幽"，第三天用一趟近郊爬山收尾，避开市区喧嚣。', pros: ['空气好夏天凉快', '道教文化底蕴', '爬山强度适中'], cons: ['距市区约1.5小时车程', '索道/船票另收费', '雨天路滑'], tips: '坐高铁到青城山站再打车，比自驾省心；带件薄外套。' },
        { name: '都江堰景区', category: '景点', address: '成都市都江堰市公园路', recommendTime: '2.5h', location: { lat: 31.004, lng: 103.606 }, poiVerified: false, reason: '和青城山同方向，世界文化遗产，古代水利奇迹值得一看。', pros: ['世界文化遗产', '鱼嘴/飞沙堰有讲头', '离青城山近'], cons: ['门票偏贵', '暴走较累', '讲解另付费'], tips: '建议请个讲解或租语音导览，否则容易看不懂门道。' }
      ]
    }
  ]
}

const XIAN = {
  title: '西安历史2日游',
  destination: '西安',
  days: 2,
  budget: '中等',
  companions: '朋友',
  interests: ['历史文化', '美食'],
  summary: '兵马俑震撼开场 + 古城墙骑行 + 回民街觅食，两天吃透十三朝古都。（本地示例）',
  source: 'mock',
  dayPlans: [
    {
      day: 1, theme: '兵马俑与华清宫',
      items: [
        { name: '秦始皇兵马俑博物馆', category: '景点', address: '西安市临潼区秦陵北路', recommendTime: '3.5h', location: { lat: 34.384, lng: 109.278 }, poiVerified: false, reason: '世界第八大奇迹，来西安必看，建议第一天一早前往避开人流。', pros: ['震撼程度极高', '一号坑规模宏大', '世界遗产'], cons: ['离市区近1小时', '旺季人山人海', '讲解另付费但很必要'], tips: '强烈建议请讲解或租语音，否则只能看个热闹。' },
        { name: '华清宫', category: '景点', address: '西安市临潼区华清路', recommendTime: '2h', location: { lat: 34.362, lng: 109.208 }, poiVerified: false, reason: '和兵马俑同方向，唐玄宗与杨贵妃的温泉行宫，顺路游览。', pros: ['离兵马俑近', '骊山风景好', '历史故事丰富'], cons: ['门票偏贵', '晚上《长恨歌》演出需另购票'], tips: '如时间充裕可看晚上的《长恨歌》实景演出。' }
      ]
    },
    {
      day: 2, theme: '古城墙与市井',
      items: [
        { name: '西安城墙', category: '景点', address: '西安市中心城区', recommendTime: '2.5h', location: { lat: 34.267, lng: 108.953 }, poiVerified: false, reason: '中国现存最完整的古城墙，骑行一圈是西安最佳体验之一。', pros: ['可骑行一圈约13km', '登高俯瞰古城', '夜景灯光好'], cons: ['自行车租金按时计费', '夏天暴晒'], tips: '傍晚上城墙，既避暑又能看日落和亮灯。' },
        { name: '回民街', category: '美食', address: '西安市莲湖区北院门', recommendTime: '2h', location: { lat: 34.267, lng: 108.940 }, poiVerified: false, reason: '西安小吃聚集地，收尾这一天正合适。', pros: ['小吃种类多', '氛围热闹', '离钟鼓楼近'], cons: ['非常拥挤', '部分店偏贵', '本地人认为偏游客向'], tips: '想吃更地道的可拐进洒金桥，比主街本地味更足。' }
      ]
    }
  ]
}

// 城市关键词 → 样例；未命中用成都并把目的地/标题替换为用户输入
const CITY_MAP = { '西安': XIAN, '成都': CHENGDU }

function clone(o) { return JSON.parse(JSON.stringify(o)) }

// 按输入生成一份本地样例攻略（尽量贴合用户填的目的地/天数）
function buildDemoPlan(input = {}) {
  const dest = (input.destination || '成都').trim()
  const days = Math.max(1, Math.min(parseInt(input.days, 10) || 3, 10))
  const base = clone(CITY_MAP[dest] || CHENGDU)

  base.budget = input.budget || base.budget
  base.companions = input.companions || base.companions
  base.interests = (input.interests && input.interests.length) ? input.interests : base.interests

  // 命中城市则保留其真实景点；未命中则套用成都样例但标注目的地为用户输入
  const matched = !!CITY_MAP[dest]
  if (!matched) {
    base.destination = dest
    base.title = `${dest}${days}日游`
    base.summary = `这是一份示例行程结构（真实景点数据来自成都样例）。开通云开发并配置大模型后，将为「${dest}」实时定制。`
  }

  // 裁剪/扩展到目标天数
  const src = base.dayPlans
  const out = src.slice(0, Math.min(days, src.length))
  while (out.length < days) {
    const b = clone(src[out.length % src.length])
    out.push(b)
  }
  out.forEach((d, i) => { d.day = i + 1 })
  base.dayPlans = out
  base.days = days
  return base
}

module.exports = { buildDemoPlan }
