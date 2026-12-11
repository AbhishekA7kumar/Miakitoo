import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Send,
  Sparkles,
  Check,
  AlertTriangle,
  PlayCircle,
  Loader2,
} from "lucide-react";
import { AgentData, AIReportItem, ActivityItem } from "../data/agentsData";
import { AgentAvatar, UserAvatar } from "./Avatars";

interface TalkToAgentDrawerProps {
  agent: AgentData | null;
  onClose: () => void;
  onResumeAgent: (agentId: string) => void;
  onRecordInteraction: (agentId: string, userMsg: string, agentReply: string) => void;
}

interface ChatMessage {
  role: "user" | "model";
  text: string;
  time: string;
}

export const TalkToAgentDrawer: React.FC<TalkToAgentDrawerProps> = ({
  agent,
  onClose,
  onResumeAgent,
  onRecordInteraction,
}) => {
  const [messagesByAgent, setMessagesByAgent] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setError(null);
  }, [agent?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesByAgent, loading, agent?.id]);

  if (!agent) return null;

  const currentMessages = messagesByAgent[agent.id] || [
    {
      role: "model",
      text: `Hi! I'm ${agent.name} running on ${agent.channel}. Ask me anything to test my current instructions and tone of voice.`,
      time: "Now",
    },
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const nextHistory: ChatMessage[] = [
      ...currentMessages,
      { role: "user", text: trimmed, time: nowTime },
    ];

    setMessagesByAgent((prev) => ({ ...prev, [agent.id]: nextHistory }));
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/agent-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentName: agent.name,
          channel: agent.channel,
          instructions: agent.instructions,
          tone: agent.tone,
          history: currentMessages.map((m) => ({ role: m.role, text: m.text })),
          message: trimmed,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Unable to reach agent runtime.");
      }

      const replyText = data.reply || "Got it!";
      const replyTime = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      setMessagesByAgent((prev) => ({
        ...prev,
        [agent.id]: [
          ...nextHistory,
          { role: "model", text: replyText, time: replyTime },
        ],
      }));

      onRecordInteraction(agent.id, trimmed, replyText);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to connect to the agent service."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#101828]/35 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[440px] h-full bg-white border-l border-[#EAECF0] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#EAECF0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AgentAvatar id={agent.avatarId} size={40} />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#101828] truncate">
                {agent.name}
              </p>
              <p className="text-[12px] text-[#667085]">
                {agent.status === "Online"
                  ? "Live preview · uses current instructions & tone"
                  : "Currently paused"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat drawer"
            className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paused Banner */}
        {agent.status === "Paused" && (
          <div className="px-5 py-2.5 bg-[#FFFAEB] border-b border-[#FEDF89] flex items-center justify-between gap-3">
            <span className="text-[12px] font-medium text-[#B54708]">
              This agent is paused on {agent.channel}.
            </span>
            <button
              type="button"
              onClick={() => onResumeAgent(agent.id)}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B54708] hover:underline cursor-pointer shrink-0"
            >
              <PlayCircle className="w-3.5 h-3.5" /> Resume
            </button>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3.5 bg-[#F9FAFB]">
          {currentMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col max-w-[85%] ${
                msg.role === "user" ? "self-end items-end" : "self-start items-start"
              }`}
            >
              <div
                className={`px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-[#0066FF] text-white rounded-br-sm"
                    : "bg-white border border-[#EAECF0] text-[#101828] rounded-bl-sm"
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[11px] text-[#98A2B3] mt-1 px-1">
                {msg.time}
              </span>
            </div>
          ))}

          {loading && (
            <div className="self-start bg-white border border-[#EAECF0] rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-2 text-[13px] text-[#667085]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0066FF]" />
              <span>{agent.name} is typing...</span>
            </div>
          )}

          {error && (
            <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-xl p-3 text-[12.5px] text-[#B42318] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="p-4 border-t border-[#EAECF0] bg-white flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${agent.name}...`}
            className="flex-1 h-[40px] px-3.5 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="h-[40px] px-4 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-50 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

interface CreateAgentModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, channel: string, instructions: string) => Promise<void> | void;
}

export const CreateAgentModal: React.FC<CreateAgentModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState("");
  const [channel, setChannel] = useState("Instagram");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const finalName = (name.trim() || `Agent - ${channel}`).slice(0, 80);
    setSaving(true);
    try {
      await onCreate(finalName, channel, instructions.trim().slice(0, 4000));
      setName("");
      setInstructions("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-[440px] bg-white border border-[#EAECF0] rounded-2xl shadow-xl p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold text-[#101828]">
            Create New AI Agent
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#667085] hover:bg-[#F2F4F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
            Agent Name
          </label>
          <input
            type="text"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Agent - Instagram"
            className="w-full h-[38px] px-3 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF]"
          />
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
            Channel
          </label>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="w-full h-[38px] px-3 text-[13.5px] border border-[#D0D5DD] rounded-lg bg-white focus:outline-none focus:border-[#0066FF]"
          >
            <option value="Instagram">Instagram DM</option>
            <option value="Telegram">Telegram</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Web Chat">Website Live Chat</option>
            <option value="Email">Email Support</option>
          </select>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
            Initial Instructions (optional)
          </label>
          <textarea
            rows={3}
            maxLength={4000}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder='/greeting Welcome visitors and help with product sizing...'
            className="w-full px-3 py-2 text-[13px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF]"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-[13px] font-semibold text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white text-[13px] font-semibold cursor-pointer"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{saving ? "Saving..." : "Deploy Agent"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface ReportDetailModalProps {
  report: AIReportItem | null;
  onClose: () => void;
  onApplyRecommendation: (report: AIReportItem) => void;
}

export const ReportDetailModal: React.FC<ReportDetailModalProps> = ({
  report,
  onClose,
  onApplyRecommendation,
}) => {
  if (!report) return null;
  const isWarning = report.tone === "warning";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[520px] bg-white border border-[#EAECF0] rounded-2xl shadow-xl p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles
              className={`w-5 h-5 ${
                isWarning ? "text-[#B54708]" : "text-[#027A48]"
              }`}
            />
            <span
              className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                isWarning
                  ? "bg-[#FDF6E7] text-[#B54708]"
                  : "bg-[#E8F8F0] text-[#027A48]"
              }`}
            >
              {isWarning ? "Attention Required" : "Optimization Insight"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#667085] hover:bg-[#F2F4F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 className="text-[18px] font-semibold text-[#101828] mt-3">
          {report.fullTitle}
        </h2>
        <p className="text-[13.5px] text-[#475467] mt-2 leading-relaxed">
          {report.diagnosis}
        </p>

        <div className="mt-4 p-3.5 rounded-xl bg-[#F9FAFB] border border-[#EAECF0]">
          <p className="text-[11.5px] font-semibold text-[#667085]">
            Estimated Impact
          </p>
          <p className="text-[14px] font-semibold text-[#027A48] mt-0.5">
            {report.impactMetric}
          </p>
        </div>

        <div className="mt-3 p-3.5 rounded-xl bg-[#F9FAFB] border border-[#EAECF0]">
          <p className="text-[11.5px] font-semibold text-[#667085]">
            Recommended Instruction Rule
          </p>
          <p className="text-[13px] font-medium text-[#101828] mt-1 font-mono-num">
            {report.recommendedInstruction}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-[13px] font-semibold text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onApplyRecommendation(report);
              onClose();
            }}
            disabled={report.applied}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] disabled:bg-[#12B76A] text-white text-[13px] font-semibold cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>
              {report.applied
                ? "Already Applied"
                : "Apply Rule to Instructions"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ActivityTranscriptModalProps {
  activity: ActivityItem | null;
  agentName: string;
  onClose: () => void;
}

export const ActivityTranscriptModal: React.FC<ActivityTranscriptModalProps> = ({
  activity,
  agentName,
  onClose,
}) => {
  if (!activity) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[480px] bg-white border border-[#EAECF0] rounded-2xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EAECF0] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserAvatar
              variant={activity.avatarVariant}
              size={38}
              dotColor={activity.dotColor}
            />
            <div>
              <p className="text-[15px] font-semibold text-[#101828]">
                {activity.name}
              </p>
              <p className="text-[12px] text-[#667085]">
                {activity.detail} · {activity.timestamp}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#667085] hover:bg-[#F2F4F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 bg-[#F9FAFB] flex flex-col gap-3 max-h-[360px] overflow-y-auto">
          {activity.transcript.map((msg, i) => (
            <div
              key={i}
              className={`flex flex-col max-w-[85%] ${
                msg.sender === "user"
                  ? "self-start items-start"
                  : "self-end items-end"
              }`}
            >
              <span className="text-[11px] font-medium text-[#667085] mb-1">
                {msg.sender === "user" ? activity.name : agentName} · {msg.time}
              </span>
              <div
                className={`px-3.5 py-2.5 rounded-xl text-[13px] leading-relaxed whitespace-pre-wrap ${
                  msg.sender === "user"
                    ? "bg-white border border-[#EAECF0] text-[#101828]"
                    : "bg-[#0066FF] text-white"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3.5 border-t border-[#EAECF0] bg-white flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-[#D0D5DD] text-[13px] font-semibold text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
          >
            Close Transcript
          </button>
        </div>
      </div>
    </div>
  );
};

interface UpgradePlanModalProps {
  open: boolean;
  currentMaxAgents: number;
  onClose: () => void;
  onSelectPlan: (newLimit: number, planName: string) => void;
}

export const UpgradePlanModal: React.FC<UpgradePlanModalProps> = ({
  open,
  currentMaxAgents,
  onClose,
  onSelectPlan,
}) => {
  if (!open) return null;

  const plans = [
    {
      name: "Starter",
      price: "€29/mo",
      limit: 5,
      audience: "For early-stage creators",
      features: ["Up to 5 AI agents", "10,000 monthly interactions", "Standard AI reports"],
    },
    {
      name: "Growth",
      price: "€79/mo",
      limit: 12,
      audience: "For scaling operations",
      features: ["Up to 12 AI agents", "50,000 monthly interactions", "Real-time AI diagnostics"],
      featured: true,
    },
    {
      name: "Scale",
      price: "€199/mo",
      limit: 30,
      audience: "For multi-brand agencies",
      features: ["Up to 30 AI agents", "Unlimited interactions", "Dedicated SLA & webhooks"],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[740px] bg-white border border-[#EAECF0] rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[#101828]">
              Upgrade Your Agent Capacity
            </h2>
            <p className="text-[13px] text-[#667085] mt-0.5">
              Expand active AI agents across Telegram, WhatsApp, Copywriting, and SEO.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#667085] hover:bg-[#F2F4F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((plan) => {
            const isCurrent = currentMaxAgents === plan.limit;
            return (
              <div
                key={plan.name}
                className={`rounded-xl p-4 border flex flex-col justify-between ${
                  plan.featured
                    ? "border-[#0066FF] bg-[#F5F9FF]"
                    : "border-[#EAECF0] bg-white"
                }`}
              >
                <div>
                  <p className="text-[12px] font-medium text-[#667085]">
                    {plan.audience}
                  </p>
                  <p className="text-[16px] font-semibold text-[#101828] mt-1">
                    {plan.name}
                  </p>
                  <p className="text-[22px] font-bold text-[#101828] mt-2 tabular-nums">
                    {plan.price}
                  </p>
                  <ul className="mt-3 flex flex-col gap-2">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="text-[12.5px] text-[#344054] flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-[#12B76A] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => {
                    onSelectPlan(plan.limit, plan.name);
                    onClose();
                  }}
                  className={`mt-4 w-full py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? "bg-[#EAECF0] text-[#667085] cursor-default"
                      : plan.featured
                      ? "bg-[#0066FF] hover:bg-[#0052CC] text-white"
                      : "bg-white border border-[#D0D5DD] text-[#344054] hover:bg-[#F9FAFB]"
                  }`}
                >
                  {isCurrent ? "Current Plan" : `Switch to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
