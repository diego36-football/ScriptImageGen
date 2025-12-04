import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Image, Users, Palette } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
              <Sparkles className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4" data-testid="text-landing-title">
            스크립트 이미지 생성기
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            AI를 활용하여 스크립트에서 캐릭터를 추출하고, 
            일관된 스타일의 장면 이미지를 생성하세요.
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-6"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login"
          >
            Google로 시작하기
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-16">
          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>캐릭터 추출</CardTitle>
              <CardDescription>
                스크립트를 분석하여 등장인물을 자동으로 추출하고 
                각 캐릭터의 외모를 상세하게 정의합니다.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <Image className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>이미지 생성</CardTitle>
              <CardDescription>
                Google Gemini AI를 활용하여 고품질 캐릭터 초상화와 
                장면 이미지를 생성합니다.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <Palette className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>일관성 유지</CardTitle>
              <CardDescription>
                생성된 캐릭터 이미지를 참조하여 모든 장면에서 
                캐릭터의 외모를 일관되게 유지합니다.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">사용 방법</h2>
          <div className="grid gap-4 md:grid-cols-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-2xl font-bold text-primary mb-2">1</div>
              <p className="text-sm">스크립트 입력</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-2xl font-bold text-primary mb-2">2</div>
              <p className="text-sm">캐릭터 이미지 생성</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-2xl font-bold text-primary mb-2">3</div>
              <p className="text-sm">장면 분할</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-2xl font-bold text-primary mb-2">4</div>
              <p className="text-sm">장면 이미지 생성</p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center text-sm text-muted-foreground">
          <p>Google Gemini API를 사용합니다. 로그인 후 본인의 API 키를 입력해주세요.</p>
        </div>
      </div>
    </div>
  );
}
