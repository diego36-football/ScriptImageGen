import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";
import type { Character, CharacterReference } from "@shared/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ExtractedCharacter {
  name: string;
  description: string;
  appearance: string;
  imagePrompt: string;
}

export async function analyzeScriptAndExtractCharacters(script: string): Promise<ExtractedCharacter[]> {
  const systemPrompt = `You are an expert script analyzer. Analyze the given script and extract all characters.
For each character, provide:
1. name: The character's name
2. description: A brief description of their role and personality
3. appearance: Detailed physical appearance description based on context clues in the script
4. imagePrompt: A detailed image generation prompt for creating a consistent character portrait

Respond with JSON array in this format:
[{"name": "string", "description": "string", "appearance": "string", "imagePrompt": "string"}]

Make the imagePrompt very detailed for AI image generation, including:
- Physical features (age, build, hair color/style, eye color, skin tone)
- Clothing style appropriate to the character
- Expression and pose
- Art style: realistic portrait photography style
- Lighting and background suggestions`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              description: { type: "string" },
              appearance: { type: "string" },
              imagePrompt: { type: "string" },
            },
            required: ["name", "description", "appearance", "imagePrompt"],
          },
        },
      },
      contents: `다음 스크립트를 분석하고 모든 등장인물을 추출해주세요:\n\n${script}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
    throw new Error("Empty response from model");
  } catch (error) {
    console.error("Failed to analyze script:", error);
    throw new Error(`스크립트 분석 실패: ${error}`);
  }
}

export async function generateSceneImagePrompt(
  script: string,
  characters: Character[]
): Promise<{ prompt: string; characterIds: string[] }> {
  const characterDescriptions = characters
    .map((c) => `- ${c.name}: ${c.appearance}`)
    .join("\n");

  const systemPrompt = `You are an expert at creating image generation prompts for scenes.
Given a script segment and character descriptions, create a detailed image prompt that:
1. Captures the scene's action and mood
2. Maintains consistency with the provided character descriptions
3. Includes composition, lighting, and style details

Available characters:
${characterDescriptions}

Respond with JSON:
{"prompt": "detailed image generation prompt", "characterNames": ["names of characters appearing in this scene"]}

The prompt should be highly detailed for AI image generation, including:
- Scene setting and environment
- Character positions and actions (use the exact appearance descriptions provided)
- Lighting and atmosphere
- Camera angle and composition
- Art style: cinematic, realistic

IMPORTANT: When describing characters in the scene, use their exact appearance details from the character list above.
Reference images of these characters will be provided to maintain visual consistency.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            prompt: { type: "string" },
            characterNames: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["prompt", "characterNames"],
        },
      },
      contents: `다음 장면에 대한 이미지 프롬프트를 생성해주세요:\n\n${script}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      const characterIds = characters
        .filter((c) => result.characterNames.includes(c.name))
        .map((c) => c.id);
      return { prompt: result.prompt, characterIds };
    }
    throw new Error("Empty response from model");
  } catch (error) {
    console.error("Failed to generate scene prompt:", error);
    throw new Error(`장면 프롬프트 생성 실패: ${error}`);
  }
}

export interface SceneSegment {
  sceneNumber: number;
  script: string;
  characterNames: string[];
}

export async function splitScriptIntoScenes(
  script: string,
  characterNames: string[]
): Promise<SceneSegment[]> {
  const systemPrompt = `You are an expert script analyzer specializing in dividing scripts into distinct scenes.

Your task is to divide the given script into exactly 20 scenes. Each scene should:
1. Capture a distinct moment, action, or beat in the story
2. Be self-contained enough to generate a meaningful image
3. Include relevant character names from the provided list
4. Maintain narrative flow when read in sequence

Available characters: ${characterNames.join(", ")}

IMPORTANT GUIDELINES:
- Divide the script into EXACTLY 20 scenes, no more, no less
- Each scene should be a meaningful segment that can be visualized
- Include character names that appear or are referenced in each scene
- Preserve the original Korean text, do not translate
- Each scene script should be concise but include key details for visualization

Respond with a JSON array of 20 scenes:
[
  {
    "sceneNumber": 1,
    "script": "장면의 스크립트 내용...",
    "characterNames": ["캐릭터1", "캐릭터2"]
  },
  ...
]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              sceneNumber: { type: "number" },
              script: { type: "string" },
              characterNames: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["sceneNumber", "script", "characterNames"],
          },
        },
      },
      contents: `다음 스크립트를 정확히 20개의 장면으로 나누어주세요:\n\n${script}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const scenes = JSON.parse(rawJson);
      if (scenes.length === 20) {
        return scenes;
      }
      while (scenes.length < 20) {
        scenes.push({
          sceneNumber: scenes.length + 1,
          script: "",
          characterNames: [],
        });
      }
      return scenes.slice(0, 20);
    }
    throw new Error("Empty response from model");
  } catch (error) {
    console.error("Failed to split script:", error);
    throw new Error(`스크립트 분할 실패: ${error}`);
  }
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

interface ImagePart {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

interface TextPart {
  text: string;
}

type ContentPart = ImagePart | TextPart;

export async function generateImage(
  prompt: string, 
  aspectRatio: AspectRatio = "1:1",
  characterReferences?: CharacterReference[]
): Promise<string> {
  try {
    const contentParts: ContentPart[] = [];
    
    if (characterReferences && characterReferences.length > 0) {
      const referenceDescriptions = characterReferences
        .map((ref) => `- ${ref.name}: ${ref.appearance}`)
        .join("\n");
      
      const enhancedPrompt = `Generate a scene image with the following requirements:

CHARACTER REFERENCES (maintain exact appearance consistency with provided reference images):
${referenceDescriptions}

SCENE DESCRIPTION:
${prompt}

IMPORTANT: Use the provided character reference images to maintain visual consistency. The characters in this scene should look exactly like they do in the reference images.`;
      
      contentParts.push({ text: enhancedPrompt });
      
      for (const ref of characterReferences) {
        if (ref.imageUrl) {
          try {
            const imagePath = ref.imageUrl.startsWith("/uploads/") 
              ? path.join(process.cwd(), ref.imageUrl)
              : ref.imageUrl;
            
            if (fs.existsSync(imagePath)) {
              const imageData = fs.readFileSync(imagePath);
              const base64Data = imageData.toString("base64");
              contentParts.push({
                inlineData: {
                  mimeType: "image/png",
                  data: base64Data,
                },
              });
            }
          } catch (err) {
            console.warn(`Failed to load reference image for ${ref.name}:`, err);
          }
        }
      }
    } else {
      contentParts.push({ text: prompt });
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: contentParts,
      config: {
        responseModalities: ["TEXT", "IMAGE"],
        imageConfig: {
          aspectRatio: aspectRatio,
        },
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No candidates in response");
    }

    const content = candidates[0].content;
    if (!content || !content.parts) {
      throw new Error("No content in response");
    }

    for (const part of content.parts) {
      if (part.inlineData && part.inlineData.data) {
        const imageData = Buffer.from(part.inlineData.data, "base64");
        const fileName = `generated_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
        const uploadsDir = path.join(process.cwd(), "uploads");
        
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, imageData);
        return `/uploads/${fileName}`;
      }
    }
    
    throw new Error("No image data in response");
  } catch (error) {
    console.error("Failed to generate image:", error);
    throw new Error(`이미지 생성 실패: ${error}`);
  }
}
