export type ProjectMedia = { id: string; image?: string; demo?: string; mediaLabel?: string; imageLabel?: string };
// Logos and reference diagrams are not application captures.
export function projectImage(id: string, image?: string) {
  return ['hand-landmark-tracker', 'python-intan'].includes(id) ? undefined : image;
}
export function projectPoster(project: ProjectMedia) {
  return project.demo ? `/demos/${project.demo}.jpg`
    : projectImage(project.id, project.image) || `/project-art/${project.id}-scene.svg`;
}
export function projectMediaLabel(project: ProjectMedia) {
  return project.demo ? project.mediaLabel || 'Repository demonstration'
    : projectImage(project.id, project.image) ? project.imageLabel || 'Repository image'
    : 'Project illustration · demo pending';
}
