import type { Express } from "express";
import { createServer, type Server } from "http";
import { randomUUID } from "crypto";
import { 
  analyzeScriptAndExtractCharacters, 
  generateSceneImagePrompt, 
  generateImage,
  editImage,
  splitScriptIntoScenes,
  type AspectRatio
} from "./gemini";
import { 
  analyzeScriptRequestSchema, 
  generateImageRequestSchema,
  generateScenePromptRequestSchema,
  splitScriptRequestSchema,
  editImageRequestSchema,
  setApiKeyRequestSchema,
  type Character 
} from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await setupAuth(app);

  app.get("/api/auth/user", async (req: any, res) => {
    try {
      if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        hasApiKey: !!user.geminiApiKey,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/auth/set-api-key", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = setApiKeyRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const apiKey = parsed.data.apiKey.trim();
      
      if (!apiKey) {
        return res.status(400).json({ error: "API 키를 입력해주세요." });
      }
      
      if (!apiKey.startsWith("AIza") || apiKey.length < 30) {
        return res.status(400).json({ error: "유효하지 않은 API 키 형식입니다. Google AI Studio에서 발급받은 키를 입력해주세요." });
      }

      const userId = req.user.claims.sub;
      await storage.updateUserApiKey(userId, apiKey);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error setting API key:", error);
      res.status(500).json({ error: "API 키 저장 실패" });
    }
  });

  async function getUserApiKey(req: any): Promise<string> {
    const userId = req.user?.claims?.sub;
    if (!userId) {
      throw new Error("인증이 필요합니다");
    }
    const user = await storage.getUser(userId);
    if (!user?.geminiApiKey) {
      throw new Error("Gemini API 키가 설정되지 않았습니다. 설정에서 API 키를 입력해주세요.");
    }
    return user.geminiApiKey;
  }

  app.post("/api/analyze-script", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = analyzeScriptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const apiKey = await getUserApiKey(req);
      const extractedCharacters = await analyzeScriptAndExtractCharacters(parsed.data.script, apiKey);
      
      const characters: Character[] = extractedCharacters.map((char) => ({
        id: randomUUID(),
        name: char.name,
        description: char.description,
        appearance: char.appearance,
        imagePrompt: char.imagePrompt,
        generatedImageUrl: undefined,
        status: "pending" as const,
      }));

      res.json(characters);
    } catch (error) {
      console.error("Script analysis error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "스크립트 분석 실패" });
    }
  });

  app.post("/api/generate-image", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = generateImageRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const apiKey = await getUserApiKey(req);
      const aspectRatio = (parsed.data.aspectRatio || "1:1") as AspectRatio;
      const characterReferences = parsed.data.characterReferences;
      
      const imageUrl = await generateImage(parsed.data.prompt, aspectRatio, apiKey, characterReferences);

      res.json({ 
        imageUrl,
        characterId: parsed.data.characterId,
        sceneId: parsed.data.sceneId,
      });
    } catch (error) {
      console.error("Image generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "이미지 생성 실패" });
    }
  });

  app.post("/api/generate-scene-prompt", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = generateScenePromptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const apiKey = await getUserApiKey(req);
      const result = await generateSceneImagePrompt(parsed.data.script, parsed.data.characters, apiKey);

      res.json(result);
    } catch (error) {
      console.error("Scene prompt generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "장면 프롬프트 생성 실패" });
    }
  });

  app.post("/api/split-script", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = splitScriptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const apiKey = await getUserApiKey(req);
      const scenes = await splitScriptIntoScenes(parsed.data.script, parsed.data.characterNames, apiKey);

      res.json(scenes);
    } catch (error) {
      console.error("Script split error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "스크립트 분할 실패" });
    }
  });

  app.post("/api/edit-image", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = editImageRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const apiKey = await getUserApiKey(req);
      const aspectRatio = (parsed.data.aspectRatio || "1:1") as AspectRatio;
      const newImageUrl = await editImage(
        parsed.data.sourceImageUrl, 
        parsed.data.editInstruction,
        aspectRatio,
        apiKey
      );

      res.json({ 
        imageUrl: newImageUrl,
        characterId: parsed.data.characterId,
        sceneId: parsed.data.sceneId,
      });
    } catch (error) {
      console.error("Image edit error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "이미지 수정 실패" });
    }
  });

  return httpServer;
}
