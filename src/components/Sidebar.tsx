import React, { useState } from "react";
import { Search, Plus, Layers, X, Check } from "lucide-react";
import { AgentData } from "../data/agentsData";
import { UserAvatar } from "./Avatars";

export type ActiveNavSection = "dashboard" | "agent" | "support" | "settings";

interface SidebarProps {
  agents: AgentData[];
  activeSection: ActiveNavSection;
  activeAgentId: string;
  sidebarSearch: string;
  onSidebarSearchChange: (val: string) => void;
  onSelectSection: (section: ActiveNavSection) => void;
  onSelectAgent: (agentId: string) => void;
  onOpenCreateAgent: () => void;
  promoDismissed: boolean;
  onDismissPromo: () => void;
  onOpenUpgrade: () => void;
  maxAgents: number;
  userName: string;
  userEmail: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const ThreeBarIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M5 15V9.5M10 15V5M15 15V11.5"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({
  agents,
  activeSection,
  activeAgentId,
  sidebarSearch,
  onSidebarSearchChange,
  onSelectSection,
  onSelectAgent,
  onOpenCreateAgent,
  promoDismissed,
  onDismissPromo,
  onOpenUpgrade,
  maxAgents,
  userName,
  userEmail,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const filteredAgents = agents.filter((a) =>
    a.name.toLowerCase().includes(sidebarSearch.trim().toLowerCase())
  );

  const quotaPct = Math.min(100, Math.round((agents.length / maxAgents) * 100));

  const sidebarBody = (
    <aside className="w-[248px] h-full bg-white border-r border-[#EAECF0] flex flex-col justify-between select-none shrink-0">
      {/* Top Section */}
      <div className="px-4 pt-6 pb-3 flex flex-col gap-5 overflow-y-auto">
        {/* Brand Wordmark */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => {
              onSelectSection("dashboard");
              onCloseMobile();
            }}
            className="font-brand text-[28px] font-extrabold tracking-[-0.03em] text-[#101828] leading-none text-left focus:outline-none cursor-pointer"
          >
            miakito
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7]"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Box */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => onSidebarSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search agents and workspace"
            className="w-full h-[38px] pl-9 pr-7 text-[13.5px] text-[#101828] placeholder-[#667085] bg-white border border-[#D0D5DD] rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.05)] focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15 transition-colors"
          />
          {sidebarSearch && (
            <button
              type="button"
              onClick={() => onSidebarSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#475467]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Main Navigation */}
        <nav className="flex flex-col gap-1" aria-label="Workspace navigation">
          {/* Dashboard */}
          <button
            type="button"
            onClick={() => {
              onSelectSection("dashboard");
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === "dashboard"
                ? "bg-[#F9FAFB] font-semibold text-[#101828]"
                : "font-medium text-[#344054] hover:bg-[#F9FAFB] hover:text-[#101828]"
            }`}
          >
            <ThreeBarIcon className="w-[18px] h-[18px] text-[#667085] shrink-0" />
            <span>Dashboard</span>
          </button>

          {/* My AI agents */}
          <div className="mt-0.5">
            <div className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[14px] font-medium text-[#344054]">
              <button
                type="button"
                onClick={() => {
                  onSelectSection("agent");
                  onCloseMobile();
                }}
                className="flex items-center gap-3 text-left hover:text-[#101828] cursor-pointer flex-1 min-w-0"
              >
                <Layers className="w-[18px] h-[18px] text-[#667085] shrink-0" />
                <span className="truncate font-medium text-[#344054]">My AI agents</span>
              </button>
              <button
                type="button"
                onClick={onOpenCreateAgent}
                title="Add new AI agent"
                aria-label="Add new AI agent"
                className="p-1 rounded-md text-[#667085] hover:text-[#101828] hover:bg-[#F2F4F7] transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            {/* Agent Sub-items */}
            <div className="mt-0.5 flex flex-col gap-0.5 pl-9 pr-1">
              {filteredAgents.length > 0 ? (
                filteredAgents.map((agent) => {
                  const isActive =
                    activeSection === "agent" && activeAgentId === agent.id;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => {
                        onSelectAgent(agent.id);
                        onCloseMobile();
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-md text-[13.5px] transition-colors truncate cursor-pointer ${
                        isActive
                          ? "font-semibold text-[#101828] bg-[#F2F4F7]/70"
                          : "font-medium text-[#475467] hover:text-[#101828] hover:bg-[#F9FAFB]"
                      }`}
                    >
                      {agent.name}
                    </button>
                  );
                })
              ) : (
                <p className="px-2 py-1.5 text-[12px] text-[#667085]">
                  No matching agents
                </p>
              )}
            </div>
          </div>
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="px-4 pb-4 pt-2 flex flex-col gap-3">
        {/* Support & Settings */}
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => {
              onSelectSection("support");
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === "support"
                ? "bg-[#F9FAFB] font-semibold text-[#101828]"
                : "font-medium text-[#344054] hover:bg-[#F9FAFB] hover:text-[#101828]"
            }`}
          >
            <ThreeBarIcon className="w-[18px] h-[18px] text-[#667085] shrink-0" />
            <span>Support</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSection("settings");
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === "settings"
                ? "bg-[#F9FAFB] font-semibold text-[#101828]"
                : "font-medium text-[#344054] hover:bg-[#F9FAFB] hover:text-[#101828]"
            }`}
          >
            <ThreeBarIcon className="w-[18px] h-[18px] text-[#667085] shrink-0" />
            <span>Settings</span>
          </button>
        </div>

        {/* Need an extra agent? Promo Card */}
        {!promoDismissed && (
          <div className="bg-[#F9FAFB] border border-[#EAECF0] rounded-xl p-3.5">
            <p className="text-[13px] font-semibold text-[#101828]">
              Need an extra agent?
            </p>
            <p className="text-[12px] text-[#475467] leading-[1.45] mt-1">
              Lorem ipsum dolor sit amet consectetur. Purus in pharetra.
            </p>
            {/* Progress Track */}
            <div className="w-full h-[6px] bg-[#EAECF0] rounded-full overflow-hidden mt-3">
              <div
                className="h-full bg-[#0066FF] rounded-full transition-all duration-300"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
            <div className="flex items-center gap-3 mt-3">
              <button
                type="button"
                onClick={onDismissPromo}
                className="text-[12.5px] font-semibold text-[#475467] hover:text-[#101828] transition-colors cursor-pointer"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="text-[12.5px] font-semibold text-[#0066FF] hover:text-[#0052CC] transition-colors cursor-pointer"
              >
                Upgrade plan
              </button>
            </div>
          </div>
        )}

        {/* User Footer */}
        <div className="relative pt-2 border-t border-[#EAECF0] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserAvatar variant="olivia" size={36} />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#101828] truncate">
                {userName}
              </p>
              <p className="text-[12px] text-[#475467] truncate">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setProfileMenuOpen((v) => !v)}
            aria-label="Account menu"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#667085] hover:bg-[#F2F4F7] transition-colors cursor-pointer shrink-0"
          >
            <span className="w-4 h-4 rounded-full border-[1.75px] border-[#344054] block" />
          </button>

          {profileMenuOpen && (
            <div className="absolute bottom-12 right-0 w-48 bg-white border border-[#EAECF0] rounded-xl shadow-lg py-1.5 z-30">
              <div className="px-3 py-1.5 border-b border-[#EAECF0]">
                <p className="text-[12px] font-semibold text-[#101828] truncate">
                  {userName}
                </p>
                <p className="text-[11px] text-[#667085] flex items-center gap-1 mt-0.5">
                  <Check className="w-3 h-3 text-[#12B76A]" /> Workspace Admin
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onSelectSection("settings");
                  onCloseMobile();
                }}
                className="w-full text-left px-3 py-1.5 text-[12.5px] text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
              >
                Profile & Preferences
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onOpenUpgrade();
                }}
                className="w-full text-left px-3 py-1.5 text-[12.5px] text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
              >
                Plan & Agent Quota ({agents.length}/{maxAgents})
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onSelectSection("support");
                  onCloseMobile();
                }}
                className="w-full text-left px-3 py-1.5 text-[12.5px] text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
              >
                Help & Support
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {sidebarBody}
      </div>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
};
