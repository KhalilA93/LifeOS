import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { completionMessages } from '../components/Notifications.jsx';
import QuestForm from '../components/QuestForm.jsx';
import XpBar from '../components/XpBar.jsx';

describe('QuestForm', () => {
  it('submits the entered quest, with no due date as null', () => {
    const onSubmit = vi.fn();
    render(<QuestForm onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Run 5k' } });
    fireEvent.change(screen.getByLabelText('Difficulty'), { target: { value: 'hard' } });
    fireEvent.change(screen.getByLabelText('Attribute'), { target: { value: 'Fitness' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add quest' }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Run 5k',
      description: '',
      difficulty: 'hard',
      attribute: 'Fitness',
      dueDate: null,
      recurrence: 'none',
    });
  });

  it('starts with the quest being edited', () => {
    const quest = { title: 'Read', description: '', difficulty: 'easy', attribute: 'Focus', dueDate: '2026-05-01' };
    render(<QuestForm quest={quest} onSubmit={() => {}} />);
    expect(screen.getByLabelText('Title')).toHaveValue('Read');
    expect(screen.getByLabelText('Due date (optional)')).toHaveValue('2026-05-01');
  });
});

describe('XpBar', () => {
  it('shows the level and progress', () => {
    render(<XpBar label="Fitness" level={2} xpIntoLevel={50} xpForNextLevel={200} totalXp={150} />);
    expect(screen.getByText('Level 2')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });
});

describe('completionMessages', () => {
  const result = {
    quest: { attribute: 'Focus' },
    awardedXp: 60,
    user: { level: 2 },
    unlocked: [{ name: 'First Steps', bonusXp: 10 }],
  };

  it('reports XP, level up and achievements', () => {
    expect(completionMessages(result, 1)).toEqual([
      '+60 XP · Focus',
      'Level up! You are now level 2.',
      'Achievement unlocked: First Steps (+10 XP)',
    ]);
  });

  it('does not claim a level up without a level change', () => {
    expect(completionMessages(result, 2)).toHaveLength(2);
  });
});
