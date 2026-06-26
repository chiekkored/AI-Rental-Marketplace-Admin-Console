"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bug, ChevronDown, ChevronRight, FileText, Lock, Mail, MessageSquareWarning } from "lucide-react";

import { MarkdownContent } from "@/components/content/markdown-content";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import type { HelpCenterQuestion, HelpCenterTopic } from "@/lib/content-pages";

type DynamicHelpCenterContentProps = {
  questions: HelpCenterQuestion[];
  topics: HelpCenterTopic[];
};

const supportEmail = "chiekkored@gmail.com";
const privacyEmail = "chiekkored@gmail.com";

const contactLinks = [
  {
    title: "General support",
    description: "Questions about accounts, bookings, listings, or app use.",
    href: `mailto:${supportEmail}?subject=Lend%20support%20request`,
    icon: Mail,
  },
  {
    title: "Report a bug",
    description: "Send app errors, broken flows, screenshots, and steps to reproduce.",
    href: `mailto:${supportEmail}?subject=Lend%20bug%20report`,
    icon: Bug,
  },
  {
    title: "Safety or report concern",
    description: "Use in-app report tools first when available, then email support.",
    href: `mailto:${supportEmail}?subject=Lend%20safety%20or%20report%20concern`,
    icon: MessageSquareWarning,
  },
  {
    title: "Privacy request",
    description: "Ask about personal data access, correction, deletion, or objections.",
    href: `mailto:${privacyEmail}?subject=Lend%20privacy%20request`,
    icon: Lock,
  },
];

export function DynamicHelpCenterContent({ questions, topics }: DynamicHelpCenterContentProps) {
  const sortedTopics = useMemo(() => sortTopics(topics), [topics]);
  const defaultTopic = sortedTopics[0]?.id ?? "";
  const [selectedTopic, setSelectedTopic] = useState(defaultTopic);
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const activeTopic = sortedTopics.some((topic) => topic.id === selectedTopic) ? selectedTopic : defaultTopic;

  const visibleQuestions = useMemo(() => {
    return questions
      .filter((question) => question.isPublished !== false && question.topicId === activeTopic)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.question.localeCompare(b.question));
  }, [activeTopic, questions]);

  function selectTopic(topic: string) {
    setSelectedTopic(topic);
    setOpenQuestion(null);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="min-w-0 space-y-6">
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Browse by topic</p>
          <div className="-mx-6 overflow-x-auto px-6 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
            <div className="flex w-max gap-2 whitespace-nowrap pb-1">
              {sortedTopics.map((topic) => {
                const selected = activeTopic === topic.id;
                return (
                  <Button
                    className={cn(
                      "h-auto shrink-0 rounded-full px-3 py-2 text-sm",
                      selected ? "shadow-none" : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                    key={topic.id}
                    onClick={() => selectTopic(topic.id)}
                    size="sm"
                    variant={selected ? "default" : "secondary"}
                  >
                    {topic.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-normal text-foreground">Questions and answers</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {visibleQuestions.length} {visibleQuestions.length === 1 ? "answer" : "answers"} shown
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {visibleQuestions.map((item) => {
              const key = `${item.topicId}:${item.id}`;
              const open = openQuestion === key;
              return (
                <Collapsible
                  className="rounded-md bg-accent"
                  key={key}
                  onOpenChange={(nextOpen) => setOpenQuestion(nextOpen ? key : null)}
                  open={open}
                >
                  <CollapsibleTrigger className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left">
                    <span className="font-medium leading-6 text-foreground">{item.question}</span>
                    <ChevronDown
                      className={cn("mt-1 size-4 shrink-0 text-muted-foreground transition-transform", open ? "rotate-180" : "")}
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="px-4 pb-4">
                    <MarkdownContent className="space-y-3 text-sm leading-6" markdown={item.answerMarkdown} />
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        </div>
      </section>

      <aside className="space-y-5 lg:sticky lg:top-8 lg:self-start">
        <section className="space-y-4 rounded-md bg-accent px-4 py-5">
          <div className="flex items-center gap-3">
            <Mail className="size-5 text-primary" />
            <h2 className="text-xl font-semibold tracking-normal text-foreground">Contact support</h2>
          </div>
          <div className="space-y-3">
            {contactLinks.map((link) => (
              <a className="group flex items-start gap-3 rounded-md bg-background px-3 py-3 transition hover:bg-muted" href={link.href} key={link.title}>
                <link.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-foreground">{link.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted-foreground">{link.description}</span>
                </span>
                <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            For legal details, review the{" "}
            <Link className="font-medium text-primary underline" href="/terms-and-conditions">
              Terms and Conditions
            </Link>{" "}
            and{" "}
            <Link className="font-medium text-primary underline" href="/privacy-policy">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2 rounded-md bg-accent px-4 py-4">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-primary" />
            <p className="font-medium text-foreground">Before contacting us</p>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            Include your account email or phone, booking or listing details, screenshots if safe to share, and the steps
            that caused the issue.
          </p>
        </section>
      </aside>
    </div>
  );
}

function sortTopics(topics: HelpCenterTopic[]) {
  return [...topics].sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
}
