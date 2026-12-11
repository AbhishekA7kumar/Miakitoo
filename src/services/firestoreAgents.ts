import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
  setDoc,
  updateDoc,
  writeBatch,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import { User } from "firebase/auth";
import { db, handleFirestoreError, OperationType } from "../firebase";
import {
  AgentData,
  AIReportItem,
  ActivityItem,
  INITIAL_AGENTS,
  ToneProfile,
} from "../data/agentsData";

export interface WorkspaceConfig {
  maxAgents: number;
  promoDismissed: boolean;
}

function sanitizeIdPart(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
}

function clampTone(tone: ToneProfile): ToneProfile {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  return {
    patientToDirect: clamp(tone.patientToDirect),
    logicalToExpressive: clamp(tone.logicalToExpressive),
    boldToPredictable: clamp(tone.boldToPredictable),
    creativeToMethodical: clamp(tone.creativeToMethodical),
  };
}

export async function ensureUserWorkspaceAndSeed(
  user: User
): Promise<WorkspaceConfig> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, "users", user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (snap.exists()) {
    const data = snap.data();
    return {
      maxAgents: typeof data.maxAgents === "number" ? data.maxAgents : 5,
      promoDismissed: Boolean(data.promoDismissed),
    };
  }

  const displayName = (
    user.displayName ||
    user.email?.split("@")[0] ||
    "Operator"
  ).slice(0, 80);

  // 1. Create workspace doc & starter parent agent docs first
  const parentBatch = writeBatch(db);
  parentBatch.set(userRef, {
    uid: user.uid,
    displayName,
    maxAgents: 5,
    promoDismissed: false,
    seededStarterAgents: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const seededPairs: Array<{ starter: AgentData; agentId: string }> = [];

  for (const starter of INITIAL_AGENTS) {
    const agentId = `${sanitizeIdPart(user.uid)}_${sanitizeIdPart(starter.id)}`;
    seededPairs.push({ starter, agentId });
    parentBatch.set(doc(db, "agents", agentId), {
      id: agentId,
      ownerId: user.uid,
      name: starter.name.slice(0, 80),
      channel: starter.channel.slice(0, 40),
      avatarId: starter.avatarId.slice(0, 40),
      status: starter.status,
      interactions: starter.interactions,
      interactionsDelta: starter.interactionsDelta.slice(0, 24),
      productivityTime: starter.productivityTime.slice(0, 24),
      productivitySavings: starter.productivitySavings.slice(0, 24),
      responseTime: starter.responseTime.slice(0, 24),
      responseDelta: starter.responseDelta.slice(0, 24),
      activeUsersCount: starter.activeUsersCount,
      instructions: starter.instructions.slice(0, 4000),
      tone: clampTone(starter.tone),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await parentBatch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  // 2. Commit subcollections (reports & activities) after parent docs exist
  const childrenBatch = writeBatch(db);
  for (const { starter, agentId } of seededPairs) {
    for (const r of starter.reports) {
      const reportId = sanitizeIdPart(r.id);
      childrenBatch.set(doc(db, "agents", agentId, "reports", reportId), {
        id: reportId,
        ownerId: user.uid,
        agentId,
        page: r.page,
        tone: r.tone,
        previewText: r.previewText.slice(0, 300),
        ctaLabel: r.ctaLabel.slice(0, 40),
        fullTitle: r.fullTitle.slice(0, 160),
        diagnosis: r.diagnosis.slice(0, 1000),
        impactMetric: r.impactMetric.slice(0, 100),
        recommendedInstruction: r.recommendedInstruction.slice(0, 400),
        applied: Boolean(r.applied),
        createdAt: serverTimestamp(),
      });
    }

    for (const act of starter.activities) {
      const actId = sanitizeIdPart(act.id);
      childrenBatch.set(doc(db, "agents", agentId, "activities", actId), {
        id: actId,
        ownerId: user.uid,
        agentId,
        name: act.name.slice(0, 80),
        detail: act.detail.slice(0, 160),
        avatarVariant: act.avatarVariant,
        dotColor: act.dotColor || "none",
        timestamp: act.timestamp.slice(0, 40),
        transcript: act.transcript.slice(0, 50),
        createdAt: serverTimestamp(),
      });
    }
  }

  try {
    await childrenBatch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "agents");
  }

  return { maxAgents: 5, promoDismissed: false };
}

export async function fetchUserAgents(uid: string): Promise<AgentData[]> {
  const agentsPath = "agents";
  let agentSnaps;
  try {
    const q = query(
      collection(db, agentsPath),
      where("ownerId", "==", uid),
      limit(50)
    );
    agentSnaps = await getDocs(q);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, agentsPath);
  }

  const results: AgentData[] = [];

  for (const docSnap of agentSnaps.docs) {
    const d = docSnap.data();
    const agentId = docSnap.id;

    let reports: AIReportItem[] = [];
    try {
      const repQ = query(
        collection(db, "agents", agentId, "reports"),
        where("ownerId", "==", uid),
        orderBy("page", "asc"),
        limit(20)
      );
      const repSnaps = await getDocs(repQ);
      reports = repSnaps.docs.map((rDoc) => {
        const rd = rDoc.data();
        return {
          id: rDoc.id,
          page: typeof rd.page === "number" ? rd.page : 0,
          tone: rd.tone === "warning" ? "warning" : "positive",
          previewText: String(rd.previewText || ""),
          ctaLabel: String(rd.ctaLabel || "Read more"),
          fullTitle: String(rd.fullTitle || ""),
          diagnosis: String(rd.diagnosis || ""),
          impactMetric: String(rd.impactMetric || ""),
          recommendedInstruction: String(rd.recommendedInstruction || ""),
          applied: Boolean(rd.applied),
        };
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.LIST,
        `agents/${agentId}/reports`
      );
    }

    let activities: ActivityItem[] = [];
    try {
      const actQ = query(
        collection(db, "agents", agentId, "activities"),
        where("ownerId", "==", uid),
        limit(30)
      );
      const actSnaps = await getDocs(actQ);
      activities = actSnaps.docs.map((aDoc) => {
        const ad = aDoc.data();
        const dot =
          ad.dotColor === "red" || ad.dotColor === "green" ? ad.dotColor : null;
        return {
          id: aDoc.id,
          name: String(ad.name || ""),
          detail: String(ad.detail || ""),
          avatarVariant: ad.avatarVariant || "outline",
          dotColor: dot,
          timestamp: String(ad.timestamp || "Recently"),
          transcript: Array.isArray(ad.transcript) ? ad.transcript : [],
        };
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.LIST,
        `agents/${agentId}/activities`
      );
    }

    results.push({
      id: agentId,
      name: String(d.name || "AI Agent"),
      channel: String(d.channel || "Custom"),
      avatarId: String(d.avatarId || "custom"),
      status: d.status === "Paused" ? "Paused" : "Online",
      interactions: typeof d.interactions === "number" ? d.interactions : 0,
      interactionsDelta: String(d.interactionsDelta || "+ 0.0%"),
      productivityTime: String(d.productivityTime || "0h 00m"),
      productivitySavings: String(d.productivitySavings || "+ €0"),
      responseTime: String(d.responseTime || "1.8 sec"),
      responseDelta: String(d.responseDelta || "+ 0.0%"),
      activeUsersCount:
        typeof d.activeUsersCount === "number" ? d.activeUsersCount : 0,
      instructions: String(d.instructions || ""),
      tone: d.tone
        ? clampTone(d.tone as ToneProfile)
        : {
            patientToDirect: 40,
            logicalToExpressive: 60,
            boldToPredictable: 40,
            creativeToMethodical: 50,
          },
      reports,
      activities,
    });
  }

  // Keep deterministic order: starter telegram, whatsapp, copywriting, seo first, then newly created
  const orderWeight = (avatarId: string) => {
    if (avatarId === "telegram") return 0;
    if (avatarId === "whatsapp") return 1;
    if (avatarId === "copywriting") return 2;
    if (avatarId === "seo") return 3;
    return 10;
  };
  results.sort((a, b) => orderWeight(a.avatarId) - orderWeight(b.avatarId));

  return results;
}

export async function createAgentInFirestore(
  uid: string,
  params: { name: string; channel: string; instructions: string }
): Promise<AgentData> {
  const agentId = `agent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const cleanName = params.name.trim().slice(0, 80) || "New Agent";
  const cleanChannel = params.channel.trim().slice(0, 40) || "Custom";
  const cleanInstructions = params.instructions.trim().slice(0, 4000);
  const avatarId = cleanChannel.toLowerCase().slice(0, 40);

  const initialTone: ToneProfile = {
    patientToDirect: 40,
    logicalToExpressive: 60,
    boldToPredictable: 40,
    creativeToMethodical: 50,
  };

  const agentDoc = {
    id: agentId,
    ownerId: uid,
    name: cleanName,
    channel: cleanChannel,
    avatarId,
    status: "Online" as const,
    interactions: 0,
    interactionsDelta: "+ 0.0%",
    productivityTime: "0h 00m",
    productivitySavings: "+ €0",
    responseTime: "1.8 sec",
    responseDelta: "+ 0.0%",
    activeUsersCount: 0,
    instructions: cleanInstructions,
    tone: initialTone,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const agentPath = `agents/${agentId}`;
  try {
    await setDoc(doc(db, "agents", agentId), agentDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, agentPath);
  }

  const reportId = `rep_${Date.now()}`;
  const initialReport: AIReportItem = {
    id: reportId,
    page: 0,
    tone: "positive",
    previewText: `${cleanName} is live on ${cleanChannel} and ready for incoming queries...`,
    ctaLabel: "Read more",
    fullTitle: `${cleanName} Initial Deployment Check`,
    diagnosis:
      "Your new agent is saved in Firestore and connected. Start a test chat via 'Talk to the agent' to verify tone and instruction rules.",
    impactMetric: "Ready for production traffic",
    recommendedInstruction:
      "/greeting Introduce yourself clearly and ask how you can help.",
    applied: false,
  };

  const reportPath = `agents/${agentId}/reports/${reportId}`;
  try {
    await setDoc(doc(db, "agents", agentId, "reports", reportId), {
      ...initialReport,
      ownerId: uid,
      agentId,
      applied: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, reportPath);
  }

  return {
    id: agentId,
    name: cleanName,
    channel: cleanChannel,
    avatarId,
    status: "Online",
    interactions: 0,
    interactionsDelta: "+ 0.0%",
    productivityTime: "0h 00m",
    productivitySavings: "+ €0",
    responseTime: "1.8 sec",
    responseDelta: "+ 0.0%",
    activeUsersCount: 0,
    instructions: cleanInstructions,
    tone: initialTone,
    reports: [initialReport],
    activities: [],
  };
}

export async function updateAgentStatusInFirestore(
  agentId: string,
  status: "Online" | "Paused"
) {
  const path = `agents/${agentId}`;
  try {
    await updateDoc(doc(db, "agents", agentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateAgentInstructionsInFirestore(
  agentId: string,
  instructions: string
) {
  const path = `agents/${agentId}`;
  try {
    await updateDoc(doc(db, "agents", agentId), {
      instructions: instructions.slice(0, 4000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateAgentToneInFirestore(
  agentId: string,
  tone: ToneProfile
) {
  const path = `agents/${agentId}`;
  try {
    await updateDoc(doc(db, "agents", agentId), {
      tone: clampTone(tone),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function recordAgentActivityInFirestore(
  uid: string,
  agentId: string,
  nextInteractions: number,
  nextUsersCount: number,
  activity: ActivityItem
) {
  const agentPath = `agents/${agentId}`;
  try {
    await updateDoc(doc(db, "agents", agentId), {
      interactions: nextInteractions,
      activeUsersCount: nextUsersCount,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, agentPath);
  }

  const actId = sanitizeIdPart(activity.id);
  const actPath = `agents/${agentId}/activities/${actId}`;
  try {
    await setDoc(doc(db, "agents", agentId, "activities", actId), {
      id: actId,
      ownerId: uid,
      agentId,
      name: activity.name.slice(0, 80),
      detail: activity.detail.slice(0, 160),
      avatarVariant: activity.avatarVariant,
      dotColor: activity.dotColor || "none",
      timestamp: activity.timestamp.slice(0, 40),
      transcript: activity.transcript.slice(0, 50),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, actPath);
  }
}

export async function saveAgentReportInFirestore(
  uid: string,
  agentId: string,
  report: AIReportItem
) {
  const reportId = sanitizeIdPart(report.id);
  const path = `agents/${agentId}/reports/${reportId}`;
  try {
    await setDoc(doc(db, "agents", agentId, "reports", reportId), {
      id: reportId,
      ownerId: uid,
      agentId,
      page: report.page,
      tone: report.tone,
      previewText: report.previewText.slice(0, 300),
      ctaLabel: report.ctaLabel.slice(0, 40),
      fullTitle: report.fullTitle.slice(0, 160),
      diagnosis: report.diagnosis.slice(0, 1000),
      impactMetric: report.impactMetric.slice(0, 100),
      recommendedInstruction: report.recommendedInstruction.slice(0, 400),
      applied: Boolean(report.applied),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markReportAppliedInFirestore(
  agentId: string,
  reportId: string
) {
  const path = `agents/${agentId}/reports/${reportId}`;
  try {
    await updateDoc(doc(db, "agents", agentId, "reports", reportId), {
      applied: true,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateUserWorkspaceInFirestore(
  uid: string,
  patch: Partial<WorkspaceConfig>
) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, "users", uid), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
