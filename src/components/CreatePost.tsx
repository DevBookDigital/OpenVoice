import { useMutation, useQuery } from "convex/react";
import { ImagePlus, Loader2, Send } from "lucide-react";
import { useRef, useState } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { toast } from "sonner";

export function CreatePost({ onPost }: { onPost?: () => void }) {
  const profile = useQuery(api.profiles.getMyProfile);
  const createPost = useMutation(api.posts.create);
  const generateUploadUrl = useMutation(api.posts.generateUploadUrl);
  const [content, setContent] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 4) {
      toast.error("Maximum 4 images per post");
      return;
    }
    setImages((prev) => [...prev, ...files]);
    for (const file of files) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!content.trim() && images.length === 0) return;
    setIsPosting(true);

    try {
      // Upload images first
      const imageIds: Id<"_storage">[] = [];
      for (const image of images) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": image.type },
          body: image,
        });
        const { storageId } = await result.json();
        imageIds.push(storageId);
      }

      await createPost({
        content: content.trim(),
        imageIds: imageIds.length > 0 ? imageIds : undefined,
      });

      setContent("");
      setImages([]);
      setPreviews([]);
      onPost?.();
    } catch {
      toast.error("Failed to create post");
    }
    setIsPosting(false);
  };

  return (
    <div className="border-b px-4 py-4">
      <div className="flex gap-3">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={profile?.avatarUrl} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
            {profile?.displayName?.[0]?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={2}
            className="w-full resize-none bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none leading-relaxed py-2"
            maxLength={1000}
          />

          {/* Image previews */}
          {previews.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-3">
              {previews.map((preview, i) => (
                <div key={`preview-${i}`} className="relative group">
                  <img
                    src={preview}
                    alt=""
                    className="size-20 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t pt-3">
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageSelect}
              />
              <Button
                variant="ghost"
                size="sm"
                className="text-primary hover:bg-primary/10"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-4" />
              </Button>
            </div>

            <div className="flex items-center gap-3">
              {content.length > 0 && (
                <span
                  className={`text-xs ${
                    content.length > 900
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  {content.length}/1000
                </span>
              )}
              <Button
                size="sm"
                disabled={
                  isPosting || (!content.trim() && images.length === 0)
                }
                onClick={handleSubmit}
                className="rounded-full px-4 gap-1.5"
              >
                {isPosting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
