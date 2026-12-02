import { DEMO_FRIENDS, rank, withDemoFriends } from '../rankings';

describe('rank', () => {
  it('sorts by steps, highest first, and numbers from 1', () => {
    const ranked = rank([
      { id: 'a', name: 'A', steps: 100 },
      { id: 'b', name: 'B', steps: 300 },
      { id: 'c', name: 'C', steps: 200 },
    ]);

    expect(ranked.map(r => r.id)).toEqual(['b', 'c', 'a']);
    expect(ranked.map(r => r.position)).toEqual([1, 2, 3]);
  });

  it('does not change the list it was given', () => {
    const entries = [
      { id: 'a', name: 'A', steps: 100 },
      { id: 'b', name: 'B', steps: 300 },
    ];

    rank(entries);

    expect(entries.map(e => e.id)).toEqual(['a', 'b']);
  });
});

describe('withDemoFriends', () => {
  const me = { id: 'me', name: 'Sam', steps: 6877, position: 1 };

  it('places the user among the six demo friends', () => {
    const board = withDemoFriends([me]);

    expect(board).toHaveLength(DEMO_FRIENDS.length + 1);
    expect(board.find(r => r.id === 'me')?.position).toBe(5);
    expect(board[0].name).toBe('Maya Chen');
  });

  it('puts the user first when they have the most steps', () => {
    const board = withDemoFriends([{ ...me, steps: 20000 }]);

    expect(board[0].id).toBe('me');
  });

  it('never lists a friend twice', () => {
    const board = withDemoFriends([me, { ...DEMO_FRIENDS[0], position: 1 }]);

    expect(board.filter(r => r.id === DEMO_FRIENDS[0].id)).toHaveLength(1);
  });
});
