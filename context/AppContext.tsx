import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface User {
  id: string;
  name: string;
  phone: string;
  points: number;
  walletBalance: number;
  createdAt: string;
}

export interface Match {
  id: string;
  sport: "cricket" | "football" | "ipl" | "psl";
  team1: string;
  team2: string;
  date: string;
  time: string;
  venue: string;
  status: "upcoming" | "live" | "completed";
  options: MatchOption[];
  prizeAmount: number;
  entryFee: number;
  winner?: string;
}

export interface MatchOption {
  id: string;
  label: string;
  type: "winner" | "player" | "bowler";
  value: string;
  votes: number;
}

export interface UserVote {
  matchId: string;
  optionId: string;
  optionType: string;
  amount: number;
  timestamp: string;
  result?: "won" | "lost" | "pending";
  prize?: number;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  points: number;
  category: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface UserAnswer {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  points: number;
  timestamp: string;
}

export interface Transaction {
  id: string;
  type: "topup" | "debit" | "prize" | "refund";
  amount: number;
  description: string;
  timestamp: string;
  method?: string;
}

export interface Tournament {
  id: string;
  game: "ludo" | "chess";
  name: string;
  entryFee: number;
  prizePool: number;
  maxPlayers: number;
  currentPlayers: number;
  status: "open" | "ongoing" | "completed";
  startTime: string;
  winner?: string;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  points: number;
  wins: number;
  rank: number;
}

interface AppContextType {
  user: User | null;
  isLoggedIn: boolean;
  matches: Match[];
  matchesLoading: boolean;
  questions: Question[];
  userVotes: UserVote[];
  userAnswers: UserAnswer[];
  transactions: Transaction[];
  tournaments: Tournament[];
  leaderboard: LeaderboardEntry[];
  login: (phone: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  addBalance: (amount: number, method: string) => Promise<void>;
  voteOnMatch: (matchId: string, optionId: string, optionType: string) => Promise<boolean>;
  answerQuestion: (questionId: string, selectedIndex: number) => Promise<{ correct: boolean; points: number }>;
  joinTournament: (tournamentId: string) => Promise<boolean>;
  getUserVoteForMatch: (matchId: string) => UserVote | null;
  getUserAnswerForQuestion: (questionId: string) => UserAnswer | null;
}

export const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  USER: "@community_user",
  USER_VOTES: "@community_votes",
  USER_ANSWERS: "@community_answers",
  TRANSACTIONS: "@community_transactions",
  TOURNAMENTS_JOINED: "@community_tournaments_joined",
  THEME: "@community_theme",
};

const TODAY = "2026-04-07";

const SAMPLE_MATCHES: Match[] = [
  {
    id: "m5",
    sport: "ipl",
    team1: "Royal Challengers Bangalore",
    team2: "Kolkata Knight Riders",
    date: TODAY,
    time: "7:30 PM",
    venue: "M. Chinnaswamy Stadium, Bengaluru",
    status: "live",
    prizeAmount: 4000,
    entryFee: 10,
    options: [
      { id: "m5-w1", label: "Match Winner", type: "winner", value: "Royal Challengers Bangalore", votes: 445 },
      { id: "m5-w2", label: "Match Winner", type: "winner", value: "Kolkata Knight Riders", votes: 389 },
      { id: "m5-p1", label: "Man of the Match", type: "player", value: "Virat Kohli", votes: 612 },
      { id: "m5-p2", label: "Man of the Match", type: "player", value: "Sunil Narine", votes: 320 },
      { id: "m5-p3", label: "Man of the Match", type: "player", value: "Glenn Maxwell", votes: 280 },
      { id: "m5-p4", label: "Man of the Match", type: "player", value: "Andre Russell", votes: 410 },
      { id: "m5-p5", label: "Man of the Match", type: "player", value: "Faf du Plessis", votes: 190 },
      { id: "m5-b1", label: "Best Bowler", type: "bowler", value: "Mohammed Siraj", votes: 390 },
      { id: "m5-b2", label: "Best Bowler", type: "bowler", value: "Varun Chakravarthy", votes: 310 },
      { id: "m5-b3", label: "Best Bowler", type: "bowler", value: "Josh Hazlewood", votes: 275 },
      { id: "m5-b4", label: "Best Bowler", type: "bowler", value: "Umesh Yadav", votes: 210 },
      { id: "m5-b5", label: "Best Bowler", type: "bowler", value: "Harshit Rana", votes: 180 },
    ],
  },
  {
    id: "m2",
    sport: "psl",
    team1: "Karachi Kings",
    team2: "Lahore Qalandars",
    date: TODAY,
    time: "6:00 PM",
    venue: "National Stadium, Karachi",
    status: "upcoming",
    prizeAmount: 3000,
    entryFee: 10,
    options: [
      { id: "m2-w1", label: "Match Winner", type: "winner", value: "Karachi Kings", votes: 521 },
      { id: "m2-w2", label: "Match Winner", type: "winner", value: "Lahore Qalandars", votes: 478 },
      { id: "m2-p1", label: "Man of the Match", type: "player", value: "Babar Azam", votes: 620 },
      { id: "m2-p2", label: "Man of the Match", type: "player", value: "Fakhar Zaman", votes: 380 },
      { id: "m2-p3", label: "Man of the Match", type: "player", value: "Sharjeel Khan", votes: 240 },
      { id: "m2-p4", label: "Man of the Match", type: "player", value: "Mohammad Nabi", votes: 190 },
      { id: "m2-p5", label: "Man of the Match", type: "player", value: "Imad Wasim", votes: 290 },
      { id: "m2-b1", label: "Best Bowler", type: "bowler", value: "Shaheen Afridi", votes: 540 },
      { id: "m2-b2", label: "Best Bowler", type: "bowler", value: "Mohammad Amir", votes: 420 },
      { id: "m2-b3", label: "Best Bowler", type: "bowler", value: "Mir Hamza", votes: 280 },
      { id: "m2-b4", label: "Best Bowler", type: "bowler", value: "Haris Rauf", votes: 380 },
      { id: "m2-b5", label: "Best Bowler", type: "bowler", value: "Zaman Khan", votes: 210 },
    ],
  },
  {
    id: "m4",
    sport: "football",
    team1: "Brazil",
    team2: "Argentina",
    date: TODAY,
    time: "9:00 PM",
    venue: "Estadio Monumental, Buenos Aires",
    status: "upcoming",
    prizeAmount: 7500,
    entryFee: 10,
    options: [
      { id: "m4-w1", label: "Match Winner", type: "winner", value: "Brazil", votes: 720 },
      { id: "m4-w2", label: "Match Winner", type: "winner", value: "Argentina", votes: 810 },
      { id: "m4-p1", label: "Man of the Match", type: "player", value: "Vinicius Jr", votes: 680 },
      { id: "m4-p2", label: "Man of the Match", type: "player", value: "Rodrygo", votes: 420 },
      { id: "m4-p3", label: "Man of the Match", type: "player", value: "Lionel Messi", votes: 920 },
      { id: "m4-p4", label: "Man of the Match", type: "player", value: "Julian Alvarez", votes: 480 },
      { id: "m4-p5", label: "Man of the Match", type: "player", value: "Enzo Fernandez", votes: 310 },
      { id: "m4-b1", label: "Top Scorer", type: "bowler", value: "Lionel Messi", votes: 890 },
      { id: "m4-b2", label: "Top Scorer", type: "bowler", value: "Vinicius Jr", votes: 650 },
      { id: "m4-b3", label: "Top Scorer", type: "bowler", value: "Julian Alvarez", votes: 520 },
      { id: "m4-b4", label: "Top Scorer", type: "bowler", value: "Rodrygo", votes: 380 },
      { id: "m4-b5", label: "Top Scorer", type: "bowler", value: "Lautaro Martinez", votes: 430 },
    ],
  },
  {
    id: "m1",
    sport: "ipl",
    team1: "Mumbai Indians",
    team2: "Chennai Super Kings",
    date: "2026-04-08",
    time: "7:30 PM",
    venue: "Wankhede Stadium, Mumbai",
    status: "upcoming",
    prizeAmount: 5000,
    entryFee: 10,
    options: [
      { id: "m1-w1", label: "Match Winner", type: "winner", value: "Mumbai Indians", votes: 342 },
      { id: "m1-w2", label: "Match Winner", type: "winner", value: "Chennai Super Kings", votes: 289 },
      { id: "m1-p1", label: "Man of the Match", type: "player", value: "Rohit Sharma", votes: 450 },
      { id: "m1-p2", label: "Man of the Match", type: "player", value: "MS Dhoni", votes: 520 },
      { id: "m1-p3", label: "Man of the Match", type: "player", value: "Ruturaj Gaikwad", votes: 280 },
      { id: "m1-p4", label: "Man of the Match", type: "player", value: "Suryakumar Yadav", votes: 310 },
      { id: "m1-p5", label: "Man of the Match", type: "player", value: "Hardik Pandya", votes: 190 },
      { id: "m1-b1", label: "Best Bowler", type: "bowler", value: "Jasprit Bumrah", votes: 610 },
      { id: "m1-b2", label: "Best Bowler", type: "bowler", value: "Deepak Chahar", votes: 290 },
      { id: "m1-b3", label: "Best Bowler", type: "bowler", value: "Mitchell Santner", votes: 220 },
      { id: "m1-b4", label: "Best Bowler", type: "bowler", value: "Gerald Coetzee", votes: 180 },
      { id: "m1-b5", label: "Best Bowler", type: "bowler", value: "Matheesha Pathirana", votes: 310 },
    ],
  },
  {
    id: "m6",
    sport: "psl",
    team1: "Peshawar Zalmi",
    team2: "Quetta Gladiators",
    date: "2026-04-08",
    time: "8:00 PM",
    venue: "Arbab Niaz Stadium, Peshawar",
    status: "upcoming",
    prizeAmount: 2500,
    entryFee: 10,
    options: [
      { id: "m6-w1", label: "Match Winner", type: "winner", value: "Peshawar Zalmi", votes: 310 },
      { id: "m6-w2", label: "Match Winner", type: "winner", value: "Quetta Gladiators", votes: 275 },
      { id: "m6-p1", label: "Man of the Match", type: "player", value: "Wahab Riaz", votes: 280 },
      { id: "m6-p2", label: "Man of the Match", type: "player", value: "Sarfaraz Ahmed", votes: 320 },
      { id: "m6-p3", label: "Man of the Match", type: "player", value: "Kamran Akmal", votes: 190 },
      { id: "m6-p4", label: "Man of the Match", type: "player", value: "Shan Masood", votes: 240 },
      { id: "m6-p5", label: "Man of the Match", type: "player", value: "Haider Ali", votes: 170 },
      { id: "m6-b1", label: "Best Bowler", type: "bowler", value: "Naseem Shah", votes: 360 },
      { id: "m6-b2", label: "Best Bowler", type: "bowler", value: "Mohammad Nawaz", votes: 280 },
      { id: "m6-b3", label: "Best Bowler", type: "bowler", value: "Khurram Shahzad", votes: 210 },
      { id: "m6-b4", label: "Best Bowler", type: "bowler", value: "Abrar Ahmed", votes: 190 },
      { id: "m6-b5", label: "Best Bowler", type: "bowler", value: "Usman Qadir", votes: 150 },
    ],
  },
  {
    id: "m3",
    sport: "cricket",
    team1: "Pakistan",
    team2: "India",
    date: TODAY,
    time: "2:00 PM",
    venue: "Dubai International Cricket Stadium",
    status: "upcoming",
    prizeAmount: 10000,
    entryFee: 10,
    options: [
      { id: "m3-w1", label: "Match Winner", type: "winner", value: "Pakistan", votes: 892 },
      { id: "m3-w2", label: "Match Winner", type: "winner", value: "India", votes: 756 },
      { id: "m3-p1", label: "Man of the Match", type: "player", value: "Babar Azam", votes: 720 },
      { id: "m3-p2", label: "Man of the Match", type: "player", value: "Rohit Sharma", votes: 680 },
      { id: "m3-p3", label: "Man of the Match", type: "player", value: "Virat Kohli", votes: 590 },
      { id: "m3-p4", label: "Man of the Match", type: "player", value: "Mohammad Rizwan", votes: 410 },
      { id: "m3-p5", label: "Man of the Match", type: "player", value: "Shubman Gill", votes: 350 },
      { id: "m3-b1", label: "Best Bowler", type: "bowler", value: "Shaheen Afridi", votes: 650 },
      { id: "m3-b2", label: "Best Bowler", type: "bowler", value: "Jasprit Bumrah", votes: 590 },
      { id: "m3-b3", label: "Best Bowler", type: "bowler", value: "Haris Rauf", votes: 380 },
      { id: "m3-b4", label: "Best Bowler", type: "bowler", value: "Mohammed Shami", votes: 420 },
      { id: "m3-b5", label: "Best Bowler", type: "bowler", value: "Naseem Shah", votes: 310 },
    ],
  },
];

const SAMPLE_QUESTIONS: Question[] = [];

const SAMPLE_TOURNAMENTS: Tournament[] = [
  {
    id: "t1",
    game: "chess",
    name: "Chess Masters - Hafta 1",
    entryFee: 50,
    prizePool: 2500,
    maxPlayers: 64,
    currentPlayers: 38,
    status: "open",
    startTime: "2026-04-08T18:00:00",
  },
  {
    id: "t2",
    game: "ludo",
    name: "Ludo Championship - Daily",
    entryFee: 30,
    prizePool: 1000,
    maxPlayers: 32,
    currentPlayers: 24,
    status: "open",
    startTime: "2026-04-07T20:00:00",
  },
  {
    id: "t3",
    game: "chess",
    name: "Beginner Chess Cup",
    entryFee: 20,
    prizePool: 500,
    maxPlayers: 16,
    currentPlayers: 16,
    status: "ongoing",
    startTime: "2026-04-07T15:00:00",
  },
  {
    id: "t4",
    game: "ludo",
    name: "Ludo Weekend Special",
    entryFee: 100,
    prizePool: 5000,
    maxPlayers: 64,
    currentPlayers: 12,
    status: "open",
    startTime: "2026-04-08T19:00:00",
  },
];

const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  { userId: "u1", name: "Ali Hassan", points: 2450, wins: 18, rank: 1 },
  { userId: "u2", name: "Fatima Khan", points: 2210, wins: 15, rank: 2 },
  { userId: "u3", name: "Ahmed Raza", points: 1980, wins: 12, rank: 3 },
  { userId: "u4", name: "Sara Ahmed", points: 1750, wins: 10, rank: 4 },
  { userId: "u5", name: "Usman Ali", points: 1620, wins: 9, rank: 5 },
  { userId: "u6", name: "Ayesha Malik", points: 1540, wins: 8, rank: 6 },
  { userId: "u7", name: "Bilal Hussain", points: 1320, wins: 7, rank: 7 },
  { userId: "u8", name: "Zainab Tariq", points: 1150, wins: 6, rank: 8 },
  { userId: "u9", name: "Hamid Sheikh", points: 980, wins: 5, rank: 9 },
  { userId: "u10", name: "Nadia Iqbal", points: 870, wins: 4, rank: 10 },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userVotes, setUserVotes] = useState<UserVote[]>([]);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [joinedTournaments, setJoinedTournaments] = useState<string[]>([]);
  const [matches, setMatches] = useState<Match[]>(SAMPLE_MATCHES);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [questions] = useState<Question[]>(SAMPLE_QUESTIONS);
  const [tournaments, setTournaments] = useState<Tournament[]>(SAMPLE_TOURNAMENTS);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(SAMPLE_LEADERBOARD);

  useEffect(() => {
    loadFromStorage();
  }, []);

  const loadFromStorage = async () => {
    try {
      const [userData, votesData, answersData, txData, tournamentsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.USER_VOTES),
        AsyncStorage.getItem(STORAGE_KEYS.USER_ANSWERS),
        AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
        AsyncStorage.getItem(STORAGE_KEYS.TOURNAMENTS_JOINED),
      ]);

      if (userData) setUser(JSON.parse(userData));
      if (votesData) setUserVotes(JSON.parse(votesData));
      if (answersData) setUserAnswers(JSON.parse(answersData));
      if (txData) setTransactions(JSON.parse(txData));
      if (tournamentsData) setJoinedTournaments(JSON.parse(tournamentsData));
    } catch (e) {}
  };

  const login = useCallback(async (phone: string, name: string) => {
    const newUser: User = {
      id: Date.now().toString(),
      name,
      phone,
      points: 0,
      walletBalance: 100,
      createdAt: new Date().toISOString(),
    };
    const welcomeTx: Transaction = {
      id: Date.now().toString(),
      type: "topup",
      amount: 100,
      description: "Welcome bonus!",
      timestamp: new Date().toISOString(),
    };
    const txList = [welcomeTx];
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser)),
      AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txList)),
    ]);
    setUser(newUser);
    setTransactions(txList);
  }, []);

  const logout = useCallback(async () => {
    await Promise.all(Object.values(STORAGE_KEYS).map((k) => AsyncStorage.removeItem(k)));
    setUser(null);
    setUserVotes([]);
    setUserAnswers([]);
    setTransactions([]);
    setJoinedTournaments([]);
  }, []);

  const addBalance = useCallback(async (amount: number, method: string) => {
    if (!user) return;
    const updated = { ...user, walletBalance: user.walletBalance + amount };
    const tx: Transaction = {
      id: Date.now().toString(),
      type: "topup",
      amount,
      description: `Topup via ${method}`,
      timestamp: new Date().toISOString(),
      method,
    };
    const newTxList = [tx, ...transactions];
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated)),
      AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(newTxList)),
    ]);
    setUser(updated);
    setTransactions(newTxList);
  }, [user, transactions]);

  const voteOnMatch = useCallback(async (matchId: string, optionId: string, optionType: string): Promise<boolean> => {
    if (!user) return false;
    const match = matches.find((m) => matchId === m.id || matchId.startsWith(m.id + "_"));
    if (!match) return false;
    const alreadyVoted = userVotes.some((v) => v.matchId === matchId);
    if (alreadyVoted) return false;
    if (user.walletBalance < match.entryFee) return false;
    const updated = { ...user, walletBalance: user.walletBalance - match.entryFee };
    const vote: UserVote = {
      matchId,
      optionId,
      optionType,
      amount: match.entryFee,
      timestamp: new Date().toISOString(),
      result: "pending",
    };
    const tx: Transaction = {
      id: Date.now().toString(),
      type: "debit",
      amount: match.entryFee,
      description: `Match prediction: ${match.team1} vs ${match.team2}`,
      timestamp: new Date().toISOString(),
    };
    const newVotes = [...userVotes, vote];
    const newTxList = [tx, ...transactions];
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated)),
      AsyncStorage.setItem(STORAGE_KEYS.USER_VOTES, JSON.stringify(newVotes)),
      AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(newTxList)),
    ]);
    setUser(updated);
    setUserVotes(newVotes);
    setTransactions(newTxList);
    setLeaderboard((prev) => {
      const existing = prev.find((e) => e.userId === user.id);
      if (existing) return prev;
      const newEntry: LeaderboardEntry = {
        userId: user.id,
        name: user.name,
        points: user.points,
        wins: 0,
        rank: prev.length + 1,
      };
      return [...prev, newEntry].sort((a, b) => b.points - a.points).map((e, i) => ({ ...e, rank: i + 1 }));
    });
    return true;
  }, [user, matches, userVotes, transactions]);

  const answerQuestion = useCallback(async (questionId: string, selectedIndex: number): Promise<{ correct: boolean; points: number }> => {
    if (!user) return { correct: false, points: 0 };
    const question = questions.find((q) => q.id === questionId);
    if (!question) return { correct: false, points: 0 };
    const existing = userAnswers.find((a) => a.questionId === questionId);
    if (existing) return { correct: existing.correct, points: existing.correct ? existing.points : 0 };

    const correct = selectedIndex === question.correctIndex;
    const points = correct ? question.points : 0;
    const answer: UserAnswer = {
      questionId,
      selectedIndex,
      correct,
      points,
      timestamp: new Date().toISOString(),
    };
    const updated = { ...user, points: user.points + points };
    const newAnswers = [...userAnswers, answer];

    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated)),
      AsyncStorage.setItem(STORAGE_KEYS.USER_ANSWERS, JSON.stringify(newAnswers)),
    ]);
    setUser(updated);
    setUserAnswers(newAnswers);
    setLeaderboard((prev) => {
      const idx = prev.findIndex((e) => e.userId === user.id);
      if (idx >= 0) {
        const updated2 = [...prev];
        updated2[idx] = { ...updated2[idx], points: updated2[idx].points + points };
        return updated2.sort((a, b) => b.points - a.points).map((e, i) => ({ ...e, rank: i + 1 }));
      }
      return prev;
    });
    return { correct, points };
  }, [user, questions, userAnswers]);

  const joinTournament = useCallback(async (tournamentId: string): Promise<boolean> => {
    if (!user) return false;
    const tournament = tournaments.find((t) => t.id === tournamentId);
    if (!tournament) return false;
    if (user.walletBalance < tournament.entryFee) return false;
    if (joinedTournaments.includes(tournamentId)) return false;
    if (tournament.currentPlayers >= tournament.maxPlayers) return false;

    const updated = { ...user, walletBalance: user.walletBalance - tournament.entryFee };
    const tx: Transaction = {
      id: Date.now().toString(),
      type: "debit",
      amount: tournament.entryFee,
      description: `Tournament entry: ${tournament.name}`,
      timestamp: new Date().toISOString(),
    };
    const newJoined = [...joinedTournaments, tournamentId];
    const newTxList = [tx, ...transactions];
    const updatedTournaments = tournaments.map((t) =>
      t.id === tournamentId ? { ...t, currentPlayers: t.currentPlayers + 1 } : t
    );
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated)),
      AsyncStorage.setItem(STORAGE_KEYS.TOURNAMENTS_JOINED, JSON.stringify(newJoined)),
      AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(newTxList)),
    ]);
    setUser(updated);
    setJoinedTournaments(newJoined);
    setTransactions(newTxList);
    setTournaments(updatedTournaments);
    return true;
  }, [user, tournaments, joinedTournaments, transactions]);

  const getUserVoteForMatch = useCallback((matchId: string): UserVote | null => {
    return userVotes.find((v) => v.matchId === matchId || v.matchId.startsWith(matchId + "_")) ?? null;
  }, [userVotes]);

  const getUserAnswerForQuestion = useCallback((questionId: string): UserAnswer | null => {
    return userAnswers.find((a) => a.questionId === questionId) ?? null;
  }, [userAnswers]);

  return (
    <AppContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        matches,
        matchesLoading,
        questions,
        userVotes,
        userAnswers,
        transactions,
        tournaments,
        leaderboard,
        login,
        logout,
        addBalance,
        voteOnMatch,
        answerQuestion,
        joinTournament,
        getUserVoteForMatch,
        getUserAnswerForQuestion,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
