import { z } from "zod";

export const aspectRatioSchema = z.enum(["16:9", "9:16"]);
export type AspectRatio = z.infer<typeof aspectRatioSchema>;

// Project settings schemas
export const videoThemeSchema = z.enum([
  "storytelling",
  "informational", 
  "educational",
  "promotional",
  "entertainment"
]);
export type VideoTheme = z.infer<typeof videoThemeSchema>;

export const videoDurationSchema = z.enum([
  "15sec",
  "1min",
  "2min40sec",
  "5min",
  "10min"
]);
export type VideoDuration = z.infer<typeof videoDurationSchema>;

export const imageStyleSchema = z.enum([
  "photorealistic",
  "watercolor",
  "cinematic",
  "pixar",
  "ghibli",
  "anime",
  "illustration",
  "oil-painting",
  "stickman",
  "custom"
]);
export type ImageStyle = z.infer<typeof imageStyleSchema>;

export const characterNationalitySchema = z.enum([
  "none",
  "korean",
  "japanese",
  "chinese",
  "western",
  "asian",
  "black",
  "mixed"
]);
export type CharacterNationality = z.infer<typeof characterNationalitySchema>;

export const projectSettingsSchema = z.object({
  aspectRatio: aspectRatioSchema.default("16:9"),
  videoTheme: videoThemeSchema.default("storytelling"),
  videoDuration: videoDurationSchema.default("1min"),
  imageStyle: imageStyleSchema.default("photorealistic"),
  characterNationality: characterNationalitySchema.default("korean"),
});
export type ProjectSettings = z.infer<typeof projectSettingsSchema>;

export const characterSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  appearance: z.string(),
  imagePrompt: z.string(),
  generatedImageUrl: z.string().optional(),
  status: z.enum(["pending", "generating", "completed", "error"]),
});

export const sceneSchema = z.object({
  id: z.string(),
  index: z.number(),
  script: z.string(),
  imagePrompt: z.string().optional(),
  characterIds: z.array(z.string()),
  generatedImageUrl: z.string().optional(),
  generatedAudioUrl: z.string().optional(),
  status: z.enum(["empty", "pending", "generating", "completed", "error"]),
});

export const projectSchema = z.object({
  id: z.string(),
  mainScript: z.string(),
  characters: z.array(characterSchema),
  scenes: z.array(sceneSchema),
  stage: z.enum(["character-setup", "scene-generation"]),
});

export type Character = z.infer<typeof characterSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Project = z.infer<typeof projectSchema>;

export const insertCharacterSchema = characterSchema.omit({ id: true, status: true });
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;

export const insertSceneSchema = sceneSchema.omit({ id: true, status: true });
export type InsertScene = z.infer<typeof insertSceneSchema>;

export const analyzeScriptRequestSchema = z.object({
  script: z.string().min(1, "스크립트를 입력해주세요"),
  imageStyle: imageStyleSchema.optional(),
  characterNationality: characterNationalitySchema.optional(),
  customStylePrompt: z.string().optional(),
  apiKey: z.string().optional(),
});
export type AnalyzeScriptRequest = z.infer<typeof analyzeScriptRequestSchema>;

export const characterReferenceSchema = z.object({
  name: z.string(),
  appearance: z.string(),
  imageUrl: z.string(),
});
export type CharacterReference = z.infer<typeof characterReferenceSchema>;

export const generateImageRequestSchema = z.object({
  prompt: z.string().min(1, "프롬프트가 필요합니다"),
  aspectRatio: aspectRatioSchema.optional().default("16:9"),
  characterId: z.string().optional(),
  sceneId: z.string().optional(),
  characterReferences: z.array(characterReferenceSchema).optional(),
  imageStyle: imageStyleSchema.optional(),
  customStylePrompt: z.string().optional(),
  apiKey: z.string().optional(),
});
export type GenerateImageRequest = z.infer<typeof generateImageRequestSchema>;

export const generateScenePromptRequestSchema = z.object({
  script: z.string().min(1, "스크립트를 입력해주세요"),
  characters: z.array(characterSchema),
  imageStyle: imageStyleSchema.optional(),
  characterNationality: characterNationalitySchema.optional(),
  customStylePrompt: z.string().optional(),
  apiKey: z.string().optional(),
});
export type GenerateScenePromptRequest = z.infer<typeof generateScenePromptRequestSchema>;

export const splitScriptRequestSchema = z.object({
  script: z.string().min(1, "스크립트를 입력해주세요"),
  characterNames: z.array(z.string()),
  desiredSceneCount: z.number({ invalid_type_error: "장면 수는 숫자여야 합니다" })
    .int({ message: "장면 수는 정수여야 합니다" })
    .min(1, "장면 수는 최소 1이어야 합니다")
    .max(200, "장면 수는 최대 200까지만 가능합니다")
    .optional(),
  apiKey: z.string().optional(),
});
export type SplitScriptRequest = z.infer<typeof splitScriptRequestSchema>;

export const ttsVoiceSchema = z.enum([
  "ko-KR-Standard-A",
  "ko-KR-Standard-B", 
  "ko-KR-Standard-C",
  "ko-KR-Standard-D",
  "ko-KR-Wavenet-A",
  "ko-KR-Wavenet-B",
  "ko-KR-Wavenet-C",
  "ko-KR-Wavenet-D",
  "ko-KR-Neural2-A",
  "ko-KR-Neural2-B",
  "ko-KR-Neural2-C",
]);
export type TTSVoice = z.infer<typeof ttsVoiceSchema>;

export const sceneSegmentSchema = z.object({
  sceneNumber: z.number(),
  script: z.string(),
  characterNames: z.array(z.string()),
});
export type SceneSegment = z.infer<typeof sceneSegmentSchema>;

export const editImageRequestSchema = z.object({
  sourceImageUrl: z.string().min(1, "원본 이미지 URL이 필요합니다"),
  editInstruction: z.string().min(1, "수정 지시사항이 필요합니다"),
  aspectRatio: aspectRatioSchema.optional().default("16:9"),
  characterId: z.string().optional(),
  sceneId: z.string().optional(),
  apiKey: z.string().optional(),
});
export type EditImageRequest = z.infer<typeof editImageRequestSchema>;

export const generateTTSRequestSchema = z.object({
  sceneId: z.string().min(1, "장면 ID가 필요합니다"),
  text: z.string().min(1, "텍스트가 필요합니다"),
  apiKey: z.string().min(1, "TTS API 키가 필요합니다"),
  voiceName: ttsVoiceSchema.optional().default("ko-KR-Wavenet-A"),
});
export type GenerateTTSRequest = z.infer<typeof generateTTSRequestSchema>;

export const users = null;
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
