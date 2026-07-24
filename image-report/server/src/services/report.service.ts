import { v4 as uuidv4 } from 'uuid';

interface ReportInput {
  gender: string;
  age: number;
  stylePreference: string[];
  description?: string;
  imagePath: string;
}

interface FacialAnalysis {
  faceShape: string;
  faceShapeDesc: string;
  features: { name: string; score: number; comment: string }[];
  skinScore: number;
  skinComment: string;
  overallScore: number;
}

interface OutfitAdvice {
  styleTypes: { name: string; desc: string; matchScore: number }[];
  colorPalette: { name: string; hex: string }[];
  items: { name: string; reason: string; category: string }[];
}

interface HairstyleRecommend {
  faceShapeMatch: string;
  hairstyles: { name: string; desc: string; matchScore: number; tags: string[] }[];
  hairColors: { name: string; hex: string; reason: string }[];
}

interface OverallScore {
  total: number;
  dimensions: { name: string; score: number; comment: string }[];
  suggestions: string[];
}

export interface ReportData {
  id: string;
  createdAt: string;
  imageUrl: string;
  facialAnalysis: FacialAnalysis;
  outfitAdvice: OutfitAdvice;
  hairstyleRecommend: HairstyleRecommend;
  overallScore: OverallScore;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomScore(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

const faceShapes = [
  { name: '鹅蛋脸', desc: '面部线条流畅，比例匀称，是最为理想的脸型' },
  { name: '圆脸', desc: '面部圆润饱满，给人亲切温和的感觉' },
  { name: '方脸', desc: '下颌线条分明，给人坚毅大气的感觉' },
  { name: '长脸', desc: '面部修长，给人优雅知性的感觉' },
  { name: '心形脸', desc: '额头饱满，下巴尖细，给人甜美精致的感觉' },
  { name: '菱形脸', desc: '颧骨突出，面部立体感强，给人高级感' },
];

const featureNames = ['眼睛', '鼻子', '嘴巴', '眉毛', '耳朵'];

const featureComments: Record<string, string[]> = {
  '眼睛': ['眼睛明亮有神，眼型优美', '眼距适中，眼神温柔', '眼型偏长，很有魅力', '双眼皮褶皱自然，非常好看'],
  '鼻子': ['鼻梁挺拔，鼻型精致', '鼻型小巧，与面部比例协调', '鼻翼宽度适中，非常标准', '鼻尖微翘，很有辨识度'],
  '嘴巴': ['唇形饱满，嘴角上扬', '嘴唇薄厚适中，线条清晰', '唇色自然红润，非常健康', '嘴型偏小，给人精致感'],
  '眉毛': ['眉型自然，浓密适中', '眉形修长，弧度优美', '眉毛浓密有型，很有精神', '眉距适中，与眼型搭配和谐'],
  '耳朵': ['耳朵大小适中，位置标准', '耳型小巧贴头，非常好看', '耳垂饱满，很有福气', '耳朵轮廓清晰，比例协调'],
};

const skinComments = [
  '皮肤状态良好，肤色均匀有光泽',
  '肤质细腻，毛孔较小，整体状态不错',
  '皮肤偏干，建议加强保湿护理',
  '肤色偏暗，建议注意防晒和美白',
  '皮肤状态健康，保持良好作息即可',
];

const styleTypesMap: Record<string, { name: string; desc: string }[]> = {
  '简约': [
    { name: '极简风', desc: '以黑白灰为主调，线条简洁利落' },
    { name: '通勤风', desc: '干练优雅的职场穿搭' },
    { name: '日系简约', desc: '舒适自然的日常穿搭' },
  ],
  '时尚': [
    { name: '街头潮流', desc: '前卫个性的潮流穿搭' },
    { name: '轻奢风', desc: '品质感十足的精致穿搭' },
    { name: '混搭风', desc: '大胆撞色，个性十足' },
  ],
  '优雅': [
    { name: '法式优雅', desc: '浪漫优雅的法式风情' },
    { name: '知性风', desc: '优雅知性的成熟穿搭' },
    { name: '名媛风', desc: '高贵典雅的精致穿搭' },
  ],
  '运动': [
    { name: '运动休闲', desc: '舒适活力的运动风穿搭' },
    { name: 'Athleisure', desc: '运动与时尚的完美结合' },
    { name: '户外风', desc: '功能性与时尚感兼具' },
  ],
};

const colorPalettes = [
  [{ name: '奶油白', hex: '#FFFDD0' }, { name: '燕麦色', hex: '#D4B896' }, { name: '浅驼色', hex: '#C4A882' }, { name: '暖棕色', hex: '#8B6914' }],
  [{ name: '雾霾蓝', hex: '#6B8E9B' }, { name: '浅灰色', hex: '#C4C4C4' }, { name: '深蓝色', hex: '#2C3E50' }, { name: '白色', hex: '#FFFFFF' }],
  [{ name: '樱花粉', hex: '#FFB7C5' }, { name: '薰衣草紫', hex: '#9B89B3' }, { name: '米白色', hex: '#F5F5DC' }, { name: '浅蓝色', hex: '#AEC6CF' }],
  [{ name: '橄榄绿', hex: '#556B2F' }, { name: '焦糖色', hex: '#CD853F' }, { name: '深棕色', hex: '#654321' }, { name: '米色', hex: '#F5F5DC' }],
  [{ name: '经典黑', hex: '#1A1A1A' }, { name: '纯白色', hex: '#FFFFFF' }, { name: '灰色', hex: '#808080' }, { name: '酒红色', hex: '#722F37' }],
];

const outfitItems: Record<string, { name: string; reason: string }[]> = {
  '上装': [
    { name: 'Oversize西装外套', reason: '提升气场，修饰身形' },
    { name: '针织开衫', reason: '温柔百搭，适合叠穿' },
    { name: '真丝衬衫', reason: '提升质感，优雅大方' },
    { name: '高领毛衣', reason: '修饰颈部线条，显气质' },
  ],
  '下装': [
    { name: '高腰直筒裤', reason: '拉长腿部比例，修饰腿型' },
    { name: 'A字半裙', reason: '修饰腰臀比，优雅得体' },
    { name: '阔腿裤', reason: '舒适大气，显高显瘦' },
    { name: '九分裤', reason: '露出脚踝，轻盈时髦' },
  ],
  '配饰': [
    { name: '丝巾', reason: '点缀造型，提升精致度' },
    { name: '金属质感耳环', reason: '增添时尚感，修饰脸型' },
    { name: '腰带', reason: '强调腰线，优化比例' },
    { name: '简约手表', reason: '提升整体质感' },
  ],
};

const hairstyles = [
  { name: '法式慵懒卷', desc: '自然蓬松的卷发，营造浪漫随性的氛围', tags: ['浪漫', '慵懒', '时尚'] },
  { name: '空气感短发', desc: '轻盈蓬松的短发，清爽利落又有型', tags: ['清爽', '干练', '个性'] },
  { name: '中分长直发', desc: '自然垂顺的长直发，优雅大方', tags: ['优雅', '知性', '经典'] },
  { name: '锁骨发', desc: '长度到锁骨的LOB头，百搭不挑人', tags: ['百搭', '时髦', '好打理'] },
  { name: '侧分波浪卷', desc: '大弧度波浪卷，女人味十足', tags: ['妩媚', '成熟', '优雅'] },
  { name: '丸子头', desc: '高扎丸子头，减龄又有活力', tags: ['减龄', '活力', '可爱'] },
  { name: '低马尾', desc: '优雅的低扎马尾，适合正式场合', tags: ['优雅', '正式', '大方'] },
  { name: '层次感中长发', desc: '修剪出层次的中长发，蓬松有型', tags: ['蓬松', '自然', '好打理'] },
];

const hairColors = [
  { name: '自然黑茶', hex: '#3B2F2F', reason: '自然低调，适合各种场合' },
  { name: '焦糖棕', hex: '#8B4513', reason: '温暖显白，提升气色' },
  { name: '蜂蜜茶色', hex: '#C68E17', reason: '柔和明亮，时尚感十足' },
  { name: '冷棕色', hex: '#6B4423', reason: '低调有质感，不挑肤色' },
  { name: '黑蓝色', hex: '#1C3144', reason: '个性独特，光线下有蓝色光泽' },
  { name: '玫瑰金', hex: '#B76E79', reason: '温柔时尚，很有女人味' },
];

const suggestions = [
  '建议日常注重基础护肤，保持肌肤水润光泽',
  '可以尝试一些配饰来提升整体造型的精致度',
  '注意色彩搭配，选择适合自己肤色的颜色',
  '保持良好的体态和仪态，比穿搭更重要',
  '定期修剪发型，保持发型的整洁有型',
  '投资几件质感好的基础单品，比追逐潮流更重要',
  '注意眉形的修饰，好的眉形能提升整体气质',
  '适当尝试不同风格，找到最适合自己的穿搭方向',
  '注重细节，如指甲、手部护理等',
  '保持自信的微笑是最好的装饰',
];

export function generateReport(input: ReportInput): ReportData {
  const { gender, age, stylePreference, imagePath } = input;

  // 面部分析
  const faceShape = randomChoice(faceShapes);
  const features = featureNames.map(name => ({
    name,
    score: randomScore(7, 9.8),
    comment: randomChoice(featureComments[name]),
  }));
  const skinScore = randomScore(7, 9.5);
  const facialAnalysis: FacialAnalysis = {
    faceShape: faceShape.name,
    faceShapeDesc: faceShape.desc,
    features,
    skinScore,
    skinComment: randomChoice(skinComments),
    overallScore: randomScore(7.5, 9.5),
  };

  // 穿搭建议
  const preferredStyles = stylePreference.length > 0 ? stylePreference : ['简约', '时尚'];
  const allStyles = preferredStyles.flatMap(s => styleTypesMap[s] || []);
  const styleTypes = (allStyles.length > 0 ? allStyles : styleTypesMap['简约']).map(s => ({
    ...s,
    matchScore: randomScore(75, 98),
  }));
  const outfitAdvice: OutfitAdvice = {
    styleTypes,
    colorPalette: randomChoice(colorPalettes),
    items: Object.entries(outfitItems).flatMap(([category, items]) =>
      items.slice(0, 2).map(item => ({ ...item, category }))
    ),
  };

  // 发型推荐
  const selectedHairstyles = [...hairstyles]
    .sort(() => Math.random() - 0.5)
    .slice(0, 4)
    .map(h => ({ ...h, matchScore: randomScore(78, 97) }));
  const hairstyleRecommend: HairstyleRecommend = {
    faceShapeMatch: faceShape.name,
    hairstyles: selectedHairstyles,
    hairColors: hairColors.sort(() => Math.random() - 0.5).slice(0, 3),
  };

  // 整体评分
  const dimensions = [
    { name: '面部轮廓', score: randomScore(7, 9.5), comment: '面部线条流畅，比例协调' },
    { name: '五官精致度', score: randomScore(7, 9.5), comment: '五官立体，辨识度高' },
    { name: '肤质状态', score: randomScore(7, 9.5), comment: '皮肤状态良好' },
    { name: '气质印象', score: randomScore(7, 9.5), comment: '气质出众，给人留下深刻印象' },
    { name: '造型潜力', score: randomScore(7.5, 9.8), comment: '可塑性强，适合多种风格' },
  ];
  const total = Math.round(dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length * 10) / 10;
  const overallScore: OverallScore = {
    total,
    dimensions,
    suggestions: suggestions.sort(() => Math.random() - 0.5).slice(0, 5),
  };

  return {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    imageUrl: imagePath ? `/uploads/${imagePath.split('/').pop()}` : '',
    facialAnalysis,
    outfitAdvice,
    hairstyleRecommend,
    overallScore,
  };
}
