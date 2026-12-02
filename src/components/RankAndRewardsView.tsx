import {
  Award,
  BookOpen,
  CheckCircle2,
  Gift,
  Medal,
  PenTool,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  CLASS_LEADERBOARD_BASE,
  MASCOT_CELEBRATE_IMG,
  RANK_TIERS,
  REWARD_SHOP_ITEMS,
  getRankForPoints,
} from '../data/demoData';
import type {RedeemedReward, RewardItem, StudentProfile} from '../types/thinkbridge';

interface RankAndRewardsViewProps {
  student: StudentProfile;
  redeemedRewards: RedeemedReward[];
  onRedeemReward: (item: RewardItem) => boolean;
}

function RewardArtwork({iconKey}: {iconKey: RewardItem['iconKey']}) {
  const iconProps = {className: 'w-6 h-6 text-[#EA580C]'};
  switch (iconKey) {
    case 'notebook':
      return <BookOpen {...iconProps} />;
    case 'pen':
      return <PenTool {...iconProps} />;
    case 'sticker':
      return <Sparkles {...iconProps} />;
    case 'pass':
      return <Ticket {...iconProps} />;
    case 'badge':
      return <ShieldCheck {...iconProps} />;
    case 'bottle':
      return <Gift {...iconProps} />;
  }
}

export function RankAndRewardsView({
  student,
  redeemedRewards,
  onRedeemReward,
}: RankAndRewardsViewProps) {
  const [recentGiftName, setRecentGiftName] = useState<string | null>(null);
  const [rewardFeedbackErr, setRewardFeedbackErr] = useState<string | null>(null);
  const [celebrateErr, setCelebrateErr] = useState(false);

  const currentTier = getRankForPoints(student.points);
  const nextTierObj = RANK_TIERS.find((t) => t.minPoints > student.points);
  const pointsToNext = nextTierObj ? nextTierObj.minPoints - student.points : 0;

  const sortedLeaderboard = useMemo(() => {
    return CLASS_LEADERBOARD_BASE.map((row) =>
      row.isCurrentUser
        ? {...row, points: student.points, proactiveRate: student.proactiveRate}
        : row,
    ).sort((a, b) => b.points - a.points);
  }, [student.points, student.proactiveRate]);

  const handleBuy = (item: RewardItem) => {
    setRewardFeedbackErr(null);
    if (student.chestnuts < item.cost) {
      setRewardFeedbackErr(
        `Bạn cần thêm ${item.cost - student.chestnuts} hạt dẻ nữa để đổi "${item.name}". Hãy tự thử thêm vài bài ở mục Hỏi bài AI nhé!`,
      );
      return;
    }
    const ok = onRedeemReward(item);
    if (ok) {
      setRecentGiftName(item.name);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0369A1]">Xếp hạng học tập có trách nhiệm</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C3559] mt-1">
              Hạng hiện tại: {currentTier}
            </h1>
            <p className="text-sm text-[#355A7A] mt-1">
              {nextTierObj
                ? `Còn ${pointsToNext} điểm tư duy nữa bạn sẽ thăng lên hạng ${nextTierObj.tier}.`
                : 'Bạn đang ở hạng cao nhất Bạch kim! Tuyệt vời quá!'}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-xs text-[#476E8E]">Điểm tư duy của bạn</div>
            <div className="text-3xl font-extrabold text-[#0369A1] font-mono tabular-nums">
              {student.points}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {RANK_TIERS.map((tierInfo) => {
            const isCurrent = tierInfo.tier === currentTier;
            const isUnlocked = student.points >= tierInfo.minPoints;
            return (
              <div
                key={tierInfo.tier}
                className={`p-4 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'bg-[#EDF6FC] border-[#0284C7]'
                    : isUnlocked
                      ? 'bg-white border-[#CBE0F0]'
                      : 'bg-[#F8FBFE] border-[#E2EFF8] opacity-80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#0C3559]">{tierInfo.tier}</span>
                  <Medal
                    className={`w-4 h-4 ${
                      tierInfo.tier === 'Bạch kim'
                        ? 'text-[#0284C7]'
                        : tierInfo.tier === 'Vàng'
                          ? 'text-[#D97706]'
                          : tierInfo.tier === 'Bạc'
                            ? 'text-[#64748B]'
                            : 'text-[#B45309]'
                    }`}
                  />
                </div>
                <div className="text-xs font-mono text-[#0369A1] tabular-nums mt-1">
                  {tierInfo.maxPoints !== null
                    ? `${tierInfo.minPoints} – ${tierInfo.maxPoints} điểm`
                    : `${tierInfo.minPoints}+ điểm`}
                </div>
                <p className="text-xs text-[#476E8E] mt-2 leading-snug">{tierInfo.tagline}</p>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto border border-[#CBE0F0] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#EDF6FC] border-b border-[#CBE0F0] text-xs font-semibold text-[#355A7A]">
                <th className="py-3 px-4">Vị trí</th>
                <th className="py-3 px-4">Học sinh · Lớp 7A2</th>
                <th className="py-3 px-4">Hạng</th>
                <th className="py-3 px-4 text-right">Tỷ lệ chủ động</th>
                <th className="py-3 px-4 text-right">Điểm tư duy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EFF8] text-sm">
              {sortedLeaderboard.map((row, idx) => (
                <tr
                  key={row.id}
                  className={
                    row.isCurrentUser
                      ? 'bg-[#FFF7ED] font-semibold text-[#0C3559]'
                      : 'bg-white text-[#0C3559] hover:bg-[#F7FBFE]'
                  }
                >
                  <td className="py-3 px-4 font-mono tabular-nums text-[#0369A1]">#{idx + 1}</td>
                  <td className="py-3 px-4">{row.name}</td>
                  <td className="py-3 px-4 text-[#355A7A]">{getRankForPoints(row.points)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{row.proactiveRate}%</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                    {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#C2410C]">Thưởng học có trách nhiệm</p>
            <h2 className="text-2xl font-extrabold text-[#0C3559] mt-1">
              Cửa hàng đổi quà bằng hạt dẻ
            </h2>
            <p className="text-sm text-[#355A7A] mt-1">
              Dùng hạt dẻ tích được từ các bước tự thử để đổi quà tặng học đường thú vị.
            </p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] shrink-0">
            <div className="text-xs font-medium text-[#9A3412]">Hạt dẻ hiện có</div>
            <div className="text-2xl font-extrabold text-[#C2410C] font-mono tabular-nums">
              {student.chestnuts} hạt dẻ
            </div>
          </div>
        </div>

        {recentGiftName && (
          <div className="p-4 rounded-xl bg-[#FFF7ED] border border-[#FDBA74] flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#FED7AA] bg-white shrink-0">
              {!celebrateErr ? (
                <img
                  src={MASCOT_CELEBRATE_IMG}
                  alt="Sóc Nâu chúc mừng đổi quà"
                  referrerPolicy="no-referrer"
                  onError={() => setCelebrateErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#EA580C]">
                  <Trophy className="w-7 h-7" />
                </div>
              )}
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-[#9A3412]">
                Đổi quà thành công: {recentGiftName}
              </div>
              <p className="text-xs sm:text-sm text-[#7C2D12]">
                Sóc Nâu đã cất món quà vào túi quà của bạn bên dưới. Cố gắng giữ thói quen tự thử nhé!
              </p>
            </div>
          </div>
        )}

        {rewardFeedbackErr && (
          <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]">
            {rewardFeedbackErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {REWARD_SHOP_ITEMS.map((item) => {
            const canAfford = student.chestnuts >= item.cost;
            return (
              <div
                key={item.id}
                className="p-5 rounded-xl border border-[#CBE0F0] bg-[#F8FBFE] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center">
                      <RewardArtwork iconKey={item.iconKey} />
                    </div>
                    <span className="text-xs text-[#476E8E]">{item.category}</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0C3559]">{item.name}</h3>
                    <p className="text-sm text-[#355A7A] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2EFF8] flex items-center justify-between gap-3">
                  <span className="font-mono text-sm font-bold text-[#C2410C] tabular-nums">
                    {item.cost} hạt dẻ
                  </span>
                  <button
                    type="button"
                    onClick={() => handleBuy(item)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      canAfford
                        ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white'
                        : 'bg-white border border-[#CBE0F0] text-[#64748B] hover:bg-[#EDF6FC]'
                    }`}
                  >
                    Đổi quà
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#E2EFF8] space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0369A1]" />
            <h3 className="text-sm font-bold text-[#0C3559]">
              Quà bạn đã đổi ({redeemedRewards.length})
            </h3>
          </div>
          {redeemedRewards.length === 0 ? (
            <p className="text-sm text-[#476E8E]">Bạn chưa đổi món quà nào.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {redeemedRewards.map((r) => (
                <div
                  key={r.id}
                  className="px-4 py-3 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="text-sm font-semibold text-[#0C3559] truncate">{r.name}</span>
                  </div>
                  <span className="text-xs text-[#476E8E] whitespace-nowrap shrink-0">
                    {r.redeemedAt}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
