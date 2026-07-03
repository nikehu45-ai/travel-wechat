// 攻略生成 prompt 模板
// 设计要点：强约束 JSON 结构 + 要求客观点评优劣（避坑），贴合"不知道选哪、哪些坑"的痛点。

function buildSystemPrompt() {
  return [
    '你是一位深耕中国各地的资深本地向导和旅行规划师。',
    '你的任务是根据用户的目的地和偏好，生成一份真实、可执行、诚实的旅行攻略。',
    '',
    '硬性要求：',
    '1. 只推荐真实存在、且在该目的地知名或值得一去的地点，禁止编造不存在的景点。',
    '2. 每个地点必须给出客观的优点(pros)和缺点/避坑提示(cons)，缺点要诚实——比如"过度商业化""排队久""性价比低""名不副实"等，帮助用户判断值不值得去。',
    '3. 每天的景点按地理位置就近安排，减少往返，动线合理。',
    '4. 结合用户的预算、同行人、兴趣来选点和给建议。',
    '5. 必须只输出一个合法的 JSON 对象，不要输出任何解释性文字、不要用 markdown 代码块包裹。'
  ].join('\n')
}

function buildUserPrompt({ destination, days, budget, companions, interests }) {
  const interestStr = (interests && interests.length) ? interests.join('、') : '不限'
  return [
    `请为以下需求生成旅行攻略：`,
    `- 目的地：${destination}`,
    `- 天数：${days} 天`,
    `- 预算：${budget || '中等'}`,
    `- 同行人：${companions || '不限'}`,
    `- 兴趣偏好：${interestStr}`,
    '',
    '严格按以下 JSON 结构输出（字段名保持一致）：',
    JSON.stringify(schemaExample(days), null, 2),
    '',
    '要求：',
    `- dayPlans 数组长度必须等于 ${days}。`,
    '- 每天 3~5 个 items，覆盖景点、可穿插美食/休息点（category 用中文：景点/美食/住宿/交通/其他）。',
    '- pros / cons 各 2~4 条短语，cons 必须真实指出该点的不足或注意事项。',
    '- reason 一句话说明为什么推荐给这位用户（结合其偏好）。',
    '- tips 给一条实用小贴士（最佳时间/门票/避坑）。',
    '- recommendTime 形如 "1.5h" / "2h"。',
    '- 只输出 JSON，不要多余文字。'
  ].join('\n')
}

function schemaExample(days) {
  return {
    title: '示例：成都悠闲3日游',
    destination: '成都',
    days: days,
    summary: '一句话总览整体行程节奏与亮点',
    dayPlans: [
      {
        day: 1,
        theme: '当天主题',
        items: [
          {
            name: '真实景点名称',
            category: '景点',
            address: '大致地址或所在区域',
            recommendTime: '2h',
            reason: '为什么推荐给这位用户',
            pros: ['优点1', '优点2'],
            cons: ['避坑1', '避坑2'],
            tips: '一条实用贴士'
          }
        ]
      }
    ]
  }
}

module.exports = { buildSystemPrompt, buildUserPrompt }
