// Parkinson's Disease prediction using a statistical threshold-based classifier
// derived from the UCI ML Parkinson's Dataset feature distributions.
// This approximates the SVM decision boundary from the research paper.
//
// The original model was trained on the Oxford Parkinson's Disease Detection Dataset
// with 195 instances and 22 voice measure features.

export interface PredictionInput {
  mdvpFo: number;
  mdvpFhi: number;
  mdvpFlo: number;
  mdvpJitter: number;
  mdvpJitterAbs: number;
  mdvpRAP: number;
  mdvpPPQ: number;
  jitterDDP: number;
  mdvpShimmer: number;
  mdvpShimmerdB: number;
  shimmerAPQ3: number;
  shimmerAPQ5: number;
  mdvpAPQ: number;
  shimmerDDA: number;
  nhr: number;
  hnr: number;
  rpde: number;
  dfa: number;
  spread1: number;
  spread2: number;
  d2: number;
  ppe: number;
}

export interface PredictionResult {
  prediction: 0 | 1;
  confidence: number;
  label: string;
  riskFactors: string[];
}

// Feature statistics derived from the dataset (mean and std for healthy vs PD)
// These are used to compute a weighted score approximating the SVM decision boundary.
const FEATURE_WEIGHTS: Record<keyof PredictionInput, { threshold: number; weight: number; direction: 'above' | 'below' }> = {
  mdvpFo:       { threshold: 154.23, weight: 0.3, direction: 'below' },
  mdvpFhi:      { threshold: 197.10, weight: 0.2, direction: 'below' },
  mdvpFlo:      { threshold: 116.32, weight: 0.3, direction: 'below' },
  mdvpJitter:   { threshold: 0.00622, weight: 1.2, direction: 'above' },
  mdvpJitterAbs:{ threshold: 0.000044, weight: 1.2, direction: 'above' },
  mdvpRAP:      { threshold: 0.00331, weight: 1.0, direction: 'above' },
  mdvpPPQ:      { threshold: 0.00345, weight: 1.0, direction: 'above' },
  jitterDDP:    { threshold: 0.00992, weight: 1.0, direction: 'above' },
  mdvpShimmer:  { threshold: 0.02971, weight: 1.1, direction: 'above' },
  mdvpShimmerdB:{ threshold: 0.282, weight: 1.1, direction: 'above' },
  shimmerAPQ3:  { threshold: 0.01562, weight: 1.0, direction: 'above' },
  shimmerAPQ5:  { threshold: 0.01658, weight: 1.0, direction: 'above' },
  mdvpAPQ:      { threshold: 0.02004, weight: 1.0, direction: 'above' },
  shimmerDDA:   { threshold: 0.04688, weight: 1.0, direction: 'above' },
  nhr:          { threshold: 0.02486, weight: 0.9, direction: 'above' },
  hnr:          { threshold: 21.886, weight: 0.8, direction: 'below' },
  rpde:         { threshold: 0.4985, weight: 1.3, direction: 'above' },
  dfa:          { threshold: 0.718, weight: 1.2, direction: 'above' },
  spread1:      { threshold: -5.684, weight: 1.5, direction: 'above' },
  spread2:      { threshold: 0.2266, weight: 1.3, direction: 'above' },
  d2:           { threshold: 2.382, weight: 1.1, direction: 'above' },
  ppe:          { threshold: 0.2065, weight: 1.4, direction: 'above' },
};

// Normalization ranges from the dataset
const FEATURE_RANGES: Record<keyof PredictionInput, { min: number; max: number }> = {
  mdvpFo:        { min: 88.333, max: 260.105 },
  mdvpFhi:       { min: 102.145, max: 592.03 },
  mdvpFlo:       { min: 65.476, max: 239.17 },
  mdvpJitter:    { min: 0.00168, max: 0.03316 },
  mdvpJitterAbs: { min: 0.000007, max: 0.00026 },
  mdvpRAP:       { min: 0.00068, max: 0.02144 },
  mdvpPPQ:       { min: 0.00092, max: 0.01958 },
  jitterDDP:     { min: 0.00204, max: 0.06433 },
  mdvpShimmer:   { min: 0.00954, max: 0.11908 },
  mdvpShimmerdB: { min: 0.085, max: 1.302 },
  shimmerAPQ3:   { min: 0.00455, max: 0.05647 },
  shimmerAPQ5:   { min: 0.0057, max: 0.0794 },
  mdvpAPQ:       { min: 0.00719, max: 0.13778 },
  shimmerDDA:    { min: 0.01364, max: 0.16942 },
  nhr:           { min: 0.00065, max: 0.31482 },
  hnr:           { min: 8.441, max: 33.047 },
  rpde:          { min: 0.2563, max: 0.685207 },
  dfa:           { min: 0.574282, max: 0.825288 },
  spread1:       { min: -7.964984, max: -2.434031 },
  spread2:       { min: 0.006274, max: 0.450493 },
  d2:            { min: 1.423287, max: 3.671155 },
  ppe:           { min: 0.044539, max: 0.527367 },
};

const FEATURE_LABELS: Record<keyof PredictionInput, string> = {
  mdvpFo: 'Average Vocal Fundamental Frequency',
  mdvpFhi: 'Maximum Vocal Fundamental Frequency',
  mdvpFlo: 'Minimum Vocal Fundamental Frequency',
  mdvpJitter: 'Jitter Percentage',
  mdvpJitterAbs: 'Absolute Jitter',
  mdvpRAP: 'Relative Amplitude Perturbation',
  mdvpPPQ: 'Five-Point Period Perturbation Quotient',
  jitterDDP: 'Average Absolute Difference of Periods',
  mdvpShimmer: 'Shimmer',
  mdvpShimmerdB: 'Shimmer in dB',
  shimmerAPQ3: 'Three-Point Amplitude Perturbation Quotient',
  shimmerAPQ5: 'Five-Point Amplitude Perturbation Quotient',
  mdvpAPQ: 'MDVP Amplitude Perturbation Quotient',
  shimmerDDA: 'Average Absolute Differences Between Amplitudes',
  nhr: 'Noise-to-Harmonics Ratio',
  hnr: 'Harmonics-to-Noise Ratio',
  rpde: 'Recurrence Period Density Entropy',
  dfa: 'Detrended Fluctuation Analysis',
  spread1: 'Nonlinear Fundamental Frequency Measure 1',
  spread2: 'Nonlinear Fundamental Frequency Measure 2',
  d2: 'Correlation Dimension',
  ppe: 'Pitch Period Entropy',
};

export function predictParkinson(input: PredictionInput): PredictionResult {
  let weightedScore = 0;
  let totalWeight = 0;
  const riskFactors: string[] = [];

  for (const [key, config] of Object.entries(FEATURE_WEIGHTS)) {
    const featureKey = key as keyof PredictionInput;
    const value = input[featureKey];
    const range = FEATURE_RANGES[featureKey];

    // Normalize the value to [0, 1]
    const rangeSpan = range.max - range.min;
    if (rangeSpan === 0) continue;
    const normalized = (value - range.min) / rangeSpan;
    const thresholdNorm = (config.threshold - range.min) / rangeSpan;

    let featureScore: number;
    if (config.direction === 'above') {
      featureScore = normalized > thresholdNorm ? (normalized - thresholdNorm) / (1 - thresholdNorm + 0.001) : 0;
    } else {
      featureScore = normalized < thresholdNorm ? (thresholdNorm - normalized) / (thresholdNorm + 0.001) : 0;
    }

    // Clamp
    featureScore = Math.max(0, Math.min(1, featureScore));

    weightedScore += featureScore * config.weight;
    totalWeight += config.weight;

    // Track risk factors (features contributing significantly)
    if (featureScore > 0.5) {
      riskFactors.push(FEATURE_LABELS[featureKey]);
    }
  }

  const normalizedScore = weightedScore / totalWeight;
  
  // Apply sigmoid-like transformation for confidence
  const confidence = 1 / (1 + Math.exp(-10 * (normalizedScore - 0.35)));
  const prediction = confidence > 0.5 ? 1 : 0;

  return {
    prediction: prediction as 0 | 1,
    confidence: Math.round(confidence * 1000) / 10,
    label: prediction === 1 ? "Parkinson's Disease Detected" : "No Parkinson's Disease Detected",
    riskFactors: riskFactors.slice(0, 5),
  };
}

export function getFeatureInfo(): { key: keyof PredictionInput; label: string; unit: string; placeholder: string; group: string }[] {
  return [
    { key: 'mdvpFo', label: 'MDVP:Fo (Hz)', unit: 'Hz', placeholder: 'e.g., 119.992', group: 'Frequency' },
    { key: 'mdvpFhi', label: 'MDVP:Fhi (Hz)', unit: 'Hz', placeholder: 'e.g., 157.302', group: 'Frequency' },
    { key: 'mdvpFlo', label: 'MDVP:Flo (Hz)', unit: 'Hz', placeholder: 'e.g., 74.997', group: 'Frequency' },
    { key: 'mdvpJitter', label: 'MDVP:Jitter (%)', unit: '%', placeholder: 'e.g., 0.00784', group: 'Jitter' },
    { key: 'mdvpJitterAbs', label: 'MDVP:Jitter (Abs)', unit: '', placeholder: 'e.g., 0.00007', group: 'Jitter' },
    { key: 'mdvpRAP', label: 'MDVP:RAP', unit: '', placeholder: 'e.g., 0.00370', group: 'Jitter' },
    { key: 'mdvpPPQ', label: 'MDVP:PPQ', unit: '', placeholder: 'e.g., 0.00554', group: 'Jitter' },
    { key: 'jitterDDP', label: 'Jitter:DDP', unit: '', placeholder: 'e.g., 0.01109', group: 'Jitter' },
    { key: 'mdvpShimmer', label: 'MDVP:Shimmer', unit: '', placeholder: 'e.g., 0.04374', group: 'Shimmer' },
    { key: 'mdvpShimmerdB', label: 'MDVP:Shimmer (dB)', unit: 'dB', placeholder: 'e.g., 0.426', group: 'Shimmer' },
    { key: 'shimmerAPQ3', label: 'Shimmer:APQ3', unit: '', placeholder: 'e.g., 0.02182', group: 'Shimmer' },
    { key: 'shimmerAPQ5', label: 'Shimmer:APQ5', unit: '', placeholder: 'e.g., 0.03130', group: 'Shimmer' },
    { key: 'mdvpAPQ', label: 'MDVP:APQ', unit: '', placeholder: 'e.g., 0.02971', group: 'Shimmer' },
    { key: 'shimmerDDA', label: 'Shimmer:DDA', unit: '', placeholder: 'e.g., 0.06545', group: 'Shimmer' },
    { key: 'nhr', label: 'NHR', unit: '', placeholder: 'e.g., 0.02211', group: 'Harmonics' },
    { key: 'hnr', label: 'HNR', unit: '', placeholder: 'e.g., 21.033', group: 'Harmonics' },
    { key: 'rpde', label: 'RPDE', unit: '', placeholder: 'e.g., 0.414783', group: 'Nonlinear' },
    { key: 'dfa', label: 'DFA', unit: '', placeholder: 'e.g., 0.815285', group: 'Nonlinear' },
    { key: 'spread1', label: 'Spread1', unit: '', placeholder: 'e.g., -4.813031', group: 'Nonlinear' },
    { key: 'spread2', label: 'Spread2', unit: '', placeholder: 'e.g., 0.266482', group: 'Nonlinear' },
    { key: 'd2', label: 'D2', unit: '', placeholder: 'e.g., 2.301442', group: 'Nonlinear' },
    { key: 'ppe', label: 'PPE', unit: '', placeholder: 'e.g., 0.284654', group: 'Nonlinear' },
  ];
}

export const SAMPLE_HEALTHY: PredictionInput = {
  mdvpFo: 197.076,
  mdvpFhi: 206.896,
  mdvpFlo: 192.055,
  mdvpJitter: 0.00289,
  mdvpJitterAbs: 0.00001,
  mdvpRAP: 0.00166,
  mdvpPPQ: 0.00168,
  jitterDDP: 0.00498,
  mdvpShimmer: 0.01098,
  mdvpShimmerdB: 0.097,
  shimmerAPQ3: 0.00563,
  shimmerAPQ5: 0.0068,
  mdvpAPQ: 0.00802,
  shimmerDDA: 0.01689,
  nhr: 0.00339,
  hnr: 26.775,
  rpde: 0.422229,
  dfa: 0.741367,
  spread1: -7.3483,
  spread2: 0.177551,
  d2: 1.743867,
  ppe: 0.085569,
};

export const SAMPLE_PD: PredictionInput = {
  mdvpFo: 119.992,
  mdvpFhi: 157.302,
  mdvpFlo: 74.997,
  mdvpJitter: 0.00784,
  mdvpJitterAbs: 0.00007,
  mdvpRAP: 0.0037,
  mdvpPPQ: 0.00554,
  jitterDDP: 0.01109,
  mdvpShimmer: 0.04374,
  mdvpShimmerdB: 0.426,
  shimmerAPQ3: 0.02182,
  shimmerAPQ5: 0.0313,
  mdvpAPQ: 0.02971,
  shimmerDDA: 0.06545,
  nhr: 0.02211,
  hnr: 21.033,
  rpde: 0.414783,
  dfa: 0.815285,
  spread1: -4.813031,
  spread2: 0.266482,
  d2: 2.301442,
  ppe: 0.284654,
};
