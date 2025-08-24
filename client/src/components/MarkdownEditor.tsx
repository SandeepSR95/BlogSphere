import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ReactMarkdown from "react-markdown";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function MarkdownEditor({ value, onChange, placeholder, className }: MarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState("edit");

  const insertMarkdown = (before: string, after: string = "") => {
    const textarea = document.querySelector("textarea") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const replacement = before + selectedText + after;
    
    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    // Reset cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 0);
  };

  return (
    <div className={className}>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between border border-gray-300 rounded-t-lg bg-gray-50 px-4 py-3">
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("**", "**")}
              data-testid="button-bold"
            >
              <i className="fas fa-bold"></i>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("*", "*")}
              data-testid="button-italic"
            >
              <i className="fas fa-italic"></i>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("### ")}
              data-testid="button-heading"
            >
              <i className="fas fa-heading"></i>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("\n- ")}
              data-testid="button-list"
            >
              <i className="fas fa-list-ul"></i>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("\n1. ")}
              data-testid="button-numbered-list"
            >
              <i className="fas fa-list-ol"></i>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("[", "](url)")}
              data-testid="button-link"
            >
              <i className="fas fa-link"></i>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertMarkdown("![alt text](", ")")}
              data-testid="button-image"
            >
              <i className="fas fa-image"></i>
            </Button>
          </div>
          
          <TabsList>
            <TabsTrigger value="edit" data-testid="tab-edit">Edit</TabsTrigger>
            <TabsTrigger value="preview" data-testid="tab-preview">Preview</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="edit" className="m-0">
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="h-96 resize-none border-t-0 rounded-t-none focus:ring-0 border-gray-300"
            data-testid="textarea-content"
          />
        </TabsContent>

        <TabsContent value="preview" className="m-0">
          <div className="h-96 p-4 border border-t-0 border-gray-300 rounded-b-lg overflow-y-auto prose prose-sm max-w-none bg-white">
            {value ? (
              <ReactMarkdown>{value}</ReactMarkdown>
            ) : (
              <p className="text-gray-500 italic">Nothing to preview</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
      
      <p className="text-sm text-gray-500 mt-2">
        You can use Markdown syntax.{" "}
        <a href="https://www.markdownguide.org/basic-syntax/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          Learn more
        </a>
      </p>
    </div>
  );
}
