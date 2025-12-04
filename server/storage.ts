import type { Character, Scene } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getCharacters(): Promise<Character[]>;
  addCharacter(character: Omit<Character, "id">): Promise<Character>;
  updateCharacter(id: string, updates: Partial<Character>): Promise<Character | undefined>;
  getScenes(): Promise<Scene[]>;
  updateScene(id: string, updates: Partial<Scene>): Promise<Scene | undefined>;
}

export class MemStorage implements IStorage {
  private characters: Map<string, Character>;
  private scenes: Map<string, Scene>;

  constructor() {
    this.characters = new Map();
    this.scenes = new Map();
  }

  async getCharacters(): Promise<Character[]> {
    return Array.from(this.characters.values());
  }

  async addCharacter(character: Omit<Character, "id">): Promise<Character> {
    const id = randomUUID();
    const newCharacter: Character = { ...character, id };
    this.characters.set(id, newCharacter);
    return newCharacter;
  }

  async updateCharacter(id: string, updates: Partial<Character>): Promise<Character | undefined> {
    const character = this.characters.get(id);
    if (!character) return undefined;
    
    const updated = { ...character, ...updates };
    this.characters.set(id, updated);
    return updated;
  }

  async getScenes(): Promise<Scene[]> {
    return Array.from(this.scenes.values());
  }

  async updateScene(id: string, updates: Partial<Scene>): Promise<Scene | undefined> {
    const scene = this.scenes.get(id);
    if (!scene) return undefined;
    
    const updated = { ...scene, ...updates };
    this.scenes.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
