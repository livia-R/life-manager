// 文本相似度计算（用于任务-计划自动关联）

export function calculateSimilarity(text1: string, text2: string): number {
  // 简单的分词 + 余弦相似度
  const tokens1 = tokenize(text1);
  const tokens2 = tokenize(text2);

  if (tokens1.length === 0 || tokens2.length === 0) return 0;

  // 构建词频向量
  const vec1 = buildVector(tokens1, tokens2);
  const vec2 = buildVector(tokens2, tokens1);

  // 计算余弦相似度
  const dotProduct = vec1.reduce((sum, v, i) => sum + v * vec2[i], 0);
  const magnitude1 = Math.sqrt(vec1.reduce((sum, v) => sum + v * v, 0));
  const magnitude2 = Math.sqrt(vec2.reduce((sum, v) => sum + v * v, 0));

  if (magnitude1 === 0 || magnitude2 === 0) return 0;
  return dotProduct / (magnitude1 * magnitude2);
}

function tokenize(text: string): string[] {
  // 简单的中英文分词：按空格、标点分割，过滤空字符串
  return text
    .toLowerCase()
    .replace(/[，。！？、；：""''【】《》\(\)\[\]\{\}]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 0);
}

function buildVector(tokens1: string[], tokens2: string[]): number[] {
  const allTokens = Array.from(new Set([...tokens1, ...tokens2]));
  const freq: Record<string, number> = {};
  tokens1.forEach(t => { freq[t] = (freq[t] || 0) + 1; });
  return allTokens.map(t => freq[t] || 0);
}

// 判断相似度是否超过阈值（默认 80%）
export function isSimilarEnough(text1: string, text2: string, threshold = 0.8): boolean {
  return calculateSimilarity(text1, text2) >= threshold;
}
