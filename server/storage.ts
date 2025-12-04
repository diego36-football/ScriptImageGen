import type { Character, Scene, User, UpsertUser } from "@shared/schema";
import { users } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserApiKey(userId: string, apiKey: string): Promise<User | undefined>;
  getCharacters(): Promise<Character[]>;
  addCharacter(character: Omit<Character, "id">): Promise<Character>;
  updateCharacter(id: string, updates: Partial<Character>): Promise<Character | undefined>;
  getScenes(): Promise<Scene[]>;
  updateScene(id: string, updates: Partial<Scene>): Promise<Scene | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserApiKey(userId: string, apiKey: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ geminiApiKey: apiKey, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  private characters: Map<string, Character> = new Map();
  private scenes: Map<string, Scene> = new Map();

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

export const storage = new DatabaseStorage();
