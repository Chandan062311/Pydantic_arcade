"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Boxes,
  Building2,
  Image as ImageIcon,
  CheckCircle2,
  Cog,
  Crown,
  Gamepad2,
  Layers,
  Loader2,
  Medal,
  Send,
  BookOpen,
  Shield,
  ScrollText,
  Lightbulb,
  Sparkles,
  Target,
  Trophy,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { questStages, type QuestStage } from "@/lib/quest-stages";
import { achievements } from "@/lib/achievements";

type AnswerHistory = Record<
  string,
  {
    correct: boolean;
    attempts: number;
  }
>;

type CompletedStages = Record<string, boolean>;

const appBaseUrl = process.env.NEXT_PUBLIC_APP_BASE_URL ?? "https://yourdomain.com";
const projectUrl = encodeURIComponent(appBaseUrl);
const shareSummary =
  "Join the PyDantic Quest and earn XP while learning how to ship reliable Pydantic v2 models.";
const shareTitle = "Level up your Pydantic models skills";
const shareMessage =
  "Level up your Pydantic models skills with this animated Next.js quest! #pydantic #nextjs";

const linkedInShare = `https://www.linkedin.com/shareArticle?mini=true&url=${projectUrl}&title=${encodeURIComponent(
  shareTitle
)}&summary=${encodeURIComponent(shareSummary)}`;
const xShare = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}&url=${projectUrl}`;

const stageIconMap: Record<QuestStage["theme"]["icon"], LucideIcon> = {
  blocks: Boxes,
  shield: Shield,
  layers: Layers,
  cog: Cog,
};

const questManualSteps = [
  {
    title: "Absorb the primer",
    detail: "Start with the Knowledge Primer and Lore Chronicle so every quiz answer is grounded in narrative insight.",
  },
  {
    title: "Tackle the challenge",
    detail: "Answer the Stage Briefing question, then attempt the Practice Quest to solidify the concept in projects.",
  },
  {
    title: "Summon the spotlight",
    detail: "Use the DeepSeek Spotlight to spin creator-friendly scripts or coaching prompts tailored to the stage.",
  },
  {
    title: "Share your run",
    detail: "Collect XP, publish your learnings, and invite your audience to replay the quest with the visuals and artifacts.",
  },
];

export default function Home() {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [completedStages, setCompletedStages] = useState<CompletedStages>({});
  const [streak, setStreak] = useState(0);
  const [answerHistory, setAnswerHistory] = useState<AnswerHistory>({});
  const [stageGuidance, setStageGuidance] = useState<Record<string, string>>({});
  const [stageGuidanceErrors, setStageGuidanceErrors] = useState<Record<string, string>>({});
  const [isRequestingGuidance, setIsRequestingGuidance] = useState(false);

  const stageCount = questStages.length;

  const activeStage = questStages[activeStageIndex];
  const StageGlyph = stageIconMap[activeStage.theme.icon] ?? Sparkles;
  const activeStageGuidance = stageGuidance[activeStage.id];
  const activeStageError = stageGuidanceErrors[activeStage.id];

  useEffect(() => {
    setSelectedOption(null);
    setFeedback(null);
  }, [activeStageIndex]);

  const totalXp = useMemo(
    () =>
      questStages.reduce((acc, stage) => {
        return acc + (completedStages[stage.id] ? stage.xp : 0);
      }, 0),
    [completedStages]
  );

  const completedCount = useMemo(
    () => Object.values(completedStages).filter(Boolean).length,
    [completedStages]
  );

  const progressPercentage = useMemo(() => {
    if (stageCount === 0) {
      return 0;
    }
    return Math.round((completedCount / stageCount) * 100);
  }, [completedCount, stageCount]);

  const level = useMemo(() => Math.max(1, Math.floor(totalXp / 250) + 1), [totalXp]);
  const allCleared = useMemo(
    () => stageCount > 0 && completedCount === stageCount,
    [completedCount, stageCount]
  );

  const unlockedAchievements = useMemo(
    () => achievements.filter((achievement) => totalXp >= achievement.threshold),
    [totalXp]
  );

  const nextAchievement = useMemo(
    () => achievements.find((achievement) => totalXp < achievement.threshold),
    [totalXp]
  );

  const handleOptionSelect = (optionId: string) => {
    const option = activeStage.options.find((item) => item.id === optionId);
    if (!option) {
      return;
    }

    setSelectedOption(optionId);
    setFeedback(option.answer);

    setAnswerHistory((prev: AnswerHistory) => {
      const snapshot = prev[activeStage.id];
      const attempts = snapshot ? snapshot.attempts + 1 : 1;
      const correct = snapshot ? snapshot.correct || option.correct : option.correct;
      return { ...prev, [activeStage.id]: { attempts, correct } };
    });

    if (option.correct) {
      setCompletedStages((prev: CompletedStages) => {
        if (prev[activeStage.id]) {
          return prev;
        }
        return { ...prev, [activeStage.id]: true };
      });
      setStreak((prev: number) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleStageShift = (index: number) => {
    if (stageCount === 0) {
      return;
    }
    const boundedIndex = Math.min(Math.max(index, 0), stageCount - 1);
    setActiveStageIndex(boundedIndex);
  };

  const requestStageCoach = async () => {
    const clearedStageIds = Object.entries(completedStages)
      .filter(([, passed]) => passed)
      .map(([id]) => id);

    try {
      setIsRequestingGuidance(true);
      setStageGuidanceErrors((prev) => ({ ...prev, [activeStage.id]: "" }));

      const response = await fetch("/api/coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stageId: activeStage.id,
          clearedStageIds,
          learnerNotes: activeStage.tip,
        }),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        const message =
          errorPayload?.error ?? "The lorekeeper is busy right now. Try again in a moment.";
        throw new Error(message);
      }

      const payload = await response.json();
      const message =
        payload?.message ?? "The lorekeeper responded, but the dispatch was empty.";
      setStageGuidance((prev) => ({ ...prev, [activeStage.id]: message }));
    } catch (error) {
      const fallback =
        error instanceof Error
          ? error.message
          : "We could not reach the lorekeeper service right now.";
      setStageGuidanceErrors((prev) => ({ ...prev, [activeStage.id]: fallback }));
    } finally {
      setIsRequestingGuidance(false);
    }
  };

  return (
  <div className="relative flex min-h-screen w-full justify-center px-4 pb-16 pt-12 sm:px-6 md:px-8 lg:px-12">
      <div className="absolute inset-0 z-0 opacity-40">
        <div className="grid h-full w-full grid-cols-12 grid-rows-12 blur-3xl">
          <div className="col-span-4 bg-sky-500/25" />
          <div className="col-span-4 bg-emerald-500/20" />
          <div className="col-span-4 bg-fuchsia-500/20" />
        </div>
      </div>
  <main className="relative z-10 flex w-full max-w-6xl flex-col gap-10 lg:flex-row">
        <motion.aside
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="glow-ring flex w-full flex-col gap-8 rounded-3xl border border-slate-800/60 bg-slate-950/60 px-5 py-8 backdrop-blur-xl sm:px-6 lg:max-w-xs"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-900/70">
              <Gamepad2 className="h-9 w-9 text-sky-300" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Level</p>
              <p className="text-3xl font-semibold text-sky-200">Lv. {level}</p>
              <p className="text-sm text-slate-400">{totalXp} XP earned</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.25em] text-slate-400">Progress</p>
              <ProgressBar progress={progressPercentage} />
              <p className="mt-1 text-sm text-slate-400">{progressPercentage}% mastered</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ScoreTile label="Streak" value={`${streak}`} />
              <ScoreTile label="Stages" value={`${completedCount}/${stageCount}`} />
              <StagePulseTile badge={activeStage.badge} concept={activeStage.concept} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/60 p-5">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-400">
              <Medal className="h-4 w-4 text-emerald-300" /> Achievements
            </p>
            <div className="mt-3 space-y-3">
              {unlockedAchievements.length > 0 ? (
                unlockedAchievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
                  >
                    <p className="font-semibold">{achievement.name}</p>
                    <p className="text-emerald-200/80">{achievement.description}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-300">
                  Clear your first challenge to start unlocking achievement sigils.
                </p>
              )}
            </div>
            {nextAchievement && (
              <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Target className="h-4 w-4 text-sky-300" />
                {`Next: ${nextAchievement.name} at ${nextAchievement.threshold} XP`}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/60 p-5">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-400">
              <BookOpen className="h-4 w-4 text-sky-300" /> Quest Manual
            </p>
            <ul className="mt-3 space-y-3 text-sm text-slate-300">
              {questManualSteps.map((step) => (
                <li key={step.title} className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-3">
                  <p className="text-sm font-semibold text-slate-100">{step.title}</p>
                  <p className="mt-1 text-slate-300/90">{step.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/60 p-5">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-400">
              <Building2 className="h-4 w-4 text-fuchsia-300" /> Crafted by chandan_ai_labs
            </p>
            <p className="mt-3 text-sm text-slate-300">
              Storytelling design, quest data, and DeepSeek orchestration by <span className="font-semibold text-fuchsia-200">chandan_ai_labs</span>.
              Remix freely—just keep the spark alive.
            </p>
            <p className="mt-3 text-xs uppercase tracking-[0.3em] text-slate-400">Connect</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-300">
              <span className="rounded-full border border-slate-700/70 px-3 py-1">@chandan_ai_labs</span>
              <span className="rounded-full border border-slate-700/70 px-3 py-1">Pydantic Arcade Initiative</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide text-slate-200">Quest Roadmap</h3>
            <ul className="mt-4 space-y-3">
              {questStages.map((stage, index) => {
                const isComplete = completedStages[stage.id];
                const isActive = index === activeStageIndex;
                return (
                  <li key={stage.id}>
                    <button
                      type="button"
                      onClick={() => handleStageShift(index)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                        isActive
                          ? "border-sky-400/80 bg-sky-400/10 text-sky-100 shadow-lg shadow-sky-500/10"
                          : "border-slate-800/70 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-900/80"
                      }`}
                    >
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Stage {index + 1}</p>
                        <p className="text-sm font-semibold">{stage.title}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">{stage.badge}</span>
                        {isComplete && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/50 p-5">
            <p className="flex items-center gap-2 text-sm text-slate-300">
              <Sparkles className="h-4 w-4 text-sky-300" />
              Share your Pydantic mastery run
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <a
                href={linkedInShare}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-sky-500/20 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-500/30"
              >
                <Brain className="h-4 w-4" />
                Share on LinkedIn
              </a>
              <a
                href={xShare}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Send className="h-4 w-4 rotate-[-12deg]" />
                Post on X
              </a>
            </div>
          </div>
        </motion.aside>

        <section className="flex-1 space-y-8">
          <motion.header
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="rounded-3xl border border-slate-800/70 bg-slate-950/70 px-8 py-10 backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 text-sky-300">
              <Sparkles className="h-5 w-5" />
              <span className="text-xs uppercase tracking-[0.4em]">PyDantic Quest</span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-slate-50 sm:text-4xl">
              Gamified Pydantic learning built for content creators
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Walk your community through a cinematic learning arc. Each stage unlocks a
              core concept of Pydantic v2, drops immersive visuals, and taps a DeepSeek spotlight
              that riffs on your challenge flow. Embed this in live sessions or spin it into a
              production-ready microsite.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs uppercase tracking-[0.3em] text-slate-400">
              <span className="rounded-full border border-slate-700 px-4 py-1">Next.js App Router</span>
              <span className="rounded-full border border-slate-700 px-4 py-1">Tailwind CSS</span>
              <span className="rounded-full border border-slate-700 px-4 py-1">Stage AI Guides</span>
            </div>
          </motion.header>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={`relative overflow-hidden rounded-3xl border border-slate-800/60 bg-slate-950/80 shadow-2xl shadow-slate-950/40 ${activeStage.theme.accent}`}
            >
              <div className="relative border-b border-slate-800/70 bg-slate-950/60 px-8 py-6">
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeStage.theme.gradient} opacity-25`}
                />
                <div className="relative flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border bg-slate-950/80 ${activeStage.theme.accent}`}
                    >
                      <StageGlyph className="h-7 w-7 text-slate-100" strokeWidth={1.6} />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.35em] text-slate-300/80">
                        Stage {activeStageIndex + 1}
                      </p>
                      <h2 className="text-2xl font-semibold text-slate-50">
                        {activeStage.title}
                      </h2>
                      <p className="text-sm text-slate-300/90">{activeStage.concept}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 rounded-2xl border border-slate-800/70 bg-slate-900/70 px-4 py-3">
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Reward</p>
                      <p className="text-lg font-semibold text-sky-200">{activeStage.xp} XP</p>
                    </div>
                    <div className="rounded-full border border-slate-700/70 bg-slate-950/80 px-3 py-1 text-xs text-slate-300">
                      {activeStage.badge}
                    </div>
                    {activeStage.boss && (
                      <div className="flex items-center gap-2 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-1 text-xs font-semibold text-fuchsia-100">
                        <Crown className="h-3.5 w-3.5" />
                        {activeStage.boss}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-8 px-4 py-8 sm:px-6 md:px-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
                <div className="space-y-8">
                  {activeStage.knowledge.length > 0 && (
                    <div className={`rounded-2xl border bg-slate-950/70 p-6 text-sm text-slate-200 ${activeStage.theme.accent}`}>
                      <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-300">
                        <Lightbulb className="h-4 w-4 text-amber-300" /> Knowledge Primer
                      </p>
                      <ul className="mt-4 space-y-3">
                        {activeStage.knowledge.map((fact) => (
                          <li key={fact} className="flex items-start gap-3">
                            <span className="mt-1 flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-300" />
                            <p className="text-sm leading-relaxed text-slate-200/90">{fact}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="text-sm font-medium text-slate-200">Quest Briefing</p>
                    <p className="mt-3 text-slate-300">{activeStage.question}</p>
                  </div>
                  <div className="space-y-4">
                    {activeStage.options.map((option) => {
                      const history = answerHistory[activeStage.id];
                      const showState = selectedOption === option.id;
                      const baseClasses =
                        "flex items-center justify-between rounded-2xl border px-4 py-4 text-left transition";
                      const resolvedClasses = option.correct
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                        : "border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-100";
                      const idleClasses =
                        "border-slate-800/60 bg-slate-900/60 text-slate-200 hover:border-slate-700 hover:bg-slate-900";
                      const finalClasses = showState
                        ? `${baseClasses} ${resolvedClasses}`
                        : `${baseClasses} ${idleClasses}`;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={finalClasses}
                          onClick={() => handleOptionSelect(option.id)}
                        >
                          <span className="flex-1 pr-4 text-sm font-medium leading-relaxed">
                            {option.label}
                          </span>
                          {showState && (
                            <motion.span
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em]"
                            >
                              {option.correct ? "Correct" : "Retry"}
                            </motion.span>
                          )}
                          {history?.correct && option.correct && !showState && (
                            <CheckCircle2 className="ml-3 h-5 w-5 text-emerald-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-slate-800/70 bg-slate-900/70 p-5 text-sm text-slate-200"
                    >
                      {feedback}
                    </motion.div>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleStageShift(Math.max(0, activeStageIndex - 1))}
                      className="flex items-center gap-2 rounded-full border border-slate-800/70 bg-slate-900/60 px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:text-slate-100 disabled:opacity-40"
                      disabled={activeStageIndex === 0}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStageShift(Math.min(questStages.length - 1, activeStageIndex + 1))}
                      className="flex items-center gap-2 rounded-full bg-sky-500/80 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-40 disabled:hover:bg-sky-500/80"
                      disabled={activeStageIndex === questStages.length - 1}
                    >
                      Next
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-10 space-y-8 lg:mt-0">
                  <div
                    className={`relative overflow-hidden rounded-2xl border bg-slate-950/70 p-6 text-sm text-slate-200 ${activeStage.theme.accent}`}
                  >
                    <div
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeStage.theme.gradient} opacity-20`}
                    />
                    <div className="relative">
                      <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-300">
                        <ImageIcon className="h-4 w-4 text-sky-300" /> Stage Mural
                      </p>
                      <div className="mt-4 flex items-center justify-center">
                        <Image
                          src={activeStage.visual.src}
                          alt={activeStage.visual.alt}
                          width={360}
                          height={240}
                          className="h-44 w-auto max-w-full object-contain"
                          priority
                        />
                      </div>
                      <p className="mt-4 text-xs text-slate-300/80">{activeStage.visual.alt}</p>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-400">
                      <ScrollText className="h-4 w-4 text-sky-300" /> Lore Chronicle
                    </p>
                    <p className="mt-3 text-slate-200">{activeStage.lore}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-400">
                      <Target className="h-4 w-4 text-emerald-300" /> Practice Quest
                    </p>
                    <p className="mt-3 text-slate-300">{activeStage.challenge}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-400">
                      <Sparkles className="h-4 w-4 text-sky-300" /> Logic Flow
                    </p>
                    <div className="mt-4 space-y-3">
                      {activeStage.logicFlow.map((step, index) => (
                        <div key={step} className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border bg-slate-950/80 text-xs font-semibold text-slate-100 ${activeStage.theme.accent}`}
                          >
                            {index + 1}
                          </span>
                          <p className="text-sm text-slate-300">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-400">
                      <Wand2 className="h-4 w-4 text-fuchsia-300" /> Artifact Unlocked
                    </p>
                    <p className="mt-3 text-sm font-semibold text-slate-100">{activeStage.artifact.name}</p>
                    <p className="mt-1 text-slate-300">{activeStage.artifact.description}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Code Drop</p>
                    <pre className="mt-3 overflow-auto rounded-xl bg-slate-950/60 p-5 text-xs leading-relaxed text-slate-200">
{activeStage.snippet}
                    </pre>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/60 p-5 text-sm text-slate-200">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Mentor Tip</p>
                    <p className="mt-3 text-slate-300">{activeStage.tip}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-6 text-sm text-slate-200">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-slate-400">
                      <Brain className="h-4 w-4 text-emerald-300" /> DeepSeek Spotlight
                    </p>
                    <p className="mt-3 text-slate-300">
                      Summon the stage lorekeeper to tailor guidance for {activeStage.title}. Responses follow
                      creator-ready beats so you can narrate this stage live or in a carousel.
                    </p>
                    <button
                      type="button"
                      onClick={requestStageCoach}
                      disabled={isRequestingGuidance}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/80 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isRequestingGuidance ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      {isRequestingGuidance ? "Consulting the lorekeeper" : "Generate stage guidance"}
                    </button>
                    {!activeStageGuidance && !activeStageError && (
                      <p className="mt-4 rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
                        Primer complete? Hit the spotlight to get a narrated walkthrough, social-ready talking points, and
                        stretch ideas tailored to this stage.
                      </p>
                    )}
                    {activeStageError && (
                      <p className="mt-4 rounded-2xl border border-fuchsia-500/40 bg-fuchsia-500/10 px-4 py-3 text-sm text-fuchsia-100">
                        {activeStageError}
                      </p>
                    )}
                    {activeStageGuidance && !activeStageError && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 rounded-2xl border border-slate-800/60 bg-slate-900/70 p-5 text-sm leading-relaxed text-slate-200"
                      >
                        {activeStageGuidance}
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {allCleared && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex items-center justify-between rounded-3xl border border-emerald-500/40 bg-emerald-500/10 px-8 py-6 text-emerald-100"
            >
              <div>
                <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em]">
                  <Trophy className="h-4 w-4" /> Victory Lap
                </p>
                <h3 className="mt-2 text-lg font-semibold">You cleared every Pydantic arena!</h3>
                <p className="mt-1 text-sm text-emerald-50/80">
                  Export these insights into your long-form posts or live coding challenges.
                </p>
              </div>
              <p className="text-xl font-semibold">Total XP: {totalXp}</p>
            </motion.div>
          )}
        </section>
      </main>
    </div>
  );
}

type ScoreTileProps = {
  label: string;
  value: string;
};

function ScoreTile({ label, value }: ScoreTileProps) {
  return (
    <div className="rounded-2xl border border-slate-800/70 bg-slate-950/70 p-4 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-100">{value}</p>
    </div>
  );
}

type StagePulseTileProps = {
  badge: string;
  concept: string;
};

function StagePulseTile({ badge, concept }: StagePulseTileProps) {
  return (
    <div className="col-span-2 overflow-hidden rounded-2xl border border-slate-800/70 bg-slate-950/70 p-4 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Active Stage</p>
      <p className="mt-2 text-base font-semibold text-sky-200">{badge}</p>
      <p className="mt-2 text-sm text-slate-300">{concept}</p>
    </div>
  );
}

type ProgressBarProps = {
  progress: number;
};

function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-900/70">
      <motion.div
        initial={{ width: "0%" }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-fuchsia-400"
      />
    </div>
  );
}
