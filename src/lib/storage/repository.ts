import type { Project } from "@/types/project";

/**
 * Clean storage abstraction.
 * Currently backed by local JSON (`json-store.ts`), designed so you can swap
 * to Supabase (`supabase-store.ts`) without changing API routes or UI code.
 */
export interface ProjectRepository {
  listProjects(): Promise<Project[]>;
  getProjectBySlug(slug: string): Promise<Project | null>;
  saveProject(project: Project): Promise<Project>;
  deleteProject(slug: string): Promise<boolean>;
}
