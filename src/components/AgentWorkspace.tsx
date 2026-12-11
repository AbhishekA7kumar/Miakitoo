import React, { useState, useRef, useEffect } from "react";
import {
  Home,
  ChevronRight,
  PauseCircle,
  PlayCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Search,
  Menu,
  Check,
  RefreshCw,
} from "lucide-react";
import {
  AgentData,
  AIReportItem,
  ActivityItem,
  SLASH_COMMANDS,
  ToneProfile,
} from "../data/agentsData";
import { AgentAvatar, UserAvatar } from "./Avatars";

interface AgentWorkspaceProps {
  agent: AgentData;
  onGoDashboard: () => void;
  onTogglePause: () => void;
  onOpenTalk: () => void;
  onUpdateInstructions: (value: string) => void;
  onUpdateTone: (tone: ToneProfile) => void;
  onSelectReport: (report: AIReportItem) => void;
  onSelectActivity: (activity: ActivityItem) => void;
  onRefreshAiReport: () => Promise<void>;
  isRefreshingReport: boolean;
  onOpenMobileSidebar: () => void;
  globalSearchQuery: string;
}

const HelpTooltip: React.FC<{ text: string }> = ({ text }) => {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        aria-label={text}
        className="text-[#98A2B3] hover:text-[#475467] transition-colors cursor-pointer focus:outline-none"
      >
        <HelpCircle className="w-[14px] h-[14px]" />
      </button>
      {open && (
        <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-52 px-2.5 py-2 rounded-lg bg-[#101828] text-white text-[11.5px] leading-snug shadow-lg z-30 pointer-events-none">
          {text}
        </span>
      )}
    </span>
  );
};

interface ToneSliderProps {
  leftLabel: string;
  rightLabel: string;
  value: number;
  onChange: (val: number) => void;
  isEditing: boolean;
}

const ToneSlider: React.FC<ToneSliderProps> = ({
  leftLabel,
  rightLabel,
  value,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-4 flex items-center group">
        {/* Track Background */}
        <div className="w-full h-[5px] bg-[#EAECF0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#667085] rounded-full transition-[width] duration-75"
            style={{ width: `${value}%` }}
          />
        </div>
        {/* Visible Subtle Handle on Hover/Focus */}
        <div
          className="w-3 h-3 rounded-full bg-[#475467] border-2 border-white shadow-sm absolute pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity -translate-x-1/2"
          style={{ left: `${value}%` }}
        />
        {/* Accessible Range Input Overlay */}
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`${leftLabel} to ${rightLabel}`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      <div className="flex items-center justify-between text-[11.5px] font-medium text-[#344054]">
        <span className="whitespace-nowrap">{leftLabel}</span>
        <span className="whitespace-nowrap">{rightLabel}</span>
      </div>
    </div>
  );
};

export const AgentWorkspace: React.FC<AgentWorkspaceProps> = ({
  agent,
  onGoDashboard,
  onTogglePause,
  onOpenTalk,
  onUpdateInstructions,
  onUpdateTone,
  onSelectReport,
  onSelectActivity,
  onRefreshAiReport,
  isRefreshingReport,
  onOpenMobileSidebar,
  globalSearchQuery,
}) => {
  const [reportPage, setReportPage] = useState(0);
  const [activitySearch, setActivitySearch] = useState("");
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");
  const [toneEditMode, setToneEditMode] = useState(false);
  const [instructionsSavedNotice, setInstructionsSavedNotice] = useState(false);

  const actionsRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setReportPage(0);
    setActivitySearch("");
    setSlashMenuOpen(false);
  }, [agent.id]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const totalReportPages = Math.max(
    1,
    Math.ceil(agent.reports.length / 2)
  );
  const safePage = Math.min(reportPage, totalReportPages - 1);
  const visibleReports = agent.reports.slice(safePage * 2, safePage * 2 + 2);

  const combinedSearch = (activitySearch || globalSearchQuery).trim().toLowerCase();
  const filteredActivities = agent.activities.filter(
    (item) =>
      item.name.toLowerCase().includes(combinedSearch) ||
      item.detail.toLowerCase().includes(combinedSearch)
  );

  const handleInstructionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    onUpdateInstructions(val);

    // Detect "/" slash command trigger at end of input or current line
    const cursorPos = e.target.selectionStart ?? val.length;
    const beforeCursor = val.slice(0, cursorPos);
    const lastLine = beforeCursor.split("\n").pop() || "";
    const match = lastLine.match(/\/([a-zA-Z]*)$/);
    if (match) {
      setSlashMenuOpen(true);
      setSlashFilter(match[1].toLowerCase());
    } else {
      setSlashMenuOpen(false);
      setSlashFilter("");
    }
  };

  const insertSlashTemplate = (template: string) => {
    const current = agent.instructions;
    const textarea = textareaRef.current;
    if (textarea) {
      const cursorPos = textarea.selectionStart ?? current.length;
      const before = current.slice(0, cursorPos);
      const after = current.slice(cursorPos);
      const replacedBefore = before.replace(/\/[a-zA-Z]*$/, template);
      const next =
        replacedBefore +
        (after.startsWith("\n") || after === "" ? "" : "\n") +
        after;
      onUpdateInstructions(next);
    } else {
      onUpdateInstructions(current ? `${current}\n${template}` : template);
    }
    setSlashMenuOpen(false);
    setActionsMenuOpen(false);
    setInstructionsSavedNotice(true);
    setTimeout(() => setInstructionsSavedNotice(false), 1800);
    textareaRef.current?.focus();
  };

  const filteredSlashCommands = SLASH_COMMANDS.filter((c) =>
    c.command.slice(1).includes(slashFilter)
  );

  return (
    <div className="flex-1 min-w-0 px-5 sm:px-8 py-6 max-w-[1260px] mx-auto w-full">
      {/* Breadcrumb Bar */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5 text-[13px] text-[#475467]">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[#475467] hover:bg-white border border-transparent hover:border-[#EAECF0]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onGoDashboard}
            className="text-[#667085] hover:text-[#101828] transition-colors cursor-pointer"
            aria-label="Go to Dashboard"
          >
            <Home className="w-4 h-4" />
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#D0D5DD]" />
          <span className="font-medium text-[#344054] truncate">
            {agent.name}
          </span>
        </div>
      </div>

      {/* Agent Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <AgentAvatar id={agent.avatarId} size={52} />
            <span
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#F9FAFB] ${
                agent.status === "Online" ? "bg-[#12B76A]" : "bg-[#F79009]"
              }`}
            />
          </div>
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <h1 className="text-[22px] sm:text-[24px] font-semibold text-[#101828] tracking-[-0.02em] leading-tight">
              {agent.name}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium whitespace-nowrap ${
                agent.status === "Online"
                  ? "bg-[#ECFDF3] text-[#027A48]"
                  : "bg-[#FFFAEB] text-[#B54708]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  agent.status === "Online" ? "bg-[#12B76A]" : "bg-[#F79009]"
                }`}
              />
              {agent.status}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#D0D5DD] text-[13px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#F9FAFB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {agent.status === "Online" ? (
              <>
                <PauseCircle className="w-4 h-4 text-[#344054]" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4 text-[#027A48]" />
                <span>Resume</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenTalk}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-[13px] font-semibold shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Talk to the agent
          </button>
        </div>
      </div>

      {/* 3 KPI Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        {/* Interactions */}
        <div className="bg-white border border-[#EAECF0] rounded-xl px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold text-[#101828]">
                Interactions
              </span>
              <HelpTooltip text="Total customer messages handled by this agent in the current billing period." />
            </div>
            <p className="text-[12px] text-[#667085] mt-0.5 truncate">
              Agent Interactions
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[22px] sm:text-[24px] font-semibold text-[#101828] tabular-nums tracking-[-0.02em]">
              {agent.interactions.toLocaleString()}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#12B76A] text-white text-[11px] font-semibold whitespace-nowrap tabular-nums">
              {agent.interactionsDelta}
            </span>
          </div>
        </div>

        {/* Productivity */}
        <div className="bg-white border border-[#EAECF0] rounded-xl px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold text-[#101828]">
                Productivity
              </span>
              <HelpTooltip text="Estimated human operator hours and cost saved by automated resolution." />
            </div>
            <p className="text-[12px] text-[#667085] mt-0.5 truncate">
              Productivity Time
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[22px] sm:text-[24px] font-semibold text-[#101828] tabular-nums tracking-[-0.02em]">
              {agent.productivityTime}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#12B76A] text-white text-[11px] font-semibold whitespace-nowrap tabular-nums">
              {agent.productivitySavings}
            </span>
          </div>
        </div>

        {/* Response */}
        <div className="bg-white border border-[#EAECF0] rounded-xl px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold text-[#101828]">
                Response
              </span>
              <HelpTooltip text="Median first-response latency across all incoming user inquiries." />
            </div>
            <p className="text-[12px] text-[#667085] mt-0.5 truncate">
              Average Response Time
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[22px] sm:text-[24px] font-semibold text-[#101828] tabular-nums tracking-[-0.02em]">
              {agent.responseTime}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#12B76A] text-white text-[11px] font-semibold whitespace-nowrap tabular-nums">
              {agent.responseDelta}
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (~66%) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* AI Reports Card */}
          <section className="bg-white border border-[#EAECF0] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#101828]" />
                <h2 className="text-[16px] font-semibold text-[#101828]">
                  AI Reports
                </h2>
                <HelpTooltip text="Automated quality audits and conversion opportunities detected from recent conversations." />
              </div>

              <button
                type="button"
                onClick={onRefreshAiReport}
                disabled={isRefreshingReport}
                title="Generate fresh AI diagnostic"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium text-[#667085] hover:text-[#101828] hover:bg-[#F9FAFB] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isRefreshingReport ? "animate-spin text-[#0066FF]" : ""
                  }`}
                />
                <span className="hidden sm:inline">
                  {isRefreshingReport ? "Analyzing..." : "Scan now"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {visibleReports.map((report) => {
                const isWarning = report.tone === "warning";
                return (
                  <div
                    key={report.id}
                    onClick={() => onSelectReport(report)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectReport(report);
                      }
                    }}
                    className={`rounded-xl p-4 flex flex-col justify-between min-h-[112px] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer text-left ${
                      isWarning
                        ? "bg-[#FDF6E7] hover:bg-[#FBF0D9]"
                        : "bg-[#E8F8F0] hover:bg-[#DCF4E8]"
                    }`}
                  >
                    <p
                      className={`text-[13px] font-medium leading-[1.45] ${
                        isWarning ? "text-[#B54708]" : "text-[#027A48]"
                      }`}
                    >
                      {report.previewText}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
                          isWarning ? "text-[#B54708]" : "text-[#027A48]"
                        }`}
                      >
                        <span>{report.ctaLabel}</span>
                        {isWarning && <ArrowRight className="w-3.5 h-3.5" />}
                      </span>
                      {report.applied && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#027A48]">
                          <Check className="w-3 h-3" /> Applied
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Carousel Indicators */}
            <div className="flex items-center justify-center gap-2 mt-4">
              {Array.from({ length: totalReportPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReportPage(idx)}
                  aria-label={`View report page ${idx + 1}`}
                  className={`h-[3px] rounded-full transition-all cursor-pointer ${
                    idx === safePage
                      ? "w-5 bg-[#475467]"
                      : "w-4 bg-[#EAECF0] hover:bg-[#D0D5DD]"
                  }`}
                />
              ))}
            </div>
          </section>

          {/* Recent Activity Card */}
          <section className="bg-white border border-[#EAECF0] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[16px] font-semibold text-[#101828]">
                    Recent activity
                  </h2>
                  <HelpTooltip text="Click any user row to inspect their full conversation transcript with this agent." />
                </div>
                <p className="text-[12px] text-[#667085] mt-0.5 tabular-nums">
                  {agent.activeUsersCount} users
                </p>
              </div>

              <div className="relative w-full sm:w-[230px]">
                <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  placeholder="Search"
                  aria-label="Search recent user activity"
                  className="w-full h-[38px] pl-9 pr-3 text-[13px] text-[#101828] placeholder-[#667085] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15 transition-colors"
                />
              </div>
            </div>

            {filteredActivities.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 max-h-[348px] overflow-y-auto pr-2 activity-scroll">
                {filteredActivities.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectActivity(item)}
                    className="flex items-center gap-3 py-1.5 px-2 -mx-2 rounded-lg hover:bg-[#F9FAFB] transition-colors text-left cursor-pointer group min-w-0"
                  >
                    <UserAvatar
                      variant={item.avatarVariant}
                      size={36}
                      dotColor={item.dotColor}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#101828] truncate group-hover:text-[#0066FF] transition-colors">
                        {item.name}
                      </p>
                      <p className="text-[12px] text-[#667085] truncate">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-[13.5px] font-medium text-[#344054]">
                  No activity matching &ldquo;{activitySearch || globalSearchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setActivitySearch("")}
                  className="mt-2 text-[12.5px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                >
                  Clear filter
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column (~34%) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Instructions Card */}
          <section className="bg-white border border-[#EAECF0] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] relative">
            <div className="flex items-start justify-between gap-2 mb-3.5">
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[16px] font-semibold text-[#101828]">
                    Instructions
                  </h2>
                  <HelpTooltip text='Type "/" inside the box to insert structured behavior rules used live by the agent.' />
                </div>
                <p className="text-[12px] text-[#667085] mt-0.5">
                  Add instructions to your agent
                </p>
              </div>

              <div className="relative" ref={actionsRef}>
                <button
                  type="button"
                  onClick={() => setActionsMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D0D5DD] text-[13px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#F9FAFB] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-3.5 h-3.5 rounded-full border-[1.75px] border-[#344054] inline-block" />
                  <span>Actions</span>
                </button>

                {actionsMenuOpen && (
                  <div className="absolute right-0 top-10 w-56 bg-white border border-[#EAECF0] rounded-xl shadow-lg py-1.5 z-30">
                    <p className="px-3 py-1 text-[11px] font-semibold text-[#667085]">
                      Quick Instruction Rules
                    </p>
                    {SLASH_COMMANDS.slice(0, 4).map((cmd) => (
                      <button
                        key={cmd.command}
                        type="button"
                        onClick={() => insertSlashTemplate(cmd.template)}
                        className="w-full text-left px-3 py-1.5 text-[12.5px] text-[#344054] hover:bg-[#F9FAFB] flex items-center justify-between cursor-pointer"
                      >
                        <span className="font-semibold text-[#101828]">
                          {cmd.command}
                        </span>
                        <span className="text-[11px] text-[#667085] truncate ml-2">
                          Insert
                        </span>
                      </button>
                    ))}
                    <div className="my-1 border-t border-[#EAECF0]" />
                    <button
                      type="button"
                      onClick={() => {
                        setInstructionsSavedNotice(true);
                        setActionsMenuOpen(false);
                        setTimeout(() => setInstructionsSavedNotice(false), 1800);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[12.5px] font-medium text-[#027A48] hover:bg-[#ECFDF3] cursor-pointer"
                    >
                      Save &amp; Apply Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateInstructions("");
                        setActionsMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[12.5px] text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                    >
                      Clear instructions
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="relative">
              <textarea
                ref={textareaRef}
                value={agent.instructions}
                onChange={handleInstructionChange}
                placeholder='Use "/" to leave an instruction'
                rows={4}
                aria-label="Agent instructions"
                className="w-full min-h-[104px] px-3.5 py-2.5 text-[13.5px] text-[#101828] placeholder-[#667085] bg-white border border-[#D0D5DD] rounded-lg resize-y focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15 transition-colors leading-relaxed"
              />

              {/* Slash Command Menu */}
              {slashMenuOpen && filteredSlashCommands.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#EAECF0] rounded-xl shadow-lg py-1.5 z-30">
                  <p className="px-3 py-1 text-[11px] font-semibold text-[#667085]">
                    Slash commands
                  </p>
                  {filteredSlashCommands.map((cmd) => (
                    <button
                      key={cmd.command}
                      type="button"
                      onClick={() => insertSlashTemplate(cmd.template)}
                      className="w-full text-left px-3 py-2 hover:bg-[#F9FAFB] flex flex-col cursor-pointer"
                    >
                      <span className="text-[12.5px] font-semibold text-[#0066FF]">
                        {cmd.command}
                      </span>
                      <span className="text-[11.5px] text-[#667085]">
                        {cmd.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {instructionsSavedNotice && (
              <p className="mt-2 text-[11.5px] font-medium text-[#027A48] flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Instruction applied to {agent.name}
              </p>
            )}
          </section>

          {/* Tone of voice Card */}
          <section className="bg-white border border-[#EAECF0] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-[#101828] leading-snug">
                  Tone of voice of your agent
                </h2>
                <p className="text-[12px] text-[#667085] mt-1 leading-snug">
                  Manage how your agent expresses itself here.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setToneEditMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[13px] font-semibold shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  toneEditMode
                    ? "bg-[#0066FF] border-[#0066FF] text-white hover:bg-[#0052CC]"
                    : "bg-white border-[#D0D5DD] text-[#344054] hover:bg-[#F9FAFB]"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full border-[1.75px] inline-block ${
                    toneEditMode ? "border-white" : "border-[#344054]"
                  }`}
                />
                <span>{toneEditMode ? "Done" : "Edit"}</span>
              </button>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-[13px] font-semibold text-[#101828]">
                  Writing style
                </h3>
                {toneEditMode && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTone({
                        patientToDirect: 26,
                        logicalToExpressive: 79,
                        boldToPredictable: 26,
                        creativeToMethodical: 50,
                      })
                    }
                    className="text-[11.5px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                  >
                    Reset default
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-4">
                <ToneSlider
                  leftLabel="Patient"
                  rightLabel="Direct"
                  value={agent.tone.patientToDirect}
                  isEditing={toneEditMode}
                  onChange={(val) =>
                    onUpdateTone({ ...agent.tone, patientToDirect: val })
                  }
                />
                <ToneSlider
                  leftLabel="Logical"
                  rightLabel="Expressive"
                  value={agent.tone.logicalToExpressive}
                  isEditing={toneEditMode}
                  onChange={(val) =>
                    onUpdateTone({ ...agent.tone, logicalToExpressive: val })
                  }
                />
                <ToneSlider
                  leftLabel="Bold"
                  rightLabel="Predictable"
                  value={agent.tone.boldToPredictable}
                  isEditing={toneEditMode}
                  onChange={(val) =>
                    onUpdateTone({ ...agent.tone, boldToPredictable: val })
                  }
                />
                <ToneSlider
                  leftLabel="Creative"
                  rightLabel="Methodical"
                  value={agent.tone.creativeToMethodical}
                  isEditing={toneEditMode}
                  onChange={(val) =>
                    onUpdateTone({ ...agent.tone, creativeToMethodical: val })
                  }
                />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
