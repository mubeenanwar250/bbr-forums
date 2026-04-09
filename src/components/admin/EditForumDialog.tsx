"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Import RTDB utilities
import { rtdb } from "@/config/firebase";
import { ref, update } from "firebase/database";
import { Forum } from "@/types";
import { Edit } from "lucide-react";

const forumSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(50),
  description: z.string().min(10, "Description must be at least 10 characters").max(500),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
});

type ForumFormValues = z.infer<typeof forumSchema>;

interface EditForumDialogProps {
  forumId: string;
  forumTitle: string;
  forumSlug: string;
  forumDescription: string;
}

export function EditForumDialog({ forumId, forumTitle, forumSlug, forumDescription }: EditForumDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ForumFormValues>({
    resolver: zodResolver(forumSchema),
    defaultValues: {
      title: forumTitle,
      description: forumDescription,
      slug: forumSlug,
    },
  });

  // Debug function to track button clicks
  const handleDialogTrigger = () => {
    console.log('Edit button clicked for forum:', forumId);
    setOpen(true);
  };

  // Reset form when dialog opens with current forum data
  useEffect(() => {
    if (open) {
      form.reset({
        title: forumTitle,
        description: forumDescription,
        slug: forumSlug,
      });
    }
  }, [open, forumTitle, forumDescription, forumSlug, form]);

  const onSubmit = async (data: ForumFormValues) => {
    try {
      setIsLoading(true);
      console.log("Updating forum in RTDB:", forumId, "with data:", data);

      const forumRef = ref(rtdb, `forums/${forumId}`);
      await update(forumRef, {
        title: data.title,
        description: data.description,
        slug: data.slug,
      });

      console.log("Forum updated successfully in RTDB");
      setOpen(false);

      // Removed alert as per previous CreateDialog refactor
    } catch (error: any) {
      console.error("Failed to update forum:", error);
      alert(`Error: ${error.message || "Failed to update forum. Please try again."}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-primary hover:text-primary-foreground transition-colors"
          onClick={handleDialogTrigger}
        >
          <Edit className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Forum</DialogTitle>
          <DialogDescription>
            Update the forum details. Changes will be reflected immediately.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Forum Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Boats" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL Slug</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. boats" {...field} />
                  </FormControl>
                  <FormDescription>The URL-friendly version of the name.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="What is this forum about?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isLoading} style={{ backgroundColor: "#ddb467" }}>
                {isLoading ? "Updating..." : "Update Forum"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
