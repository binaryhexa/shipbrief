import { promises as fs } from "node:fs";
import path from "node:path";
import type { Project } from "@/types/project";
import type { ProjectRepository } from "./repository";
import { createSeedProjects } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "shipbrief.json");

async function readStore(): Promise<Project[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Project[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    const seeded = createSeedProjects();
    await writeStore(seeded);
    return seeded;
  }
}

async function writeStore(projects: Project[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(projects, null, 2), "utf-8");
}

class JsonProjectRepository implements ProjectRepository {
  async listProjects(): Promise<Project[]> {
    const projects = await readStore();
    return projects.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getProjectBySlug(slug: string): Promise<Project | null> {
    const projects = await readStore();
    return projects.find((p) => p.slug === slug) ?? null;
  }

  async saveProject(project: Project): Promise<Project> {
    const projects = await readStore();
    const index = projects.findIndex((p) => p.slug === project.slug);
    const updatedProject: Project = {
      ...project,
      updatedAt: new Date().toISOString(),
    };

    if (index >= 0) {
      projects[index] = updatedProject;
    } else {
      projects.unshift(updatedProject);
    }

    await writeStore(projects);
    return updatedProject;
  }

  async deleteProject(slug: string): Promise<boolean> {
    const projects = await readStore();
    const filtered = projects.filter((p) => p.slug !== slug);
    if (filtered.length === projects.length) return false;
    await writeStore(filtered);
    return true;
  }
}

export const projectRepository: ProjectRepository = new JsonProjectRepository();
