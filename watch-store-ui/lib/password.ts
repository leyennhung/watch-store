export type Strength = { score: 0 | 1 | 2 | 3 | 4; label: string };

const LABELS = ['Quá ngắn', 'Yếu', 'Trung bình', 'Khá', 'Bảo mật cao'];

export function passwordStrength(pw: string): Strength {
  if (!pw) return { score: 0, label: '' };
  const checks = [
    pw.length >= 8,
    /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    /\d/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ];
  let score = checks.filter(Boolean).length;
  if (pw.length < 8) score = Math.min(score, 1);
  return { score: score as Strength['score'], label: LABELS[score] };
}