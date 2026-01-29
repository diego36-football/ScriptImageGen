import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";
import type { Character, CharacterReference, ImageStyle, CharacterNationality } from "@shared/schema";

// Create a new AI instance with the provided API key
function createAI(apiKey: string) {
  return new GoogleGenAI({ apiKey });
}

// Default fallback for backward compatibility
const defaultAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const IMAGE_STYLE_LABELS: Record<ImageStyle, string> = {
  "photorealistic": "Photorealistic",
  "watercolor": "Watercolor painting style",
  "cinematic": "Cinematic film style",
  "pixar": "Pixar 3D animation style",
  "ghibli": "Studio Ghibli anime style",
  "anime": "Japanese anime style",
  "illustration": "Digital illustration style",
  "oil-painting": "Classical oil painting style",
  "stickman": "Hand-drawn cartoon illustration, simple stick-figure characters, colored pencil sketch texture, simple bold line art, muted pastel color palette, minimal shading",
  "custom": "", // Will be replaced with custom prompt
};

const NATIONALITY_LABELS: Record<CharacterNationality, string> = {
  "none": "",
  "korean": "Korean (한국인)",
  "japanese": "Japanese (일본인)",
  "chinese": "Chinese (중국인)",
  "western": "Western/Caucasian (서양인)",
  "asian": "East Asian (동양인)",
  "black": "African/Black (흑인)",
  "mixed": "Mixed ethnicity/Diverse (혼혈/다양)",
};

const NATIONALITY_DETAILS: Record<CharacterNationality, string> = {
  "none": "",
  "korean": "Korean person with typical Korean facial features, Korean skin tone, and Korean physical characteristics. The character MUST look distinctly Korean, not Western or other Asian ethnicities.",
  "japanese": "Japanese person with typical Japanese facial features, Japanese skin tone, and Japanese physical characteristics. The character MUST look distinctly Japanese.",
  "chinese": "Chinese person with typical Chinese facial features, Chinese skin tone, and Chinese physical characteristics. The character MUST look distinctly Chinese.",
  "western": "Western/Caucasian person with typical Western European or American facial features and physical characteristics.",
  "asian": "East Asian person (Chinese, Japanese, or Korean features) with typical East Asian facial features and physical characteristics.",
  "black": "African or African-American person with typical African facial features, darker skin tone, and African physical characteristics.",
  "mixed": "Person of mixed or diverse ethnic background, can have features from multiple ethnicities.",
};

export interface ExtractedCharacter {
  name: string;
  description: string;
  appearance: string;
  imagePrompt: string;
}

export async function analyzeScriptAndExtractCharacters(
  script: string,
  imageStyle?: ImageStyle,
  characterNationality?: CharacterNationality,
  customStylePrompt?: string,
  apiKey?: string
): Promise<ExtractedCharacter[]> {
  const ai = apiKey ? createAI(apiKey) : defaultAI;
  // Use custom style prompt if provided and style is custom, otherwise use preset label
  const styleLabel = imageStyle === "custom" && customStylePrompt 
    ? customStylePrompt 
    : (imageStyle ? IMAGE_STYLE_LABELS[imageStyle] : "Photorealistic");
  const nationalityLabel = characterNationality ? NATIONALITY_LABELS[characterNationality] : "Korean (한국인)";
  const nationalityDetails = characterNationality ? NATIONALITY_DETAILS[characterNationality] : NATIONALITY_DETAILS["korean"];
  
  const systemPrompt = `You are an expert script analyzer. Analyze the given script and extract all characters.

CRITICAL ETHNICITY REQUIREMENT:
All characters MUST be ${nationalityLabel} ethnicity. ${nationalityDetails}
This is a strict requirement - do NOT generate characters of other ethnicities unless the script explicitly states otherwise.

For each character, provide:
1. name: The character's name
2. description: A brief description of their role and personality  
3. appearance: Detailed physical appearance description. IMPORTANT: The character MUST be ${nationalityLabel}. Include specific ethnic features in the description.
4. imagePrompt: A high-quality image generation prompt following the 5-STEP FORMULA below

Respond with JSON array in this format:
[{"name": "string", "description": "string", "appearance": "string", "imagePrompt": "string"}]

MANDATORY 5-STEP PROMPT FORMULA for imagePrompt:

1. SUBJECT + DETAILS (주체 + 세부사항):
   - MUST start with "${nationalityLabel}" ethnicity description
   - Character with specific age and era/year setting
   - ${nationalityDetails}
   - Detailed clothing descriptions appropriate to the character
   - Physical features and expression typical of ${nationalityLabel} people

2. ENVIRONMENT (환경):
   - Background setting with AT LEAST 3 specific objects
   - Spatial context and textures

3. LIGHTING (조명):
   - Light source, direction, and quality
   - Color temperature

4. CAMERA/COMPOSITION (카메라/구도):
   - Portrait shot type (headshot, bust shot, etc.)
   - Camera angle and depth of field

5. STYLE/MOOD (스타일/분위기):
   - MUST include "${styleLabel}" in the style description
   - Overall artistic direction and atmosphere

OUTPUT REQUIREMENTS for imagePrompt:
- Total length: 50-100 words
- MUST include "${styleLabel}" as the art style
- MUST explicitly state "${nationalityLabel}" ethnicity at the beginning of the prompt
- Include ethnic-specific physical features
- Write in English`;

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
  characters: Character[],
  imageStyle?: ImageStyle,
  characterNationality?: CharacterNationality,
  customStylePrompt?: string,
  apiKey?: string
): Promise<{ prompt: string; characterIds: string[] }> {
  const ai = apiKey ? createAI(apiKey) : defaultAI;
  // Use custom style prompt if provided and style is custom, otherwise use preset label
  const styleLabel = imageStyle === "custom" && customStylePrompt 
    ? customStylePrompt 
    : (imageStyle ? IMAGE_STYLE_LABELS[imageStyle] : "Photorealistic");
  
  // Check if we have characters - if not, skip character-related instructions
  const hasCharacters = characters && characters.length > 0;
  
  const nationalityLabel = characterNationality ? NATIONALITY_LABELS[characterNationality] : "Korean (한국인)";
  const nationalityDetails = characterNationality ? NATIONALITY_DETAILS[characterNationality] : NATIONALITY_DETAILS["korean"];
  const characterDescriptions = hasCharacters
    ? characters.map((c) => `- ${c.name}: ${c.appearance}`).join("\n")
    : "";

  // Build character-related instructions only if we have characters
  const characterInstructions = hasCharacters ? `
CRITICAL ETHNICITY REQUIREMENT:
All characters in the scene MUST be ${nationalityLabel} ethnicity. ${nationalityDetails}
This is a strict requirement - maintain the specified ethnicity in all scene descriptions.

Available characters:
${characterDescriptions}
` : `
NOTE: No specific characters have been defined. The style prompt already contains character styling information.
Focus on creating the scene based on the script content without adding new character descriptions.
`;

  const systemPrompt = `You are an expert at creating high-quality image generation prompts for scenes.
${characterInstructions}
MANDATORY 5-STEP PROMPT FORMULA:
Your prompt MUST follow this EXACT structure in this EXACT order, with each section flowing into the next as a single coherent sentence:

[Common Style] + [Camera Shot] + [Visual Metaphorical Scene Description] + [Specific Textures & Environmental Details] + [Contextual Lighting]

1. COMMON STYLE (공통 스타일) - FIRST:
   - Start with: "${styleLabel}"
   - This sets the overall artistic direction

2. CAMERA SHOT (카메라 샷) - SECOND:
   - Shot type: wide shot, medium shot, close-up, extreme close-up
   - Camera angle: eye-level, low angle, high angle, bird's eye view
   - Example: "Medium shot, eye-level angle"

3. VISUAL METAPHORICAL SCENE DESCRIPTION (시각적 장면 묘사) - THIRD:
   - Main subject with specific details based on the script content
   ${hasCharacters ? `- MUST specify "${nationalityLabel}" ethnicity for all characters
   - Age, clothing, physical actions and expressions
   - Use exact character appearances from the provided list
   - Example: "A 35-year-old ${nationalityLabel} businessman in a tailored navy suit, standing confidently"` : `- Describe the scene subjects as implied by the style prompt
   - Do NOT add new character names or descriptions
   - Focus on actions, emotions, and the scene context from the script`}

4. SPECIFIC TEXTURES & ENVIRONMENTAL DETAILS (텍스처 및 환경 디테일) - FOURTH:
   - Setting with AT LEAST 3 specific background objects
   - Describe materials, textures, spatial relationships
   - Example: "wooden desk with leather inlay, stacked manila folders, brass desk lamp, venetian blinds"

5. CONTEXTUAL LIGHTING (맥락적 조명) - FIFTH/LAST:
   - Specific light source and direction
   - Color temperature and quality
   - Shadows and mood
   - Example: "warm tungsten light casting long shadows, golden hour sunlight filtering through window"

OUTPUT FORMAT:
- Single flowing prompt combining all 5 elements
- Total length: 50-100 words
- MUST start with "${styleLabel}"
- Write entirely in English
- Do NOT repeat the style at the end

Respond with JSON:
{"prompt": "complete structured prompt following the 5-step formula", "characterNames": [${hasCharacters ? '"names of characters appearing in this scene"' : ''}]}

IMPORTANT: The prompt must flow naturally as one sentence, starting with the style and ending with lighting. Do not repeat elements.${!hasCharacters ? ' Since no characters are defined, return an empty characterNames array.' : ''}`;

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
        .filter((c) => {
          const charNameLower = c.name.toLowerCase();
          return result.characterNames.some((returnedName: string) => {
            const returnedLower = returnedName.toLowerCase();
            return charNameLower.includes(returnedLower) || 
                   returnedLower.includes(charNameLower) ||
                   charNameLower.startsWith(returnedLower) ||
                   returnedLower.startsWith(charNameLower);
          });
        })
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
  characterNames: string[],
  desiredSceneCount?: number,
  apiKey?: string
): Promise<SceneSegment[]> {
  const ai = apiKey ? createAI(apiKey) : defaultAI;
  
  const sceneCountInstruction = desiredSceneCount && desiredSceneCount > 0
    ? `IMPORTANT: You MUST divide the script into EXACTLY ${desiredSceneCount} scenes. Distribute the content evenly across all ${desiredSceneCount} scenes.`
    : `Divide the script based on NATURAL paragraph breaks, scene changes, or narrative beats. Let the content determine the scene count. Typically scripts may have anywhere from 3 to 30+ scenes depending on length and complexity.`;
  
  const systemPrompt = `You are an expert script analyzer specializing in dividing scripts into distinct scenes.

Your task is to divide the given script into scenes. Each scene should:
1. Capture a distinct moment, action, or beat in the story
2. Be self-contained enough to generate a meaningful image
3. Include relevant character names from the provided list
4. Maintain narrative flow when read in sequence

Available characters: ${characterNames.join(", ")}

${sceneCountInstruction}

GUIDELINES:
- Each scene should be a meaningful segment that can be visualized
- Include character names that appear or are referenced in each scene
- Preserve the original Korean text, do not translate
- Each scene script should be concise but include key details for visualization

Respond with a JSON array of scenes:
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
      contents: `다음 스크립트를 자연스러운 장면 단위로 나누어주세요 (문단, 장면 전환, 서사적 흐름에 따라):\n\n${script}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const scenes = JSON.parse(rawJson);
      return scenes.filter((scene: SceneSegment) => scene.script && scene.script.trim().length > 0);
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
  characterReferences?: CharacterReference[],
  apiKey?: string
): Promise<string> {
  const ai = apiKey ? createAI(apiKey) : defaultAI;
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

export async function editImage(
  sourceImageUrl: string,
  editInstruction: string,
  aspectRatio: AspectRatio = "1:1",
  apiKey?: string
): Promise<string> {
  const ai = apiKey ? createAI(apiKey) : defaultAI;
  try {
    const imagePath = sourceImageUrl.startsWith("/uploads/") 
      ? path.join(process.cwd(), sourceImageUrl)
      : sourceImageUrl;
    
    if (!fs.existsSync(imagePath)) {
      throw new Error("원본 이미지를 찾을 수 없습니다");
    }
    
    const imageData = fs.readFileSync(imagePath);
    const base64Data = imageData.toString("base64");
    
    const contentParts: ContentPart[] = [
      { 
        text: `Edit this image with the following instruction. Keep the overall composition and character appearance consistent, only make the requested changes:

EDIT INSTRUCTION: ${editInstruction}

Important: Maintain the same art style, character features, and quality as the original image.` 
      },
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Data,
        },
      },
    ];
    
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
        const editedImageData = Buffer.from(part.inlineData.data, "base64");
        const fileName = `edited_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
        const uploadsDir = path.join(process.cwd(), "uploads");
        
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, editedImageData);
        return `/uploads/${fileName}`;
      }
    }
    
    throw new Error("No image data in response");
  } catch (error) {
    console.error("Failed to edit image:", error);
    throw new Error(`이미지 수정 실패: ${error}`);
  }
}

// Google TTS function
export async function generateTTS(
  text: string,
  apiKey: string,
  voiceName: string = "ko-KR-Standard-A"
): Promise<string> {
  try {
    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: "ko-KR",
            name: voiceName,
          },
          audioConfig: {
            audioEncoding: "MP3",
            speakingRate: 1.0,
            pitch: 0,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || "TTS 생성 실패");
    }

    const data = await response.json();
    const audioContent = data.audioContent;

    // Save the audio file
    const fileName = `tts_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
    const uploadsDir = path.join(process.cwd(), "uploads");
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, Buffer.from(audioContent, "base64"));
    
    return `/uploads/${fileName}`;
  } catch (error) {
    console.error("Failed to generate TTS:", error);
    throw new Error(`TTS 생성 실패: ${error}`);
  }
}
