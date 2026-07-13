/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Heart,
  Check,
  Copy,
  RotateCcw,
  Code,
  Award,
  User,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  Info,
  Compass
} from "lucide-react";
import { questionsData, resultsData } from "./data";
import { Question, Result, Option } from "./types";

// Fisher-Yates algorithm for randomizing option positions securely
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return shuffled;
}

function randomizeQuestionOptions(questionList: Question[]): Question[] {
  return questionList.map(q => ({
    ...q,
    options: shuffleArray(q.options)
  }));
}

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(0); // 0: Welcome, 1-10: Questions, 11: Loading, 12: Result
  const [answers, setAnswers] = useState<string[]>([]);
  const [userName, setUserName] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"questions" | "results">("questions");
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>("あなたの良いところを分析中...");
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);

  // Initialize shuffled questions on mount
  useEffect(() => {
    setShuffledQuestions(randomizeQuestionOptions(questionsData));
  }, []);

  // Rotate messages during the "Loading" state (step 11)
  useEffect(() => {
    if (currentStep === 11) {
      const messages = [
        "あなたの素敵な行動の軌跡を集計中...",
        "あなたの輝く個性をスキャンしています...",
        "心温まる最高の言葉を準備しています...",
        "まもなく、素晴らしいあなたの姿が明らかに！"
      ];
      let i = 0;
      const interval = setInterval(() => {
        if (i < messages.length - 1) {
          i++;
          setLoadingText(messages[i]);
        }
      }, 550);

      const timeout = setTimeout(() => {
        setCurrentStep(12);
      }, 2300);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [currentStep]);

  // Handle choice selection
  const handleSelectOption = (option: Option) => {
    const nextAnswers = [...answers, option.type];
    setAnswers(nextAnswers);

    if (currentStep < 10) {
      setCurrentStep(currentStep + 1);
    } else {
      // Completed last question, go to analyzing state
      setCurrentStep(11);
    }
  };

  // Back button for questions
  const handlePrevQuestion = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setAnswers(answers.slice(0, answers.length - 1));
    }
  };

  // Reset diagnosis
  const handleReset = () => {
    setCurrentStep(0);
    setAnswers([]);
    setLoadingText("あなたの良いところを分析中...");
    setShuffledQuestions(randomizeQuestionOptions(questionsData));
  };

  // Calculate scores and find the highest one
  const getResultsSummary = () => {
    const scores = {
      "共感・優しさ": 0,
      "論理・冷静": 0,
      "行動・情熱": 0,
      "ユーモア・柔軟": 0
    };

    answers.forEach((type) => {
      if (type in scores) {
        scores[type as keyof typeof scores] += 1;
      }
    });

    // Find the highest score
    let highestType: keyof typeof scores = "共感・優しさ";
    let maxScore = -1;

    Object.entries(scores).forEach(([type, score]) => {
      if (score > maxScore) {
        maxScore = score;
        highestType = type as keyof typeof scores;
      }
    });

    const resultDetails = resultsData.find((r) => r.type === highestType) || resultsData[0];

    return {
      scores,
      primaryType: highestType,
      resultDetails
    };
  };

  // Realtime cumulative scores for the sidebar/potentials display during testing
  const getCumulativeScores = () => {
    const scores = {
      "共感・優しさ": 0,
      "論理・冷静": 0,
      "行動・情熱": 0,
      "ユーモア・柔軟": 0
    };
    answers.forEach((type) => {
      if (type in scores) {
        scores[type as keyof typeof scores] += 1;
      }
    });
    return scores;
  };

  const cumulativeScores = getCumulativeScores();
  const { scores, resultDetails } = currentStep === 12 ? getResultsSummary() : { scores: cumulativeScores, resultDetails: null };

  const currentQuestion = (currentStep >= 1 && currentStep <= 10)
    ? (shuffledQuestions[currentStep - 1] || questionsData[currentStep - 1])
    : null;

  // Copy JSON to clipboard
  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => {
      setCopiedText(false);
    }, 2000);
  };

  const questionsJSON = JSON.stringify(questionsData, null, 2);
  const resultsJSON = JSON.stringify(resultsData, null, 2);

  // Type-specific colors for geometric elements and headers
  const typeColors = {
    "共感・優しさ": {
      bg: "bg-rose-50/70",
      text: "text-rose-600",
      border: "border-rose-200",
      borderHover: "hover:border-rose-300 hover:bg-rose-50/30",
      accent: "bg-rose-500",
      badge: "bg-rose-100 text-rose-700",
      indicator: "bg-rose-400"
    },
    "論理・冷静": {
      bg: "bg-sky-50/70",
      text: "text-sky-600",
      border: "border-sky-200",
      borderHover: "hover:border-sky-300 hover:bg-sky-50/30",
      accent: "bg-sky-500",
      badge: "bg-sky-100 text-sky-700",
      indicator: "bg-sky-400"
    },
    "行動・情熱": {
      bg: "bg-orange-50/70",
      text: "text-orange-600",
      border: "border-orange-200",
      borderHover: "hover:border-orange-300 hover:bg-orange-50/30",
      accent: "bg-orange-500",
      badge: "bg-orange-100 text-orange-700",
      indicator: "bg-orange-400"
    },
    "ユーモア・柔軟": {
      bg: "bg-emerald-50/70",
      text: "text-emerald-600",
      border: "border-emerald-200",
      borderHover: "hover:border-emerald-300 hover:bg-emerald-50/30",
      accent: "bg-emerald-500",
      badge: "bg-emerald-100 text-emerald-700",
      indicator: "bg-emerald-400"
    }
  };

  const currentTypeColor = resultDetails ? typeColors[resultDetails.type] : typeColors["共感・優しさ"];

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#2D2D2D] font-sans flex flex-col antialiased selection:bg-indigo-100 selection:text-indigo-900">
      {/* Elegant minimalist grid background lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#EAE6DF_1px,transparent_1px),linear-gradient(to_bottom,#EAE6DF_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-40" />

      {/* Main Header */}
      <header className="h-20 flex items-center justify-between px-6 md:px-12 border-b border-[#EAE6DF] bg-white/85 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          {/* Theme Logo element */}
          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center shadow-sm shadow-indigo-600/20">
            <div className="w-5 h-5 border-2 border-white rounded-sm rotate-45 transition-transform duration-700 hover:rotate-90"></div>
          </div>
          <span className="font-extrabold tracking-tight text-indigo-950 text-base md:text-lg">
            あなたの良いところ診断
          </span>
        </div>

        {/* Header Progress Counter */}
        {currentStep >= 1 && currentStep <= 10 && (
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest hidden sm:inline">Progress</span>
            <div className="flex gap-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2.5 h-1.5 rounded-full transition-all duration-300 ${
                    i < currentStep ? "bg-indigo-600 w-4" : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md ml-2">{currentStep} / 10</span>
          </div>
        )}

        {currentStep === 0 && (
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:block">
            Affirmation Engine v1.1
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 flex flex-col gap-8 items-stretch relative z-10">
        
        {/* Left Side: Active Diagnosis App Stage */}
        <div className="flex-1 flex flex-col justify-center min-h-[450px]">
          <AnimatePresence mode="wait">
            
            {/* STEP 0: Welcome Screen */}
            {currentStep === 0 && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
                className="w-full bg-white border border-[#EAE6DF] rounded-[32px] p-8 md:p-12 shadow-sm relative overflow-hidden"
                id="welcome-card"
              >
                {/* Visual geometric accent cards */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50 rounded-bl-[120px] -z-10 opacity-60" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-rose-50 rounded-tr-[60px] -z-10 opacity-60" />

                <div className="max-w-xl">
                  <div className="inline-flex items-center justify-center p-3 bg-indigo-50 text-indigo-600 rounded-2xl mb-6 border border-indigo-100">
                    <Heart className="w-8 h-8 fill-indigo-600 text-indigo-600" />
                  </div>

                  <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-800 tracking-tight leading-relaxed">
                    <span className="block md:inline-block">あなたの「良いところ」を、</span>
                    <span className="block md:inline-block">幾何学的バランスで診断する。</span>
                  </h1>
                  
                  <p className="mt-4 text-slate-500 text-sm md:text-base leading-relaxed">
                    私たちの性格は、いくつかの美しいバランスで成り立っています。<br />
                    日常の簡単な10個のシチュエーションを想像して答えてみましょう。<br />
                    <strong>100%ポジティブ</strong>で、あなたの自己肯定感を最大化する最高の結果をお届けします。
                  </p>

                  {/* Nickname Input */}
                  <div className="mt-8 text-left max-w-sm">
                    <label htmlFor="user-name" className="block text-xs font-bold text-slate-400 mb-2.5 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-500" /> お名前 (ニックネーム)
                    </label>
                    <input
                      id="user-name"
                      type="text"
                      maxLength={15}
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="ニックネーム（未入力でも「あなた」として診断）"
                      className="w-full px-4 py-3 bg-slate-50 border border-[#EAE6DF] rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-medium transition-all placeholder:text-slate-400 text-slate-800"
                    />
                  </div>

                  {/* Start Button */}
                  <div className="mt-8">
                    <button
                      id="btn-start"
                      onClick={() => setCurrentStep(1)}
                      className="inline-flex items-center justify-center gap-2 py-4 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/10 group cursor-pointer text-sm"
                    >
                      診断を開始する
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEPS 1-10: Questions Screen */}
            {currentStep >= 1 && currentStep <= 10 && (
              <motion.div
                key={`question-${currentStep}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="w-full bg-white border border-[#EAE6DF] rounded-[32px] p-6 md:p-10 shadow-sm flex flex-col relative overflow-hidden"
                id={`question-card-${currentStep}`}
              >
                {/* Giant Geometric Background Watermark */}
                <div className="absolute -top-10 -left-6 text-9xl font-black text-slate-100/70 select-none z-0 pointer-events-none font-mono">
                  Q{currentStep}
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full mb-6 uppercase tracking-widest border border-indigo-100/50">
                      Situation {currentStep}
                    </span>
                    
                    <h2 className="text-xl md:text-2xl font-bold leading-snug mb-2 text-slate-800">
                      {currentQuestion?.question}
                    </h2>
                    
                    <p className="text-slate-400 italic text-xs mb-8 flex items-center gap-1">
                      <Info className="w-3..5 h-3.5 flex-shrink-0" />
                      直感で最も心が惹かれるものをひとつ選んでください。
                    </p>
                  </div>

                  {/* Options Stack */}
                  <div className="space-y-3.5">
                    {currentQuestion?.options.map((option, idx) => {
                      // Map option slots (A, B, C, D) to colors so they don't reveal the underlying types
                      const slotColors: Record<number, string> = {
                        0: "hover:border-rose-300 hover:bg-rose-50/20 group-hover:bg-rose-100 group-hover:text-rose-600", // A
                        1: "hover:border-sky-300 hover:bg-sky-50/20 group-hover:bg-sky-100 group-hover:text-sky-600",   // B
                        2: "hover:border-orange-300 hover:bg-orange-50/20 group-hover:bg-orange-100 group-hover:text-orange-600", // C
                        3: "hover:border-emerald-300 hover:bg-emerald-50/20 group-hover:bg-emerald-100 group-hover:text-emerald-600" // D
                      };

                      const optionStyle = slotColors[idx] || "hover:border-indigo-300 hover:bg-indigo-50/10";

                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(option)}
                          className={`w-full text-left p-4 md:p-5 bg-white border border-[#EAE6DF] hover:shadow-sm rounded-2xl text-sm md:text-base transition-all duration-200 cursor-pointer active:scale-[0.99] group flex items-start gap-4 ${optionStyle}`}
                        >
                          <span className="w-8 h-8 flex-shrink-0 rounded-full bg-slate-100 flex items-center justify-center text-xs font-extrabold text-slate-500 transition-colors">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-slate-700 font-medium pt-1">
                            {option.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Navigation Back */}
                  {currentStep > 1 && (
                    <button
                      onClick={handlePrevQuestion}
                      className="mt-6 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-400 hover:text-indigo-600 transition-colors self-start cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      ひとつ前の回答に戻る
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 11: Loading / Analyzing Screen */}
            {currentStep === 11 && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full bg-white border border-[#EAE6DF] rounded-[32px] p-12 shadow-sm text-center flex flex-col items-center justify-center min-h-[400px]"
                id="loading-card"
              >
                <div className="relative inline-flex items-center justify-center mb-8">
                  {/* Rotating elegant geometric diamond wireframe */}
                  <div className="w-20 h-20 rounded-full border-4 border-indigo-50 border-t-indigo-600 animate-spin" />
                  <div className="absolute w-10 h-10 bg-indigo-50 flex items-center justify-center rotate-45 rounded-sm shadow-sm">
                    <Sparkles className="w-5 h-5 text-indigo-600 -rotate-45 animate-pulse" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-indigo-950 tracking-wide">
                  {loadingText}
                </h3>
                <p className="text-xs text-slate-400 mt-2 max-w-xs">
                  選択されたストーリーは、あなたの類まれなる美徳を証明しています。
                </p>
              </motion.div>
            )}

            {/* STEP 12: Diagnostic Result Screen */}
            {currentStep === 12 && resultDetails && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4 }}
                className="w-full bg-white border border-[#EAE6DF] rounded-[32px] p-6 md:p-10 shadow-sm relative overflow-hidden"
                id="result-card"
              >
                {/* Accent Background Glow */}
                <div className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 ${currentTypeColor.bg} pointer-events-none`} />

                <div className="relative">
                  {/* Badge */}
                  <div className="flex items-center justify-center sm:justify-start">
                    <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-6">
                      <Award className="w-4 h-4 text-indigo-600" />
                      最終診断結果
                    </div>
                  </div>

                  <h1 className="text-sm font-bold text-slate-400 tracking-wider text-center sm:text-left uppercase">
                    {userName ? `${userName}さん` : "あなた"}の最大の強み・美徳
                  </h1>

                  {/* Primary Type Title */}
                  <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug text-center sm:text-left">
                    {resultDetails.title}
                  </h2>

                  {/* Catchphrase banner */}
                  <div className={`mt-6 p-5 rounded-2xl border text-sm md:text-base font-bold leading-relaxed text-center sm:text-left ${currentTypeColor.bg} ${currentTypeColor.text} ${currentTypeColor.border}`}>
                    「{resultDetails.catchphrase}」
                  </div>

                  {/* Praise block */}
                  <div className="mt-8 text-left bg-slate-50 border border-[#EAE6DF] rounded-[24px] p-6 md:p-8">
                    <h3 className="text-sm font-extrabold text-indigo-950 flex items-center gap-2 mb-4">
                      <Heart className="w-5 h-5 text-indigo-600 fill-indigo-100" />
                      自己肯定感を最大化する極上のメッセージ
                    </h3>
                    <p className="text-slate-600 text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                      {resultDetails.praise}
                    </p>
                  </div>

                  {/* Inside Result Stats summary */}
                  <div className="mt-8 pt-6 border-t border-[#EAE6DF]">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-4">
                      性格バランス・レーダー
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Object.entries(scores).map(([type, score]) => {
                        const percentage = (score / 10) * 100;
                        const activeColor = typeColors[type as keyof typeof typeColors];
                        const isPrimary = type === resultDetails.type;

                        // Give all cards a neat styled background, while making the primary one pop out
                        const cardStyle = isPrimary
                          ? `${activeColor.bg} border-2 ${activeColor.border} shadow-md`
                          : "bg-slate-50/50 border border-slate-100/80";

                        return (
                          <div key={type} className={`p-4 rounded-2xl transition-all duration-300 ${cardStyle}`}>
                            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                              <span className={`flex items-center gap-1 ${isPrimary ? "text-slate-900 font-extrabold" : "text-slate-500"}`}>
                                {isPrimary ? "👑 " : "▫️ "}
                                {type}
                              </span>
                              <span className={`text-xs ${isPrimary ? "font-extrabold text-slate-900" : "font-medium text-slate-500"}`}>
                                {score} / 10 pt
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-200/50 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 ${activeColor.accent} ${isPrimary ? "ring-1 ring-white" : "opacity-80"}`}
                                style={{ width: `${Math.max(percentage, 5)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Navigation Button */}
                  <div className="mt-10 pt-6 border-t border-[#EAE6DF] flex flex-col sm:flex-row justify-center items-center gap-4">
                    <button
                      onClick={handleReset}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all cursor-pointer text-sm shadow-md shadow-indigo-600/10"
                    >
                      <RotateCcw className="w-4 h-4" />
                      もう一度診断する
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Right Side: Rising Potentials Sidebar (Aesthetics + Dynamic Score updates) - Hidden by request */}
        <aside className="hidden w-full md:w-80 flex-shrink-0 flex flex-col justify-between">
          <div className="p-6 md:p-8 bg-white border border-[#EAE6DF] rounded-[32px] flex flex-col h-full justify-between items-center text-center relative overflow-hidden">
            {/* Minimal Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#EAE6DF_1px,transparent_1px)] bg-[size:100%_2rem] opacity-20 pointer-events-none" />

            <div className="w-full relative z-10">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center justify-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-indigo-500" />
                Rising Potentials
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-1 gap-6 md:space-y-6 md:gap-0">
                
                {/* 1. 共感・優しさ */}
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50/50 border border-slate-100/60 md:bg-transparent md:border-none">
                  <div className="w-14 h-14 rounded-2xl bg-rose-50 border-2 border-rose-400 flex items-center justify-center relative shadow-sm">
                    <div className="w-5 h-5 rounded-full bg-rose-400 animate-pulse"></div>
                    {/* Real-time score indicator */}
                    <div className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      {currentStep < 12 ? "?" : (scores["共感・優しさ"] || 0)}
                    </div>
                  </div>
                  <p className="text-[10px] font-extrabold text-rose-600 uppercase tracking-widest mt-1">共感・優しさ</p>
                </div>

                {/* 2. 論理・冷静 */}
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50/50 border border-slate-100/60 md:bg-transparent md:border-none">
                  {/* Rotated geometry */}
                  <div className="w-14 h-14 bg-sky-50 border-2 border-sky-400 flex items-center justify-center relative shadow-sm transform rotate-45 rounded-lg">
                    <div className="w-4 h-4 bg-sky-400 -rotate-45 rounded-sm"></div>
                    <div className="absolute -top-2 -right-2 bg-sky-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm -rotate-45">
                      {currentStep < 12 ? "?" : (scores["論理・冷静"] || 0)}
                    </div>
                  </div>
                  <p className="text-[10px] font-extrabold text-sky-600 uppercase tracking-widest mt-2">論理・冷静</p>
                </div>

                {/* 3. 行動・情熱 */}
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50/50 border border-slate-100/60 md:bg-transparent md:border-none">
                  {/* Sharp triangle representation or pentagon */}
                  <div className="w-14 h-14 bg-orange-50 border-2 border-orange-400 flex items-center justify-center relative shadow-sm rounded-[5px]">
                    {/* Solid inner element */}
                    <div className="w-5 h-5 bg-orange-400 rounded-sm transform rotate-45"></div>
                    <div className="absolute -top-2 -right-2 bg-orange-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      {currentStep < 12 ? "?" : (scores["行動・情熱"] || 0)}
                    </div>
                  </div>
                  <p className="text-[10px] font-extrabold text-orange-600 uppercase tracking-widest mt-1">行動・情熱</p>
                </div>

                {/* 4. ユーモア・柔軟 */}
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50/50 border border-slate-100/60 md:bg-transparent md:border-none">
                  {/* Dashed outer circular representation */}
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-emerald-400 bg-emerald-50 flex items-center justify-center relative shadow-sm">
                    <div className="w-5 h-5 bg-emerald-400 rounded-lg rotate-12"></div>
                    <div className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      {currentStep < 12 ? "?" : (scores["ユーモア・柔軟"] || 0)}
                    </div>
                  </div>
                  <p className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-widest mt-1">ユーモア・柔軟</p>
                </div>

              </div>
            </div>

            {/* Motivation statement */}
            <div className="hidden md:block mt-8 p-4 bg-slate-50/80 border border-dashed border-[#EAE6DF] rounded-2xl text-[10px] text-slate-400 font-semibold leading-relaxed">
              {currentStep < 12 ? (
                <div className="text-indigo-600 font-bold mb-1.5 flex items-center justify-center gap-1">
                  <span>🤫 診断が完了するまでスコアは秘密です</span>
                </div>
              ) : (
                <div className="text-emerald-600 font-bold mb-1.5 flex items-center justify-center gap-1">
                  <span>🎉 診断が完了しました！</span>
                </div>
              )}
              すべての行動は、美しさの異なる4つの表現に過ぎません。あなたの選択こそが、あなたの調和です。
            </div>
          </div>
        </aside>

      </main>

      {/* DEVELOPER / DATA COPY CENTER SECTION */}
      <section className="hidden w-full bg-[#18181B] text-slate-300 py-12 px-6 md:px-12 border-t border-[#EAE6DF]" id="json-copy-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 p-1.5 bg-neutral-800 text-amber-400 rounded-lg mb-2">
                <Code className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">JSON Copy Panel</span>
              </div>
              <h2 className="text-lg font-bold text-white">
                プログラム用コピペエリア（JSON形式）
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                プログラミングの初期実装で、そのままコピペして使える高品位なJSONデータです。
              </p>
            </div>

            {/* Tab switchers inside dark UI */}
            <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800">
              <button
                onClick={() => setActiveTab("questions")}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "questions"
                    ? "bg-[#27272A] text-amber-400 shadow-sm"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                1. 質問データ (10問)
              </button>
              <button
                onClick={() => setActiveTab("results")}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "results"
                    ? "bg-[#27272A] text-amber-400 shadow-sm"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                2. 結果データ (4タイプ)
              </button>
            </div>
          </div>

          <div className="bg-neutral-950 rounded-2xl border border-neutral-800 overflow-hidden shadow-2xl relative">
            {/* Copy Action Overlay button */}
            <div className="absolute right-4 top-4 z-10">
              <button
                onClick={() =>
                  handleCopyToClipboard(
                    activeTab === "questions" ? questionsJSON : resultsJSON
                  )
                }
                className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-bold border border-neutral-800 transition-colors shadow-sm active:scale-[0.98] cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">コピー成功！</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-amber-400" />
                    <span>クリップボードにコピー</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Preblock */}
            <div className="p-6 overflow-x-auto max-h-96 text-left">
              <pre className="text-[11px] md:text-xs font-mono text-neutral-300 leading-relaxed whitespace-pre select-all">
                <code>{activeTab === "questions" ? questionsJSON : resultsJSON}</code>
              </pre>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-neutral-500 text-[10px] justify-center md:justify-start">
            <AlertCircle className="w-4 h-4 text-amber-500/80" />
            <span>どちらのJSONデータも、プログラムコード内でオブジェクトとしてそのままご利用いただけます。</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="h-20 px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between bg-slate-50 border-t border-[#EAE6DF] relative z-10 text-xs text-slate-400">
        <div className="flex gap-4 md:gap-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest py-2 sm:py-0">
          <span>Copyright © 2026 Brilliance Labs</span>
          <span>Affirmation Engine v1.1</span>
        </div>
        <div className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">
          Your potential is limitless.
        </div>
      </footer>
    </div>
  );
}
