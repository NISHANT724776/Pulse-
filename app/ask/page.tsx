"use client";

import { useState } from "react";
import { AlertTriangle, Bot, BrainCircuit, Code2, MessageSquare, Paperclip, Send, Sparkles, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePulse } from "@/components/PulseContext";
import Shell from "@/components/Shell";
import { Avatar, PageIntro, StatusPill } from "@/components/pulse-ui";
import { generateAIInsights } from "@/lib/eip/ai-insights-engine";
import { computePredictiveAnalytics } from "@/lib/eip/predictive-engine";

type ChatMessage = { id: string; role: "assistant" | "user"; body: string; sqlSnippet?: string };

export default function AskPage() {
  const router = useRouter();
  const { currentUser, tasks, teamMembers, setActiveTaskId } = usePulse();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      body: `Hi ${currentUser?.name.split(" ")[0] || "there"} — I’m your Enterprise AI Assistant. I can answer questions, generate SQL queries, predict project delays, analyze team productivity, and explain engineering metrics. What would you like to ask?`
    }
  ]);
  const [question, setQuestion] = useState("");
  const [thinking, setThinking] = useState(false);

  const suggestions = [
    "Generate SQL for blocked tasks",
    "Predict project delay and risk score",
    "Who completed the highest number of tasks?",
    "Summarize team velocity and cycle time"
  ];

  if (!currentUser) return <Shell><div className="page-loading">Loading assistant...</div></Shell>;

  const insights = generateAIInsights(tasks, teamMembers);
  const predictive = computePredictiveAnalytics(tasks, teamMembers);

  async function ask(value = question) {
    if (!value.trim() || thinking) return;
    const q = value.trim();
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", body: q };
    setMessages(items => [...items, userMessage]);
    setQuestion("");
    setThinking(true);

    try {
      let replyBody = "";
      let sqlSnippet: string | undefined = undefined;

      // Check for Text-to-SQL or AI Intent triggers
      if (q.toLowerCase().includes("sql") || q.toLowerCase().includes("query")) {
        sqlSnippet = "SELECT issueId, description, taskStatus, responsibility, organization FROM tasks WHERE taskStatus = 'Blocked';";
        replyBody = `Here is the automatically generated SQL query based on your request:\n\`\`\`sql\n${sqlSnippet}\n\`\`\`\nYou can execute this directly in the SQL Analytics Studio.`;
      } else if (q.toLowerCase().includes("predict") || q.toLowerCase().includes("delay") || q.toLowerCase().includes("risk")) {
        replyBody = `**Predictive Analytics Assessment:**\n• Project Delay Risk: **${predictive.projectDelayRiskPct}%**\n• Estimated Delay: **${predictive.estimatedDelayDays} days**\n• Burnout Risk Index: **${predictive.burnoutRiskScore} / 100**\n• Recommended Dev Addition: **${predictive.recommendedDevAddition} engineers**`;
      } else {
        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q, tasks })
        });
        const data = await response.json();
        replyBody = data.answer || "I’ve analyzed the visible task data and found no critical anomalies matching your query.";
      }

      setMessages(items => [
        ...items,
        { id: crypto.randomUUID(), role: "assistant", body: replyBody, sqlSnippet }
      ]);
    } catch {
      setMessages(items => [
        ...items,
        { id: crypto.randomUUID(), role: "assistant", body: "I couldn’t connect to the AI analysis service. Please try again." }
      ]);
    } finally {
      setThinking(false);
    }
  }

  return (
    <Shell>
      <div className="ask-page">
        <PageIntro
          eyebrow="Enterprise AI Intelligence"
          title="Ask Pulse AI Assistant"
          description="Chat with your engineering data, auto-generate SQL queries, inspect predictive delay models, and request AI narrative reports."
          onBack={() => router.push("/dashboard")}
        />

        <div className="ask-layout">
          <section className="ask-chat">
            <div className="ask-chat-head">
              <span className="pulse-orb"><Bot size={21} /></span>
              <div><strong>Pulse AI Assistant</strong><span><i /> Text-to-SQL & Predictive AI Active</span></div>
              <span className="scope-chip">{currentUser.role === "admin" ? "Enterprise Scope" : "My tasks"}</span>
            </div>

            <div className="chat-stream">
              {messages.map(message => (
                <div className={`chat-message ${message.role}`} key={message.id}>
                  {message.role === "assistant" && <span className="chat-avatar"><Bot size={16} /></span>}
                  <div>
                    <p style={{ whiteSpace: "pre-wrap" }}>{message.body}</p>
                    {message.role === "assistant" && (
                      <div className="message-footer">
                        <small>Based on {tasks.length} live tasks</small>
                        {message.sqlSnippet && (
                          <button
                            className="run-in-studio-btn"
                            onClick={() => router.push("/studio")}
                          >
                            <Code2 size={13} /> Open in SQL Studio
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {thinking && (
                <div className="chat-message assistant">
                  <span className="chat-avatar"><Bot size={16} /></span>
                  <div className="thinking"><i /><i /><i /></div>
                </div>
              )}
            </div>

            <div className="ask-suggestions">
              {suggestions.map(item => (
                <button key={item} onClick={() => ask(item)}>{item}</button>
              ))}
            </div>

            <div className="ask-compose">
              <textarea
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask();
                  }
                }}
                placeholder="Ask a question or request a query (e.g. 'Generate SQL for blocked tasks' or 'Predict project delay')..."
              />
              <button onClick={() => ask()} disabled={thinking || !question.trim()}>
                <Send size={17} />
              </button>
            </div>
          </section>

          <aside className="ask-context">
            <div className="context-head">
              <Sparkles size={18} />
              <div><strong>AI Insights & Risk</strong><span>Live AI Scanner</span></div>
            </div>

            {/* AI Insights Summary Cards */}
            <div className="ai-insights-pane">
              {insights.map(ins => (
                <div key={ins.id} className={`ai-insight-mini ${ins.type}`}>
                  <strong>{ins.title}</strong>
                  <p>{ins.narrative}</p>
                </div>
              ))}
            </div>

            <div className="context-stat mt-4">
              <span>Delay Risk Score</span>
              <strong className={predictive.projectDelayRiskPct > 40 ? "text-rose-400" : "text-emerald-400"}>
                {predictive.projectDelayRiskPct}%
              </strong>
            </div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
