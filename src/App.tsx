import { useState, useEffect, useRef } from "react";
import { Check, Loader2 } from "lucide-react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "./firebase";
import {
  AgentData,
  AIReportItem,
  ActivityItem,
  ToneProfile,
} from "./data/agentsData";
import {
  ensureUserWorkspaceAndSeed,
  fetchUserAgents,
  createAgentInFirestore,
  updateAgentStatusInFirestore,
  updateAgentInstructionsInFirestore,
  updateAgentToneInFirestore,
  recordAgentActivityInFirestore,
  saveAgentReportInFirestore,
  markReportAppliedInFirestore,
  updateUserWorkspaceInFirestore,
} from "./services/firestoreAgents";
import { AuthScreen } from "./components/AuthScreen";
import { Sidebar, ActiveNavSection } from "./components/Sidebar";
import { AgentWorkspace } from "./components/AgentWorkspace";
import {
  DashboardOverview,
  SupportView,
  SettingsView,
} from "./components/SecondaryViews";
import {
  TalkToAgentDrawer,
  CreateAgentModal,
  ReportDetailModal,
  ActivityTranscriptModal,
  UpgradePlanModal,
} from "./components/Modals";

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const [agents, setAgents] = useState<AgentData[]>([]);
  const [activeSection, setActiveSection] = useState<ActiveNavSection>("agent");
  const [activeAgentId, setActiveAgentId] = useState<string>("");
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [maxAgents, setMaxAgents] = useState(5);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<AIReportItem | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);
  const [isRefreshingReport, setIsRefreshingReport] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const instructionsTimerRef = useRef<number | null>(null);
  const toneTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setAgents([]);
      setActiveAgentId("");
      return;
    }

    let cancelled = false;
    async function hydrateWorkspace() {
      if (!user) return;
      setWorkspaceLoading(true);
      setWorkspaceError(null);
      try {
        const ws = await ensureUserWorkspaceAndSeed(user);
        const loadedAgents = await fetchUserAgents(user.uid);
        if (cancelled) return;
        setMaxAgents(ws.maxAgents);
        setPromoDismissed(ws.promoDismissed);
        setAgents(loadedAgents);
        if (loadedAgents.length > 0) {
          setActiveAgentId((prev) =>
            loadedAgents.some((a) => a.id === prev) ? prev : loadedAgents[0].id
          );
        }
      } catch (err: unknown) {
        if (cancelled) return;
        setWorkspaceError(
          err instanceof Error
            ? err.message
            : "Failed to load your workspace from Firestore."
        );
      } finally {
        if (!cancelled) {
          setWorkspaceLoading(false);
        }
      }
    }

    hydrateWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Auth loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  // Unauthenticated -> Sign In / Sign Up Screen
  if (!user) {
    return <AuthScreen />;
  }

  // Workspace loading state
  if (workspaceLoading && agents.length === 0) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center gap-3">
        <p className="font-brand text-[28px] font-extrabold tracking-[-0.03em] text-[#101828] leading-none">
          miakito
        </p>
        <div className="flex items-center gap-2 text-[13.5px] text-[#667085]">
          <Loader2 className="w-4 h-4 animate-spin text-[#0066FF]" />
          <span>Loading your agents from backend...</span>
        </div>
      </div>
    );
  }

  if (workspaceError) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="max-w-md bg-white border border-[#EAECF0] rounded-2xl p-6 text-center shadow-sm">
          <h2 className="text-[17px] font-semibold text-[#101828]">
            Unable to load workspace
          </h2>
          <p className="text-[13px] text-[#667085] mt-2 break-words">
            {workspaceError}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-[13px] font-semibold text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#0066FF] text-white text-[13px] font-semibold hover:bg-[#0052CC] cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userName =
    user.displayName || user.email?.split("@")[0] || "Olivia Rhye";
  const userEmail = user.email || "";

  const activeAgent = agents.find((a) => a.id === activeAgentId) || agents[0];

  const handleTogglePause = async (targetId = activeAgent?.id) => {
    if (!targetId) return;
    const current = agents.find((a) => a.id === targetId);
    if (!current) return;
    const nextStatus = current.status === "Online" ? "Paused" : "Online";

    setAgents((prev) =>
      prev.map((a) => (a.id === targetId ? { ...a, status: nextStatus } : a))
    );
    showToast(`${current.name} is now ${nextStatus}`);

    try {
      await updateAgentStatusInFirestore(targetId, nextStatus);
    } catch {
      showToast("Failed to save status update");
    }
  };

  const handleUpdateInstructions = (value: string) => {
    if (!activeAgent) return;
    const targetId = activeAgent.id;

    setAgents((prev) =>
      prev.map((a) => (a.id === targetId ? { ...a, instructions: value } : a))
    );

    if (instructionsTimerRef.current) {
      window.clearTimeout(instructionsTimerRef.current);
    }
    instructionsTimerRef.current = window.setTimeout(() => {
      updateAgentInstructionsInFirestore(targetId, value).catch(() => {
        showToast("Failed to save instructions");
      });
    }, 1000);
  };

  const handleUpdateTone = (tone: ToneProfile) => {
    if (!activeAgent) return;
    const targetId = activeAgent.id;

    setAgents((prev) =>
      prev.map((a) => (a.id === targetId ? { ...a, tone } : a))
    );

    if (toneTimerRef.current) {
      window.clearTimeout(toneTimerRef.current);
    }
    toneTimerRef.current = window.setTimeout(() => {
      updateAgentToneInFirestore(targetId, tone).catch(() => {
        showToast("Failed to save tone settings");
      });
    }, 1000);
  };

  const handleApplyReportRule = async (report: AIReportItem) => {
    if (!activeAgent) return;
    const targetId = activeAgent.id;
    const nextInstructions = activeAgent.instructions.trim()
      ? `${activeAgent.instructions.trim()}\n${report.recommendedInstruction}`
      : report.recommendedInstruction;

    setAgents((prev) =>
      prev.map((a) => {
        if (a.id !== targetId) return a;
        return {
          ...a,
          instructions: nextInstructions,
          reports: a.reports.map((r) =>
            r.id === report.id ? { ...r, applied: true } : r
          ),
        };
      })
    );
    showToast("Recommended rule saved to agent instructions");

    try {
      await updateAgentInstructionsInFirestore(targetId, nextInstructions);
      await markReportAppliedInFirestore(targetId, report.id);
    } catch {
      showToast("Failed to persist applied rule");
    }
  };

  const handleRefreshAiReport = async () => {
    if (isRefreshingReport || !activeAgent) return;
    const targetId = activeAgent.id;
    setIsRefreshingReport(true);
    try {
      const res = await fetch("/api/agent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentName: activeAgent.name,
          interactions: activeAgent.interactions,
          instructions: activeAgent.instructions,
          tone: activeAgent.tone,
        }),
      });
      const data = (await res.json()) as {
        summary?: string;
        recommendedRule?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Could not refresh AI report.");
      }

      const newReport: AIReportItem = {
        id: `live_${Date.now()}`,
        page: 0,
        tone: "positive",
        previewText: data.summary || "Fresh optimization scan completed.",
        ctaLabel: "Read more",
        fullTitle: `Live AI Diagnostic for ${activeAgent.name}`,
        diagnosis:
          data.summary ||
          "Live workspace telemetry scan identified an instruction improvement.",
        impactMetric: "Live Gemini Diagnostic",
        recommendedInstruction:
          data.recommendedRule ||
          "/tone Keep product explanations concise and action-oriented.",
        applied: false,
      };

      setAgents((prev) =>
        prev.map((a) =>
          a.id === targetId ? { ...a, reports: [newReport, ...a.reports] } : a
        )
      );
      await saveAgentReportInFirestore(user.uid, targetId, newReport);
      showToast("New AI diagnostic report saved");
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : "Configure GEMINI_API_KEY in Secrets to run live scans"
      );
    } finally {
      setIsRefreshingReport(false);
    }
  };

  const handleCreateAgent = async (
    name: string,
    channel: string,
    instructions: string
  ) => {
    try {
      const created = await createAgentInFirestore(user.uid, {
        name,
        channel,
        instructions,
      });
      setAgents((prev) => [...prev, created]);
      setActiveAgentId(created.id);
      setActiveSection("agent");
      showToast(`${created.name} saved to backend`);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to save new agent"
      );
    }
  };

  const handleRecordInteraction = async (
    agentId: string,
    userMsg: string,
    agentReply: string
  ) => {
    const target = agents.find((a) => a.id === agentId);
    if (!target) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newActivity: ActivityItem = {
      id: `live_act_${Date.now()}`,
      name: userName,
      detail: userMsg.slice(0, 38) + (userMsg.length > 38 ? "..." : ""),
      avatarVariant: "lana",
      dotColor: "green",
      timestamp: "Just now",
      transcript: [
        { sender: "user", text: userMsg, time: nowTime },
        { sender: "agent", text: agentReply, time: nowTime },
      ],
    };

    const nextInteractions = target.interactions + 1;
    const nextUsersCount = target.activeUsersCount + 1;

    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId
          ? {
              ...a,
              interactions: nextInteractions,
              activeUsersCount: nextUsersCount,
              activities: [newActivity, ...a.activities],
            }
          : a
      )
    );

    try {
      await recordAgentActivityInFirestore(
        user.uid,
        agentId,
        nextInteractions,
        nextUsersCount,
        newActivity
      );
    } catch {
      // Keep UI smooth; Firestore error handler logs full diagnostics
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveSection("agent");
      showToast("Logged out");
    } catch {
      showToast("Failed to sign out");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F9FAFB] text-[#101828]">
      <Sidebar
        agents={agents}
        activeSection={activeSection}
        activeAgentId={activeAgent?.id || ""}
        sidebarSearch={sidebarSearch}
        onSidebarSearchChange={setSidebarSearch}
        onSelectSection={setActiveSection}
        onSelectAgent={(id) => {
          setActiveAgentId(id);
          setActiveSection("agent");
        }}
        onOpenCreateAgent={() => setCreateModalOpen(true)}
        promoDismissed={promoDismissed}
        onDismissPromo={() => {
          setPromoDismissed(true);
          updateUserWorkspaceInFirestore(user.uid, { promoDismissed: true }).catch(
            () => {}
          );
          showToast("Plan card dismissed");
        }}
        onOpenUpgrade={() => setUpgradeModalOpen(true)}
        maxAgents={maxAgents}
        userName={userName}
        userEmail={userEmail}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <main className="flex-1 min-w-0 flex flex-col">
        {activeSection === "dashboard" && (
          <DashboardOverview
            agents={agents}
            onSelectAgent={(id) => {
              setActiveAgentId(id);
              setActiveSection("agent");
            }}
            onOpenCreateAgent={() => setCreateModalOpen(true)}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        )}

        {activeSection === "agent" && activeAgent && (
          <AgentWorkspace
            agent={activeAgent}
            onGoDashboard={() => setActiveSection("dashboard")}
            onTogglePause={() => handleTogglePause(activeAgent.id)}
            onOpenTalk={() => setTalkOpen(true)}
            onUpdateInstructions={handleUpdateInstructions}
            onUpdateTone={handleUpdateTone}
            onSelectReport={(r) => setSelectedReport(r)}
            onSelectActivity={(act) => setSelectedActivity(act)}
            onRefreshAiReport={handleRefreshAiReport}
            isRefreshingReport={isRefreshingReport}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            globalSearchQuery={sidebarSearch}
          />
        )}

        {activeSection === "support" && (
          <SupportView
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onGoDashboard={() => setActiveSection("dashboard")}
          />
        )}

        {activeSection === "settings" && (
          <SettingsView
            onLogout={handleLogout}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onGoDashboard={() => setActiveSection("dashboard")}
          />
        )}
      </main>

      {/* Interactive Modals & Chat Drawer */}
      <TalkToAgentDrawer
        agent={talkOpen && activeAgent ? activeAgent : null}
        onClose={() => setTalkOpen(false)}
        onResumeAgent={(id) => handleTogglePause(id)}
        onRecordInteraction={handleRecordInteraction}
      />

      <CreateAgentModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateAgent}
      />

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onApplyRecommendation={handleApplyReportRule}
      />

      <ActivityTranscriptModal
        activity={selectedActivity}
        agentName={activeAgent?.name || "AI Agent"}
        onClose={() => setSelectedActivity(null)}
      />

      <UpgradePlanModal
        open={upgradeModalOpen}
        currentMaxAgents={maxAgents}
        onClose={() => setUpgradeModalOpen(false)}
        onSelectPlan={(newLimit, planName) => {
          setMaxAgents(newLimit);
          updateUserWorkspaceInFirestore(user.uid, { maxAgents: newLimit }).catch(
            () => {}
          );
          showToast(`Upgraded to ${planName} plan (${newLimit} agents)`);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#101828] text-white text-[13px] font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-[#12B76A] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
