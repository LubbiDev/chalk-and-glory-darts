import { sanitiseProgress } from './finish-progress.mjs?v=183';
import { entryChoice } from './entry.mjs?v=183';
import { readTour,tourCalls } from './season.mjs?v=183';
import { cabinet } from './trophies.mjs?v=183';
import { readSayings } from './lingo.mjs?v=183';
import { readLedger } from './circuit.mjs?v=183';
import { physicalStats } from './physical.mjs?v=183';
import { readHold,readStance } from './hold.mjs?v=183';
import { readChecks } from './transfer.mjs?v=183';
import { readPracticeBook } from './practice-book.mjs?v=183';
import { notebook } from './academy.mjs?v=183';
import { FORM } from '../bots.mjs?v=183';
import { DEFAULT_ADAPTIVE_STAGE, updateAdaptiveStage, DEFAULT_ADAPTIVE_AIM, updateAdaptiveAim, updateDailyStreak, MATCH_CIRCUIT_UNLOCKS, advanceLeitnerBox, FDI_SCORES, GOLDEN_44_STAMPS, G44_STAMP_BY_ID, getLevel6StampProgress, STAGE_STAMPS, ALL_STAMP_BY_ID, getStageStampProgress } from '../engine.mjs?v=183';
import { createJournal, decodeProfile, encodeProfile } from './locker.mjs?v=183';
import { LEVEL_FLOW_ORDER, CAREER_CHALKER_SHIFTS, CAREER_CHALKER_IDS, PRACTICE_PIPS_NEEDED, PUB_RANKS, DIFFICULTY_PROFILES, EXTRA_CHALLENGES, STAGES } from './config.mjs?v=183';

const _masteryHooks = { onReset: null };
export function bindMasteryHooks(hooks = {}) {
  Object.assign(_masteryHooks, hooks);
}

export function getPubPaceGrade(avgMs) {
  if (!Number.isFinite(avgMs) || avgMs <= 0) return null;
  if (avgMs <= 1850) return { id: 'pro', grade: 'PRO OCHE PACE', short: 'Pro Oche', icon: '⚡', color: '#ffe394' };
  if (avgMs <= 2900) return { id: 'league', grade: 'PUB LEAGUE PACE', short: 'Pub League', icon: '✦', color: '#a5f0be' };
  if (avgMs <= 4500) return { id: 'regular', grade: 'LOCAL REGULAR', short: 'Local Regular', icon: '🎯', color: '#f3d28b' };
  return { id: 'building', grade: 'BUILDING RHYTHM', short: 'Building', icon: '🧱', color: '#d7c9ae' };
}

function createDefaultDaily() {
  return {
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    history: {},
  };
}

function createDefaultRecords() {
  return {
    bestVisit: 0,
    count180: 0,
    tonPlusVisits: 0,
    fastestMs: 99999,
    conqueredStumpers: 0,
    legsWon501: 0,
    legsWon301: 0,
    legsWon301DI: 0,
    bestLegDarts: 999,
    rivalStats: {},
    challengeBests: {
      bobs27: 0, catch40: 0, climb121: 0,
      chalker: { shiftsWon: 0, bestAcc: 0, bestAvgMs: 0, pintsEarned: 0, bootedCount: 0, totalLegs: 0 },
      g44Exam: { attempts: 0, bestPct: 0, bestProPct: 0, bestFull44: 0, perfect44Count: 0, bestAvgMs: 0 },
    },
  };
}

function createDefaultRivalStat() {
  return {
    wins: 0,
    losses: 0,
    bestLegDarts: 999,
    cleared301: false,
    cleared301DI: false,
    cleared501: false,
  };
}

// The replay readers can salvage an intact prefix for analysis. A player
// save must keep every result and every supplied year in both editions.
// Older saves may lack history, optional leg stats or newer draw flags.
function intactTour(raw,t){
  if(raw==null)return true;
  if(!t||!Array.isArray(raw.log)||raw.log.length!==t.log.length)return false;
  if(raw.history===undefined)return true;
  return Array.isArray(raw.history)&&raw.history.length===t.history.length&&
    t.history.every((row,i)=>row.year>0&&row.year<(i?t.history[i-1].year:t.year));
}

// A settings change should never have to simulate a whole season again.
function guardTourWrites(){
  let verified;
  return data=>{
    const slots=[data.tour,data.secondTour];
    const stamp=JSON.stringify(slots);
    if(stamp===verified)return true;
    if(!slots.every(t=>t==null||intactTour(t,readTour(t))))return false;
    verified=stamp;
    return true;
  };
}

export class MasteryEngine {
  constructor() {
    this.journal = createJournal(guardTourWrites());
    this.data = this.load();
    this.turn = 0;
    this.recentRt = [];
  }
  load() {
    return this.journal.load(parsed => this.migrate(parsed)) || this.migrate(null);
  }
  migrate(parsed) {
    const base = {
      items: {}, streak: 0, bestStreak: 0, totalCorrect: 0, totalAttempts: 0,
      xp: 0, difficulty: 'adaptive', welcomed: false, promotedStages: {}, migratedL10: true,
      levelPips: {}, levelStars: {}, level6Stamps: {}, stageStamps: {}, seenL2TrebleSlate: false, seenL1HalvingIntro: false, seenIntros: {}, seenLessons: {}, seenMenuTour: false, adaptive: {},
      adaptiveAim: { ...DEFAULT_ADAPTIVE_AIM }, aimMode: 'oche', migratedOcheAim: true,
      autoCall: true, hintMode:'auto', dartSet: 'pub_brass', matchFinishThrow: false, venueMood: 'auto',
      leftHanded: false, grip:'two', hold:readHold(), ocheSide:0, stance:readStance(),
      metKev: false, metBev: false, bevFinishingIntroDone: false,
      careerMode: 'progressive', placementDone: false, placedStage: null, placedLevels: {}, unlockedMaxIdx: 0,
      routingMode: 'shortcuts', proSkillTier: 'county',
      seen3BeatClinic: false, seenOcheClinic: false, seenDesirableDiffTip: false, seenLandscapeTip: false,
      firstPintLastDate: null, firstPintCompletedCount: 0,
      exhibition:{}, ledger:readLedger(), tour:null, secondTour:null, cabinet:cabinet(), sayings:readSayings(), readExtras:false, quietBar:false, tourCalls:tourCalls(), commentary:'stadium', delivery:'classic', entryStyle:'natural', flick:false, notebook:notebook(), practiceBook:readPracticeBook(), finishProgress:sanitiseProgress(), checks:readChecks(), physical:physicalStats(), rivalForm:'league', sight:true, stillCamera:false,
      lastOrders: { played: 0, wins: 0 },
      records: createDefaultRecords(),
      daily: createDefaultDaily(),
    };
    if (parsed) {
        if (['items','records','adaptive','levelStars','levelPips'].some(k=>parsed[k]!=null &&
          (typeof parsed[k]!=='object'||Array.isArray(parsed[k])))) return null;
        // Only the old ladder used Level 7 for 501. Some ten-level saves
        // omitted the flag during the first session or after a reset.
        const levelStars = { ...parsed.levelStars };
        const tenLevels = parsed.migratedL10 || parsed.stageStamps || parsed.level6Stamps ||
          parsed.practiceBook || parsed.placedLevels || parsed.migratedProgressiveV1 ||
          levelStars.LEVEL_8 != null || levelStars.LEVEL_9 != null;
        if (!tenLevels && levelStars.LEVEL_7) {
          levelStars.LEVEL_9 = levelStars.LEVEL_7;
          delete levelStars.LEVEL_7;
        }
        const parsedRec = parsed.records || {};
        const { played, wins } = parsed.lastOrders || {};
        const validOrders = Number.isSafeInteger(played) && Number.isSafeInteger(wins) && wins >= 0 && wins <= played;
        const merged = {
          ...base, ...parsed, levelStars,
          items: { ...parsed.items },
          notebook:notebook(parsed.notebook),
          practiceBook:readPracticeBook(parsed.practiceBook),
          finishProgress:sanitiseProgress(parsed.finishProgress),
          checks:readChecks(parsed.checks),
          physical:physicalStats(parsed.physical),
          ledger:readLedger(parsed.ledger), tour:readTour(parsed.tour), secondTour:readTour(parsed.secondTour), cabinet:cabinet(parsed.cabinet,parsed), sayings:readSayings(parsed.sayings), readExtras:parsed.readExtras===true, quietBar:parsed.quietBar===true,
          rivalForm:Object.hasOwn(FORM,parsed.rivalForm)?parsed.rivalForm:'league',
          sight:parsed.sight!==false,
          hintMode:['auto','always','blind'].includes(parsed.hintMode)?parsed.hintMode:'auto',
          stillCamera:parsed.stillCamera===true,
          exhibition: parsed.exhibition && typeof parsed.exhibition==='object' ? parsed.exhibition : {},
          flick: parsed.flick === true,
          tourCalls:tourCalls(parsed.tourCalls),
          commentary:['stadium','all','captions','off'].includes(parsed.commentary)?parsed.commentary:'stadium',
          entryStyle:entryChoice(parsed.entryStyle),
          delivery: ['float','classic','drive'].includes(parsed.delivery) ? parsed.delivery : 'classic',
          lastOrders: validOrders ? { played, wins } : base.lastOrders,
          migratedL10: true,
          matchFinishThrow: parsed.matchFinishThrow !== undefined ? !!parsed.matchFinishThrow : false,
          careerMode: parsed.careerMode === 'free_roam' ? 'free_roam' : 'progressive',
          routingMode: parsed.routingMode === 'pro_ev' ? 'pro_ev' : 'shortcuts',
          proSkillTier: ['pub', 'county', 'pro'].includes(parsed.proSkillTier) ? parsed.proSkillTier : 'county',
          leftHanded: !!parsed.leftHanded, hold:readHold(parsed.hold),
          ocheSide: parsed.ocheSide===1||parsed.ocheSide===-1?parsed.ocheSide:0,
          stance: readStance(parsed.stance),
          grip:['off','one','two','three','four','five'].includes(parsed.grip)?parsed.grip:'two',
          seen3BeatClinic: !!parsed.seen3BeatClinic,
          seenOcheClinic: !!parsed.seenOcheClinic,
          seenDesirableDiffTip: !!parsed.seenDesirableDiffTip,
          seenLandscapeTip: !!parsed.seenLandscapeTip,
          firstPintLastDate: parsed.firstPintLastDate || null,
          firstPintCompletedCount: Number(parsed.firstPintCompletedCount) || 0,
          placedLevels: { ...(parsed.placedLevels || {}) },
          level6Stamps: { ...(parsed.level6Stamps || {}) },
          stageStamps: { ...(parsed.stageStamps || {}) },
          seenL2TrebleSlate: !!parsed.seenL2TrebleSlate,
          seenL1HalvingIntro: !!parsed.seenL1HalvingIntro,
          seenIntros: { ...base.seenIntros, ...(parsed.seenIntros || {}) },
          seenLessons: { ...base.seenLessons, ...(parsed.seenLessons || {}) },
          adaptive: { ...base.adaptive, ...(parsed.adaptive || {}) },
          adaptiveAim: { ...DEFAULT_ADAPTIVE_AIM, ...(parsed.adaptiveAim || {}) },
          migratedOcheAim: true,
          aimMode: (!parsed.migratedOcheAim && (!parsed.aimMode || parsed.aimMode === '2beat'))
            ? 'oche'
            : (parsed.aimMode || 'oche'),
          records: {
            ...base.records,
            ...parsedRec,
            rivalStats: { ...(parsedRec.rivalStats || {}) },
            challengeBests: {
              ...base.records.challengeBests,
              ...(parsedRec.challengeBests || {}),
              chalker: {
                ...base.records.challengeBests.chalker,
                ...((parsedRec.challengeBests && typeof parsedRec.challengeBests.chalker === 'object') ? parsedRec.challengeBests.chalker : {}),
              },
              g44Exam: {
                ...base.records.challengeBests.g44Exam,
                ...((parsedRec.challengeBests && typeof parsedRec.challengeBests.g44Exam === 'object') ? parsedRec.challengeBests.g44Exam : {}),
              },
            },
          },
          daily: {
            ...createDefaultDaily(),
            ...(parsed.daily || {}),
            history: { ...((parsed.daily && parsed.daily.history) || {}) },
          },
        };
        if(!intactTour(parsed.tour,merged.tour)||!intactTour(parsed.secondTour,merged.secondTour))return null;
        // A perfect exam proves one unaided answer for each of the 44.
        // Older per-item times can be for a follow-up sum or third dart.
        // Keep those records, but only time verified two-dart checkouts here.
        const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
        const exams = merged.records.challengeBests.g44Exam;
        const fullMarks = exams.bestFull44 === 44
          ? Math.min(count(exams.attempts), count(exams.perfect44Count)) : 0;
        for (const [id, s] of Object.entries(merged.items)) {
          if (!/^G44_\d+$/.test(id) || !s || typeof s !== 'object') continue;
          const legacy = !Object.hasOwn(s, 'coldOk');
          const coldOk = Math.min(count(s.ok), legacy ? fullMarks : count(s.coldOk));
          const coldBestMs = !legacy && coldOk && count(s.coldBestMs) || 99999;
          merged.items[id] = { ...s, coldOk, coldBestMs };
        }
        const hasActivity = (ids) => ids.some(id =>
          (merged.levelPips && merged.levelPips[id] > 0) ||
          (merged.levelStars && merged.levelStars[id] > 0) ||
          (merged.seenLessons && merged.seenLessons[id])
        );
        if (!merged.metKev && hasActivity(['LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'])) {
          merged.metKev = true;
        }
        if (!merged.metBev && hasActivity(['LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'])) {
          merged.metBev = true;
        }
        // Fair legacy save migration: never lock returning players out of levels they already reached!
        if (!parsed.migratedProgressiveV1) {
          let maxIdx = Number.isFinite(merged.unlockedMaxIdx) ? merged.unlockedMaxIdx : 0;
          LEVEL_FLOW_ORDER.forEach((id, i) => {
            const st = (merged.levelStars && merged.levelStars[id]) || 0;
            const pp = (merged.levelPips && merged.levelPips[id]) || 0;
            const sn = merged.seenLessons && merged.seenLessons[id];
            if (st >= 1) maxIdx = Math.max(maxIdx, Math.min(LEVEL_FLOW_ORDER.length - 1, i + 1));
            else if (pp > 0 || sn) maxIdx = Math.max(maxIdx, i);
          });
          if (merged.lastStage && LEVEL_FLOW_ORDER.includes(merged.lastStage)) {
            maxIdx = Math.max(maxIdx, LEVEL_FLOW_ORDER.indexOf(merged.lastStage));
          }
          merged.unlockedMaxIdx = maxIdx;
          merged.migratedProgressiveV1 = true;
        }
        return merged;
    }
    return base;
  }
  save() {
    return this.journal.save(this.data);
  }
  exportRecord() {
    const file = encodeProfile(this.data);
    this.preview(file);
    return file;
  }
  preview(raw) {
    const {saved,player} = decodeProfile(raw);
    const clean = this.migrate(player);
    if (!clean) {
      throw new Error('Part of the World Tour record is unreadable. Try a different save.');
    }
    return {saved, player:clean};
  }
  restore(raw) {
    const {player} = this.preview(raw);
    if(!this.journal.save(player,this.data))return false;
    this.data=player;
    this.recentRt=[];
    this.turn=0;
    return true;
  }
  reset({requireBackup=false}={}) {
    const before = this.data;
    const diff = this.data.difficulty || 'adaptive';
    this.data = {
      items: {}, streak: 0, bestStreak: 0, totalCorrect: 0, totalAttempts: 0,
      xp: 0, difficulty: diff, welcomed: false, promotedStages: {}, migratedL10: true,
      levelPips: {}, levelStars: {}, level6Stamps: {}, stageStamps: {}, seenL2TrebleSlate: false, seenL1HalvingIntro: false, seenIntros: {}, seenLessons: {}, seenMenuTour: false, adaptive: {},
      adaptiveAim: { ...DEFAULT_ADAPTIVE_AIM }, aimMode: this.data.aimMode || '2beat',
      leftHanded: !!this.data.leftHanded, grip:this.data.grip||'two', hold:readHold(this.data.hold), ocheSide:this.data.ocheSide||0,
      stance:readStance(this.data.stance),
      autoCall: this.data.autoCall !== false, hintMode:this.data.hintMode||'auto', dartSet: 'pub_brass', matchFinishThrow: false,
      metKev: false, metBev: false, bevFinishingIntroDone: false,
      careerMode: 'progressive', placementDone: false, placedStage: null, placedLevels: {}, unlockedMaxIdx: 0, migratedProgressiveV1: true,
      seen3BeatClinic: false, seenDesirableDiffTip: false,
      firstPintLastDate: null, firstPintCompletedCount: 0,
      exhibition:{}, ledger:readLedger(), tour:null, secondTour:null, cabinet:cabinet(), sayings:readSayings(), readExtras:false, quietBar:false, tourCalls:tourCalls(), commentary:'stadium', delivery:'classic', entryStyle:'natural', flick:false, notebook:notebook(), practiceBook:readPracticeBook(), finishProgress:sanitiseProgress(), checks:readChecks(), physical:physicalStats(), rivalForm:'league', sight:true, stillCamera:false,
      lastOrders: { played: 0, wins: 0 },
      records: createDefaultRecords(),
      daily: createDefaultDaily(),
    };
    if (!this.journal.save(this.data,before) && requireBackup) {
      this.data=before;
      return false;
    }
    this.recentRt = [];
    if (_masteryHooks.onReset) _masteryHooks.onReset();
    return true;
  }
  ensureRecords() {
    const base = createDefaultRecords();
    const cur = this.data.records || {};
    const curCb = cur.challengeBests || {};
    this.data.records = {
      ...base,
      ...cur,
      rivalStats: cur.rivalStats && typeof cur.rivalStats === 'object' ? cur.rivalStats : {},
      challengeBests: {
        ...base.challengeBests,
        ...curCb,
        chalker: {
          ...base.challengeBests.chalker,
          ...(curCb.chalker && typeof curCb.chalker === 'object' ? curCb.chalker : {}),
        },
        g44Exam: {
          ...base.challengeBests.g44Exam,
          ...(curCb.g44Exam && typeof curCb.g44Exam === 'object' ? curCb.g44Exam : {}),
        },
      },
    };
    return this.data.records;
  }
  totalStars() {
    const lvlStars = LEVEL_FLOW_ORDER.reduce((sum, id) => sum + this.getStars(id), 0);
    const chkStars = CAREER_CHALKER_IDS.reduce((sum, id) => sum + this.getStars(id), 0);
    return lvlStars + chkStars;
  }
  maxCareerStars() {
    return (LEVEL_FLOW_ORDER.length + CAREER_CHALKER_IDS.length) * 3;
  }
  getAdaptive(stageId) {
    this.data.adaptive = this.data.adaptive || {};
    return { ...DEFAULT_ADAPTIVE_STAGE, ...(this.data.adaptive[stageId] || {}) };
  }
  updateAdaptive(stageId, payload) {
    if (!stageId) return null;
    this.data.adaptive = this.data.adaptive || {};
    const next = updateAdaptiveStage(this.data.adaptive[stageId], payload);
    this.data.adaptive[stageId] = next;
    this.save();
    return next;
  }
  getAdaptiveAim() {
    return { ...DEFAULT_ADAPTIVE_AIM, ...(this.data.adaptiveAim || {}) };
  }
  recordAdaptiveThrow(payload) {
    const next = updateAdaptiveAim(this.data.adaptiveAim, payload);
    this.data.adaptiveAim = next;
    this.save();
    return next;
  }
  flowMultiplier() {
    const s = this.data.streak || 0;
    return s >= 8 ? 4 : s >= 5 ? 3 : s >= 3 ? 2 : 1;
  }
  recordVisitScore(visitTotal) {
    const r = this.ensureRecords();
    const isNewBest = visitTotal > (r.bestVisit || 0);
    if (isNewBest) r.bestVisit = visitTotal;
    if (visitTotal === 180) r.count180 = (r.count180 || 0) + 1;
    if (visitTotal >= 100) r.tonPlusVisits = (r.tonPlusVisits || 0) + 1;
    this.save();
    return isNewBest && visitTotal >= 60;
  }
  record501Win(dartsUsed) {
    const r = this.ensureRecords();
    r.legsWon501 = (r.legsWon501 || 0) + 1;
    if (Number.isFinite(dartsUsed) && dartsUsed > 0 && dartsUsed < (r.bestLegDarts || 999)) {
      r.bestLegDarts = dartsUsed;
    }
    this.save();
  }
  recordMatchResult(botId, playerWon, dartsUsed, format = '501') {
    const r = this.ensureRecords();
    const key = botId || 'big_dave';
    const rs = { ...createDefaultRivalStat(), ...(r.rivalStats[key] || {}) };
    const fmt = String(format || '501').toLowerCase();
    if (playerWon) {
      rs.wins += 1;
      if (Number.isFinite(dartsUsed) && dartsUsed > 0 && dartsUsed < (rs.bestLegDarts || 999)) {
        rs.bestLegDarts = dartsUsed;
      }
      if (fmt === '301') {
        rs.cleared301 = true;
        r.legsWon301 = (r.legsWon301 || 0) + 1;
      } else if (fmt === '301di' || fmt === '301_di' || fmt === '301-di') {
        rs.cleared301DI = true;
        r.legsWon301DI = (r.legsWon301DI || 0) + 1;
      } else {
        rs.cleared501 = true;
        r.legsWon501 = (r.legsWon501 || 0) + 1;
        if (Number.isFinite(dartsUsed) && dartsUsed > 0 && dartsUsed < (r.bestLegDarts || 999)) {
          r.bestLegDarts = dartsUsed;
        }
      }
    } else {
      rs.losses += 1;
    }
    r.rivalStats[key] = rs;
    this.save();
    return { ...rs };
  }
  getRivalStats(botId) {
    const r = this.ensureRecords();
    return { ...createDefaultRivalStat(), ...(r.rivalStats[botId] || {}) };
  }
  hasBeatenRival(botId) {
    if (!botId) return false;
    return this.getRivalStats(botId).wins > 0;
  }
  isDartSetUnlocked(spec) {
    if (!spec) return false;
    if (spec.unlockRivalId) return this.hasBeatenRival(spec.unlockRivalId);
    return this.totalStars() >= (spec.starsNeeded || 0);
  }
  isChallengeUnlocked(challengeId) {
    if (challengeId === 'pro_ev') return this.isProAnalyticsUnlocked();
    const spec = EXTRA_CHALLENGES.find(c => c.id === challengeId);
    if (!spec) return false;
    if (this.isFreeRoam()) return true;
    return this.getStars(spec.unlockStage) >= (spec.unlockStars || 1) ||
      ((spec.unlockStars || 1) === 1 && this.isStagePlaced(spec.unlockStage));
  }
  getChallengeBest(challengeId) {
    const r = this.ensureRecords();
    // The three decks have different maximum scores. Preserve old
    // untiered scores in storage without assigning them to an unknown tier.
    if (challengeId==='pro_ev') challengeId+='_'+this.getProSkillTier();
    return r.challengeBests[challengeId] || 0;
  }
  recordChallengeBest(challengeId, score) {
    const r = this.ensureRecords();
    if (challengeId==='pro_ev') challengeId+='_'+this.getProSkillTier();
    const prev = r.challengeBests[challengeId] || 0;
    const num = Number(score) || 0;
    const isNewBest = num > prev;
    if (isNewBest) {
      r.challengeBests[challengeId] = num;
      this.save();
    }
    return { best: r.challengeBests[challengeId] || 0, prev, isNewBest };
  }
  getChalkerStats() {
    const r = this.ensureRecords();
    const cur = (r.challengeBests && typeof r.challengeBests.chalker === 'object' && r.challengeBests.chalker) || {};
    return {
      shiftsWon: cur.shiftsWon || 0,
      bestAcc: cur.bestAcc || 0,
      bestAvgMs: cur.bestAvgMs || 0,
      pintsEarned: cur.pintsEarned || 0,
      bootedCount: cur.bootedCount || 0,
      totalLegs: cur.totalLegs || 0,
    };
  }
  recordChalkerShift({ accuracyPct = 0, avgMs = 0, booted = false, pintEarned = false, legsMarked = 0 } = {}) {
    const cur = this.getChalkerStats();
    if (booted) {
      cur.bootedCount += 1;
    } else {
      cur.shiftsWon += 1;
      cur.totalLegs += Math.max(1, legsMarked || 1);
      if (accuracyPct > cur.bestAcc) cur.bestAcc = Math.round(accuracyPct);
      if (avgMs > 0 && (cur.bestAvgMs === 0 || avgMs < cur.bestAvgMs)) cur.bestAvgMs = Math.round(avgMs);
      if (pintEarned) cur.pintsEarned += 1;
    }
    const r = this.ensureRecords();
    r.challengeBests.chalker = { ...cur };
    this.save();
    return { ...cur };
  }
  getG44ExamStats() {
    const r = this.ensureRecords();
    const cur = (r.challengeBests && typeof r.challengeBests.g44Exam === 'object' && r.challengeBests.g44Exam) || {};
    return {
      attempts: cur.attempts || 0,
      bestPct: cur.bestPct || 0,
      bestProPct: cur.bestProPct || 0,
      bestFull44: cur.bestFull44 || 0,
      perfect44Count: cur.perfect44Count || 0,
      bestAvgMs: cur.bestAvgMs || 0,
    };
  }
  recordG44Exam({ total = 0, okCount = 0, pct = 0, proPct = 0, avgMs = 0, perfect44 = false } = {}) {
    const cur = this.getG44ExamStats();
    cur.attempts += 1;
    if (pct > cur.bestPct) cur.bestPct = Math.round(pct);
    if (proPct > cur.bestProPct) cur.bestProPct = Math.round(proPct);
    if (total === 44 && okCount > cur.bestFull44) cur.bestFull44 = okCount;
    if (perfect44) cur.perfect44Count += 1;
    if (avgMs > 0 && total > 0 && okCount * 100 >= 70 * total && (cur.bestAvgMs === 0 || avgMs < cur.bestAvgMs)) cur.bestAvgMs = Math.round(avgMs);
    const r = this.ensureRecords();
    r.challengeBests.g44Exam = { ...cur };
    this.save();
    return { ...cur };
  }
  getPips(lvlId) { return (this.data.levelPips && this.data.levelPips[lvlId]) || 0; }
  addPip(lvlId) {
    this.data.levelPips = this.data.levelPips || {};
    const next = Math.min(PRACTICE_PIPS_NEEDED, (this.data.levelPips[lvlId] || 0) + 1);
    this.data.levelPips[lvlId] = next;
    this.save();
    return next;
  }
  getStageStampProgress(stageId) {
    if (stageId === 'LEVEL_6') return this.getLevel6StampProgress();
    if (!STAGE_STAMPS[stageId]) return null;
    this.data.stageStamps = this.data.stageStamps || {};
    const raw = (this.data.stageStamps[stageId] && typeof this.data.stageStamps[stageId] === 'object') ? this.data.stageStamps[stageId] : {};
    const legacyCleared = this.getStars(stageId) >= 1 || this.getPips(stageId) >= PRACTICE_PIPS_NEEDED;
    return getStageStampProgress(stageId, raw, { legacyCleared });
  }
  _ensureStageStampRec(stageId, stampId) {
    if (stageId === 'LEVEL_6') return this._ensureL6StampRec(stampId);
    this.data.stageStamps = this.data.stageStamps || {};
    if (!this.data.stageStamps[stageId] || typeof this.data.stageStamps[stageId] !== 'object') {
      this.data.stageStamps[stageId] = {};
    }
    const bag = this.data.stageStamps[stageId];
    if (!bag[stampId] || typeof bag[stampId] !== 'object') {
      bag[stampId] = { reps: 0, coreHit: [], slateDone: false, flashDone: false, stamped: false };
    }
    if (!Array.isArray(bag[stampId].coreHit)) bag[stampId].coreHit = [];
    return bag[stampId];
  }
  // Study points belong to the first completed exercise, including on review.
  _completeStudy(rec, flag, points) {
    if (rec[flag]) return;
    rec[flag] = true;
    this.data.xp = (this.data.xp || 0) + points;
    this.save();
  }
  markStageSlateDone(stageId, stampId) {
    if (stageId === 'LEVEL_2' && stampId === 'l2_trebles') {
      this._completeStudy(this.data, 'seenL2TrebleSlate', 20);
    } else if (STAGE_STAMPS[stageId]?.some(s => s.id === stampId)) {
      this._completeStudy(this._ensureStageStampRec(stageId, stampId), 'slateDone', 20);
    }
    return this.getStageStampProgress(stageId);
  }
  markStageFlashDone(stageId, stampId) {
    if (STAGE_STAMPS[stageId]?.some(s => s.id === stampId && s.hasFlash)) {
      this._completeStudy(this._ensureStageStampRec(stageId, stampId), 'flashDone', 25);
    }
    return this.getStageStampProgress(stageId);
  }
  recordStageStampRep(stageId, stampId, score = null) {
    if (stageId === 'LEVEL_6') return this.recordLevel6StampRep(stampId, score);
    const spec = ALL_STAMP_BY_ID[stampId];
    if (!STAGE_STAMPS[stageId] || !spec) {
      return { justStamped: false, justUnlockedTrial: false, progress: this.getStageStampProgress(stageId) };
    }
    const before = this.getStageStampProgress(stageId);
    const wasStamped = Boolean(before.stamps.find(s => s.id === stampId)?.stamped);
    const wasUnlocked = before.trialUnlocked;
    const rec = this._ensureStageStampRec(stageId, stampId);
    rec.reps = (rec.reps || 0) + 1;
    if (Number.isFinite(score) && !rec.coreHit.includes(score)) rec.coreHit.push(score);
    if (rec.reps >= spec.targetReps) rec.stamped = true;
    const after = this.getStageStampProgress(stageId);
    this.data.levelPips = this.data.levelPips || {};
    this.data.levelPips[stageId] = Math.max(this.data.levelPips[stageId] || 0, after.bridgedPips);
    const justStamped = !wasStamped && Boolean(after.stamps.find(s => s.id === stampId)?.stamped);
    const justUnlockedTrial = !wasUnlocked && after.trialUnlocked;
    if (justStamped) this.data.xp = (this.data.xp || 0) + 35;
    this.save();
    return { justStamped, justUnlockedTrial, progress: after };
  }
  getLevel6StampProgress() {
    this.data.level6Stamps = this.data.level6Stamps || {};
    const legacyCleared = this.getStars('LEVEL_6') >= 1 || this.getPips('LEVEL_6') >= PRACTICE_PIPS_NEEDED;
    return getLevel6StampProgress(this.data.level6Stamps, { legacyCleared });
  }
  _ensureL6StampRec(stampId) {
    this.data.level6Stamps = this.data.level6Stamps || {};
    const cur = this.data.level6Stamps[stampId];
    if (!cur || typeof cur !== 'object') {
      this.data.level6Stamps[stampId] = { reps: 0, coreHit: [], slateDone: false, flashDone: false, stamped: false };
    }
    if (!Array.isArray(this.data.level6Stamps[stampId].coreHit)) {
      this.data.level6Stamps[stampId].coreHit = [];
    }
    return this.data.level6Stamps[stampId];
  }
  markLevel6SlateDone(stampId) {
    return this.markStageSlateDone('LEVEL_6', stampId);
  }
  markLevel6FlashDone(stampId) {
    return this.markStageFlashDone('LEVEL_6', stampId);
  }
  recordLevel6StampRep(stampId, score = null) {
    const spec = G44_STAMP_BY_ID[stampId];
    // The Red 5 includes a mixed rim-rule round. The other stamps have closed pools.
    if (!spec?.scores?.includes(score) && !(stampId === 's5_red5' && FDI_SCORES.includes(score))) {
      return { justStamped: false, justUnlockedTrial: false, progress: this.getLevel6StampProgress() };
    }
    const before = this.getLevel6StampProgress();
    const wasStamped = Boolean(before.stamps.find(s => s.id === stampId)?.stamped);
    const wasUnlocked = before.trialUnlocked;
    const rec = this._ensureL6StampRec(stampId);
    rec.reps = (rec.reps || 0) + 1;
    if (Number.isFinite(score) && spec.coreScores && spec.coreScores.includes(score) && !rec.coreHit.includes(score)) {
      rec.coreHit.push(score);
    }
    const allCoreDone = !spec.requireAllCore || spec.coreScores.every(sc => rec.coreHit.includes(sc));
    if (rec.reps >= spec.targetReps && allCoreDone) {
      rec.stamped = true;
    }
    const after = this.getLevel6StampProgress();
    // Sync bridged pips for legacy/placement indicators without ever shrinking existing pips
    this.data.levelPips = this.data.levelPips || {};
    this.data.levelPips.LEVEL_6 = Math.max(this.data.levelPips.LEVEL_6 || 0, after.bridgedPips);
    const justStamped = !wasStamped && Boolean(after.stamps.find(s => s.id === stampId)?.stamped);
    const justUnlockedTrial = !wasUnlocked && after.trialUnlocked;
    if (justStamped) this.data.xp = (this.data.xp || 0) + 40;
    this.save();
    return { justStamped, justUnlockedTrial, progress: after };
  }
  unlockLevel6ViaTestOut() {
    this.data.level6Stamps = this.data.level6Stamps || {};
    // A pass earns the stamps. Keep actual practice and optional study
    // history so an unplayed exercise still pays its first completion.
    for (const spec of GOLDEN_44_STAMPS) this._ensureL6StampRec(spec.id).stamped = true;
    this.data.levelPips = this.data.levelPips || {};
    this.data.levelPips.LEVEL_6 = Math.max(this.getPips('LEVEL_6'), PRACTICE_PIPS_NEEDED);
    this.save();
    return this.getLevel6StampProgress();
  }
  getStars(lvlId) { return (this.data.levelStars && this.data.levelStars[lvlId]) || 0; }
  awardStars(lvlId, stars) {
    this.data.levelStars = this.data.levelStars || {};
    this.data.levelStars[lvlId] = Math.max(this.data.levelStars[lvlId] || 0, stars);
    if (stars >= 1) {
      if (lvlId === 'CHALKER_301') {
        // Clearing Chalker Shift I (301) unlocks Chapter 3 (Level 5 · Below-60 Setups)!
        this.data.unlockedMaxIdx = Math.max(this.data.unlockedMaxIdx || 0, LEVEL_FLOW_ORDER.indexOf('LEVEL_5'));
      } else if (lvlId === 'CHALKER_501') {
        this.data.unlockedMaxIdx = Math.max(this.data.unlockedMaxIdx || 0, LEVEL_FLOW_ORDER.indexOf('LEVEL_9'));
      } else if (lvlId === 'LEVEL_4') {
        // Level 4 unlocks Chalker Shift I (301) + Match Night 301! (Level 5 opens once Chalker Shift I is cleared or tested out.)
        this.data.unlockedMaxIdx = Math.max(this.data.unlockedMaxIdx || 0, LEVEL_FLOW_ORDER.indexOf('LEVEL_4'));
      } else {
        // Clearing a level's Pub Trial automatically unlocks the next Career level!
        const idx = LEVEL_FLOW_ORDER.indexOf(lvlId);
        if (idx >= 0) {
          const nextIdx = Math.min(LEVEL_FLOW_ORDER.length - 1, idx + 1);
          this.data.unlockedMaxIdx = Math.max(this.data.unlockedMaxIdx || 0, nextIdx);
        }
      }
      // A real trial replaces a placement marker, even on a one-star pass.
      if (this.data.placedLevels && this.data.placedLevels[lvlId]) {
        delete this.data.placedLevels[lvlId];
      }
    }
    this.save();
  }
  isFreeRoam() {
    return this.data.careerMode === 'free_roam';
  }
  setCareerMode(mode) {
    this.data.careerMode = mode === 'free_roam' ? 'free_roam' : 'progressive';
    this.save();
    return this.data.careerMode;
  }
  isProAnalyticsUnlocked() {
    if (this.isFreeRoam()) return true;
    return this.getStars('LEVEL_8') >= 1 || this.totalStars() >= 15;
  }
  getRoutingMode() {
    if (this.data.routingMode === 'pro_ev' && this.isProAnalyticsUnlocked()) return 'pro_ev';
    return 'shortcuts';
  }
  setRoutingMode(mode) {
    this.data.routingMode = mode === 'pro_ev' ? 'pro_ev' : 'shortcuts';
    this.save();
    return this.getRoutingMode();
  }
  getProSkillTier() {
    return ['pub', 'county', 'pro'].includes(this.data.proSkillTier) ? this.data.proSkillTier : 'county';
  }
  setProSkillTier(tier) {
    this.data.proSkillTier = ['pub', 'county', 'pro'].includes(tier) ? tier : 'county';
    this.save();
    return this.data.proSkillTier;
  }
  isStagePlaced(stageId) {
    return Boolean(this.data.placedLevels && this.data.placedLevels[stageId]);
  }
  unlockStage(stageId) {
    const idx = LEVEL_FLOW_ORDER.indexOf(stageId);
    if (idx < 0) return;
    this.data.unlockedMaxIdx = Math.max(this.data.unlockedMaxIdx || 0, idx);
    this.save();
  }
  isChalkerShiftUnlocked(shiftId) {
    const spec = CAREER_CHALKER_SHIFTS[shiftId];
    if (!spec) return true;
    if (this.isFreeRoam()) return true;
    if (this.getStars(shiftId) >= 1) return true;
    const reqIdx = LEVEL_FLOW_ORDER.indexOf(spec.prereqStage);
    if (reqIdx >= 0 && (this.data.unlockedMaxIdx || 0) > reqIdx) return true;
    return this.getStars(spec.prereqStage) >= 1;
  }
  isStageUnlocked(stageId) {
    if (!stageId || stageId === 'CALIBRATION' || stageId === 'LEVEL_0') return true;
    if (this.isFreeRoam()) return true;
    if (CAREER_CHALKER_SHIFTS[stageId]) return this.isChalkerShiftUnlocked(stageId);
    if (stageId === 'LEVEL_9') {
      // Tiered Pub Circuit: Match Night Tier 1 (301 vs Big Dave) unlocks right after clearing Level 4 or Chalker Shift I!
      return this.getStars('LEVEL_4') >= 1 || this.isStagePlaced('LEVEL_4') || this.getStars('CHALKER_301') >= 1 || (this.data.unlockedMaxIdx || 0) >= 9;
    }
    if (stageId === 'LEVEL_5') {
      // Progressive Career: Chalker Shift I (301) is the Chapter 2 capstone right before Level 5 (legacy saves with L5 activity stay unlocked!)
      if (this.getStars('LEVEL_5') >= 1 || this.getStars('CHALKER_301') >= 1) return true;
      return (this.data.unlockedMaxIdx || 0) >= LEVEL_FLOW_ORDER.indexOf('LEVEL_5');
    }
    const idx = LEVEL_FLOW_ORDER.indexOf(stageId);
    if (idx <= 0) return true;
    if (idx <= (this.data.unlockedMaxIdx || 0)) return true;
    if (this.getStars(stageId) >= 1) return true;
    const prevId = LEVEL_FLOW_ORDER[idx - 1];
    return this.getStars(prevId) >= 1;
  }
  getStageLockInfo(stageId) {
    if (this.isStageUnlocked(stageId)) {
      return { locked: false, prereqStageId: null, prereqShort: null, reason: '' };
    }
    if (CAREER_CHALKER_SHIFTS[stageId]) {
      const spec = CAREER_CHALKER_SHIFTS[stageId];
      const st = STAGES.find(s => s.id === spec.prereqStage);
      const prereqShort = st ? st.short : spec.prereqStage;
      return { locked: true, prereqStageId: spec.prereqStage, prereqShort, reason: `Pass ${prereqShort} Trial` };
    }
    if (stageId === 'LEVEL_5') {
      const hasL4 = this.getStars('LEVEL_4') >= 1;
      if (hasL4) {
        return {
          locked: true,
          prereqStageId: 'CHALKER_301',
          prereqShort: CAREER_CHALKER_SHIFTS.CHALKER_301.short,
          reason: 'Complete Chalker Shift I (301)',
        };
      }
    }
    const prereqId = stageId === 'LEVEL_9'
      ? 'LEVEL_4'
      : LEVEL_FLOW_ORDER[Math.max(0, LEVEL_FLOW_ORDER.indexOf(stageId) - 1)];
    const st = STAGES.find(s => s.id === prereqId);
    const prereqShort = st ? st.short : prereqId;
    return {
      locked: true,
      prereqStageId: prereqId,
      prereqShort,
      reason: `Pass ${prereqShort} Trial`,
    };
  }
  isMatchGameUnlocked(gameMode = '301') {
    if (this.isFreeRoam()) return true;
    const spec = MATCH_CIRCUIT_UNLOCKS.games[gameMode];
    if (!spec) return true;
    return this.getStars(spec.unlockStage) >= (spec.unlockStars || 1) ||
      ((spec.unlockStars || 1) === 1 && this.isStagePlaced(spec.unlockStage));
  }
  isRivalUnlocked(rivalId = 'big_dave') {
    if (this.isFreeRoam()) return true;
    const spec = MATCH_CIRCUIT_UNLOCKS.rivals[rivalId];
    if (!spec) return true;
    return this.getStars(spec.unlockStage) >= (spec.unlockStars || 1) ||
      ((spec.unlockStars || 1) === 1 && this.isStagePlaced(spec.unlockStage));
  }
  getHighestUnlockedMatchSetup() {
    const games = ['501', '301di', '301'];
    const rivals = ['pub_shark', 'treble_hunter', 'nervy_nigel', 'steady_eddie', 'big_dave'];
    const gameMode = games.find(g => this.isMatchGameUnlocked(g)) || '301';
    const rivalId = rivals.find(r => this.isRivalUnlocked(r)) || 'big_dave';
    return { gameMode, rivalId };
  }
  applyPlacementResult({ placedStage = 'LEVEL_0', passedStages = [] } = {}) {
    this.data.placementDone = true;
    this.data.placedStage = placedStage;
    this.data.welcomed = true;
    this.data.seenMenuTour = true;
    this.data.placedLevels = this.data.placedLevels || {};
    const idx = LEVEL_FLOW_ORDER.indexOf(placedStage);
    // A placement opens lessons, never marks a trial or a stamp complete.
    // Leave stars and pips from older saves exactly as they were.
    for(const id of passedStages){
      if(LEVEL_FLOW_ORDER.slice(0,idx).includes(id)&&!this.getStars(id))this.data.placedLevels[id]=true;
    }
    if (idx >= 0) {
      this.data.unlockedMaxIdx = Math.max(this.data.unlockedMaxIdx || 0, idx);
      if (idx >= 3) this.data.metKev = true;
      if (idx >= 5) this.data.metBev = true;
    }
    if(LEVEL_FLOW_ORDER.indexOf(this.data.lastStage)<=idx)this.data.lastStage = placedStage;
    this.save();
    return { placedStage, passedStages: [...passedStages], unlockedMaxIdx: this.data.unlockedMaxIdx };
  }
  getRank(xp = this.data.xp || 0) {
    // Placement and free roam open lessons. Only a real clear earns its title.
    const passed = id => !id || (this.getStars(id) > 0 &&
      (!this.isStagePlaced(id) || this.data.promotedStages?.[id]));
    let cur = PUB_RANKS[0], next = PUB_RANKS[1];
    for (const [i, rank] of PUB_RANKS.entries()) {
      if (xp >= rank.xp && passed(rank.stage)) {
        cur = rank;
        next = PUB_RANKS[i + 1] || null;
      }
    }
    return { cur, next, needsPass: !passed(next?.stage) };
  }
  get(id) {
    if (this.data.items[id]) return this.data.items[id];
    const blank = { ok: 0, miss: 0, streak: 0, bestMs: 99999, lastMs: 0, dueTurn: 0, box: 0, nextReviewAt: 0, lastReviewedAt: 0 };
    return /^G44_\d+$/.test(id) ? { ...blank, coldOk: 0, coldBestMs: 99999 } : blank;
  }
  getDueReviewItems(nowMs = Date.now()) {
    const entries = Object.entries(this.data.items || {});
    const due = [];
    for (const [id, st] of entries) {
      if (!st || (st.ok === 0 && st.miss === 0)) continue;
      const isCalendarDue = Number.isFinite(st.nextReviewAt) && st.nextReviewAt > 0 && st.nextReviewAt <= nowMs;
      const isBoxZeroStumper = (st.box || 0) === 0 && (st.miss || 0) > 0;
      const isSlowBed = st.ok > 0 && st.bestMs >= 2900 && st.bestMs < 90000;
      if (isCalendarDue || isBoxZeroStumper || isSlowBed) {
        const overdueDays = isCalendarDue ? Math.max(0, (nowMs - st.nextReviewAt) / 86400000) : 0;
        const weight = (isBoxZeroStumper ? 12 : 0) + (st.miss || 0) * 4 + (isCalendarDue ? 6 + Math.min(10, overdueDays) : 0) + (isSlowBed ? (st.bestMs / 1200) : 0);
        due.push({ id, st, weight, isCalendarDue, isBoxZeroStumper, isSlowBed });
      }
    }
    due.sort((a, b) => b.weight - a.weight);
    return due;
  }
  getDueReviewCount(nowMs = Date.now()) {
    return this.getDueReviewItems(nowMs).length;
  }
  hasCompletedFirstPintToday(dateKey) {
    return Boolean(dateKey && this.data.firstPintLastDate === dateKey);
  }
  recordFirstPintWarmUp(dateKey, { bonusXp = 50 } = {}) {
    const firstToday = Boolean(dateKey && this.data.firstPintLastDate !== dateKey);
    if (firstToday) {
      this.data.firstPintLastDate = dateKey;
      this.data.firstPintCompletedCount = (this.data.firstPintCompletedCount || 0) + 1;
      this.data.xp = (this.data.xp || 0) + bonusXp;
      this.save();
    }
    return { firstToday, xpBonus: firstToday ? bonusXp : 0 };
  }
  // Tier 1 = Guided, Tier 2 = Hint-on-Hesitation, Tier 3 = Match-Speed Rolodex
  tier(id, speedTargetMs = 3000) {
    const s = this.get(id);
    const mult = (DIFFICULTY_PROFILES[this.data.difficulty] || DIFFICULTY_PROFILES.league).masteryMult;
    if (s.streak >= 3 && s.bestMs <= speedTargetMs * mult) return 3;
    if (s.ok >= 1 && s.streak >= 1) return 2;
    return 1;
  }
  // Visual ledger status: 'dim' | 'amber' | 'brass'
  badge(id, speedTargetMs = 2800) {
    const s = this.get(id);
    const mult = (DIFFICULTY_PROFILES[this.data.difficulty] || DIFFICULTY_PROFILES.league).masteryMult;
    if (s.streak >= 2 && s.bestMs <= speedTargetMs * mult) return 'brass';
    if (s.ok >= 1) return 'amber';
    return 'dim';
  }
  record(id, correct, ms, usedHint = false, speedTargetMs = 3000, coldMs = ms) {
    this.turn++;
    const s = this.get(id);
    const prevBadge = this.badge(id, speedTargetMs);
    const prevRank = this.getRank().cur.title;
    const mult = (DIFFICULTY_PROFILES[this.data.difficulty] || DIFFICULTY_PROFILES.league).masteryMult;
    const gateMs = speedTargetMs * mult;
    let xpGain = 0;

    this.data.totalAttempts++;
    let lightning = false;
    let conqueredStumper = false;
    if (correct) {
      this.data.totalCorrect++;
      this.data.streak++;
      if (this.data.streak > this.data.bestStreak) this.data.bestStreak = this.data.streak;
      const firstHit = s.ok === 0;
      s.ok++;
      if (!usedHint && /^G44_\d+$/.test(id) && Number.isFinite(coldMs) && coldMs >= 0) {
        const elapsed = Math.max(1, Math.round(coldMs));
        s.coldBestMs = s.coldOk ? Math.min(s.coldBestMs, elapsed) : elapsed;
        s.coldOk = (s.coldOk || 0) + 1;
      }
      s.lastMs = Math.round(ms);
      if (!usedHint && ms < s.bestMs) s.bestMs = Math.round(ms);
      const rec = this.ensureRecords();
      if (!usedHint && ms > 150 && ms < (rec.fastestMs || 99999)) {
        rec.fastestMs = Math.round(ms);
      }
      xpGain += 10;
      if (firstHit) xpGain += 15;
      if (usedHint || ms > gateMs * 1.2) {
        s.streak = Math.max(1, s.streak);
        s.dueTurn = this.turn + (usedHint ? 2 : 3); // resurface in 2 turns cold if visually guided/hinted!
      } else {
        s.streak++;
        xpGain += 5; // fast flow bonus
        if (!usedHint && ms <= gateMs * 0.58) {
          lightning = true;
          xpGain += 10; // lightning pub recall bonus!
        }
        if (!usedHint && (s.miss || 0) >= 1 && !s.conquered && s.streak >= 2) {
          s.conquered = true;
          conqueredStumper = true;
          rec.conqueredStumpers = (rec.conqueredStumpers || 0) + 1;
          xpGain += 25;
        }
        s.dueTurn = this.turn + Math.min(20, 4 + s.streak * 4);
      }
      this.recentRt.push(ms);
      if (this.recentRt.length > 12) this.recentRt.shift();
    } else {
      this.data.streak = 0;
      s.miss++;
      s.streak = 0;
      s.conquered = false;
      s.dueTurn = this.turn + 2; // Leitner: return in 2 turns!
    }
    // Positive-only Leitner calendar spacing (1d -> 3d -> 7d -> 21d) — never decays Brass Stars!
    const nowMs = Date.now();
    const slowCall = correct && ms > gateMs * 1.2;
    const leit = advanceLeitnerBox(s.box || 0, { correct, usedHint, slow: slowCall }, nowMs);
    s.box = leit.box;
    s.nextReviewAt = leit.nextReviewAt;
    s.lastReviewedAt = nowMs;
    this.data.items[id] = s;
    const newBadge = this.badge(id, speedTargetMs);
    if (correct && prevBadge !== 'brass' && newBadge === 'brass') xpGain += 20;
    const flowMult = correct ? this.flowMultiplier() : 1;
    xpGain = Math.round(xpGain * flowMult);
    this.data.xp = (this.data.xp || 0) + xpGain;
    const newRank = this.getRank().cur.title;
    this.save();
    return { xpGain, flowMult, lightning, conqueredStumper, rankedUp: newRank !== prevRank ? newRank : null };
  }
  pickNext(pool, idFn, avoidId = null, weightFn = null) {
    if (!pool.length) return null;
    const candidates = pool.filter(p => idFn(p) !== avoidId);
    const list = candidates.length ? candidates : pool;
    // First surface any overdue Leitner misses right away so mistakes genuinely stick!
    const overdueMiss = list.filter(item => {
      const st = this.get(idFn(item));
      return st.miss > 0 && st.dueTurn <= this.turn;
    });
    if (overdueMiss.length) {
      return overdueMiss[Math.floor(Math.random() * overdueMiss.length)];
    }
    // Weighted sampling combining exact 1.4x sector weight + spaced-repetition freshness!
    let totalW = 0;
    const weights = list.map(item => {
      const st = this.get(idFn(item));
      let w = weightFn ? weightFn(item) : 1.0;
      if (st.dueTurn > 0 && st.dueTurn <= this.turn) w *= 2.0;
      else if (st.ok === 0 && st.miss === 0) w *= 1.45;
      else if (st.streak >= 3 && st.bestMs <= 2600) w *= 0.45; // cool down mastered
      totalW += w;
      return w;
    });
    let r = Math.random() * totalW;
    for (let i = 0; i < list.length; i++) {
      r -= weights[i];
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }
  avgMs() {
    if (!this.recentRt.length) return null;
    return Math.round(this.recentRt.reduce((a, b) => a + b, 0) / this.recentRt.length);
  }
  ensureDaily() {
    const cur = this.data.daily || {};
    this.data.daily = {
      ...createDefaultDaily(),
      ...cur,
      history: { ...(cur.history || {}) },
    };
    return this.data.daily;
  }
  getDailyEntry(dateKey) {
    const d = this.ensureDaily();
    return (d.history && d.history[dateKey]) || null;
  }
  recordDailyRun(payload) {
    const cur = this.ensureDaily();
    const next = updateDailyStreak(cur, payload);
    this.data.daily = {
      streak: next.streak,
      bestStreak: next.bestStreak,
      lastCompletedDate: next.lastCompletedDate,
      history: next.history,
    };
    if (!next.isPracticeReplay) {
      const xpBonus = 30 + (payload.score || 0) * 5 + (payload.score === (payload.total || 8) ? 25 : 0);
      this.data.xp = (this.data.xp || 0) + xpBonus;
      this.save();
      return { ...next, xpBonus };
    }
    this.save();
    return { ...next, xpBonus: 0 };
  }
}

export const mastery = new MasteryEngine();
