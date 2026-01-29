import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Users, 
  Film, 
  Sparkles, 
  Loader2, 
  Download,
  ChevronRight,
  ImageIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Pencil,
  RatioIcon,
  AlertTriangle,
  X,
  ZoomIn,
  Plus,
  Minus,
  DollarSign,
  TrendingUp,
  Wand2
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { 
  Character, 
  Scene, 
  AspectRatio, 
  CharacterReference,
  ProjectSettings,
  VideoTheme,
  VideoDuration,
  ImageStyle,
  CharacterNationality
} from "@shared/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Key } from "lucide-react";
import { 
  Ratio, 
  BookOpen, 
  Clock as ClockIcon, 
  Palette, 
  Globe,
  Scissors,
  Combine,
  Volume2,
  Video 
} from "lucide-react";

const COST_PER_IMAGE = 0.03;

function CostTracker({
  characters,
  scenes,
}: {
  characters: Character[];
  scenes: Scene[];
}) {
  const pendingCharacters = characters.filter((c) => c.status === "pending" || c.status === "generating").length;
  const completedCharacters = characters.filter((c) => c.status === "completed").length;
  const pendingScenes = scenes.filter((s) => s.status === "pending" || s.status === "generating").length;
  const completedScenes = scenes.filter((s) => s.status === "completed").length;
  
  const totalPending = pendingCharacters + pendingScenes;
  const totalCompleted = completedCharacters + completedScenes;
  const totalImages = characters.length + scenes.length;
  
  const estimatedCost = totalImages * COST_PER_IMAGE;
  const spentCost = totalCompleted * COST_PER_IMAGE;
  const remainingCost = totalPending * COST_PER_IMAGE;
  
  if (characters.length === 0 && scenes.length === 0) {
    return null;
  }
  
  return (
    <div className="sticky top-16 z-40 border-b bg-muted/50 backdrop-blur supports-[backdrop-filter]:bg-muted/30">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex h-12 items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2" data-testid="cost-characters">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">인물:</span>
              <Badge variant="secondary" className="gap-1 text-xs">
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                {completedCharacters}
              </Badge>
              {pendingCharacters > 0 && (
                <Badge variant="outline" className="gap-1 text-xs">
                  <Clock className="h-3 w-3" />
                  {pendingCharacters}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2" data-testid="cost-scenes">
              <Film className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">장면:</span>
              <Badge variant="secondary" className="gap-1 text-xs">
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                {completedScenes}
              </Badge>
              {pendingScenes > 0 && (
                <Badge variant="outline" className="gap-1 text-xs">
                  <Clock className="h-3 w-3" />
                  {pendingScenes}
                </Badge>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2" data-testid="cost-spent">
              <DollarSign className="h-4 w-4 text-green-500" />
              <span className="text-muted-foreground">사용:</span>
              <span className="font-medium text-green-600 dark:text-green-400">
                ${spentCost.toFixed(2)}
              </span>
            </div>
            
            {remainingCost > 0 && (
              <div className="flex items-center gap-2" data-testid="cost-remaining">
                <TrendingUp className="h-4 w-4 text-orange-500" />
                <span className="text-muted-foreground">예정:</span>
                <span className="font-medium text-orange-600 dark:text-orange-400">
                  ${remainingCost.toFixed(2)}
                </span>
              </div>
            )}
            
            <div className="flex items-center gap-2 border-l pl-4" data-testid="cost-total">
              <span className="text-muted-foreground">총 예상:</span>
              <span className="font-semibold">
                ${estimatedCost.toFixed(2)}
              </span>
              <span className="text-xs text-muted-foreground">
                ({totalImages}장)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImagePreviewDialog({
  imageUrl,
  title,
  isOpen,
  onClose,
  onDownload,
}: {
  imageUrl: string;
  title: string;
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-2">
          <div className="flex items-center justify-between gap-2">
            <DialogTitle>{title}</DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onDownload}
                data-testid="button-preview-download"
              >
                <Download className="mr-2 h-4 w-4" />
                다운로드
              </Button>
              <DialogClose asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              </DialogClose>
            </div>
          </div>
        </DialogHeader>
        <div className="flex items-center justify-center p-4 pt-0 max-h-[calc(90vh-80px)] overflow-auto">
          <img
            src={imageUrl}
            alt={title}
            className="max-w-full max-h-[calc(90vh-100px)] object-contain rounded-lg"
            data-testid="img-preview"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ClickableImage({
  imageUrl,
  alt,
  title,
  className,
  testId,
  onDownload,
}: {
  imageUrl: string;
  alt: string;
  title: string;
  className?: string;
  testId?: string;
  onDownload: () => void;
}) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  return (
    <>
      <div 
        className="relative group cursor-pointer"
        onClick={() => setIsPreviewOpen(true)}
      >
        <img
          src={imageUrl}
          alt={alt}
          className={className}
          data-testid={testId}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
          <div className="flex items-center gap-2 text-white">
            <ZoomIn className="h-6 w-6" />
            <span className="text-sm font-medium">클릭하여 확대</span>
          </div>
        </div>
      </div>
      <ImagePreviewDialog
        imageUrl={imageUrl}
        title={title}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={onDownload}
      />
    </>
  );
}

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: "16:9", label: "16:9 (와이드)" },
  { value: "9:16", label: "9:16 (세로)" },
];

function CharacterCard({ 
  character, 
  onGenerateImage, 
  onUpdatePrompt,
  onEditImage,
  onUploadImage,
  onDelete,
  isEditing,
  isUploading,
  skipImageGeneration,
}: {
  character: Character;
  onGenerateImage: () => void;
  onUpdatePrompt: (prompt: string) => void;
  onEditImage: (instruction: string) => void;
  onUploadImage: (file: File) => void;
  onDelete: () => void;
  isEditing?: boolean;
  isUploading?: boolean;
  skipImageGeneration?: boolean;
}) {
  const isCurrentlyGenerating = character.status === "generating";
  const [editPrompt, setEditPrompt] = useState(character.imagePrompt);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isEditImageDialogOpen, setIsEditImageDialogOpen] = useState(false);
  const [editImageInstruction, setEditImageInstruction] = useState("");
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadImage(file);
    }
    e.target.value = "";
  };
  
  const getStatusBadge = () => {
    switch (character.status) {
      case "pending":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            대기중
          </Badge>
        );
      case "generating":
        return (
          <Badge className="gap-1 bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            생성중
          </Badge>
        );
      case "completed":
        return (
          <Badge className="gap-1 bg-green-500/10 text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-3 w-3" />
            완료
          </Badge>
        );
      case "error":
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            오류
          </Badge>
        );
      default:
        return null;
    }
  };

  const handleDownload = () => {
    if (character.generatedImageUrl) {
      const link = document.createElement("a");
      link.href = character.generatedImageUrl;
      link.download = `${character.name}-character.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleSavePrompt = () => {
    onUpdatePrompt(editPrompt);
    setIsEditDialogOpen(false);
  };

  const handleEditImage = () => {
    if (editImageInstruction.trim()) {
      onEditImage(editImageInstruction);
      setEditImageInstruction("");
      setIsEditImageDialogOpen(false);
    }
  };

  return (
    <Card className="overflow-hidden" data-testid={`card-character-${character.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              {character.generatedImageUrl ? (
                <AvatarImage src={character.generatedImageUrl} alt={character.name} />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-primary">
                <User className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-lg" data-testid={`text-character-name-${character.id}`}>
              {character.name}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge()}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={onDelete}
              data-testid={`button-delete-character-${character.id}`}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="aspect-square relative overflow-hidden rounded-lg border bg-muted/50">
          {character.generatedImageUrl ? (
            <ClickableImage
              imageUrl={character.generatedImageUrl}
              alt={character.name}
              title={`${character.name} - 캐릭터 이미지`}
              className="h-full w-full object-cover"
              testId={`img-character-${character.id}`}
              onDownload={handleDownload}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageIcon className="h-12 w-12 opacity-50" />
              <span className="text-sm">이미지 생성 대기중</span>
            </div>
          )}
          {isCurrentlyGenerating && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="text-sm font-medium">이미지 생성중...</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="space-y-2">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground">설명</h4>
            <p className="text-sm line-clamp-2" data-testid={`text-character-desc-${character.id}`}>
              {character.description}
            </p>
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="text-sm font-medium text-muted-foreground">이미지 프롬프트</h4>
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6"
                    data-testid={`button-edit-prompt-${character.id}`}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{character.name} - 프롬프트 수정</DialogTitle>
                  </DialogHeader>
                  <Textarea
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    className="min-h-[200px]"
                    placeholder="이미지 생성 프롬프트를 입력하세요..."
                    data-testid={`textarea-edit-prompt-${character.id}`}
                  />
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                      취소
                    </Button>
                    <Button onClick={handleSavePrompt} data-testid={`button-save-prompt-${character.id}`}>
                      저장
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <div className="h-[60px] overflow-hidden rounded border bg-muted/20">
              <ScrollArea className="h-full">
                <p className="text-sm text-muted-foreground p-2">{character.imagePrompt}</p>
              </ScrollArea>
            </div>
          </div>
        </div>

      </CardContent>
      
      <div className="p-4 pt-0">
        {character.status === "completed" ? (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={handleDownload}
                data-testid={`button-download-character-${character.id}`}
              >
                <Download className="mr-2 h-4 w-4" />
                다운로드
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={onGenerateImage}
                disabled={isCurrentlyGenerating || isEditing || skipImageGeneration}
                data-testid={`button-regenerate-character-${character.id}`}
              >
                <ImageIcon className="mr-2 h-4 w-4" />
                재생성
              </Button>
            </div>
            <div className="flex gap-2">
              <Dialog open={isEditImageDialogOpen} onOpenChange={setIsEditImageDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1"
                    disabled={isEditing}
                    data-testid={`button-edit-image-character-${character.id}`}
                  >
                    {isEditing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        수정중...
                      </>
                    ) : (
                      <>
                        <Wand2 className="mr-2 h-4 w-4" />
                        이미지 수정
                      </>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Wand2 className="h-5 w-5" />
                      {character.name} - 이미지 수정
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="rounded-lg border bg-muted/50 p-3">
                      <p className="text-sm text-muted-foreground">
                        현재 이미지를 기반으로 수정할 내용을 입력하세요.
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        예: "표정을 슬프게 변경", "배경을 바다로 변경", "옷 색상을 빨간색으로"
                      </p>
                    </div>
                    <Textarea
                      value={editImageInstruction}
                      onChange={(e) => setEditImageInstruction(e.target.value)}
                      className="min-h-[100px]"
                      placeholder="수정할 내용을 입력하세요..."
                      data-testid={`textarea-edit-image-${character.id}`}
                    />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditImageDialogOpen(false)}>
                      취소
                    </Button>
                    <Button 
                      onClick={handleEditImage}
                      disabled={!editImageInstruction.trim()}
                      data-testid={`button-confirm-edit-image-${character.id}`}
                    >
                      <Wand2 className="mr-2 h-4 w-4" />
                      수정 적용
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <label className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  data-testid={`input-upload-replace-character-${character.id}`}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={isUploading}
                  asChild
                >
                  <span>
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        업로드중...
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4 rotate-180" />
                        이미지 교체
                      </>
                    )}
                  </span>
                </Button>
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Button
              className="w-full"
              onClick={onGenerateImage}
              disabled={isCurrentlyGenerating || isUploading || skipImageGeneration}
              data-testid={`button-generate-character-${character.id}`}
            >
              {isCurrentlyGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  생성중...
                </>
              ) : (
                <>
                  <ImageIcon className="mr-2 h-4 w-4" />
                  이미지 생성
                </>
              )}
            </Button>
            <label className="block">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                data-testid={`input-upload-character-${character.id}`}
              />
              <Button
                variant="outline"
                className="w-full"
                disabled={isUploading}
                asChild
              >
                <span>
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      업로드중...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 h-4 w-4 rotate-180" />
                      이미지 업로드
                    </>
                  )}
                </span>
              </Button>
            </label>
          </div>
        )}
      </div>
    </Card>
  );
}

function ScenePanel({
  scene,
  characters,
  onScriptChange,
  onPromptChange,
  onGeneratePrompt,
  onGenerateImage,
  onEditImage,
  onCharacterChange,
  onDelete,
  onSplit,
  onMergeWithNext,
  onGenerateTTS,
  onGenerateVideo,
  isEditing,
  isGeneratingTTS,
  skipCharacterReference,
  isLastScene,
  hasTtsApiKey,
}: {
  scene: Scene;
  characters: Character[];
  onScriptChange: (script: string) => void;
  onPromptChange: (prompt: string) => void;
  onGeneratePrompt: () => void;
  onGenerateImage: () => void;
  onEditImage: (instruction: string) => void;
  onCharacterChange: (characterIds: string[]) => void;
  onDelete: () => void;
  onSplit: (cursorPosition: number) => void;
  onMergeWithNext: () => void;
  onGenerateTTS: () => void;
  onGenerateVideo: () => void;
  isEditing?: boolean;
  isGeneratingTTS?: boolean;
  skipCharacterReference?: boolean;
  isLastScene?: boolean;
  hasTtsApiKey?: boolean;
}) {
  const isCurrentlyGenerating = scene.status === "generating";
  const sceneCharacters = characters.filter((c) => scene.characterIds.includes(c.id));
  const availableCharacters = characters.filter((c) => !scene.characterIds.includes(c.id));
  const missingCharacterImages = sceneCharacters.filter((c) => !c.generatedImageUrl);
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [editPrompt, setEditPrompt] = useState(scene.imagePrompt || "");
  const [isCharacterPopoverOpen, setIsCharacterPopoverOpen] = useState(false);
  const [isEditImageDialogOpen, setIsEditImageDialogOpen] = useState(false);
  const [editImageInstruction, setEditImageInstruction] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const scriptTextareaRef = useRef<HTMLTextAreaElement>(null);

  const handleAddCharacter = (characterId: string) => {
    onCharacterChange([...scene.characterIds, characterId]);
  };

  const handleRemoveCharacter = (characterId: string) => {
    onCharacterChange(scene.characterIds.filter((id) => id !== characterId));
  };

  const getStatusBadge = () => {
    switch (scene.status) {
      case "empty":
        return null;
      case "pending":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            프롬프트 준비됨
          </Badge>
        );
      case "generating":
        return (
          <Badge className="gap-1 bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            생성중
          </Badge>
        );
      case "completed":
        return (
          <Badge className="gap-1 bg-green-500/10 text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-3 w-3" />
            완료
          </Badge>
        );
      case "error":
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            오류
          </Badge>
        );
      default:
        return null;
    }
  };

  const handleDownload = () => {
    if (scene.generatedImageUrl) {
      const link = document.createElement("a");
      link.href = scene.generatedImageUrl;
      link.download = `scene-${scene.index + 1}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleSavePrompt = () => {
    onPromptChange(editPrompt);
    setIsEditingPrompt(false);
  };

  const handleEditImage = () => {
    if (editImageInstruction.trim()) {
      onEditImage(editImageInstruction);
      setEditImageInstruction("");
      setIsEditImageDialogOpen(false);
    }
  };

  return (
    <Card data-testid={`card-scene-${scene.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              {scene.index + 1}
            </div>
            <CardTitle className="text-base">장면 {scene.index + 1}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={onDelete}
              data-testid={`button-delete-scene-${scene.id}`}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground"
              onClick={() => {
                const pos = scriptTextareaRef.current?.selectionStart ?? cursorPosition;
                onSplit(pos);
              }}
              disabled={!scene.script || scene.script.trim().length < 20}
              title="커서 위치에서 장면 분할"
              data-testid={`button-split-scene-${scene.id}`}
            >
              <Scissors className="h-4 w-4" />
            </Button>
            {!isLastScene && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground"
                onClick={onMergeWithNext}
                title="다음 장면과 합치기"
                data-testid={`button-merge-scene-${scene.id}`}
              >
                <Combine className="h-4 w-4" />
              </Button>
            )}
            {!skipCharacterReference && (
              <div className="flex items-center gap-1 ml-2">
                <div className="flex -space-x-1">
                  {sceneCharacters.map((char) => (
                    <div
                      key={char.id}
                      className="relative group"
                      title={`${char.name}${char.generatedImageUrl ? ' (참조 이미지 있음)' : ' (참조 이미지 없음)'}`}
                    >
                      {char.generatedImageUrl ? (
                        <img
                          src={char.generatedImageUrl}
                          alt={char.name}
                          className="h-8 w-8 rounded-full border-2 border-background object-cover ring-2 ring-green-500"
                          data-testid={`avatar-scene-character-${scene.id}-${char.id}`}
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-muted ring-2 ring-orange-400">
                          <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <button
                        onClick={() => handleRemoveCharacter(char.id)}
                        className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title={`${char.name} 제거`}
                        data-testid={`button-remove-character-${scene.id}-${char.id}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                {sceneCharacters.length > 0 && (
                  <span className="ml-1 text-xs text-muted-foreground">
                    {sceneCharacters.length}명
                  </span>
                )}
                <Popover open={isCharacterPopoverOpen} onOpenChange={setIsCharacterPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-full ml-1"
                      disabled={availableCharacters.length === 0}
                      data-testid={`button-add-character-${scene.id}`}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                <PopoverContent className="w-64 p-2" align="start">
                  <div className="space-y-1">
                    <p className="text-sm font-medium mb-2">등장인물 추가</p>
                    {availableCharacters.length === 0 ? (
                      <p className="text-sm text-muted-foreground">추가할 등장인물이 없습니다</p>
                    ) : (
                      availableCharacters.map((char) => (
                        <button
                          key={char.id}
                          onClick={() => {
                            handleAddCharacter(char.id);
                            setIsCharacterPopoverOpen(false);
                          }}
                          className="w-full flex items-center gap-2 p-2 rounded-md hover:bg-muted transition-colors"
                          data-testid={`button-select-character-${scene.id}-${char.id}`}
                        >
                          {char.generatedImageUrl ? (
                            <img
                              src={char.generatedImageUrl}
                              alt={char.name}
                              className="h-6 w-6 rounded-full object-cover ring-1 ring-green-500"
                            />
                          ) : (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted ring-1 ring-orange-400">
                              <User className="h-3 w-3 text-muted-foreground" />
                            </div>
                          )}
                          <span className="text-sm">{char.name}</span>
                          {char.generatedImageUrl && (
                            <CheckCircle2 className="h-3 w-3 text-green-500 ml-auto" />
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>
              </div>
            )}
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="mb-2 block text-sm font-medium">스크립트</label>
              <Textarea
                ref={scriptTextareaRef}
                placeholder="이 장면의 스크립트를 입력하세요..."
                className="min-h-[120px] resize-none font-mono text-sm"
                value={scene.script}
                onChange={(e) => onScriptChange(e.target.value)}
                onSelect={(e) => setCursorPosition((e.target as HTMLTextAreaElement).selectionStart)}
                onClick={(e) => setCursorPosition((e.target as HTMLTextAreaElement).selectionStart)}
                onKeyUp={(e) => setCursorPosition((e.target as HTMLTextAreaElement).selectionStart)}
                data-testid={`textarea-scene-script-${scene.id}`}
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {scene.script.length.toLocaleString()} 자
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onGeneratePrompt}
                  disabled={!scene.script.trim()}
                  data-testid={`button-generate-prompt-${scene.id}`}
                >
                  <Sparkles className="mr-2 h-3 w-3" />
                  프롬프트 생성
                </Button>
              </div>
            </div>

            {(scene.imagePrompt || isEditingPrompt) && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-sm font-medium">
                    {isEditingPrompt ? "프롬프트 편집" : "생성된 프롬프트"}
                  </label>
                  {!isEditingPrompt && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => {
                        setEditPrompt(scene.imagePrompt || "");
                        setIsEditingPrompt(true);
                      }}
                      data-testid={`button-edit-scene-prompt-${scene.id}`}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                {isEditingPrompt ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="min-h-[100px]"
                      placeholder="이미지 프롬프트를 입력하세요..."
                      data-testid={`textarea-edit-scene-prompt-${scene.id}`}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsEditingPrompt(false)}
                      >
                        취소
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSavePrompt}
                        data-testid={`button-save-scene-prompt-${scene.id}`}
                      >
                        저장
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="h-[120px] rounded-lg border bg-muted/30 overflow-hidden">
                    <ScrollArea className="h-full">
                      <div className="p-3">
                        <p className="text-sm leading-relaxed" data-testid={`text-scene-prompt-${scene.id}`}>
                          {scene.imagePrompt}
                        </p>
                      </div>
                    </ScrollArea>
                  </div>
                )}
                {!isEditingPrompt && sceneCharacters.length > 0 && (
                  <div className="mt-2 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {sceneCharacters.map((char) => (
                        <Badge 
                          key={char.id} 
                          variant={char.generatedImageUrl ? "secondary" : "outline"} 
                          className="text-xs gap-1"
                        >
                          {char.generatedImageUrl && (
                            <CheckCircle2 className="h-3 w-3 text-green-500" />
                          )}
                          {char.name}
                        </Badge>
                      ))}
                    </div>
                    {!skipCharacterReference && missingCharacterImages.length > 0 && (
                      <Alert variant="destructive" className="py-2">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-xs">
                          {missingCharacterImages.map((c) => c.name).join(", ")}의 참조 이미지가 없습니다.
                          1단계에서 먼저 생성해주세요.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-2 block text-sm font-medium">생성된 이미지</label>
              <div className="aspect-video relative overflow-hidden rounded-lg border bg-muted/50">
                {scene.generatedImageUrl ? (
                  <ClickableImage
                    imageUrl={scene.generatedImageUrl}
                    alt={`장면 ${scene.index + 1}`}
                    title={`장면 ${scene.index + 1} - 이미지`}
                    className="h-full w-full object-cover"
                    testId={`img-scene-${scene.id}`}
                    onDownload={handleDownload}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Film className="h-12 w-12 opacity-50" />
                    <span className="text-sm">이미지 생성 대기중</span>
                  </div>
                )}
                {isCurrentlyGenerating && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="text-sm font-medium">이미지 생성중...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              {scene.status === "completed" ? (
                <>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={handleDownload}
                      data-testid={`button-download-scene-${scene.id}`}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      다운로드
                    </Button>
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={onGenerateImage}
                      disabled={isCurrentlyGenerating || isEditing}
                      data-testid={`button-regenerate-scene-${scene.id}`}
                    >
                      <ImageIcon className="mr-2 h-4 w-4" />
                      재생성
                    </Button>
                  </div>
                  <Dialog open={isEditImageDialogOpen} onOpenChange={setIsEditImageDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={isEditing}
                        data-testid={`button-edit-image-scene-${scene.id}`}
                      >
                        {isEditing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            이미지 수정중...
                          </>
                        ) : (
                          <>
                            <Wand2 className="mr-2 h-4 w-4" />
                            이미지 수정
                          </>
                        )}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Wand2 className="h-5 w-5" />
                          장면 {scene.index + 1} - 이미지 수정
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="rounded-lg border bg-muted/50 p-3">
                          <p className="text-sm text-muted-foreground">
                            현재 이미지를 기반으로 수정할 내용을 입력하세요.
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            예: "표정을 슬프게 변경", "배경을 밤으로 변경", "조명을 어둡게"
                          </p>
                        </div>
                        <Textarea
                          value={editImageInstruction}
                          onChange={(e) => setEditImageInstruction(e.target.value)}
                          className="min-h-[100px]"
                          placeholder="수정할 내용을 입력하세요..."
                          data-testid={`textarea-edit-image-scene-${scene.id}`}
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditImageDialogOpen(false)}>
                          취소
                        </Button>
                        <Button 
                          onClick={handleEditImage}
                          disabled={!editImageInstruction.trim()}
                          data-testid={`button-confirm-edit-image-scene-${scene.id}`}
                        >
                          <Wand2 className="mr-2 h-4 w-4" />
                          수정 적용
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              ) : (
                <Button
                  className="flex-1"
                  onClick={onGenerateImage}
                  disabled={!scene.imagePrompt || isCurrentlyGenerating}
                  data-testid={`button-generate-scene-image-${scene.id}`}
                >
                  {isCurrentlyGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      생성중...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="mr-2 h-4 w-4" />
                      이미지 생성
                    </>
                  )}
                </Button>
              )}
              
              {/* TTS and Video buttons */}
              <div className="flex gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={onGenerateTTS}
                  disabled={!scene.script.trim() || isGeneratingTTS || !hasTtsApiKey}
                  title={hasTtsApiKey ? "스크립트를 음성으로 변환" : "TTS API 키를 입력하세요"}
                  data-testid={`button-generate-tts-${scene.id}`}
                >
                  {isGeneratingTTS ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      생성중...
                    </>
                  ) : (
                    <>
                      <Volume2 className="mr-2 h-4 w-4" />
                      음성 생성
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={onGenerateVideo}
                  disabled={!scene.generatedImageUrl}
                  title="이미지를 영상으로 변환"
                  data-testid={`button-generate-video-${scene.id}`}
                >
                  <Video className="mr-2 h-4 w-4" />
                  영상 생성
                </Button>
              </div>
              
              {/* Audio player */}
              {scene.generatedAudioUrl && (
                <div className="mt-2">
                  <audio 
                    controls 
                    className="w-full h-8"
                    src={scene.generatedAudioUrl}
                    data-testid={`audio-scene-${scene.id}`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CharacterSidebar({ characters }: { characters: Character[] }) {
  const completedCharacters = characters.filter((c) => c.status === "completed");
  
  return (
    <Card className="sticky top-24 w-80 shrink-0">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-4 w-4" />
          등장인물 참조
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {completedCharacters.length}/{characters.length}명 이미지 완료
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-360px)]">
          <div className="space-y-1 p-4 pt-0">
            {characters.map((character) => (
              <div
                key={character.id}
                className="flex items-center gap-3 rounded-lg p-2 hover-elevate"
                data-testid={`sidebar-character-${character.id}`}
              >
                <Avatar className="h-12 w-12 shrink-0">
                  {character.generatedImageUrl ? (
                    <AvatarImage src={character.generatedImageUrl} alt={character.name} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{character.name}</span>
                    {character.status === "completed" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {character.description}
                  </p>
                </div>
              </div>
            ))}
            
            {characters.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <Users className="mb-2 h-8 w-8 opacity-50" />
                <p className="text-sm">등장인물이 없습니다</p>
                <p className="text-xs">1단계에서 스크립트를 분석해주세요</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

const VIDEO_THEMES: { value: VideoTheme; label: string }[] = [
  { value: "storytelling", label: "스토리텔링" },
  { value: "informational", label: "정보전달" },
  { value: "educational", label: "교육" },
  { value: "promotional", label: "홍보/광고" },
  { value: "entertainment", label: "엔터테인먼트" },
];

const VIDEO_DURATIONS: { value: VideoDuration; label: string }[] = [
  { value: "15sec", label: "15초" },
  { value: "1min", label: "1분" },
  { value: "2min40sec", label: "2분 40초" },
  { value: "5min", label: "5분" },
  { value: "10min", label: "10분" },
];

const IMAGE_STYLES: { value: ImageStyle; label: string }[] = [
  { value: "photorealistic", label: "실사" },
  { value: "watercolor", label: "수채화" },
  { value: "cinematic", label: "시네마틱" },
  { value: "pixar", label: "픽사" },
  { value: "ghibli", label: "지브리" },
  { value: "anime", label: "애니메이션" },
  { value: "illustration", label: "일러스트" },
  { value: "oil-painting", label: "유화" },
  { value: "stickman", label: "Stick Man" },
  { value: "custom", label: "커스텀" },
];

const CHARACTER_NATIONALITIES: { value: CharacterNationality; label: string }[] = [
  { value: "none", label: "해당없음" },
  { value: "korean", label: "한국인" },
  { value: "japanese", label: "일본인" },
  { value: "chinese", label: "중국인" },
  { value: "western", label: "서양인" },
  { value: "asian", label: "동양인" },
  { value: "black", label: "흑인" },
  { value: "mixed", label: "혼혈/다양" },
];

const VIDEO_ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: "16:9", label: "16:9 (가로)" },
  { value: "9:16", label: "9:16 (세로)" },
];

interface SettingButtonGroupProps<T extends string> {
  label: string;
  icon: React.ReactNode;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  testIdPrefix: string;
}

function SettingButtonGroup<T extends string>({ 
  label, 
  icon, 
  options, 
  value, 
  onChange, 
  testIdPrefix 
}: SettingButtonGroupProps<T>) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
      </Label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Button
            key={option.value}
            variant={value === option.value ? "default" : "outline"}
            size="sm"
            onClick={() => onChange(option.value)}
            data-testid={`${testIdPrefix}-${option.value}`}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

const TTS_VOICES: { value: string; label: string }[] = [
  { value: "ko-KR-Wavenet-A", label: "여성 A (Wavenet)" },
  { value: "ko-KR-Wavenet-B", label: "여성 B (Wavenet)" },
  { value: "ko-KR-Wavenet-C", label: "남성 A (Wavenet)" },
  { value: "ko-KR-Wavenet-D", label: "남성 B (Wavenet)" },
  { value: "ko-KR-Neural2-A", label: "여성 A (Neural2)" },
  { value: "ko-KR-Neural2-B", label: "여성 B (Neural2)" },
  { value: "ko-KR-Neural2-C", label: "남성 A (Neural2)" },
  { value: "ko-KR-Standard-A", label: "여성 A (Standard)" },
  { value: "ko-KR-Standard-B", label: "여성 B (Standard)" },
  { value: "ko-KR-Standard-C", label: "남성 A (Standard)" },
  { value: "ko-KR-Standard-D", label: "남성 B (Standard)" },
];

function ProjectSettingsPanel({
  settings,
  onSettingsChange,
  customStylePrompt,
  onCustomStylePromptChange,
  geminiApiKey,
  onGeminiApiKeyChange,
  ttsApiKey,
  onTtsApiKeyChange,
  ttsVoice,
  onTtsVoiceChange,
  skipCharacterGeneration,
  onSkipCharacterGenerationChange,
}: {
  settings: ProjectSettings;
  onSettingsChange: (settings: Partial<ProjectSettings>) => void;
  customStylePrompt: string;
  onCustomStylePromptChange: (prompt: string) => void;
  geminiApiKey: string;
  onGeminiApiKeyChange: (key: string) => void;
  ttsApiKey: string;
  onTtsApiKeyChange: (key: string) => void;
  ttsVoice: string;
  onTtsVoiceChange: (voice: string) => void;
  skipCharacterGeneration: boolean;
  onSkipCharacterGenerationChange: (skip: boolean) => void;
}) {
  return (
    <Card className="mb-6" data-testid="card-project-settings">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Palette className="h-4 w-4" />
          프로젝트 설정
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          영상 스타일과 이미지 생성 옵션을 설정하세요
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <SettingButtonGroup
          label="영상 비율"
          icon={<Ratio className="h-4 w-4" />}
          options={VIDEO_ASPECT_RATIOS}
          value={settings.aspectRatio}
          onChange={(value) => onSettingsChange({ aspectRatio: value })}
          testIdPrefix="btn-ratio"
        />
        
        <SettingButtonGroup
          label="영상 주제"
          icon={<BookOpen className="h-4 w-4" />}
          options={VIDEO_THEMES}
          value={settings.videoTheme}
          onChange={(value) => onSettingsChange({ videoTheme: value })}
          testIdPrefix="btn-theme"
        />
        
        <SettingButtonGroup
          label="영상 길이"
          icon={<ClockIcon className="h-4 w-4" />}
          options={VIDEO_DURATIONS}
          value={settings.videoDuration}
          onChange={(value) => onSettingsChange({ videoDuration: value })}
          testIdPrefix="btn-duration"
        />
        
        <SettingButtonGroup
          label="이미지 스타일"
          icon={<Palette className="h-4 w-4" />}
          options={IMAGE_STYLES}
          value={settings.imageStyle}
          onChange={(value) => onSettingsChange({ imageStyle: value })}
          testIdPrefix="btn-style"
        />
        
        {settings.imageStyle === "custom" && (
          <div className="space-y-2 pl-6 border-l-2 border-primary/30">
            <Label className="text-sm font-medium">공통 스타일 프롬프트</Label>
            <p className="text-xs text-muted-foreground">
              모든 이미지 생성 시 적용될 스타일 프롬프트를 입력하세요
            </p>
            <Textarea
              value={customStylePrompt}
              onChange={(e) => onCustomStylePromptChange(e.target.value)}
              placeholder="예: Watercolor painting style with soft pastel colors, dreamy atmosphere, artistic brush strokes"
              className="min-h-[80px]"
              data-testid="textarea-custom-style-prompt"
            />
          </div>
        )}
        
        <SettingButtonGroup
          label="등장인물 국적"
          icon={<Globe className="h-4 w-4" />}
          options={CHARACTER_NATIONALITIES}
          value={settings.characterNationality}
          onChange={(value) => onSettingsChange({ characterNationality: value })}
          testIdPrefix="btn-nationality"
        />
        
        <div className="border-t pt-6 space-y-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Key className="h-4 w-4" />
              Gemini API 키
            </Label>
            <Input
              type="password"
              value={geminiApiKey}
              onChange={(e) => onGeminiApiKeyChange(e.target.value)}
              placeholder="Google AI Studio에서 발급받은 API 키를 입력하세요"
              data-testid="input-gemini-api-key"
            />
            <p className="text-xs text-muted-foreground">
              이미지 생성을 위해 Gemini API 키가 필요합니다
            </p>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Key className="h-4 w-4" />
              Google TTS API 키
            </Label>
            <Input
              type="password"
              value={ttsApiKey}
              onChange={(e) => onTtsApiKeyChange(e.target.value)}
              placeholder="Google Cloud TTS API 키를 입력하세요"
              data-testid="input-tts-api-key"
            />
            <p className="text-xs text-muted-foreground">
              음성 생성을 위해 Google Cloud TTS API 키가 필요합니다
            </p>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Volume2 className="h-4 w-4" />
              TTS 음성 선택
            </Label>
            <Select value={ttsVoice} onValueChange={onTtsVoiceChange}>
              <SelectTrigger data-testid="select-tts-voice">
                <SelectValue placeholder="음성 선택" />
              </SelectTrigger>
              <SelectContent>
                {TTS_VOICES.map((voice) => (
                  <SelectItem key={voice.value} value={voice.value}>
                    {voice.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Wavenet: 가장 자연스러운 음성 / Neural2: 고품질 음성 / Standard: 기본 음성
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="skip-character-generation"
              checked={skipCharacterGeneration}
              onCheckedChange={(checked) => onSkipCharacterGenerationChange(checked as boolean)}
              data-testid="checkbox-skip-character-generation"
            />
            <Label 
              htmlFor="skip-character-generation" 
              className="text-sm font-normal cursor-pointer"
            >
              캐릭터 이미지 생성 건너뛰기
            </Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { toast } = useToast();
  
  const [stage, setStage] = useState<"character-setup" | "scene-generation">("character-setup");
  const [mainScript, setMainScript] = useState("");
  const [characters, setCharacters] = useState<Character[]>([]);
  const [projectSettings, setProjectSettings] = useState<ProjectSettings>({
    aspectRatio: "16:9",
    videoTheme: "storytelling",
    videoDuration: "1min",
    imageStyle: "photorealistic",
    characterNationality: "korean",
  });
  const [globalCharacterAspectRatio, setGlobalCharacterAspectRatio] = useState<AspectRatio>("16:9");
  const [globalSceneAspectRatio, setGlobalSceneAspectRatio] = useState<AspectRatio>("16:9");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isAddCharacterDialogOpen, setIsAddCharacterDialogOpen] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState("");
  const [newCharacterDescription, setNewCharacterDescription] = useState("");
  const [newCharacterAppearance, setNewCharacterAppearance] = useState("");
  const [newCharacterPrompt, setNewCharacterPrompt] = useState("");
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, phase: "" as "prompt" | "image" | "" });
  const [customStylePrompt, setCustomStylePrompt] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [ttsApiKey, setTtsApiKey] = useState("");
  const [ttsVoice, setTtsVoice] = useState("ko-KR-Wavenet-A");
  const [skipCharacterGeneration, setSkipCharacterGeneration] = useState(false);
  const [desiredSceneCount, setDesiredSceneCount] = useState<number | undefined>(undefined);

  const handleSettingsChange = (newSettings: Partial<ProjectSettings>) => {
    setProjectSettings((prev) => ({ ...prev, ...newSettings }));
    if (newSettings.aspectRatio) {
      setGlobalSceneAspectRatio(newSettings.aspectRatio);
    }
  };

  const splitScriptMutation = useMutation({
    mutationFn: async ({ script, characterNames, characterData, apiKey, desiredSceneCount }: { script: string; characterNames: string[]; characterData: Character[]; apiKey: string; desiredSceneCount?: number }) => {
      const response = await apiRequest("POST", "/api/split-script", { script, characterNames, desiredSceneCount, apiKey });
      const sceneSegments = await response.json();
      return { sceneSegments, characterData };
    },
    onSuccess: ({ sceneSegments, characterData }: { sceneSegments: { sceneNumber: number; script: string; characterNames: string[] }[]; characterData: Character[] }) => {
      const newScenes: Scene[] = sceneSegments.map((sceneData, index) => {
        const matchingCharacterIds = characterData
          .filter((c) => {
            const charNameLower = c.name.toLowerCase();
            return sceneData.characterNames.some((returnedName) => {
              const returnedLower = returnedName.toLowerCase();
              return charNameLower.includes(returnedLower) || 
                     returnedLower.includes(charNameLower) ||
                     charNameLower.startsWith(returnedLower) ||
                     returnedLower.startsWith(charNameLower);
            });
          })
          .map((c) => c.id);
        return {
          id: `scene_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
          index,
          script: sceneData.script,
          characterIds: matchingCharacterIds,
          status: sceneData.script ? ("pending" as const) : ("empty" as const),
        };
      });
      setScenes(newScenes);
      toast({
        title: "장면 분할 완료",
        description: `스크립트가 ${newScenes.length}개의 장면으로 분할되었습니다.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "장면 분할 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const analyzeScriptMutation = useMutation({
    mutationFn: async ({ script, imageStyle, characterNationality, customStylePrompt, apiKey }: { 
      script: string; 
      imageStyle: ImageStyle; 
      characterNationality: CharacterNationality;
      customStylePrompt?: string;
      apiKey: string;
    }) => {
      const response = await apiRequest("POST", "/api/analyze-script", { 
        script, 
        imageStyle, 
        characterNationality,
        customStylePrompt: imageStyle === "custom" ? customStylePrompt : undefined,
        apiKey,
      });
      return response.json();
    },
    onSuccess: (data: Character[]) => {
      setCharacters(data);
      toast({
        title: "분석 완료",
        description: `${data.length}명의 등장인물을 추출했습니다. 장면 분할 중...`,
      });
      splitScriptMutation.mutate({
        script: mainScript,
        characterNames: data.map((c) => c.name),
        characterData: data,
        apiKey: geminiApiKey,
        desiredSceneCount,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "분석 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadCharacterImageMutation = useMutation({
    mutationFn: async ({ characterId, file }: { characterId: string; file: File }) => {
      const formData = new FormData();
      formData.append("image", file);
      
      const response = await fetch("/api/upload-character-image", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "업로드 실패");
      }
      
      return { ...await response.json(), characterId };
    },
    onSuccess: (data: { imageUrl: string; characterId: string }) => {
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === data.characterId
            ? { ...c, generatedImageUrl: data.imageUrl, status: "completed" as const }
            : c
        )
      );
      toast({
        title: "이미지 업로드 완료",
        description: "캐릭터 이미지가 업로드되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "업로드 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateCharacterImageMutation = useMutation({
    mutationFn: async ({ characterId, prompt, aspectRatio, apiKey }: { characterId: string; prompt: string; aspectRatio: AspectRatio; apiKey: string }) => {
      const response = await apiRequest("POST", "/api/generate-image", { 
        prompt, 
        characterId,
        aspectRatio,
        apiKey,
      });
      return response.json();
    },
    onSuccess: (data: { imageUrl: string; characterId: string }) => {
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === data.characterId
            ? { ...c, generatedImageUrl: data.imageUrl, status: "completed" as const }
            : c
        )
      );
      toast({
        title: "이미지 생성 완료",
        description: "캐릭터 이미지가 생성되었습니다.",
      });
    },
    onError: (error: Error, variables) => {
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === variables.characterId
            ? { ...c, status: "error" as const }
            : c
        )
      );
      toast({
        title: "이미지 생성 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateScenePromptMutation = useMutation({
    mutationFn: async ({ sceneId, script, imageStyle, characterNationality, customStylePrompt, apiKey }: { 
      sceneId: string; 
      script: string; 
      imageStyle: ImageStyle;
      characterNationality: CharacterNationality;
      customStylePrompt?: string;
      apiKey: string;
    }) => {
      const response = await apiRequest("POST", "/api/generate-scene-prompt", {
        script,
        characters,
        imageStyle,
        characterNationality,
        customStylePrompt: imageStyle === "custom" ? customStylePrompt : undefined,
        apiKey,
      });
      return { ...await response.json(), sceneId };
    },
    onSuccess: (data: { prompt: string; characterIds: string[]; sceneId: string }) => {
      setScenes((prev) =>
        prev.map((s) =>
          s.id === data.sceneId
            ? { ...s, imagePrompt: data.prompt, characterIds: data.characterIds, status: "pending" as const }
            : s
        )
      );
      toast({
        title: "프롬프트 생성 완료",
        description: "장면 이미지 프롬프트가 생성되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "프롬프트 생성 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateSceneImageMutation = useMutation({
    mutationFn: async ({ 
      sceneId, 
      prompt, 
      aspectRatio,
      characterReferences,
      apiKey
    }: { 
      sceneId: string; 
      prompt: string; 
      aspectRatio: AspectRatio;
      characterReferences: CharacterReference[];
      apiKey: string;
    }) => {
      const response = await apiRequest("POST", "/api/generate-image", {
        prompt,
        sceneId,
        aspectRatio,
        characterReferences,
        apiKey,
      });
      return { ...await response.json(), sceneId };
    },
    onSuccess: (data: { imageUrl: string; sceneId: string }) => {
      setScenes((prev) =>
        prev.map((s) =>
          s.id === data.sceneId
            ? { ...s, generatedImageUrl: data.imageUrl, status: "completed" as const }
            : s
        )
      );
      toast({
        title: "이미지 생성 완료",
        description: "장면 이미지가 생성되었습니다.",
      });
    },
    onError: (error: Error, variables) => {
      setScenes((prev) =>
        prev.map((s) =>
          s.id === variables.sceneId
            ? { ...s, status: "error" as const }
            : s
        )
      );
      toast({
        title: "이미지 생성 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const editCharacterImageMutation = useMutation({
    mutationFn: async ({ 
      characterId, 
      sourceImageUrl, 
      editInstruction, 
      aspectRatio 
    }: { 
      characterId: string; 
      sourceImageUrl: string; 
      editInstruction: string; 
      aspectRatio: AspectRatio;
    }) => {
      const response = await apiRequest("POST", "/api/edit-image", { 
        sourceImageUrl,
        editInstruction,
        characterId,
        aspectRatio,
        apiKey: geminiApiKey,
      });
      return response.json();
    },
    onSuccess: (data: { imageUrl: string; characterId: string }) => {
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === data.characterId
            ? { ...c, generatedImageUrl: data.imageUrl, status: "completed" as const }
            : c
        )
      );
      toast({
        title: "이미지 수정 완료",
        description: "캐릭터 이미지가 수정되었습니다.",
      });
    },
    onError: (error: Error, variables) => {
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === variables.characterId
            ? { ...c, status: "completed" as const }
            : c
        )
      );
      toast({
        title: "이미지 수정 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const editSceneImageMutation = useMutation({
    mutationFn: async ({ 
      sceneId, 
      sourceImageUrl, 
      editInstruction, 
      aspectRatio 
    }: { 
      sceneId: string; 
      sourceImageUrl: string; 
      editInstruction: string; 
      aspectRatio: AspectRatio;
    }) => {
      const response = await apiRequest("POST", "/api/edit-image", {
        sourceImageUrl,
        editInstruction,
        sceneId,
        aspectRatio,
        apiKey: geminiApiKey,
      });
      return { ...await response.json(), sceneId };
    },
    onSuccess: (data: { imageUrl: string; sceneId: string }) => {
      setScenes((prev) =>
        prev.map((s) =>
          s.id === data.sceneId
            ? { ...s, generatedImageUrl: data.imageUrl, status: "completed" as const }
            : s
        )
      );
      toast({
        title: "이미지 수정 완료",
        description: "장면 이미지가 수정되었습니다.",
      });
    },
    onError: (error: Error, variables) => {
      setScenes((prev) =>
        prev.map((s) =>
          s.id === variables.sceneId
            ? { ...s, status: "completed" as const }
            : s
        )
      );
      toast({
        title: "이미지 수정 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateTTSMutation = useMutation({
    mutationFn: async ({ sceneId, text }: { sceneId: string; text: string }) => {
      const response = await apiRequest("POST", "/api/generate-tts", {
        sceneId,
        text,
        apiKey: ttsApiKey,
        voiceName: ttsVoice,
      });
      return await response.json();
    },
    onSuccess: (data: { audioUrl: string; sceneId: string }) => {
      setScenes((prev) =>
        prev.map((s) =>
          s.id === data.sceneId
            ? { ...s, generatedAudioUrl: data.audioUrl }
            : s
        )
      );
      toast({
        title: "음성 생성 완료",
        description: "TTS 음성이 생성되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "음성 생성 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAnalyzeScript = () => {
    if (!mainScript.trim()) {
      toast({
        title: "스크립트 필요",
        description: "분석할 스크립트를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }
    
    // When skipping character generation, go directly to scene splitting without extracting characters
    if (skipCharacterGeneration) {
      setCharacters([]); // Clear any existing characters
      toast({
        title: "장면 분할 시작",
        description: "캐릭터 추출을 건너뛰고 장면 분할을 진행합니다.",
      });
      splitScriptMutation.mutate({
        script: mainScript,
        characterNames: [],
        characterData: [],
        apiKey: geminiApiKey,
        desiredSceneCount,
      });
      return;
    }
    
    analyzeScriptMutation.mutate({
      script: mainScript,
      imageStyle: projectSettings.imageStyle,
      characterNationality: projectSettings.characterNationality,
      customStylePrompt,
      apiKey: geminiApiKey,
    });
  };

  const handleGenerateCharacterImage = (character: Character, aspectRatio: AspectRatio) => {
    setCharacters((prev) =>
      prev.map((c) =>
        c.id === character.id ? { ...c, status: "generating" as const } : c
      )
    );
    generateCharacterImageMutation.mutate({
      characterId: character.id,
      prompt: character.imagePrompt,
      aspectRatio,
      apiKey: geminiApiKey,
    });
  };

  const handleUpdateCharacterPrompt = (characterId: string, prompt: string) => {
    setCharacters((prev) =>
      prev.map((c) =>
        c.id === characterId ? { ...c, imagePrompt: prompt } : c
      )
    );
    toast({
      title: "프롬프트 저장됨",
      description: "이미지 프롬프트가 수정되었습니다.",
    });
  };

  const handleUploadCharacterImage = (characterId: string, file: File) => {
    uploadCharacterImageMutation.mutate({ characterId, file });
  };

  const handleEditCharacterImage = (character: Character, instruction: string, aspectRatio: AspectRatio) => {
    if (!character.generatedImageUrl) {
      toast({
        title: "이미지 없음",
        description: "먼저 이미지를 생성해주세요.",
        variant: "destructive",
      });
      return;
    }
    setCharacters((prev) =>
      prev.map((c) =>
        c.id === character.id ? { ...c, status: "generating" as const } : c
      )
    );
    editCharacterImageMutation.mutate({
      characterId: character.id,
      sourceImageUrl: character.generatedImageUrl,
      editInstruction: instruction,
      aspectRatio,
    });
  };

  const handleEditSceneImage = (scene: Scene, instruction: string, aspectRatio: AspectRatio) => {
    if (!scene.generatedImageUrl) {
      toast({
        title: "이미지 없음",
        description: "먼저 이미지를 생성해주세요.",
        variant: "destructive",
      });
      return;
    }
    setScenes((prev) =>
      prev.map((s) =>
        s.id === scene.id ? { ...s, status: "generating" as const } : s
      )
    );
    editSceneImageMutation.mutate({
      sceneId: scene.id,
      sourceImageUrl: scene.generatedImageUrl,
      editInstruction: instruction,
      aspectRatio,
    });
  };

  const handleSceneScriptChange = (sceneId: string, script: string) => {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === sceneId ? { ...s, script } : s
      )
    );
  };

  const handleScenePromptChange = (sceneId: string, prompt: string) => {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === sceneId ? { ...s, imagePrompt: prompt, status: prompt ? "pending" as const : "empty" as const } : s
      )
    );
    toast({
      title: "프롬프트 저장됨",
      description: "장면 프롬프트가 수정되었습니다.",
    });
  };

  const handleSceneCharacterChange = (sceneId: string, characterIds: string[]) => {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === sceneId ? { ...s, characterIds } : s
      )
    );
  };

  const handleDeleteCharacter = (characterId: string) => {
    const characterToDelete = characters.find((c) => c.id === characterId);
    if (!characterToDelete) return;
    
    const characterName = characterToDelete.name;
    const nameRegex = new RegExp(characterName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    
    setCharacters((prev) => prev.filter((c) => c.id !== characterId));
    setScenes((prev) =>
      prev.map((s) => {
        const newCharacterIds = s.characterIds.filter((id) => id !== characterId);
        const newImagePrompt = s.imagePrompt 
          ? s.imagePrompt.replace(nameRegex, '[삭제된 인물]')
          : s.imagePrompt;
        return {
          ...s,
          characterIds: newCharacterIds,
          imagePrompt: newImagePrompt,
        };
      })
    );
    toast({
      title: "등장인물 삭제됨",
      description: `${characterName}이(가) 삭제되고 관련 참조가 업데이트되었습니다.`,
    });
  };

  const handleAddCharacter = (name: string, description: string, appearance: string, imagePrompt: string) => {
    const newCharacter: Character = {
      id: `char_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      appearance,
      imagePrompt,
      status: "pending",
    };
    setCharacters((prev) => [...prev, newCharacter]);
    toast({
      title: "등장인물 추가됨",
      description: `${name}이(가) 추가되었습니다.`,
    });
  };

  const handleAddScene = () => {
    const newScene: Scene = {
      id: `scene_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      index: scenes.length,
      script: "",
      characterIds: [],
      status: "empty",
    };
    setScenes((prev) => [...prev, newScene]);
    toast({
      title: "장면 추가됨",
      description: `장면 ${scenes.length + 1}이(가) 추가되었습니다.`,
    });
  };

  const handleDeleteScene = (sceneId: string) => {
    setScenes((prev) => {
      const filtered = prev.filter((s) => s.id !== sceneId);
      return filtered.map((s, idx) => ({
        ...s,
        index: idx,
      }));
    });
    toast({
      title: "장면 삭제됨",
      description: "장면이 삭제되었습니다.",
    });
  };

  const handleSplitScene = (sceneId: string, cursorPosition: number) => {
    const currentSceneIndex = scenes.findIndex((s) => s.id === sceneId);
    if (currentSceneIndex === -1) return;
    
    const currentScene = scenes[currentSceneIndex];
    const script = currentScene.script;
    
    if (script.length < 20) {
      toast({
        title: "분할 불가",
        description: "스크립트가 너무 짧아서 분할할 수 없습니다.",
        variant: "destructive",
      });
      return;
    }
    
    // Use cursor position directly
    let splitPoint = cursorPosition;
    
    // Fallback to midpoint if cursor is at start or end
    if (splitPoint <= 0 || splitPoint >= script.length) {
      splitPoint = Math.floor(script.length / 2);
    }
    
    const firstHalf = script.substring(0, splitPoint).trim();
    const secondHalf = script.substring(splitPoint).trim();
    
    if (!firstHalf || !secondHalf) {
      toast({
        title: "분할 불가",
        description: "커서를 스크립트 중간에 위치시키고 분할해주세요.",
        variant: "destructive",
      });
      return;
    }
    
    setScenes((prev) => {
      const sceneIndex = prev.findIndex((s) => s.id === sceneId);
      if (sceneIndex === -1) return prev;
      
      const scene = prev[sceneIndex];
      
      const newScene: Scene = {
        id: `scene_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        index: sceneIndex + 1,
        script: secondHalf,
        characterIds: [...scene.characterIds],
        status: "pending" as const,
      };
      
      const updatedCurrentScene = {
        ...scene,
        script: firstHalf,
        status: "pending" as const,
        imagePrompt: undefined,
        generatedImageUrl: undefined,
      };
      
      const newScenes = [...prev];
      newScenes[sceneIndex] = updatedCurrentScene;
      newScenes.splice(sceneIndex + 1, 0, newScene);
      
      return newScenes.map((s, idx) => ({ ...s, index: idx }));
    });
    
    toast({
      title: "장면 분할됨",
      description: "장면이 두 개로 분할되었습니다.",
    });
  };

  const handleMergeScenes = (sceneId: string) => {
    setScenes((prev) => {
      const sceneIndex = prev.findIndex((s) => s.id === sceneId);
      if (sceneIndex === -1 || sceneIndex >= prev.length - 1) return prev;
      
      const currentScene = prev[sceneIndex];
      const nextScene = prev[sceneIndex + 1];
      
      const mergedScript = `${currentScene.script}\n\n${nextScene.script}`.trim();
      const mergedCharacterIds = Array.from(new Set([...currentScene.characterIds, ...nextScene.characterIds]));
      
      const mergedScene: Scene = {
        ...currentScene,
        script: mergedScript,
        characterIds: mergedCharacterIds,
        status: mergedScript ? "pending" as const : "empty" as const,
        imagePrompt: undefined,
        generatedImageUrl: undefined,
      };
      
      const newScenes = prev.filter((s) => s.id !== nextScene.id);
      const updatedSceneIndex = newScenes.findIndex((s) => s.id === sceneId);
      newScenes[updatedSceneIndex] = mergedScene;
      
      return newScenes.map((s, idx) => ({ ...s, index: idx }));
    });
    toast({
      title: "장면 합치기 완료",
      description: "두 장면이 하나로 합쳐졌습니다.",
    });
  };

  const handleGenerateScenePrompt = (scene: Scene) => {
    if (!scene.script.trim()) {
      toast({
        title: "스크립트 필요",
        description: "장면 스크립트를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }
    generateScenePromptMutation.mutate({
      sceneId: scene.id,
      imageStyle: projectSettings.imageStyle,
      characterNationality: projectSettings.characterNationality,
      script: scene.script,
      customStylePrompt,
      apiKey: geminiApiKey,
    });
  };

  const handleGenerateSceneImage = (scene: Scene) => {
    if (!scene.imagePrompt) {
      toast({
        title: "프롬프트 필요",
        description: "먼저 이미지 프롬프트를 생성해주세요.",
        variant: "destructive",
      });
      return;
    }
    
    const sceneCharacters = characters.filter((c) => scene.characterIds.includes(c.id));
    const characterReferences: CharacterReference[] = sceneCharacters
      .filter((c) => c.generatedImageUrl)
      .map((c) => ({
        name: c.name,
        appearance: c.appearance,
        imageUrl: c.generatedImageUrl!,
      }));
    
    setScenes((prev) =>
      prev.map((s) =>
        s.id === scene.id ? { ...s, status: "generating" as const } : s
      )
    );
    
    generateSceneImageMutation.mutate({
      sceneId: scene.id,
      prompt: scene.imagePrompt,
      aspectRatio: globalSceneAspectRatio,
      characterReferences,
      apiKey: geminiApiKey,
    });
  };

  const handleBatchGenerateAllScenes = async () => {
    const scenesToProcess = scenes.filter((s) => s.status !== "completed");
    if (scenesToProcess.length === 0) {
      toast({
        title: "처리할 장면 없음",
        description: "모든 장면이 이미 완료되었습니다.",
      });
      return;
    }

    const scenesWithScript = scenesToProcess.filter((s) => s.script.trim());
    if (scenesWithScript.length === 0) {
      toast({
        title: "스크립트 필요",
        description: "장면에 스크립트를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsBatchGenerating(true);
    setBatchProgress({ current: 0, total: scenesWithScript.length, phase: "prompt" });

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < scenesWithScript.length; i++) {
      const scene = scenesWithScript[i];
      setBatchProgress({ current: i + 1, total: scenesWithScript.length, phase: "prompt" });

      try {
        const promptResponse = await apiRequest("POST", "/api/generate-scene-prompt", {
          script: scene.script,
          characters,
          imageStyle: projectSettings.imageStyle,
          characterNationality: projectSettings.characterNationality,
          customStylePrompt: projectSettings.imageStyle === "custom" ? customStylePrompt : undefined,
          apiKey: geminiApiKey,
        });
        const promptData = await promptResponse.json();

        setScenes((prev) =>
          prev.map((s) =>
            s.id === scene.id
              ? { ...s, imagePrompt: promptData.prompt, characterIds: promptData.characterIds || [], status: "pending" as const }
              : s
          )
        );

        setBatchProgress({ current: i + 1, total: scenesWithScript.length, phase: "image" });

        const sceneCharacters = characters.filter((c) => 
          (promptData.characterIds || []).includes(c.id)
        );
        const characterReferences: CharacterReference[] = sceneCharacters
          .filter((c) => c.generatedImageUrl)
          .map((c) => ({
            name: c.name,
            appearance: c.appearance,
            imageUrl: c.generatedImageUrl!,
          }));

        setScenes((prev) =>
          prev.map((s) =>
            s.id === scene.id ? { ...s, status: "generating" as const } : s
          )
        );

        const imageResponse = await apiRequest("POST", "/api/generate-image", {
          prompt: promptData.prompt,
          aspectRatio: globalSceneAspectRatio,
          characterReferences,
          apiKey: geminiApiKey,
        });
        const imageData = await imageResponse.json();

        setScenes((prev) =>
          prev.map((s) =>
            s.id === scene.id
              ? { ...s, generatedImageUrl: imageData.imageUrl, status: "completed" as const }
              : s
          )
        );

        successCount++;
      } catch (error) {
        console.error(`Scene ${scene.id} generation failed:`, error);
        setScenes((prev) =>
          prev.map((s) =>
            s.id === scene.id ? { ...s, status: "pending" as const } : s
          )
        );
        failCount++;
      }
    }

    setIsBatchGenerating(false);
    setBatchProgress({ current: 0, total: 0, phase: "" });

    if (failCount === 0) {
      toast({
        title: "전체 장면 생성 완료",
        description: `${successCount}개 장면이 성공적으로 생성되었습니다.`,
      });
    } else {
      toast({
        title: "일부 장면 생성 실패",
        description: `${successCount}개 성공, ${failCount}개 실패`,
        variant: "destructive",
      });
    }
  };

  const canProceedToStage2 = skipCharacterGeneration 
    ? scenes.length > 0  // When skipping characters, can proceed once scenes are split
    : characters.some((c) => c.status === "completed");
  const completedCharacters = characters.filter((c) => c.status === "completed").length;
  const completedScenes = scenes.filter((s) => s.status === "completed").length;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold" data-testid="text-app-title">
                  스크립트 이미지 생성기
                </h1>
                <p className="text-sm text-muted-foreground">AI 기반 스토리보드 제작</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Badge 
                  variant={stage === "character-setup" ? "default" : "secondary"}
                  className="gap-1"
                  data-testid="badge-stage-1"
                >
                  <Users className="h-3 w-3" />
                  1단계
                </Badge>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <Badge 
                  variant={stage === "scene-generation" ? "default" : "secondary"}
                  className="gap-1"
                  data-testid="badge-stage-2"
                >
                  <Film className="h-3 w-3" />
                  2단계
                </Badge>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <CostTracker characters={characters} scenes={scenes} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs value={stage} onValueChange={(v) => setStage(v as typeof stage)}>
          <TabsList className="mb-8 grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="character-setup" data-testid="tab-character-setup">
              <Users className="mr-2 h-4 w-4" />
              등장인물 설정
            </TabsTrigger>
            <TabsTrigger 
              value="scene-generation" 
              disabled={!canProceedToStage2}
              data-testid="tab-scene-generation"
            >
              <Film className="mr-2 h-4 w-4" />
              장면 생성
            </TabsTrigger>
          </TabsList>

          <TabsContent value="character-setup" className="space-y-8">
            <ProjectSettingsPanel 
              settings={projectSettings}
              onSettingsChange={handleSettingsChange}
              customStylePrompt={customStylePrompt}
              onCustomStylePromptChange={setCustomStylePrompt}
              geminiApiKey={geminiApiKey}
              onGeminiApiKeyChange={setGeminiApiKey}
              ttsApiKey={ttsApiKey}
              onTtsApiKeyChange={setTtsApiKey}
              ttsVoice={ttsVoice}
              onTtsVoiceChange={setTtsVoice}
              skipCharacterGeneration={skipCharacterGeneration}
              onSkipCharacterGenerationChange={setSkipCharacterGeneration}
            />

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  전체 스크립트 입력
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="여기에 전체 스크립트를 입력하세요. AI가 등장인물을 자동으로 분석하고 추출합니다..."
                  className="min-h-[400px] font-mono text-sm"
                  value={mainScript}
                  onChange={(e) => setMainScript(e.target.value)}
                  data-testid="textarea-main-script"
                />
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground" data-testid="text-script-length">
                      {mainScript.length.toLocaleString()} 자
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-muted-foreground whitespace-nowrap">
                        장면 수:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="200"
                        placeholder="자동"
                        className="w-20 h-9 px-2 text-sm border rounded-md bg-background"
                        value={desiredSceneCount || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setDesiredSceneCount(value ? parseInt(value, 10) : undefined);
                        }}
                        data-testid="input-desired-scene-count"
                      />
                      <span className="text-xs text-muted-foreground">
                        (비워두면 자동 분할)
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={handleAnalyzeScript}
                    disabled={analyzeScriptMutation.isPending || splitScriptMutation.isPending || !mainScript.trim()}
                    data-testid="button-analyze-script"
                  >
                    {analyzeScriptMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        등장인물 분석 중...
                      </>
                    ) : splitScriptMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        장면 분할 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        스크립트 분석
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Show scene info when skip character generation is enabled */}
            {skipCharacterGeneration && scenes.length > 0 && (
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Film className="h-5 w-5" />
                      장면 분할 완료 ({scenes.length}개 장면)
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      캐릭터 추출을 건너뛰고 장면 생성으로 진행합니다. 
                      공통 스타일 프롬프트에 포함된 캐릭터 스타일이 적용됩니다.
                    </p>
                  </CardHeader>
                </Card>

                {canProceedToStage2 && (
                  <div className="flex justify-center pt-4">
                    <Button
                      size="lg"
                      onClick={() => setStage("scene-generation")}
                      data-testid="button-proceed-stage-2-skip"
                    >
                      <Film className="mr-2 h-4 w-4" />
                      2단계로 진행하기
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}

            {characters.length > 0 && !skipCharacterGeneration && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-4">
                    <h2 className="text-xl font-semibold" data-testid="text-character-count">
                      추출된 등장인물 ({characters.length}명)
                    </h2>
                    <Dialog open={isAddCharacterDialogOpen} onOpenChange={setIsAddCharacterDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" data-testid="button-add-character">
                          <Plus className="mr-2 h-4 w-4" />
                          인물 추가
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>등장인물 추가</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">이름</label>
                            <Textarea
                              value={newCharacterName}
                              onChange={(e) => setNewCharacterName(e.target.value)}
                              placeholder="등장인물 이름"
                              className="mt-1 min-h-[40px] resize-none"
                              data-testid="input-new-character-name"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">설명</label>
                            <Textarea
                              value={newCharacterDescription}
                              onChange={(e) => setNewCharacterDescription(e.target.value)}
                              placeholder="인물의 역할과 성격 설명"
                              className="mt-1 min-h-[60px]"
                              data-testid="input-new-character-description"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">외모 설명</label>
                            <Textarea
                              value={newCharacterAppearance}
                              onChange={(e) => setNewCharacterAppearance(e.target.value)}
                              placeholder="상세한 외모 특징 (나이, 체형, 옷차림 등)"
                              className="mt-1 min-h-[80px]"
                              data-testid="input-new-character-appearance"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">이미지 프롬프트</label>
                            <Textarea
                              value={newCharacterPrompt}
                              onChange={(e) => setNewCharacterPrompt(e.target.value)}
                              placeholder="이미지 생성에 사용할 영문 프롬프트"
                              className="mt-1 min-h-[100px]"
                              data-testid="input-new-character-prompt"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsAddCharacterDialogOpen(false)}>
                            취소
                          </Button>
                          <Button
                            onClick={() => {
                              if (newCharacterName.trim()) {
                                handleAddCharacter(
                                  newCharacterName,
                                  newCharacterDescription,
                                  newCharacterAppearance,
                                  newCharacterPrompt
                                );
                                setNewCharacterName("");
                                setNewCharacterDescription("");
                                setNewCharacterAppearance("");
                                setNewCharacterPrompt("");
                                setIsAddCharacterDialogOpen(false);
                              }
                            }}
                            disabled={!newCharacterName.trim()}
                            data-testid="button-confirm-add-character"
                          >
                            추가
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <RatioIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">전체 비율:</span>
                      <Select 
                        value={globalCharacterAspectRatio} 
                        onValueChange={(v) => setGlobalCharacterAspectRatio(v as AspectRatio)}
                      >
                        <SelectTrigger className="w-32" data-testid="select-global-character-aspect-ratio">
                          <SelectValue placeholder="비율 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          {ASPECT_RATIOS.map((ratio) => (
                            <SelectItem key={ratio.value} value={ratio.value}>
                              {ratio.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        characters
                          .filter((c) => c.status !== "generating" && c.status !== "completed")
                          .forEach((character) => {
                            handleGenerateCharacterImage(character, globalCharacterAspectRatio);
                          });
                      }}
                      disabled={skipCharacterGeneration || characters.every((c) => c.status === "generating" || c.status === "completed")}
                      data-testid="button-generate-all-characters"
                    >
                      <ImageIcon className="mr-2 h-4 w-4" />
                      전체 생성
                    </Button>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span>{completedCharacters}명 이미지 생성 완료</span>
                    </div>
                  </div>
                </div>
                
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {characters.map((character) => (
                    <CharacterCard
                      key={character.id}
                      character={character}
                      onGenerateImage={() => handleGenerateCharacterImage(character, globalCharacterAspectRatio)}
                      onUpdatePrompt={(prompt) => handleUpdateCharacterPrompt(character.id, prompt)}
                      onEditImage={(instruction) => handleEditCharacterImage(character, instruction, globalCharacterAspectRatio)}
                      onUploadImage={(file) => handleUploadCharacterImage(character.id, file)}
                      onDelete={() => handleDeleteCharacter(character.id)}
                      isEditing={editCharacterImageMutation.isPending && editCharacterImageMutation.variables?.characterId === character.id}
                      isUploading={uploadCharacterImageMutation.isPending && uploadCharacterImageMutation.variables?.characterId === character.id}
                      skipImageGeneration={skipCharacterGeneration}
                    />
                  ))}
                </div>

                {canProceedToStage2 && (
                  <div className="flex justify-center pt-4">
                    <Button
                      size="lg"
                      onClick={() => setStage("scene-generation")}
                      data-testid="button-proceed-stage-2"
                    >
                      <Film className="mr-2 h-4 w-4" />
                      2단계로 진행하기
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="scene-generation">
            <div className="flex gap-6">
              <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    <h2 className="text-xl font-semibold">장면별 스크립트 ({scenes.length}개)</h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAddScene}
                      data-testid="button-add-scene"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      장면 추가
                    </Button>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <RatioIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">전체 비율:</span>
                      <Select 
                        value={globalSceneAspectRatio} 
                        onValueChange={(v) => setGlobalSceneAspectRatio(v as AspectRatio)}
                      >
                        <SelectTrigger className="w-40" data-testid="select-global-scene-aspect-ratio">
                          <SelectValue placeholder="비율 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          {ASPECT_RATIOS.map((ratio) => (
                            <SelectItem key={ratio.value} value={ratio.value}>
                              {ratio.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={handleBatchGenerateAllScenes}
                      disabled={isBatchGenerating || scenes.length === 0 || scenes.every((s) => s.status === "completed")}
                      data-testid="button-batch-generate-scenes"
                    >
                      {isBatchGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {batchProgress.phase === "prompt" ? "프롬프트" : "이미지"} 생성 중 ({batchProgress.current}/{batchProgress.total})
                        </>
                      ) : (
                        <>
                          <Wand2 className="mr-2 h-4 w-4" />
                          전체 장면 생성
                        </>
                      )}
                    </Button>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span data-testid="text-scene-progress">{completedScenes}/{scenes.length} 완료</span>
                    </div>
                  </div>
                </div>
                
                <Progress value={scenes.length > 0 ? (completedScenes / scenes.length) * 100 : 0} className="h-2" data-testid="progress-scenes" />

                <ScrollArea className="h-[calc(100vh-280px)]">
                  <div className="space-y-4 pr-4">
                    {scenes.map((scene) => (
                      <ScenePanel
                        key={scene.id}
                        scene={scene}
                        characters={characters}
                        onScriptChange={(script) => handleSceneScriptChange(scene.id, script)}
                        onPromptChange={(prompt) => handleScenePromptChange(scene.id, prompt)}
                        onGeneratePrompt={() => handleGenerateScenePrompt(scene)}
                        onGenerateImage={() => handleGenerateSceneImage(scene)}
                        onEditImage={(instruction) => handleEditSceneImage(scene, instruction, globalSceneAspectRatio)}
                        onCharacterChange={(characterIds) => handleSceneCharacterChange(scene.id, characterIds)}
                        onDelete={() => handleDeleteScene(scene.id)}
                        onSplit={(cursorPosition) => handleSplitScene(scene.id, cursorPosition)}
                        onMergeWithNext={() => handleMergeScenes(scene.id)}
                        onGenerateTTS={() => generateTTSMutation.mutate({ sceneId: scene.id, text: scene.script })}
                        onGenerateVideo={() => {
                          toast({
                            title: "영상 생성",
                            description: "외부 영상 생성 API가 곧 연동됩니다.",
                          });
                        }}
                        isEditing={editSceneImageMutation.isPending && editSceneImageMutation.variables?.sceneId === scene.id}
                        isGeneratingTTS={generateTTSMutation.isPending && generateTTSMutation.variables?.sceneId === scene.id}
                        skipCharacterReference={skipCharacterGeneration}
                        isLastScene={scene.index === scenes.length - 1}
                        hasTtsApiKey={!!ttsApiKey}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {!skipCharacterGeneration && <CharacterSidebar characters={characters} />}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
