export type ChallengeType = 
  | 'color_tap' 
  | 'dont_touch' 
  | 'find_odd' 
  | 'memory_position' 
  | 'stop_target'
  | 'swipe_direction'
  | 'quick_math'
  | 'tap_count'
  | 'rock_paper_scissors'
  | 'shape_match'
  | 'order_sequence'
  // 180 Speed n Tension Extended Engines
  | 'lane_action'
  | 'tension_meter'
  | 'floating_target'
  | 'choice_hazard'
  | 'wire_switch'
  | 'code_puzzle'
  // 30 New Interactive Mechanism Engines
  | 'hold_release'
  | 'dial_rotate'
  | 'pattern_grid'
  | 'slider_match'
  | 'word_reflex'
  | 'dual_reflex'
  | 'green_circle';

export type GameScreen =
  | 'SPLASH'
  | 'HOME'
  | 'SELECT_CHALLENGE'
  | 'STATS'
  | 'ACHIEVEMENTS'
  | 'SETTINGS'
  | 'COUNTDOWN'
  | 'PLAYING'
  | 'GAME_OVER';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'extreme';

export type ChallengeCategoryFilter = 'all' | 'reflex' | 'timing' | 'precision';

export type ChallengeModeId =
  | 'all'
  | 'tap_target'
  | 'stop_box'
  | 'timer_zone'
  | 'quick_move'
  | 'daily';

export interface BaseChallenge {
  id: string;
  type: ChallengeType;
  mechanicIndex?: number;
  mechanicName?: string;
  mechanicIcon?: string;
  title: string;
  instruction: string;
  durationMs: number;
}

export interface ColorTapItem {
  id: string;
  colorName: string;
  hex: string;
  label?: string;
  labelColorHex?: string;
  isCorrect: boolean;
}

export interface ColorTapPayload {
  items: ColorTapItem[];
  targetColorName: string;
  targetColorHex: string;
  isStroop?: boolean;
}

export interface DontTouchItem {
  id: string;
  iconName: string;
  label: string;
  isForbidden: boolean;
}

export interface DontTouchPayload {
  items: DontTouchItem[];
  forbiddenLabel: string;
  forbiddenIconName: string;
}

export interface FindOddItem {
  id: string;
  content: string;
  colorHex?: string;
  isOdd: boolean;
  rotation?: number;
}

export interface FindOddPayload {
  items: FindOddItem[];
  gridCols: number;
  oddDescription: string;
}

export interface MemoryPositionPayload {
  gridSize: number;
  targetIndices: number[];
  targetIcon: string;
  flashDurationMs: number;
}

export interface StopTargetPayload {
  targetZoneStartPercent: number;
  targetZoneWidthPercent: number;
  speedMs: number;
}

export type Direction = 'LEFT' | 'RIGHT' | 'UP' | 'DOWN';

export interface SwipeDirectionPayload {
  promptDirection: Direction;
  targetDirection: Direction;
  isOppositeRule?: boolean;
}

export interface QuickMathOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface QuickMathPayload {
  question: string;
  options: QuickMathOption[];
  explanation: string;
}

export interface TapCountPayload {
  targetCount: number;
}

export type RPSChoice = 'ROCK' | 'PAPER' | 'SCISSORS';

export interface RPSPayload {
  opponentChoice: RPSChoice;
  targetChoice: RPSChoice;
  goal: 'WIN' | 'LOSE';
}

export interface ShapeItem {
  id: string;
  shapeKey: 'circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'heart' | 'hexagon' | 'pentagon';
  label: string;
  isCorrect: boolean;
}

export interface ShapeMatchPayload {
  targetShapeKey: string;
  targetShapeLabel: string;
  items: ShapeItem[];
}

export interface OrderItem {
  id: string;
  label: string;
  stepNumber: number;
}

export interface OrderSequencePayload {
  items: OrderItem[];
  totalSteps: number;
}

// 1. Lane Action (Knife Dodge, Meteor Dodge, Catch Star, Coin Catch, Laser Dodge, Magnetic Maze, Falling Object, Shadow Follow)
export interface LaneActionPayload {
  mode: 'dodge' | 'catch';
  playerIcon: string;
  targetIcon: string;
  hazardIcon?: string;
  laneCount: number; // 3 or 4
  initialPlayerLane: number;
  hazardLanes: number[]; // lanes with hazards
  targetLane: number; // lane with target to catch
  hint: string;
}

// 2. Tension Meter (Bullseye, Rocket Launch/Landing, Knife Throw, Bottle Flip, Power Charge, Tug of War, Temperature, Balance, Wind)
export interface TensionMeterPayload {
  meterType: 'timing_stop' | 'rapid_mash' | 'balance_hold';
  subType: string;
  centerIcon: string;
  targetZoneStartPercent: number;
  targetZoneWidthPercent: number;
  speedMs: number;
  mashTargetTaps?: number; // for tug of war
  label: string;
}

// 3. Floating Target (Pop Bubbles, Balloon Burst, Moving Target, Final Target, Avoid Bomb, Spot Crack)
export interface FloatingItem {
  id: string;
  icon: string;
  label?: string;
  isTarget: boolean;
  xPercent: number; // 10 to 80
  yPercent: number; // 15 to 75
  sizePx: number;
}

export interface FloatingTargetPayload {
  subType: string;
  items: FloatingItem[];
  requiredPops: number;
  targetDescription: string;
  penaltyOnWrong: boolean;
}

// 4. Choice Hazard (Which Door?, Trap Door, Safe Tile, Floor Is Lava, Portal Match, Teleport Choice, Key & Lock, Escape Box, Shadow Match, Color Pour, Magnet Match)
export interface ChoiceOption {
  id: string;
  title: string;
  icon: string;
  subLabel?: string;
  isCorrect: boolean;
  colorHex?: string;
}

export interface ChoiceHazardPayload {
  subType: string;
  question: string;
  options: ChoiceOption[];
  clue?: string;
}

// 5. Wire Switch (Bomb Defuse, Wire Connect, Light Switch, Train Switch, Traffic Control, Pipe Connect, Gear Match, Shape Rotation)
export interface WireSwitchItem {
  id: string;
  label: string;
  icon: string;
  isTargetAction: boolean;
  state: 'inactive' | 'active';
  colorHex?: string;
}

export interface WireSwitchPayload {
  subType: string;
  prompt: string;
  items: WireSwitchItem[];
}

// 6. Code Puzzle (Unlock Code, Code Sequence, Disappearing Path, Mirror Match, Rapid Sort, Object Swap, Moving Puzzle)
export interface CodePuzzlePayload {
  subType: string;
  displayCode?: string;
  flashMs: number;
  sequenceSteps?: string[];
  options: { id: string; label: string; isCorrect: boolean }[];
}

// 7. Hold & Release Timing (Slingshot Pull, Breath Hold, Turbo Boost, Balloon Inflate, Sniper Breath)
export interface HoldReleasePayload {
  subType: string;
  centerIcon: string;
  actionLabel: string;
  targetStartPercent: number;
  targetWidthPercent: number;
  fillDurationMs: number;
  hint: string;
}

// 8. Dial Rotate Alignment (Compass North, Safe Dial Cracker, Satellite Dish, Clock Hands, Laser Mirror)
export interface DialRotatePayload {
  subType: string;
  centerIcon: string;
  stepsCount: 4 | 8;
  initialStep: number;
  targetStep: number;
  stepLabels: string[];
  targetLabel: string;
  hint: string;
}

// 9. Pattern Grid Multi-Tap (Lights Out, Star Collector, Row Cleaner, Corner Lock, Symmetry Mirror)
export interface PatternGridCell {
  index: number;
  icon: string;
  isTarget: boolean;
  isLit?: boolean;
}

export interface PatternGridPayload {
  subType: string;
  cells: PatternGridCell[];
  previewIndices?: number[];
  hint: string;
}

// 10. Slider Match Tuner (Radio Frequency, Reactor Temp, Volume Mixer, Zoom Focus, Water Level)
export interface SliderMatchPayload {
  subType: string;
  centerIcon: string;
  unit: string;
  minVal: number;
  maxVal: number;
  initialVal: number;
  targetMin: number;
  targetMax: number;
  targetLabel: string;
  isFocusMode?: boolean;
  confirmLabel: string;
  hint: string;
}

// 11. Word Reflex (Antonym Clash, Rhyming Spark, First Letter Snap, Missing Letter, Category Outlier)
export interface WordReflexOption {
  id: string;
  label: string;
  icon?: string;
  isCorrect: boolean;
}

export interface WordReflexPayload {
  subType: string;
  badge: string;
  prompt: string;
  promptSub?: string;
  options: WordReflexOption[];
  explanation: string;
}

// 12. Dual Reflex Comparison (Heavy Scale, Dot Crowd, Math Duel, Speed Clash, Twin Check)
export interface DualSideData {
  label: string;
  icon?: string;
  dots?: string[];
  subLabel?: string;
}

export interface DualReflexPayload {
  subType: string;
  mode: 'pick_side' | 'same_diff';
  left: DualSideData;
  right: DualSideData;
  correctAnswer: 'LEFT' | 'RIGHT' | 'SAME' | 'DIFFERENT';
  explanation: string;
  hint: string;
}

// 13. Green Circle Reflex (Wait for neon ring target to turn green, then tap fast)
export interface GreenCirclePayload {
  delayMs: number;
  promptLabel: string;
}

export type ChallengePayload = 
  | { type: 'color_tap'; data: ColorTapPayload }
  | { type: 'dont_touch'; data: DontTouchPayload }
  | { type: 'find_odd'; data: FindOddPayload }
  | { type: 'memory_position'; data: MemoryPositionPayload }
  | { type: 'stop_target'; data: StopTargetPayload }
  | { type: 'swipe_direction'; data: SwipeDirectionPayload }
  | { type: 'quick_math'; data: QuickMathPayload }
  | { type: 'tap_count'; data: TapCountPayload }
  | { type: 'rock_paper_scissors'; data: RPSPayload }
  | { type: 'shape_match'; data: ShapeMatchPayload }
  | { type: 'order_sequence'; data: OrderSequencePayload }
  | { type: 'lane_action'; data: LaneActionPayload }
  | { type: 'tension_meter'; data: TensionMeterPayload }
  | { type: 'floating_target'; data: FloatingTargetPayload }
  | { type: 'choice_hazard'; data: ChoiceHazardPayload }
  | { type: 'wire_switch'; data: WireSwitchPayload }
  | { type: 'code_puzzle'; data: CodePuzzlePayload }
  | { type: 'hold_release'; data: HoldReleasePayload }
  | { type: 'dial_rotate'; data: DialRotatePayload }
  | { type: 'pattern_grid'; data: PatternGridPayload }
  | { type: 'slider_match'; data: SliderMatchPayload }
  | { type: 'word_reflex'; data: WordReflexPayload }
  | { type: 'dual_reflex'; data: DualReflexPayload }
  | { type: 'green_circle'; data: GreenCirclePayload };

export interface Challenge extends BaseChallenge {
  payload: ChallengePayload;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  modeId: ChallengeModeId;
  difficulty: DifficultyLevel;
  maxCombo: number;
  accuracyPct: number;
  avgTimeSec: string;
  dateKey: string;
  createdAt: number;
}

export interface UserStats {
  bestScore: number;
  gamesPlayed: number;
  totalScore: number;
  bestCombo: number;
  coins: number;
  totalCorrect: number;
  totalAttempts: number;
  totalReactionMs: number;
  modeBestScores: Record<string, number>;
  lastDailyCompletedDate: string | null;
  dailyStreak: number;
  unlockedAchievements: string[];
  challengesCompleted: Record<string, number>;
  playerName: string;
  leaderboard: LeaderboardEntry[];
}

export type ColorMode = 'light' | 'dark';

export type ThemeId = 'crimson' | 'amber' | 'indigo' | 'emerald' | 'mono';

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  volume: number;
  quickCountdown: boolean;
  colorMode: ColorMode;
  theme: ThemeId;
  difficulty: DifficultyLevel;
}
