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
  type Character 
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/analyze-script", async (req, res) => {
    try {
      const parsed = analyzeScriptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const extractedCharacters = await analyzeScriptAndExtractCharacters(parsed.data.script);
      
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

  app.post("/api/generate-image", async (req, res) => {
    try {
      const parsed = generateImageRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const aspectRatio = (parsed.data.aspectRatio || "1:1") as AspectRatio;
      const characterReferences = parsed.data.characterReferences;
      
      const imageUrl = await generateImage(parsed.data.prompt, aspectRatio, characterReferences);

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

  app.post("/api/generate-scene-prompt", async (req, res) => {
    try {
      const parsed = generateScenePromptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const result = await generateSceneImagePrompt(parsed.data.script, parsed.data.characters);

      res.json(result);
    } catch (error) {
      console.error("Scene prompt generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "장면 프롬프트 생성 실패" });
    }
  });

  app.post("/api/split-script", async (req, res) => {
    try {
      const parsed = splitScriptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const scenes = await splitScriptIntoScenes(parsed.data.script, parsed.data.characterNames);

      res.json(scenes);
    } catch (error) {
      console.error("Script split error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "스크립트 분할 실패" });
    }
  });

  app.post("/api/edit-image", async (req, res) => {
    try {
      const parsed = editImageRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const aspectRatio = (parsed.data.aspectRatio || "1:1") as AspectRatio;
      const newImageUrl = await editImage(
        parsed.data.sourceImageUrl, 
        parsed.data.editInstruction,
        aspectRatio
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
