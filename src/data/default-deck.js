// Free default deck: 78 cards with original, brief meanings.
// Card art is generated in the app (no copyrighted images are bundled).
// Each entry: [name, arcana/suit, upright, reversed]
(function (root) {
  const majors = [
    ['The Fool', 'New beginnings, innocence, a leap of faith.', 'Recklessness, hesitation, a poorly considered risk.'],
    ['The Magician', 'Willpower, skill, turning ideas into action.', 'Manipulation, untapped talent, scattered focus.'],
    ['The High Priestess', 'Intuition, mystery, inner knowing.', 'Secrets, ignoring your gut, disconnection.'],
    ['The Empress', 'Nurturing, abundance, creativity, comfort.', 'Smothering, creative block, neglecting yourself.'],
    ['The Emperor', 'Structure, authority, stability, leadership.', 'Rigidity, domination, lack of discipline.'],
    ['The Hierophant', 'Tradition, guidance, shared beliefs.', 'Rebellion, restriction, questioning convention.'],
    ['The Lovers', 'Union, harmony, an important choice of the heart.', 'Disharmony, misaligned values, indecision.'],
    ['The Chariot', 'Determination, momentum, victory through control.', 'Lack of direction, aggression, loss of control.'],
    ['Strength', 'Courage, patience, gentle inner power.', 'Self-doubt, raw impulse, depleted confidence.'],
    ['The Hermit', 'Solitude, reflection, seeking wisdom within.', 'Isolation, withdrawal, refusing guidance.'],
    ['Wheel of Fortune', 'Cycles, fate, a turning point, luck.', 'Bad timing, resisting change, setbacks.'],
    ['Justice', 'Fairness, truth, accountability, balance.', 'Unfairness, dishonesty, avoiding consequences.'],
    ['The Hanged Man', 'Pause, surrender, a new perspective.', 'Stalling, needless sacrifice, resistance.'],
    ['Death', 'Endings, transformation, release of the old.', 'Clinging to the past, fear of change, stagnation.'],
    ['Temperance', 'Balance, moderation, patience, healing.', 'Excess, imbalance, impatience.'],
    ['The Devil', 'Attachment, temptation, shadow side, bondage.', 'Breaking free, reclaiming power, release.'],
    ['The Tower', 'Sudden upheaval, revelation, collapse of false structures.', 'Averted disaster, fear of change, slow unraveling.'],
    ['The Star', 'Hope, renewal, inspiration, serenity.', 'Discouragement, lost faith, disconnection.'],
    ['The Moon', 'Illusion, dreams, intuition, the unclear.', 'Clarity emerging, confusion lifting, repressed fear.'],
    ['The Sun', 'Joy, success, vitality, clarity.', 'Temporary gloom, dimmed optimism, delay.'],
    ['Judgement', 'Awakening, reckoning, answering a calling.', 'Self-doubt, avoiding the call, harsh self-judgment.'],
    ['The World', 'Completion, wholeness, accomplishment.', 'Loose ends, unfinished business, delay.'],
  ].map(([n, u, r]) => ({ name: n, group: 'Major Arcana', upright: u, reversed: r }));

  const suits = {
    Wands: 'Fire: passion, drive, creativity',
    Cups: 'Water: emotion, love, relationships',
    Swords: 'Air: thought, truth, conflict',
    Pentacles: 'Earth: work, money, the body',
  };

  // [rank, upright, reversed] with a {s} placeholder for the suit's theme word.
  const minorText = {
    Wands: [
      ['Ace', 'A spark of inspiration and new energy.', 'Delays, a flat start, wasted spark.'],
      ['Two', 'Planning, choosing a direction, looking ahead.', 'Fear of the unknown, poor planning.'],
      ['Three', 'Expansion, progress, awaiting results.', 'Frustrated plans, delays.'],
      ['Four', 'Celebration, stability, homecoming.', 'Instability, tension at home.'],
      ['Five', 'Competition, friction, many voices.', 'Avoiding conflict, resolving disputes.'],
      ['Six', 'Victory, recognition, public success.', 'Fall from favor, ego, delayed recognition.'],
      ['Seven', 'Standing your ground, defending your position.', 'Overwhelm, giving up, yielding.'],
      ['Eight', 'Swift action, news, rapid movement.', 'Delays, scattered effort, slowing down.'],
      ['Nine', 'Resilience, one last push, persistence.', 'Exhaustion, defensiveness, burnout.'],
      ['Ten', 'Heavy burden, responsibility, hard work.', 'Releasing a burden, delegating, collapse.'],
      ['Page', 'Enthusiasm, a spirited message, exploration.', 'Impulsiveness, lack of direction.'],
      ['Knight', 'Bold pursuit, adventure, impatience.', 'Recklessness, burnout, haste.'],
      ['Queen', 'Confidence, warmth, magnetic energy.', 'Jealousy, insecurity, demanding.'],
      ['King', 'Vision, leadership, bold command.', 'Tyranny, impulsiveness, unrealistic goals.'],
    ],
    Cups: [
      ['Ace', 'A new feeling, love offered, emotional opening.', 'Blocked emotion, emptiness, a missed offer.'],
      ['Two', 'Partnership, attraction, mutual respect.', 'Imbalance, disconnection, a breakdown.'],
      ['Three', 'Friendship, celebration, community.', 'Overindulgence, gossip, isolation.'],
      ['Four', 'Apathy, contemplation, missed offers.', 'Renewed interest, acceptance, moving on.'],
      ['Five', 'Grief, regret, focusing on what was lost.', 'Acceptance, forgiveness, moving forward.'],
      ['Six', 'Nostalgia, childhood memories, kindness.', 'Stuck in the past, unrealistic memories.'],
      ['Seven', 'Many options, daydreams, illusion.', 'Clarity, choosing, reality check.'],
      ['Eight', 'Walking away, seeking something deeper.', 'Fear of leaving, drifting, avoidance.'],
      ['Nine', 'Contentment, wishes granted, satisfaction.', 'Smugness, unfulfilled wishes, greed.'],
      ['Ten', 'Emotional fulfillment, family, harmony.', 'Broken ties, domestic strain, misaligned values.'],
      ['Page', 'A tender message, curiosity, creative spark.', 'Emotional immaturity, creative block.'],
      ['Knight', 'Romance, an invitation, following the heart.', 'Moodiness, unrealistic promises.'],
      ['Queen', 'Compassion, intuition, emotional depth.', 'Martyrdom, emotional overwhelm.'],
      ['King', 'Emotional balance, wisdom, diplomacy.', 'Moodiness, manipulation, repression.'],
    ],
    Swords: [
      ['Ace', 'Clarity, a breakthrough, the truth revealed.', 'Confusion, clouded judgment, harshness.'],
      ['Two', 'A difficult choice, stalemate, avoidance.', 'Indecision ending, information revealed.'],
      ['Three', 'Heartbreak, sorrow, painful truth.', 'Healing, recovery, releasing pain.'],
      ['Four', 'Rest, recovery, retreat.', 'Restlessness, burnout, returning to action.'],
      ['Five', 'Conflict, a hollow win, defeat.', 'Reconciliation, making amends, moving on.'],
      ['Six', 'Transition, leaving trouble behind, calmer waters.', 'Resistance to change, unfinished baggage.'],
      ['Seven', 'Strategy, stealth, acting alone.', 'Confession, conscience, getting caught.'],
      ['Eight', 'Feeling trapped, self-imposed limits.', 'Freedom, new perspective, release.'],
      ['Nine', 'Anxiety, worry, sleepless nights.', 'Hope returning, facing fears, reaching out.'],
      ['Ten', 'Painful ending, rock bottom, betrayal.', 'Recovery, survival, the worst is past.'],
      ['Page', 'Curiosity, vigilance, new ideas.', 'Gossip, haste, sharp words.'],
      ['Knight', 'Ambition, fast thinking, directness.', 'Impulsive, aggressive, scattered.'],
      ['Queen', 'Clear thinking, independence, honesty.', 'Coldness, bitterness, harsh judgment.'],
      ['King', 'Intellect, authority, truth.', 'Abuse of power, cruelty, manipulation.'],
    ],
    Pentacles: [
      ['Ace', 'A new opportunity, prosperity, a solid start.', 'Missed opportunity, poor planning.'],
      ['Two', 'Balancing priorities, adaptability.', 'Overwhelm, disorganization.'],
      ['Three', 'Teamwork, craft, collaboration.', 'Disharmony, lack of teamwork, poor quality.'],
      ['Four', 'Security, saving, holding on tightly.', 'Greed, generosity, loosening control.'],
      ['Five', 'Hardship, worry, feeling left out.', 'Recovery, help arriving, improvement.'],
      ['Six', 'Generosity, giving and receiving, fairness.', 'Strings attached, debt, one-sided giving.'],
      ['Seven', 'Patience, long-term investment, assessment.', 'Impatience, poor returns, frustration.'],
      ['Eight', 'Diligence, skill-building, dedication.', 'Perfectionism, lack of focus, rushed work.'],
      ['Nine', 'Self-reliance, comfort, rewards of effort.', 'Overworking, financial dependence.'],
      ['Ten', 'Legacy, lasting wealth, family and home.', 'Financial strain, family disputes, instability.'],
      ['Page', 'Ambition, study, a practical beginning.', 'Procrastination, lack of progress.'],
      ['Knight', 'Reliability, steady effort, routine.', 'Stagnation, boredom, perfectionism.'],
      ['Queen', 'Practical nurturing, abundance, resourcefulness.', 'Self-neglect, work-life imbalance.'],
      ['King', 'Prosperity, security, steady leadership.', 'Materialism, stubbornness, risky investments.'],
    ],
  };

  const minors = [];
  Object.keys(minorText).forEach((suit) => {
    minorText[suit].forEach(([rank, up, rev]) => {
      const name = rank === 'Ace' ? `Ace of ${suit}` : `${rank} of ${suit}`;
      minors.push({ name, group: suit, upright: up, reversed: rev });
    });
  });

  const details = typeof module !== 'undefined' && module.exports ? require('./card-details.js') : root.CARD_DETAILS;
  const cards = majors.concat(minors).map((c, i) => ({ id: `default-${i}`, ...c, ...(details[c.name] || {}) }));

  const deck = {
    id: 'default',
    name: 'Default Deck (free)',
    builtIn: true,
    suits,
    cards,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = deck;
  else root.DEFAULT_DECK = deck;
})(typeof window !== 'undefined' ? window : globalThis);
