"use client";

import { useState } from "react";

type Plan = {
  no: number;
  name: string;
  category: string;
  weather: "晴" | "雨" | "両方";
  nature: number;
  distance: number;
  cost: number;
  time: number;
  activity: number;
  memo: string;
  score?: number;
};

const API_URL = "/api/plans";

const questions = [
  {
    title: "今日の天気は？",
    options: ["晴れ", "雨", "どちらでも"],
  },
  {
    title: "自然と都会、どちらがいい？",
    options: ["人工的", "やや人工", "どちらでも", "やや自然", "自然"],
  },
  {
    title: "どれくらい遠くまで行ける？",
    options: ["30分以内", "1時間以内", "1時間半以内", "遠くてもOK"],
  },
  {
    title: "予算は？",
    options: ["～2,000円", "～5,000円", "～10,000円", "気にしない"],
  },
  {
    title: "どれくらい時間がある？",
    options: ["2時間程度", "半日", "1日"],
  },
  {
    title: "今日はどんな気分？",
    options: ["のんびり", "普通", "アクティブ"],
  },
];

function diffScore(answerValue: number, planValue: number) {
  const diff = Math.abs(answerValue - planValue);

  if (diff === 0) return 10;
  if (diff === 1) return 6;
  if (diff === 2) return 2;
  return 0;
}

function weatherScore(answer: string, planWeather: string) {
  if (answer === "どちらでも") return 4;
  if (answer === "晴れ") return planWeather === "晴" ? 5 : planWeather === "両方" ? 4 : 0;
  if (answer === "雨") return planWeather === "雨" ? 5 : planWeather === "両方" ? 4 : 0;
  return 0;
}

function calculateResults(plans: Plan[], answers: string[]) {
  const natureMap: Record<string, number> = {
    人工的: 1,
    やや人工: 2,
    どちらでも: 3,
    やや自然: 4,
    自然: 5,
  };

  const distanceMap: Record<string, number> = {
    "30分以内": 1,
    "1時間以内": 2,
    "1時間半以内": 3,
    遠くてもOK: 5,
  };

  const costMap: Record<string, number> = {
    "～2,000円": 1,
    "～5,000円": 2,
    "～10,000円": 3,
    気にしない: 3,
  };

  const timeMap: Record<string, number> = {
    "2時間程度": 1,
    半日: 2,
    "1日": 3,
  };

  const activityMap: Record<string, number> = {
    のんびり: 1,
    普通: 3,
    アクティブ: 5,
  };

  return plans
    .map((plan) => {
      const score =
        weatherScore(answers[0], plan.weather) * 2 +
        diffScore(natureMap[answers[1]], Number(plan.nature)) * 2 +
        diffScore(distanceMap[answers[2]], Number(plan.distance)) * 3 +
        diffScore(costMap[answers[3]], Number(plan.cost)) * 2 +
        diffScore(timeMap[answers[4]], Number(plan.time)) * 2 +
        diffScore(activityMap[answers[5]], Number(plan.activity)) * 3;

      return { ...plan, score };
    })
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 3);
}

export default function Home() {
  const [started, setStarted] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [result, setResult] = useState<Plan[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function startDiagnosis() {
    setLoading(true);
    const res = await fetch(API_URL);
    const data = await res.json();
    setPlans(data);
    setLoading(false);
    setStarted(true);
  }

  if (result) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
        <h1 className="text-3xl font-bold">おすすめTOP3</h1>

        <div className="flex flex-col gap-3 w-full max-w-sm">
          {result.map((plan, index) => (
            <div key={plan.no} className="rounded-xl border p-4 text-lg">
              <div className="font-bold">
                {index + 1}位　{plan.name}
              </div>
              <div className="text-sm text-gray-500">
                {plan.category} / {plan.score}点
              </div>
              <div className="text-sm mt-2">{plan.memo}</div>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            setResult(null);
            setAnswers([]);
            setQuestionIndex(0);
            setStarted(false);
          }}
          className="rounded-xl bg-black px-6 py-3 text-white"
        >
          もう一度診断する
        </button>
      </main>
    );
  }

  if (!started) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6">
        <h1 className="text-5xl font-bold">次どこ行く？</h1>
        <p>関西おでかけ・デート提案アプリ</p>
        <button
          onClick={startDiagnosis}
          className="rounded-xl bg-black px-6 py-3 text-white"
        >
          {loading ? "読み込み中..." : "診断開始"}
        </button>
      </main>
    );
  }

  const question = questions[questionIndex];

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <p>
        質問 {questionIndex + 1} / {questions.length}
      </p>

      <h1 className="text-3xl font-bold text-center">{question.title}</h1>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        {question.options.map((option) => (
          <button
            key={option}
            onClick={() => {
              const newAnswers = [...answers, option];

              if (questionIndex < questions.length - 1) {
                setAnswers(newAnswers);
                setQuestionIndex(questionIndex + 1);
              } else {
                setResult(calculateResults(plans, newAnswers));
              }
            }}
            className="rounded-xl border px-6 py-3 text-lg"
          >
            {option}
          </button>
        ))}
      </div>
    </main>
  );
}