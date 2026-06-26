"use client";

import { Plus, Trash2 } from "lucide-react";

import { MarkdownContent } from "@/components/content/markdown-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { ContentPageActions } from "./components/content-page-actions";
import { ContentPageMetadata } from "./components/content-page-metadata";
import { ContentPagePublishStatus } from "./components/content-page-publish-status";
import { useHelpCenterContentPage } from "./hooks/use-help-center-content-page";

export function HelpCenterConfigPage() {
  const page = useHelpCenterContentPage();
  const sortedTopics = [...page.topics].sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
  const selectedTopic = sortedTopics.find((topic) => topic.id === page.selectedTopicId) ?? sortedTopics[0] ?? null;
  const visibleQuestions = page.questions
    .filter((question) => question.topicId === selectedTopic?.id)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.question.localeCompare(b.question));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-normal">Help Center</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Manage FAQ topics, questions, and Markdown answers while preserving public tabs and accordions.
          </p>
        </div>
        <ContentPageActions
          initialized={page.initialized}
          onInitialize={page.initialize}
          onPublish={page.publish}
          onSaveDraft={page.saveDraft}
          pending={page.pending}
        />
      </div>

      {page.error ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          {page.error}
        </p>
      ) : null}

      <Card className="rounded-md">
        <CardHeader>
          <CardTitle>Page settings</CardTitle>
          <CardDescription>These fields control the public Help Center heading.</CardDescription>
        </CardHeader>
        <CardContent>
          <ContentPageMetadata
            description={page.description}
            onDescriptionChange={page.setDescription}
            onTitleChange={page.setTitle}
            title={page.title}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="rounded-md">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Topics</CardTitle>
                <CardDescription>Topic tabs shown on the public Help Center.</CardDescription>
              </div>
              <Button aria-label="Add topic" onClick={page.addTopic} size="icon" type="button" variant="outline">
                <Plus />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {sortedTopics.map((topic) => (
              <button
                className={cn(
                  "w-full rounded-md border p-3 text-left transition hover:bg-accent",
                  selectedTopic?.id === topic.id && "border-primary bg-accent",
                )}
                key={topic.id}
                onClick={() => page.setSelectedTopicId(topic.id)}
                type="button"
              >
                <span className="block font-medium text-foreground">{topic.label}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{topic.id}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {selectedTopic ? (
            <Card className="rounded-md">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle>Edit topic</CardTitle>
                    <CardDescription>Changing the label updates the public tab name.</CardDescription>
                  </div>
                  <Button
                    disabled={sortedTopics.length <= 1}
                    onClick={() => page.removeTopic(selectedTopic.id)}
                    type="button"
                    variant="destructive"
                  >
                    <Trash2 />
                    Remove topic
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-[1fr_160px]">
                <div className="grid gap-2">
                  <Label htmlFor="topic-label">Topic label</Label>
                  <Input
                    id="topic-label"
                    onChange={(event) => page.updateTopic(selectedTopic.id, { label: event.target.value })}
                    value={selectedTopic.label}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="topic-sort">Sort order</Label>
                  <Input
                    id="topic-sort"
                    onChange={(event) => page.updateTopic(selectedTopic.id, { sortOrder: Number(event.target.value) })}
                    type="number"
                    value={selectedTopic.sortOrder}
                  />
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Card className="rounded-md">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Questions</CardTitle>
                  <CardDescription>Each answer supports Markdown and renders inside an accordion.</CardDescription>
                </div>
                <Button disabled={!selectedTopic} onClick={() => page.addQuestion()} type="button">
                  <Plus />
                  Add question
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {visibleQuestions.map((question) => (
                <div className="space-y-4 rounded-md border p-4" key={question.id}>
                  <div className="grid gap-4 lg:grid-cols-[1fr_120px_auto]">
                    <div className="grid gap-2">
                      <Label htmlFor={`${question.id}-question`}>Question</Label>
                      <Input
                        id={`${question.id}-question`}
                        onChange={(event) => page.updateQuestion(question.id, { question: event.target.value })}
                        value={question.question}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor={`${question.id}-sort`}>Sort order</Label>
                      <Input
                        id={`${question.id}-sort`}
                        onChange={(event) => page.updateQuestion(question.id, { sortOrder: Number(event.target.value) })}
                        type="number"
                        value={question.sortOrder}
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <Switch
                        aria-label="Published in Help Center"
                        checked={question.isPublished}
                        onCheckedChange={(value) => page.updateQuestion(question.id, { isPublished: value })}
                      />
                      <Button
                        aria-label="Remove question"
                        onClick={() => page.removeQuestion(question.id)}
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor={`${question.id}-answer`}>Answer Markdown</Label>
                      <Textarea
                        className="min-h-44"
                        id={`${question.id}-answer`}
                        onChange={(event) => page.updateQuestion(question.id, { answerMarkdown: event.target.value })}
                        value={question.answerMarkdown}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Preview</Label>
                      <div className="min-h-44 rounded-md border bg-background p-4">
                        <MarkdownContent className="space-y-3 text-sm leading-6" markdown={question.answerMarkdown} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {!visibleQuestions.length ? (
                <p className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
                  No questions in this topic yet.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <ContentPagePublishStatus page={page.data} />

      {page.toast ? (
        <Toast message={page.toast.message} onDismiss={() => page.setToast(null)} title={page.toast.title} variant={page.toast.variant} />
      ) : null}
    </div>
  );
}
