/**
 * Explainable Incident Similarity Engine
 * Combines TF-IDF vector cosine similarity for unstructured narratives
 * with weighted Jaccard similarity across structured metadata attributes.
 */

// Stop words list for cleaning English text
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can',
  'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t',
  'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have',
  'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself',
  'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into',
  'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself',
  'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves',
  'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so',
  'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there',
  'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to',
  'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were',
  'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s',
  'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re',
  'you\'ve', 'your', 'yours', 'yourself', 'yourselves'
]);

function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 2 && !STOP_WORDS.has(token));
}

function computeTF(tokens) {
  const tf = {};
  if (tokens.length === 0) return tf;
  for (const token of tokens) {
    tf[token] = (tf[token] || 0) + 1;
  }
  for (const token in tf) {
    tf[token] = tf[token] / tokens.length;
  }
  return tf;
}

function computeCosineSimilarity(tf1, tf2, idf) {
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  const terms = new Set([...Object.keys(tf1), ...Object.keys(tf2)]);
  for (const term of terms) {
    const weight = idf[term] || 1;
    const v1 = (tf1[term] || 0) * weight;
    const v2 = (tf2[term] || 0) * weight;

    dotProduct += v1 * v2;
    mag1 += v1 * v1;
    mag2 += v2 * v2;
  }

  if (mag1 === 0 || mag2 === 0) return 0;
  return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
}

function computeJaccardSimilarity(arr1, arr2) {
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) return 0;
  if (arr1.length === 0 && arr2.length === 0) return 0;

  const set1 = new Set(arr1.map(s => String(s).toLowerCase().trim()));
  const set2 = new Set(arr2.map(s => String(s).toLowerCase().trim()));

  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return union.size === 0 ? 0 : intersection.size / union.size;
}

export function calculateIncidentSimilarity(target, candidate, corpus = []) {
  // 1. Category Similarity (Gate & Weight: 0.25)
  const isExactCategory = target.fraud_category === candidate.fraud_category;
  const categoryScore = isExactCategory ? 1.0 : 0.1;

  // 2. TF-IDF Text Narrative Similarity (Weight: 0.35)
  const targetTokens = tokenize(`${target.title} ${target.description}`);
  const candidateTokens = tokenize(`${candidate.title} ${candidate.description}`);

  // Build lightweight IDF from candidate and corpus
  const docTokensList = [targetTokens, candidateTokens, ...corpus.map(c => tokenize(`${c.title} ${c.description}`))];
  const docCount = docTokensList.length;
  const idf = {};
  for (const tokens of docTokensList) {
    const seen = new Set(tokens);
    for (const term of seen) {
      idf[term] = (idf[term] || 0) + 1;
    }
  }
  for (const term in idf) {
    idf[term] = Math.log((docCount + 1) / (idf[term] + 1)) + 1;
  }

  const tfTarget = computeTF(targetTokens);
  const tfCandidate = computeTF(candidateTokens);
  const textScore = computeCosineSimilarity(tfTarget, tfCandidate, idf);

  // 3. Platform & Channel (Weight: 0.15)
  let platformScore = 0;
  if (target.platform && candidate.platform) {
    platformScore += target.platform.toLowerCase() === candidate.platform.toLowerCase() ? 0.7 : 0;
  }
  if (target.contact_channel && candidate.contact_channel) {
    platformScore += target.contact_channel.toLowerCase() === candidate.contact_channel.toLowerCase() ? 0.3 : 0;
  }

  // 4. Fraud Techniques & Warning Signs (Weight: 0.15)
  const targetTechniques = Array.isArray(target.fraud_techniques) ? target.fraud_techniques : [];
  const candidateTechniques = Array.isArray(candidate.fraud_techniques) ? candidate.fraud_techniques : [];
  const techScore = computeJaccardSimilarity(targetTechniques, candidateTechniques);

  // 5. Journey Stages (Weight: 0.10)
  const targetStages = Array.isArray(target.fraud_journey_stages) ? target.fraud_journey_stages : [];
  const candidateStages = Array.isArray(candidate.fraud_journey_stages) ? candidate.fraud_journey_stages : [];
  const stageScore = computeJaccardSimilarity(targetStages, candidateStages);

  // Weighted composite score (0 to 100)
  // If categories differ completely, cap the max composite score to prevent spurious matches
  const rawScore = (
    categoryScore * 0.25 +
    textScore * 0.35 +
    platformScore * 0.15 +
    techScore * 0.15 +
    stageScore * 0.10
  ) * 100;

  const finalScore = isExactCategory ? Math.round(rawScore) : Math.min(35, Math.round(rawScore));

  // Shared and differing characteristics for explainability
  const matchingFeatures = [];
  const differingFeatures = [];

  if (isExactCategory) matchingFeatures.push(`Category: ${target.fraud_category}`);
  else differingFeatures.push(`Different Category (${candidate.fraud_category})`);

  if (target.platform && candidate.platform && target.platform.toLowerCase() === candidate.platform.toLowerCase()) {
    matchingFeatures.push(`Platform: ${target.platform}`);
  } else if (candidate.platform) {
    differingFeatures.push(`Different Platform (${candidate.platform})`);
  }

  if (target.payment_method && candidate.payment_method && target.payment_method.toLowerCase() === candidate.payment_method.toLowerCase()) {
    matchingFeatures.push(`Payment Method: ${target.payment_method}`);
  }

  for (const tech of candidateTechniques) {
    if (targetTechniques.some(t => t.toLowerCase() === tech.toLowerCase())) {
      matchingFeatures.push(tech);
    }
  }

  for (const stage of candidateStages) {
    if (targetStages.some(s => s.toLowerCase() === stage.toLowerCase())) {
      matchingFeatures.push(`Stage: ${stage}`);
    }
  }

  return {
    score: Math.min(100, Math.max(0, finalScore)),
    matchingFeatures: [...new Set(matchingFeatures)],
    differingFeatures: [...new Set(differingFeatures)],
    textScore: Math.round(textScore * 100),
    isEligibleMatch: finalScore >= 40 // Weak match threshold
  };
}

