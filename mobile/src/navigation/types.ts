export type TabParamList = {
  Home: undefined;
  Search: undefined;
  RegisterChoice: undefined;
  MapTab: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  MissingDetails: { id: number };
  FoundDetails: { id: number };
  CreateMissing: undefined;
  CreateFound: undefined;
  PossibleMatches: { foundPersonId: number };
  CandidateCompare: { foundPersonId: number; missingPersonId: number };
  CreateSighting: { caseType: "missing" | "found"; caseId: number; caseName: string };
  ChatList: undefined;
  Chat: { conversationId: number; title: string };
  Celebration: { caseType: "missing" | "found"; caseId: number };
  EditMissing: { id: number };
  Report: {
    targetType: "missing" | "found" | "sighting" | "user";
    targetId: number;
    caseLabel: string;
    caseMeta: string;
    casePhoto: string | null;
  };
  Settings: undefined;
  Notifications: undefined;
  AdminPanel: undefined;
};
