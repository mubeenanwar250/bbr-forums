"use client";

import MainLayout from "@/components/layout/MainLayout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCreateThreadMutation } from "@/features/threadsApi";
import { useRouter } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  title: z.string().min(5, {
    message: "Title must be at least 5 characters.",
  }).max(100, {
    message: "Title must be less than 100 characters."
  }),
  content: z.string().min(20, {
    message: "Content must be at least 20 characters.",
  }),
});

export default function CreateThreadPage() {
  const router = useRouter();
  const [createThread, { isLoading }] = useCreateThreadMutation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // Mock category and author for now
      const newThread = await createThread({
        ...values,
        categoryId: 'cat1', 
        authorId: 'currentUser', 
        tags: ['discussion'],
        views: 0,
        replies: 0,
      }).unwrap();
      
      router.push(`/threads/${newThread.id}`);
    } catch (error) {
      console.error("Failed to create thread", error);
    }
  }

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create a New Thread</h1>
          <p className="text-muted-foreground mt-2">
            Start a discussion in the community.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="What do you want to discuss?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Share your thoughts, questions, or ideas here..." 
                      className="min-h-[200px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Posting..." : "Post Thread"}
            </Button>
          </form>
        </Form>
      </div>
    </MainLayout>
  );
}
