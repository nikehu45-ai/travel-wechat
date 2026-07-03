// 用 canvas 2d 生成分享海报。返回临时文件路径。
// canvasNode: 通过 SelectorQuery 拿到的 canvas 节点；plan: 攻略对象
function drawPoster(canvasNode, plan, { dpr = 2 } = {}) {
  return new Promise((resolve, reject) => {
    const W = 600, H = 900
    const canvas = canvasNode
    const ctx = canvas.getContext('2d')
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    // 背景渐变
    const grad = ctx.createLinearGradient(0, 0, 0, H)
    grad.addColorStop(0, '#1aad7f')
    grad.addColorStop(0.42, '#16c79a')
    grad.addColorStop(0.42, '#f5f6f8')
    grad.addColorStop(1, '#f5f6f8')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    // 顶部标语
    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    ctx.font = '24px sans-serif'
    ctx.fillText('🧭 旅行攻略助手', 40, 60)

    // 标题（自动换行）
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 44px sans-serif'
    wrapText(ctx, plan.title || '我的旅行攻略', 40, 130, W - 80, 54)

    // 主体白卡
    const cardY = 300
    roundRect(ctx, 40, cardY, W - 80, H - cardY - 130, 24)
    ctx.fillStyle = '#ffffff'
    ctx.fill()

    // 概览行
    ctx.fillStyle = '#128a64'
    ctx.font = 'bold 26px sans-serif'
    const metaText = `${plan.destination || ''} · ${plan.days || ''}天 · ${countItems(plan)}个地点`
    ctx.fillText(metaText, 70, cardY + 56)

    // summary
    ctx.fillStyle = '#646a73'
    ctx.font = '24px sans-serif'
    let y = cardY + 100
    y = wrapText(ctx, plan.summary || '', 70, y, W - 140, 36, 3)

    // 每天亮点（列前几个地点）
    y += 20
    const days = (plan.dayPlans || []).slice(0, 3)
    days.forEach(d => {
      ctx.fillStyle = '#1aad7f'
      ctx.font = 'bold 26px sans-serif'
      ctx.fillText(`Day ${d.day} ${d.theme || ''}`, 70, y)
      y += 40
      ctx.fillStyle = '#1f2329'
      ctx.font = '23px sans-serif'
      const names = (d.items || []).slice(0, 4).map(i => i.name).join(' · ')
      y = wrapText(ctx, names, 70, y, W - 140, 32, 2)
      y += 24
    })

    // 底部提示
    ctx.fillStyle = '#8f959e'
    ctx.font = '22px sans-serif'
    ctx.fillText('长按识别 / 扫码，一起用 AI 规划旅行', 40, H - 70)

    // 导出图片
    setTimeout(() => {
      wx.canvasToTempFilePath({
        canvas,
        success: res => resolve(res.tempFilePath),
        fail: reject
      })
    }, 60)
  })
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// 返回下一行 y 坐标
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  if (!text) return y
  const chars = text.split('')
  let line = ''
  let lines = 0
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i]
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y)
      line = chars[i]
      y += lineHeight
      lines++
      if (maxLines && lines >= maxLines - 1) {
        // 最后一行，超出加省略号
        let rest = line + chars.slice(i + 1).join('')
        while (ctx.measureText(rest + '…').width > maxWidth && rest.length > 1) {
          rest = rest.slice(0, -1)
        }
        if (rest !== line + chars.slice(i + 1).join('')) rest += '…'
        ctx.fillText(rest, x, y)
        return y + lineHeight
      }
    } else {
      line = test
    }
  }
  if (line) { ctx.fillText(line, x, y); y += lineHeight }
  return y
}

function countItems(plan) {
  if (!plan || !plan.dayPlans) return 0
  return plan.dayPlans.reduce((s, d) => s + (d.items ? d.items.length : 0), 0)
}

module.exports = { drawPoster }
