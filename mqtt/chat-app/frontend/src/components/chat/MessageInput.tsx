import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MessageInputProps {
  roomName: string;
  onSend: (content: string) => void;
  onTypingChange: (isTyping: boolean) => void;
}

export function MessageInput({
  roomName,
  onSend,
  onTypingChange,
}: MessageInputProps) {
  const [content, setContent] = useState("");
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [roomName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContent(e.target.value);
    onTypingChange(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      onTypingChange(false);
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    onSend(content.trim());
    setContent("");
    onTypingChange(false);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-border">
      <div className="flex items-center gap-2 bg-secondary rounded-lg px-4 py-2">
        <input
          ref={inputRef}
          type="text"
          value={content}
          onChange={handleChange}
          placeholder={`Message #${roomName}`}
          className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          size="icon"
          variant="ghost"
          disabled={!content.trim()}
          className="text-muted-foreground hover:text-primary-foreground"
        >
          <Send size={5} />
        </Button>
      </div>
    </form>
  );
}
