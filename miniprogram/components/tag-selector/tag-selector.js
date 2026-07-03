Component({
  properties: {
    options: { type: Array, value: [] },
    selected: { type: Array, value: [] },
    // single: 单选模式（预算/同行人）；false 为多选（兴趣）
    single: { type: Boolean, value: false }
  },
  methods: {
    onToggle(e) {
      const val = e.currentTarget.dataset.val
      let next
      if (this.data.single) {
        next = [val]
      } else {
        const cur = this.data.selected.slice()
        const idx = cur.indexOf(val)
        if (idx >= 0) cur.splice(idx, 1)
        else cur.push(val)
        next = cur
      }
      this.triggerEvent('change', { selected: next })
    }
  }
})
