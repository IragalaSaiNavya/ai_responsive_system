import { useState } from "react";
import { streamChat } from "@/lib/stream-chat";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Send, Sparkles, Loader2, BookOpen, Code, Languages, HelpCircle, FileText, BrainCircuit, ArrowRight } from "lucide-react";
import ReactMarkdown from "react-markdown";

const TASK_MODES = [
  { value: "summarize", label: "Summarize", icon: FileText, description: "Condense long text into key points" },
  { value: "explain", label: "Explain", icon: BookOpen, description: "Break down complex concepts" },
  { value: "q&a", label: "Q & A", icon: HelpCircle, description: "Get answers to your questions" },
  { value: "code-help", label: "Code Help", icon: Code, description: "Debug and understand code" },
  { value: "translate", label: "Translate", icon: Languages, description: "Convert text between languages" },
];

const Index = () => {
  const [input, setInput] = useState("");
  const [taskMode, setTaskMode] = useState("summarize");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!input.trim()) {
      toast.error("Please enter some text first.");
      return;
    }

    setIsLoading(true);
    setResponse("");

    let accumulated = "";

    await streamChat({
      message: input.trim(),
      taskMode,
      onDelta: (chunk) => {
        accumulated += chunk;
        setResponse(accumulated);
      },
      onDone: () => setIsLoading(false),
      onError: (err) => {
        toast.error(err);
        setIsLoading(false);
      },
    });
  };

  const selectedMode = TASK_MODES.find((m) => m.value === taskMode);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">StudentAI</h1>
              <p className="text-xs text-muted-foreground">Intelligent Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Online
            </span>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <div className="mb-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3 w-3" />
            AI-POWERED PLATFORM
          </div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            What can I help you with today?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a task mode below, enter your content, and get an instant AI-generated response.
          </p>
        </div>

        {/* Task Mode Cards */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TASK_MODES.map((mode) => {
            const isActive = taskMode === mode.value;
            return (
              <button
                key={mode.value}
                onClick={() => setTaskMode(mode.value)}
                className={`group flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-all hover:shadow-sm ${
                  isActive
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-card hover:border-primary/30"
                }`}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-md ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  <mode.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${isActive ? "text-primary" : "text-foreground"}`}>
                    {mode.label}
                  </p>
                  <p className="text-xs text-muted-foreground leading-tight hidden sm:block">
                    {mode.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Panel */}
          <Card className="border bg-card shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-muted">
                  {selectedMode && <selectedMode.icon className="h-3.5 w-3.5 text-muted-foreground" />}
                </div>
                Input — {selectedMode?.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Mobile-only select */}
              <div className="sm:hidden">
                <Select value={taskMode} onValueChange={setTaskMode}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_MODES.map((mode) => (
                      <SelectItem key={mode.value} value={mode.value}>
                        <span className="flex items-center gap-2">
                          <mode.icon className="h-4 w-4" />
                          {mode.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Textarea
                placeholder={
                  taskMode === "summarize"
                    ? "Paste a long article or text to summarize..."
                    : taskMode === "explain"
                    ? "Enter a concept you'd like explained..."
                    : taskMode === "q&a"
                    ? "Ask any question..."
                    : taskMode === "code-help"
                    ? "Paste code or describe your coding problem..."
                    : "Enter text to translate..."
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[200px] resize-none border-border bg-background text-sm"
                disabled={isLoading}
              />

              <Button
                onClick={handleSubmit}
                disabled={isLoading || !input.trim()}
                className="w-full gap-2"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Generate Response
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Response Panel */}
          <Card className="border bg-card shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                </div>
                AI Response
                {isLoading && <Loader2 className="ml-auto h-4 w-4 animate-spin text-primary" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {response ? (
                <div className="prose prose-sm max-w-none prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:text-sm prose-code:text-foreground prose-pre:bg-muted prose-pre:border prose-pre:border-border">
                  <ReactMarkdown>{response}</ReactMarkdown>
                </div>
              ) : isLoading ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm font-medium">Generating response...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center text-muted-foreground">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Send className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">No response yet</p>
                    <p className="text-xs">Enter your text and click "Generate Response" to get started.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <footer className="mt-12 flex flex-col items-center gap-1 border-t pt-6 text-center text-xs text-muted-foreground">
          <p className="font-medium">StudentAI — AI-Powered Student Assistant</p>
          <p>Built with React, Tailwind CSS & Lovable Cloud</p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
