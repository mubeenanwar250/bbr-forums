"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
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
import { ref, push, set, serverTimestamp as rtdbTimestamp } from "firebase/database";
import { Forum } from "@/types";

const forumSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(50),
  description: z.string().min(10, "Description must be at least 10 characters").max(500),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
});

type ForumFormValues = z.infer<typeof forumSchema>;

interface CreateForumDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateForumDialog({ open: controlledOpen, onOpenChange }: CreateForumDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Use controlled open if provided, otherwise use internal state
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  const form = useForm<ForumFormValues>({
    resolver: zodResolver(forumSchema),
    defaultValues: {
      title: "",
      description: "",
      slug: "",
    },
  });

  const onSubmit = async (data: ForumFormValues) => {
    try {
      setIsLoading(true);
      console.log("Creating forum in RTDB:", data);

      const forumsRef = ref(rtdb, 'forums');
      const newForumRef = push(forumsRef);
      
      const forumData = {
        id: newForumRef.key, // Store the push key as ID for reference
        title: data.title,
        description: data.description,
        slug: data.slug,
        authorName: user?.name || 'Unknown',
        authorRole: user?.role || 'renter',
        createdBy: user?.id || '',
        createdAt: rtdbTimestamp(), 
        likesCount: 0,
        commentsCount: 0,
        repliesCount: 0,
      };

      await set(newForumRef, forumData);

      console.log("Forum created successfully in RTDB");
      form.reset();
      setOpen(false);
      
      // Removed alert as toast/native UI is usually preferred or it closes gracefully
    } catch (error: any) {
      console.error("Failed to create forum:", error);
      alert(`Error: ${error.message || "Failed to create forum. Please try again."}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {onOpenChange ? (
        // Controlled mode - no trigger button
        <></>
      ) : (
        // Uncontrolled mode - show trigger button
        <DialogTrigger asChild>
          <Button>Create Forum</Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Forum</DialogTitle>
          <DialogDescription>
            Add a new top-level discussion category. Slugs must be unique.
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
              <Button type="submit" disabled={isLoading} style={{backgroundColor:"#ddb467"}}>
                {isLoading ? "Creating..." : "Create Forum"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
