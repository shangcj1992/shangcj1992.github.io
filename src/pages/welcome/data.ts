import photo01 from './assets/photo-01.jpg';
import photo02 from './assets/photo-02.jpg';
import photo03 from './assets/photo-03.jpeg';
import photo04 from './assets/photo-04.jpg';
import photo05 from './assets/photo-05.jpg';
import photo06 from './assets/photo-06.jpg';
import photo07 from './assets/photo-07.jpg';
import photo08 from './assets/photo-08.jpg';
import photo09 from './assets/photo-09.jpg';

export interface PolaroidMemory {
  id: string;
  src: string;
  tag: string;
  title: string;
  caption: string;
  tiltDeg: number;
  objectPosition: string;
}

export const WELCOME_CONFIG = {
  recipientName: '琪琪宝贝',
  trainCode: 'T1556 · 归途专列',
  originStation: '思念那头',
  destinationStation: '我的怀抱',
  departureTimeLabel: '10:48 发车',
  arrivalTimeLabel: '12:06 抵达',
  arrivalDateLabel: '2026.12.29 · T1556 (10:48-12:06)',
  letterSalutation: '致我最想念的琪琪宝贝：',
  letterParagraphs: [
    '越靠近 29 号的列车时刻，时间好像就越忍不住加快脚步，又忍不住显得有一点点慢。',
    '翻出你这些存满可爱和温柔的照片，每一张都让人想隔着屏幕先抱你一下——不管是暖暖落日下被风吹起的发梢，还是砖墙亮灯圣诞树下笑得弯弯的眼睛。',
    '火车会带着冬天的风景一路往这里驶来。你只管稳稳地坐好、别着凉，剩下的接风、热茶和满满的抱抱，我都已经提前留好位子等你啦。',
  ],
  letterSignature: '在站台与冬天里等你的人',
  hugButtonLabel: '列车靠近中 · 先收下一个抱抱',
  arrivedButtonLabel: '琪琪宝贝到站啦 · 再抱一次',
  hugModalTitle: '抱抱发射成功 💖',
  hugModalMessage: '不管列车离终点还有多少公里，这一秒先把全世界的暖气和温柔都先分你一半，路上平平安安，12:06 准时抵达我的怀抱，不见不散！',
};

export const WELCOME_MEMORIES: PolaroidMemory[] = [
  {
    id: 'qiqi-08',
    src: photo08,
    tag: '01 · 心动特写',
    title: '眼眸里的星光',
    caption: '凑这么近望过来的一瞬间，清亮亮的眼睛像装进了一整片星河，心跳瞬间漏了半拍。',
    tiltDeg: -1.6,
    objectPosition: '50% 45%',
  },
  {
    id: 'qiqi-09',
    src: photo09,
    tag: '02 · 灵动指尖',
    title: '托腮与酒红波点',
    caption: '轻托下巴的酒红波点美甲配着细细的项链，温柔里藏着几分俏皮，怎么看都移不开眼。',
    tiltDeg: 1.7,
    objectPosition: '48% 50%',
  },
  {
    id: 'qiqi-01',
    src: photo01,
    tag: '03 · 温柔眉眼',
    title: '想念开始的模样',
    caption: '每次翻到这张照片，看到你这样笑着望过来，一整天的风尘一下子就软下来。',
    tiltDeg: -1.8,
    objectPosition: '50% 24%',
  },
  {
    id: 'qiqi-02',
    src: photo02,
    tag: '04 · 清甜日常',
    title: '发卡与轻浅笑意',
    caption: '简简单单别起碎发，哪怕什么话都不说，光看着你的眉眼就已经开心很久。',
    tiltDeg: 1.6,
    objectPosition: '50% 22%',
  },
  {
    id: 'qiqi-03',
    src: photo03,
    tag: '05 · 近在咫尺',
    title: '亮晶晶的小世界',
    caption: '靠在软绵绵的抱枕里，眼睛里装满了干净明亮的光，真想立刻过去揉揉你头发。',
    tiltDeg: -1.4,
    objectPosition: '50% 25%',
  },
  {
    id: 'qiqi-04',
    src: photo04,
    tag: '06 · 巷陌烟火',
    title: '石阶上的粉色微风',
    caption: '穿着喜欢的粉色外套回过头，连角落里晒太阳的小猫都悄悄停下来看你。',
    tiltDeg: 1.9,
    objectPosition: '50% 20%',
  },
  {
    id: 'qiqi-05',
    src: photo05,
    tag: '07 · 落日余晖',
    title: '被夕阳偏爱的一秒',
    caption: '金色的光刚好落在你的肩头和发梢，那一刻整条路都像是特意为你亮起的电影镜头。',
    tiltDeg: -1.7,
    objectPosition: '50% 18%',
  },
  {
    id: 'qiqi-06',
    src: photo06,
    tag: '08 · 夜色暖灯',
    title: '小巷灯光等你归',
    caption: '红砖墙上方一串一串亮起的暖黄灯火，好像都在陪我等这趟奔赴而来的火车。',
    tiltDeg: 1.5,
    objectPosition: '50% 22%',
  },
  {
    id: 'qiqi-07',
    src: photo07,
    tag: '09 · 冬日礼物',
    title: '捧着星光的圣诞女孩',
    caption: '把挂满白色蝴蝶结的小圣诞树捧在手心，今年冬天有琪琪宝贝在身边才算完整。',
    tiltDeg: -1.2,
    objectPosition: '50% 22%',
  },
];
