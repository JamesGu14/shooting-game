export type LevelStory = {
  title: string
  description: string
}

export const storyData: Record<number, LevelStory> = {
  // Chapter 1 · 入侵警报
  1: {
    title: '第一次出击',
    description: '敌人机甲出现在城市外围！驾驶你的机甲，消灭入侵者！'
  },
  2: {
    title: '城市街道',
    description: '敌方部队正在向城市中心推进，不能让它们通过！'
  },
  3: {
    title: '工业区',
    description: '敌人在工业区建立了前哨站，摧毁它！'
  },
  4: {
    title: '地下通道',
    description: '发现敌人的秘密通道，里面可能埋伏着大量敌人！'
  },

  // Chapter 2 · 绝地反击
  5: {
    title: '新武器测试',
    description: '科研部门送来了霰弹枪！用它粉碎敌人的防线！'
  },
  6: {
    title: '高速公路',
    description: '在高速公路上拦截敌人的运输队！'
  },
  7: {
    title: '军事基地',
    description: '冲进敌人的军事基地，摧毁它们的补给！'
  },
  8: {
    title: '指挥塔',
    description: '敌人部署了精英卫队在指挥塔，小心！'
  },

  // Chapter 3 · 最终决战
  9: {
    title: '要塞外围',
    description: '抵达敌方要塞！火箭筒已就绪，发起总攻！'
  },
  10: {
    title: '要塞内部',
    description: '突入要塞内部，敌人越来越凶猛了！'
  },
  11: {
    title: '核心区域',
    description: '接近敌人核心，准备面对最强守卫！'
  },
  12: {
    title: '最终决战',
    description: '最后的战斗！消灭所有敌人，拯救世界！'
  }
}
