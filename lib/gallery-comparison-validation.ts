type ComparisonImage = {
  id: string;
  projectId: string | null;
  mediaType: string;
  mediaUrl: string;
  takenDate: string | null;
  published: boolean;
};

export function comparisonImageUrl(value: string) {
  return /^\/media-v2\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
    || /^\/projektet\/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(value);
}

export function eligibleComparisonImage(image: ComparisonImage) {
  return image.published && image.mediaType === "image" && Boolean(image.projectId) && comparisonImageUrl(image.mediaUrl);
}

export function validateComparison(before?: ComparisonImage, after?: ComparisonImage) {
  if (!before || !after || !eligibleComparisonImage(before) || !eligibleComparisonImage(after)) return "photos";
  if (before.id === after.id || before.mediaUrl === after.mediaUrl) return "distinct";
  if (before.projectId !== after.projectId) return "project";
  if (before.takenDate && after.takenDate && before.takenDate > after.takenDate) return "dates";
  return null;
}
