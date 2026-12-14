export const PROJECT_APPLICATIONS = [
  'Hospitality',
  'Retail',
  'Commercial',
  'Residential',
  'Industrial',
  'Healthcare',
  'Municipal',
  'Architectural',
  'Religious',
] as const;

export type ProjectApplication = (typeof PROJECT_APPLICATIONS)[number];

export function isProjectApplication(value: unknown): value is ProjectApplication {
  return PROJECT_APPLICATIONS.some((application) => application === value);
}

function projectApplicationSlug(application: ProjectApplication) {
  return application.toLowerCase();
}

export function projectApplicationPath(application: ProjectApplication) {
  return `/projects/application/${projectApplicationSlug(application)}`;
}

export function getProjectApplicationBySlug(slug: string) {
  return PROJECT_APPLICATIONS.find((application) => projectApplicationSlug(application) === slug);
}

export function withProjectApplication<T extends { application?: unknown; category?: unknown }>(project: T) {
  const { category, ...data } = project;
  const legacyCategory = typeof category === 'string' ? category.trim().toLowerCase() : undefined;
  return {
    ...data,
    application: isProjectApplication(data.application)
      ? data.application
      : PROJECT_APPLICATIONS.find((application) => application.toLowerCase() === legacyCategory),
  };
}
