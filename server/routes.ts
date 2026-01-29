import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { randomUUID, createHash } from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";
import { 
  analyzeScriptAndExtractCharacters, 
  generateSceneImagePrompt, 
  generateImage,
  editImage,
  splitScriptIntoScenes,
  generateTTS,
  type AspectRatio
} from "./gemini";
import { 
  analyzeScriptRequestSchema, 
  generateImageRequestSchema,
  generateScenePromptRequestSchema,
  splitScriptRequestSchema,
  editImageRequestSchema,
  generateTTSRequestSchema,
  type Character 
} from "@shared/schema";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `character-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("지원하지 않는 이미지 형식입니다"));
    }
  },
});

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session?.isAuthenticated) {
    next();
  } else {
    res.status(401).json({ error: "인증이 필요합니다" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  const APP_PASSWORD = process.env.APP_PASSWORD || "admin123";
  const hashedPassword = hashPassword(APP_PASSWORD);

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { password } = req.body;
      
      if (!password) {
        return res.status(400).json({ error: "비밀번호를 입력해주세요" });
      }

      const inputHash = hashPassword(password);
      
      if (inputHash === hashedPassword) {
        req.session.isAuthenticated = true;
        res.json({ success: true, message: "로그인 성공" });
      } else {
        res.status(401).json({ error: "비밀번호가 올바르지 않습니다" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "로그인 처리 중 오류가 발생했습니다" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "로그아웃 실패" });
      }
      res.json({ success: true, message: "로그아웃 성공" });
    });
  });

  app.get("/api/auth/check", (req, res) => {
    res.json({ isAuthenticated: !!req.session?.isAuthenticated });
  });

  app.post("/api/upload-character-image", requireAuth, (req, res) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        console.error("Multer error:", err);
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: "파일 크기가 10MB를 초과합니다" });
        }
        return res.status(400).json({ error: err.message || "파일 업로드 실패" });
      }
      
      if (!req.file) {
        return res.status(400).json({ error: "이미지 파일이 필요합니다" });
      }
      
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ imageUrl });
    });
  });

  app.post("/api/analyze-script", requireAuth, async (req, res) => {
    try {
      const parsed = analyzeScriptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const extractedCharacters = await analyzeScriptAndExtractCharacters(
        parsed.data.script,
        parsed.data.imageStyle,
        parsed.data.characterNationality,
        parsed.data.customStylePrompt,
        parsed.data.apiKey
      );
      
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

  app.post("/api/generate-image", requireAuth, async (req, res) => {
    try {
      const parsed = generateImageRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const aspectRatio = (parsed.data.aspectRatio || "16:9") as AspectRatio;
      const characterReferences = parsed.data.characterReferences;
      
      const imageUrl = await generateImage(parsed.data.prompt, aspectRatio, characterReferences, parsed.data.apiKey);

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

  app.post("/api/generate-scene-prompt", requireAuth, async (req, res) => {
    try {
      const parsed = generateScenePromptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const result = await generateSceneImagePrompt(
        parsed.data.script, 
        parsed.data.characters,
        parsed.data.imageStyle,
        parsed.data.characterNationality,
        parsed.data.customStylePrompt,
        parsed.data.apiKey
      );

      res.json(result);
    } catch (error) {
      console.error("Scene prompt generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "장면 프롬프트 생성 실패" });
    }
  });

  app.post("/api/split-script", requireAuth, async (req, res) => {
    try {
      const parsed = splitScriptRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const scenes = await splitScriptIntoScenes(
        parsed.data.script, 
        parsed.data.characterNames, 
        parsed.data.desiredSceneCount,
        parsed.data.apiKey
      );

      res.json(scenes);
    } catch (error) {
      console.error("Script split error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "스크립트 분할 실패" });
    }
  });

  app.post("/api/edit-image", requireAuth, async (req, res) => {
    try {
      const parsed = editImageRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const aspectRatio = (parsed.data.aspectRatio || "16:9") as AspectRatio;
      const newImageUrl = await editImage(
        parsed.data.sourceImageUrl, 
        parsed.data.editInstruction,
        aspectRatio,
        parsed.data.apiKey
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

  // TTS generation endpoint
  app.post("/api/generate-tts", requireAuth, async (req, res) => {
    try {
      const parseResult = generateTTSRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: parseResult.error.errors.map(e => e.message).join(", ") 
        });
      }
      
      const { sceneId, text, apiKey, voiceName } = parseResult.data;

      const audioUrl = await generateTTS(text, apiKey, voiceName);
      res.json({ sceneId, audioUrl });
    } catch (error) {
      console.error("TTS generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "TTS 생성 실패" });
    }
  });

  return httpServer;
}
