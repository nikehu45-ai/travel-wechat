const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command
const COLLECTION = 'plans'

// action: save(新增或更新) / list / detail / remove
exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const action = event.action

  try {
    if (action === 'save') {
      const plan = event.plan || {}
      const now = Date.now()
      // 去掉不入库的内部字段
      delete plan._llmError
      if (plan._id) {
        // 更新（仅能更新自己的）
        const id = plan._id
        const doc = { ...plan }
        delete doc._id
        delete doc._openid
        doc.updatedAt = now
        await db.collection(COLLECTION).doc(id).update({ data: doc })
        return { success: true, data: { _id: id } }
      } else {
        // 新增
        plan.createdAt = now
        plan.updatedAt = now
        const res = await db.collection(COLLECTION).add({ data: plan })
        return { success: true, data: { _id: res._id } }
      }
    }

    if (action === 'list') {
      const res = await db.collection(COLLECTION)
        .where({ _openid: OPENID })
        .orderBy('updatedAt', 'desc')
        .field({
          title: true, destination: true, days: true, source: true,
          summary: true, createdAt: true, updatedAt: true, dayPlans: true
        })
        .limit(50)
        .get()
      return { success: true, data: res.data }
    }

    if (action === 'detail') {
      const res = await db.collection(COLLECTION).doc(event._id).get()
      if (res.data && res.data._openid === OPENID) {
        return { success: true, data: res.data }
      }
      return { success: false, error: '无权访问或攻略不存在' }
    }

    if (action === 'remove') {
      await db.collection(COLLECTION).doc(event._id).remove()
      return { success: true }
    }

    return { success: false, error: '未知操作: ' + action }
  } catch (e) {
    // 集合不存在时给出友好提示
    if (e.errCode === -502005 || /collection not exists/i.test(e.message || '')) {
      return { success: false, error: '数据库集合 plans 不存在，请先在云开发控制台创建' }
    }
    console.error('[planCRUD]', e)
    return { success: false, error: e.message || '数据库操作失败' }
  }
}
