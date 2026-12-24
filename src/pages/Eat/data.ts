export const DEFAULT_MEAL_LIST: string[] = [
  '别吃别吃',
  '驴肉火烧',
  '馄饨',
  '烩面',
  '热干面',
  '刀削面',
  '油泼面',
  '炸酱面',
  '炒面',
  '臊子面',
  '重庆小面',
  '米线',
  '酸辣粉',
  '土豆粉',
  '螺狮粉',
  '凉皮儿',
  '麻辣烫',
  '肉夹馍',
  '羊肉泡馍',
  '炒饭',
  '盖浇饭',
  '烤肉饭',
  '黄焖鸡米饭',
  '麻辣香锅',
  '小火锅',
  '酸菜鱼',
  '烤串',
  '披萨',
  '烤鸭',
  '汉堡',
  '炸鸡',
  '寿司',
  '煎饼果子',
  '南瓜粥',
  '小龙虾',
  '牛排',
  '砂锅',
  '大排档',
  '西餐',
  '自助餐',
  '小笼包',
  '水果',
  '西北风',
  '烧烤',
  '泡面',
  '水饺',
  '日本料理',
  '涮羊肉',
  '兰州拉面',
  '面包',
  '沙县小吃',
  '烤鱼',
  '海鲜',
  '铁板烧',
  '韩国料理',
  '甜点',
  '鸭血粉丝汤',
];

export const EAT_MENU_STORAGE_KEY = 'what-eat-menu-v1';

export function loadSavedMeals(): string[] {
  try {
    const raw = window.localStorage.getItem(EAT_MENU_STORAGE_KEY);
    if (!raw) return DEFAULT_MEAL_LIST;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const cleaned = parsed
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean);
      if (cleaned.length > 0) return cleaned;
    }
  } catch {
    // 忽略浏览器存储异常
  }
  return DEFAULT_MEAL_LIST;
}

export function saveMeals(meals: string[]): void {
  try {
    window.localStorage.setItem(EAT_MENU_STORAGE_KEY, JSON.stringify(meals));
  } catch {
    // 忽略无痕模式写入限制
  }
}
