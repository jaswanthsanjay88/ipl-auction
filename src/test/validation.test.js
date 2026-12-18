import { describe, it, expect } from 'vitest';
import {
  roomCodeSchema,
  playerNameSchema,
  teamIdSchema,
  auctionFormatSchema,
  placeBidSchema,
  roomSettingsSchema,
} from '../validation/schemas.js';

describe('roomCodeSchema', () => {
  it('accepts valid 6-char uppercase alphanumeric codes', () => {
    expect(roomCodeSchema.safeParse('ABC123').success).toBe(true);
    expect(roomCodeSchema.safeParse('ZZZZZZ').success).toBe(true);
  });

  it('rejects codes that are not 6 chars', () => {
    expect(roomCodeSchema.safeParse('ABC12').success).toBe(false);
    expect(roomCodeSchema.safeParse('ABC1234').success).toBe(false);
  });

  it('rejects lowercase', () => {
    expect(roomCodeSchema.safeParse('abc123').success).toBe(false);
  });

  it('rejects special characters', () => {
    expect(roomCodeSchema.safeParse('AB-C12').success).toBe(false);
  });
});

describe('playerNameSchema', () => {
  it('accepts valid names', () => {
    expect(playerNameSchema.safeParse('Suntzu').success).toBe(true);
    expect(playerNameSchema.safeParse('A B').success).toBe(true);
  });

  it('rejects empty names', () => {
    expect(playerNameSchema.safeParse('').success).toBe(false);
  });

  it('rejects names over 24 chars', () => {
    expect(playerNameSchema.safeParse('A'.repeat(25)).success).toBe(false);
  });

  it('rejects special characters', () => {
    expect(playerNameSchema.safeParse('S@ntzu').success).toBe(false);
  });
});

describe('teamIdSchema', () => {
  it('accepts all IPL team IDs', () => {
    const valid = ['CSK', 'MI', 'RCB', 'RR', 'DC', 'SRH', 'PBKS', 'KKR', 'LSG', 'GT'];
    valid.forEach(id => {
      expect(teamIdSchema.safeParse(id).success).toBe(true);
    });
  });

  it('rejects invalid team IDs', () => {
    expect(teamIdSchema.safeParse('XXX').success).toBe(false);
  });
});

describe('placeBidSchema', () => {
  it('accepts valid bid', () => {
    expect(placeBidSchema.safeParse({
      roomCode: 'ABC123',
      bidderName: 'Suntzu',
      bidderTeam: 'CSK',
      price: 5.5,
    }).success).toBe(true);
  });

  it('rejects negative price', () => {
    expect(placeBidSchema.safeParse({
      roomCode: 'ABC123',
      bidderName: 'Suntzu',
      bidderTeam: 'CSK',
      price: -1,
    }).success).toBe(false);
  });

  it('rejects invalid room code', () => {
    expect(placeBidSchema.safeParse({
      roomCode: 'short',
      bidderName: 'Suntzu',
      bidderTeam: 'CSK',
      price: 5.5,
    }).success).toBe(false);
  });
});

describe('roomSettingsSchema', () => {
  it('accepts valid settings', () => {
    expect(roomSettingsSchema.safeParse({
      format: 'mini',
      privacy: 'public',
      purse: 120,
      squadSize: 11,
      minBidIncrement: 0.5,
      timerSeconds: 10,
    }).success).toBe(true);
  });

  it('applies defaults', () => {
    const result = roomSettingsSchema.safeParse({
      format: 'mega',
      privacy: 'private',
    });
    expect(result.success).toBe(true);
    expect(result.data.purse).toBe(120);
    expect(result.data.squadSize).toBe(11);
    expect(result.data.minBidIncrement).toBe(0.5);
    expect(result.data.timerSeconds).toBe(10);
  });
});
