import React, { useState } from "react";
import {
  Home,
  ChevronRight,
  Menu,
  ArrowUpRight,
  Check,
  Search,
  MessageSquare,
  Send,
  LogOut,
} from "lucide-react";
import { AgentData } from "../data/agentsData";
import { AgentAvatar } from "./Avatars";

interface DashboardOverviewProps {
  agents: AgentData[];
  onSelectAgent: (id: string) => void;
  onOpenCreateAgent: () => void;
  onOpenMobileSidebar: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  agents,
  onSelectAgent,
  onOpenCreateAgent,
  onOpenMobileSidebar,
}) => {
  const totalInteractions = agents.reduce((sum, a) => sum + a.interactions, 0);
  const onlineCount = agents.filter((a) => a.status === "Online").length;
  const totalUsers = agents.reduce((sum, a) => sum + a.activeUsersCount, 0);

  return (
    <div className="flex-1 min-w-0 px-5 sm:px-8 py-6 max-w-[1260px] mx-auto w-full">
      <div className="flex items-center gap-2.5 text-[13px] text-[#475467] mb-5">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[#475467] hover:bg-white"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Home className="w-4 h-4 text-[#667085]" />
        <ChevronRight className="w-3.5 h-3.5 text-[#D0D5DD]" />
        <span className="font-medium text-[#344054]">Dashboard</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[24px] font-semibold text-[#101828] tracking-[-0.02em]">
            Workspace Overview
          </h1>
          <p className="text-[13.5px] text-[#667085] mt-1">
            Monitor active AI agents, customer throughput, and live channels across miakito.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCreateAgent}
          className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          Create new agent
        </button>
      </div>

      {/* Aggregate KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-[#EAECF0] rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-[#101828]">Total Interactions</p>
            <p className="text-[12px] text-[#667085] mt-0.5">Across all {agents.length} agents</p>
          </div>
          <span className="text-[24px] font-semibold text-[#101828] tabular-nums">
            {totalInteractions.toLocaleString()}
          </span>
        </div>

        <div className="bg-white border border-[#EAECF0] rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-[#101828]">Active Channels</p>
            <p className="text-[12px] text-[#667085] mt-0.5">Online vs. paused agents</p>
          </div>
          <span className="text-[24px] font-semibold text-[#101828] tabular-nums">
            {onlineCount}/{agents.length}
          </span>
        </div>

        <div className="bg-white border border-[#EAECF0] rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-[#101828]">Reached Users</p>
            <p className="text-[12px] text-[#667085] mt-0.5">Active contacts this cycle</p>
          </div>
          <span className="text-[24px] font-semibold text-[#101828] tabular-nums">
            {totalUsers.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Agents Grid */}
      <h2 className="text-[16px] font-semibold text-[#101828] mb-3.5">
        Your AI Agents
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {agents.map((agent) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => onSelectAgent(agent.id)}
            className="bg-white border border-[#EAECF0] rounded-xl p-5 text-left hover:border-[#0066FF]/50 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative">
                  <AgentAvatar id={agent.avatarId} size={44} />
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      agent.status === "Online" ? "bg-[#12B76A]" : "bg-[#F79009]"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#101828] group-hover:text-[#0066FF] transition-colors truncate">
                    {agent.name}
                  </p>
                  <p className="text-[12px] text-[#667085] mt-0.5">
                    {agent.channel} · {agent.activeUsersCount} users
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#98A2B3] group-hover:text-[#0066FF] transition-colors shrink-0" />
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#EAECF0]">
              <div>
                <p className="text-[11px] text-[#667085]">Interactions</p>
                <p className="text-[15px] font-semibold text-[#101828] tabular-nums mt-0.5">
                  {agent.interactions.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Productivity</p>
                <p className="text-[15px] font-semibold text-[#101828] tabular-nums mt-0.5">
                  {agent.productivityTime}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Avg Response</p>
                <p className="text-[15px] font-semibold text-[#101828] tabular-nums mt-0.5">
                  {agent.responseTime}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface SupportViewProps {
  onOpenMobileSidebar: () => void;
  onGoDashboard: () => void;
}

const FAQS = [
  {
    q: "How do slash instructions affect my live agent?",
    a: 'Rules typed with "/" in the Instructions box (such as /upsell, /tone, or /fallback) are injected directly into the agent prompt and take effect immediately when testing via "Talk to the agent".',
  },
  {
    q: "How does the Tone of Voice slider tuning work?",
    a: "Each axis shapes your agent's phrasing and cadence—from Patient vs Direct to Creative vs Methodical—without needing manual prompt engineering.",
  },
  {
    q: "What happens when I pause an AI agent?",
    a: "Pausing sets the channel status to Paused and queues incoming inquiries for manual review or later resumption without deleting any instructions or activity history.",
  },
  {
    q: "Can I connect additional channels beyond Telegram and WhatsApp?",
    a: 'Click the "+" button next to "My AI agents" in the sidebar to deploy custom channel agents or upgrade your workspace quota.',
  },
];

export const SupportView: React.FC<SupportViewProps> = ({
  onOpenMobileSidebar,
  onGoDashboard,
}) => {
  const [faqSearch, setFaqSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [ticketSent, setTicketSent] = useState(false);

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.a.toLowerCase().includes(faqSearch.toLowerCase())
  );

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setTicketSent(true);
    setSubject("");
    setMessage("");
    setTimeout(() => setTicketSent(false), 4000);
  };

  return (
    <div className="flex-1 min-w-0 px-5 sm:px-8 py-6 max-w-[1040px] mx-auto w-full">
      <div className="flex items-center gap-2.5 text-[13px] text-[#475467] mb-5">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[#475467] hover:bg-white"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onGoDashboard}
          className="text-[#667085] hover:text-[#101828] cursor-pointer"
          aria-label="Go to Dashboard"
        >
          <Home className="w-4 h-4" />
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#D0D5DD]" />
        <span className="font-medium text-[#344054]">Support</span>
      </div>

      <h1 className="text-[24px] font-semibold text-[#101828] tracking-[-0.02em] mb-1">
        Support &amp; Documentation
      </h1>
      <p className="text-[13.5px] text-[#667085] mb-6">
        Search operator guides or submit a direct ticket to the miakito engineering team.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-white border border-[#EAECF0] rounded-xl p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-[16px] font-semibold text-[#101828]">
              Frequently Asked Questions
            </h2>
            <div className="relative w-48">
              <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Filter guides..."
                className="w-full h-[34px] pl-8 pr-3 text-[12.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>
          </div>

          <div className="divide-y divide-[#EAECF0]">
            {filteredFaqs.map((item) => (
              <div key={item.q} className="py-3.5 first:pt-1 last:pb-1">
                <p className="text-[13.5px] font-semibold text-[#101828]">
                  {item.q}
                </p>
                <p className="text-[13px] text-[#475467] mt-1 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmitTicket}
          className="lg:col-span-5 bg-white border border-[#EAECF0] rounded-xl p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#0066FF]" />
            <h2 className="text-[16px] font-semibold text-[#101828]">
              Contact Support
            </h2>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Telegram webhook rate limit"
              className="w-full h-[38px] px-3 text-[13px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
              Details
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what happened or which agent needs assistance..."
              className="w-full px-3 py-2 text-[13px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF]"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Ticket</span>
          </button>

          {ticketSent && (
            <p className="text-[12.5px] font-medium text-[#027A48] bg-[#ECFDF3] px-3 py-2 rounded-lg flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Ticket received. We&apos;ll reply shortly.
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

interface SettingsViewProps {
  onLogout: () => void;
  onOpenMobileSidebar: () => void;
  onGoDashboard: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onLogout,
  onOpenMobileSidebar,
  onGoDashboard,
}) => {
  return (
    <div className="flex-1 min-w-0 px-5 sm:px-8 py-6 max-w-[960px] mx-auto w-full flex flex-col">
      <div className="flex items-center gap-2.5 text-[13px] text-[#475467] mb-5">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[#475467] hover:bg-white"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onGoDashboard}
          className="text-[#667085] hover:text-[#101828] cursor-pointer"
          aria-label="Go to Dashboard"
        >
          <Home className="w-4 h-4" />
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#D0D5DD]" />
        <span className="font-medium text-[#344054]">Settings</span>
      </div>

      <div className="mt-2">
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#D0D5DD] text-[13.5px] font-semibold text-[#B42318] hover:bg-[#FEF3F2] hover:border-[#FECDCA] shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
};
