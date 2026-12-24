export type Language = 'zh' | 'en';

export type AuroraTheme = 'aurora' | 'nebula' | 'warm';

export interface MemoryItem {
  id: string;
  titleZh: string;
  titleEn: string;
  date: string;
  captionZh: string;
  captionEn: string;
  presetStyle: 'aurora' | 'moon' | 'cabin' | 'reindeer' | 'starlight' | 'snow';
  customImageUrl?: string;
}

export interface GiftItem {
  id: string;
  nameZh: string;
  nameEn: string;
  wishZh: string;
  wishEn: string;
  emoji: string;
}

export interface WishBullet {
  id: string;
  text: string;
  author: string;
  timestamp: number;
}

export const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    titleZh: '极光下的约定',
    titleEn: 'Promise Under Aurora',
    date: '2026.12.24',
    captionZh: '愿极光带走一年的疲惫，只留下星辰与温暖陪伴左右。',
    captionEn: 'May the northern lights carry away fatigue, leaving only stars and warmth.',
    presetStyle: 'aurora',
  },
  {
    id: 'mem-2',
    titleZh: '月夜松林',
    titleEn: 'Moonlit Pine Forest',
    date: '2026.12.25',
    captionZh: '万籁俱寂的雪夜里，松枝上的微光是最温柔的守候。',
    captionEn: 'In the quiet snowy night, the shimmer on pine branches awaits gently.',
    presetStyle: 'moon',
  },
  {
    id: 'mem-3',
    titleZh: '暖冬壁炉小屋',
    titleEn: 'Cozy Winter Cabin',
    date: '2026.12.20',
    captionZh: '窗外大雪纷飞，屋里热可可与炉火正暖，岁岁常相见。',
    captionEn: 'Snow falls outside while cocoa and hearth stay warm within.',
    presetStyle: 'cabin',
  },
  {
    id: 'mem-4',
    titleZh: '踏雪而来的麋鹿',
    titleEn: 'Reindeer in Starlight',
    date: '2026.12.22',
    captionZh: '所有美好都在奔赴而来的路上，平安喜乐，万事胜意。',
    captionEn: 'All good things are on their way to you with peace and joy.',
    presetStyle: 'reindeer',
  },
  {
    id: 'mem-5',
    titleZh: '星河许愿夜',
    titleEn: 'Starry Wish Night',
    date: '2026.12.25',
    captionZh: '当圣诞树化作漫天星尘，每一颗光点都是为你点亮的祝福。',
    captionEn: 'When the tree blooms into stardust, every spark is a blessing for you.',
    presetStyle: 'starlight',
  },
  {
    id: 'mem-6',
    titleZh: '初雪的印记',
    titleEn: 'First Snowfall',
    date: '2026.12.18',
    captionZh: '把今年的快乐装进礼盒，明年我们继续一起去看更大的世界。',
    captionEn: 'Pack this year’s joy into a gift box for an even brighter tomorrow.',
    presetStyle: 'snow',
  },
];

export const GIFT_SURPRISES: GiftItem[] = [
  {
    id: 'gift-1',
    nameZh: '星辰许愿礼盒',
    nameEn: 'Starlight Wish Box',
    wishZh: '祝你新的一年灵感爆发，所求皆如愿，所行化坦途！',
    wishEn: 'May your new year overflow with inspiration and fulfilled wishes!',
    emoji: '🌟',
  },
  {
    id: 'gift-2',
    nameZh: '暖冬热可可券',
    nameEn: 'Warm Cocoa Voucher',
    wishZh: '记得在忙碌的冬日给自己泡一杯热可可，照顾好自己。',
    wishEn: 'Treat yourself to a cup of warm cocoa on busy winter days.',
    emoji: '☕',
  },
  {
    id: 'gift-3',
    nameZh: '幸运极光护身符',
    nameEn: 'Lucky Aurora Charm',
    wishZh: '好运正在派送中！愿你每天都能遇见微小而确定的幸福。',
    wishEn: 'Good luck is on the way! May you find joy in every little moment.',
    emoji: '🦌',
  },
  {
    id: 'gift-4',
    nameZh: '圣诞音乐盒',
    nameEn: 'Christmas Music Box',
    wishZh: '生活如旋律般轻快动听，烦恼统统随雪花融化。',
    wishEn: 'May your days flow like a gentle melody, melting worries away.',
    emoji: '🎵',
  },
];

export const I18N = {
  zh: {
    brandTitle: '星辰圣诞夜',
    brandSubtitle: '3D 粒子奇境',
    statusQuiet: '圣诞树 | 静谧',
    statusBloom: '圣诞树 | 绽放',
    bloomBtn: '粒子绽放',
    gatherBtn: '聚拢成树',
    memories: '回忆相册',
    wish: '许愿流星',
    musicOn: '音乐开',
    musicOff: '音乐',
    theme: '极光主题',
    guide: '操作指南',
    resetView: '重置视角',
    uploadPhoto: '上传照片到相框',
    replacePhoto: '替换此相框照片',
    wishPlaceholder: '写下你的圣诞愿望，化作流星飞向树顶...',
    sendWish: '放飞流星',
    wishDefaultAuthor: '旅人',
    countdownLabel: '距离圣诞节',
    countdownToday: '圣诞快乐！',
    days: '天',
    hours: '时',
    mins: '分',
    secs: '秒',
    hintDesktop: '拖拽旋转 · 滚轮缩放 · 点击礼盒拆惊喜 · 点击相框看回忆',
    hintMobile: '单指旋转 · 双指缩放 · 点击礼盒与相框互动',
    giftOpenedTitle: '拆开圣诞礼盒',
    close: '关闭',
    themeNames: {
      aurora: '翡翠极光',
      nebula: '星云紫夜',
      warm: '暖冬金红',
    },
    guideItems: [
      { title: '粒子化展开', desc: '点击“粒子绽放”按钮，圣诞树、螺旋灯带、挂饰彩球、相框与礼盒将同时粒子化升腾展开为漫天星河。' },
      { title: '回忆相框', desc: '点击树旁悬浮的发光相框可查看回忆故事，也支持上传你的本地照片挂上圣诞树。' },
      { title: '拆开礼盒', desc: '无论在静谧模式还是绽放模式，点击任意红绿白丝带礼盒都能拆开专属圣诞祝福。' },
      { title: '许愿流星', desc: '输入祝福语并放飞，一颗金色流星将划破极光夜空，点亮树顶星。' },
    ],
  },
  en: {
    brandTitle: 'Starlight Xmas',
    brandSubtitle: '3D Particle Wonderland',
    statusQuiet: 'Tree | Serene',
    statusBloom: 'Tree | Bloomed',
    bloomBtn: 'Particle Bloom',
    gatherBtn: 'Gather Tree',
    memories: 'Memories',
    wish: 'Make a Wish',
    musicOn: 'Music On',
    musicOff: 'Music',
    theme: 'Aurora Theme',
    guide: 'Guide',
    resetView: 'Reset View',
    uploadPhoto: 'Upload Photo to Frame',
    replacePhoto: 'Replace Frame Photo',
    wishPlaceholder: 'Write your Christmas wish and launch a shooting star...',
    sendWish: 'Launch Wish',
    wishDefaultAuthor: 'Traveler',
    countdownLabel: 'Christmas Eve',
    countdownToday: 'Merry Christmas!',
    days: 'd',
    hours: 'h',
    mins: 'm',
    secs: 's',
    hintDesktop: 'Drag to orbit · Scroll to zoom · Click gifts & frames to interact',
    hintMobile: 'Swipe to orbit · Pinch to zoom · Tap gifts & frames',
    giftOpenedTitle: 'Gift Unwrapped',
    close: 'Close',
    themeNames: {
      aurora: 'Emerald Aurora',
      nebula: 'Nebula Violet',
      warm: 'Warm Golden',
    },
    guideItems: [
      { title: 'Particle Bloom', desc: 'Click "Particle Bloom" to dissolve the tree, garlands, ornaments, frames, and gift boxes into a floating galaxy.' },
      { title: 'Memory Frames', desc: 'Tap any floating glowing photo frame to read its story or upload your own photo onto the tree.' },
      { title: 'Unwrap Gifts', desc: 'Click any gift box—on the ground or floating in bloom mode—to reveal a festive blessing.' },
      { title: 'Shooting Star Wish', desc: 'Send a wish to launch a golden shooting star toward the tree-top star.' },
    ],
  },
} as const;
