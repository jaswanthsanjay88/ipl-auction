import { z } from 'zod';

// Room code: 6 uppercase alphanumeric characters
export const roomCodeSchema = z.string().length(6).regex(/^[A-Z0-9]+$/);

// Player name: 1-24 chars, no special chars that break Firebase keys
export const playerNameSchema = z.string().min(1).max(24).regex(/^[a-zA-Z0-9 _-]+$/);

// Team ID must be one of the valid IPL team IDs
export const teamIdSchema = z.enum([
  'CSK', 'MI', 'RCB', 'RR', 'DC', 'SRH', 'PBKS', 'KKR', 'LSG', 'GT',
]);

// Auction format
export const auctionFormatSchema = z.enum(['mini', 'mega', 't20', 'legends']);

// Privacy
export const privacySchema = z.enum(['public', 'private']);

// Bid amount: positive number with 2 decimal places
export const bidAmountSchema = z.number().positive().multipleOf(0.5);

// Purse: positive number
export const purseSchema = z.number().nonnegative();

// Squad size limits
export const squadSizeSchema = z.number().int().min(1).max(25);

// Room settings
export const roomSettingsSchema = z.object({
  format: auctionFormatSchema,
  privacy: privacySchema,
  purse: purseSchema.default(120),
  squadSize: squadSizeSchema.default(11),
  minBidIncrement: z.number().positive().default(0.5),
  timerSeconds: z.number().int().min(5).max(60).default(10),
});

// Player bid action
export const placeBidSchema = z.object({
  roomCode: roomCodeSchema,
  bidderName: playerNameSchema,
  bidderTeam: teamIdSchema,
  price: bidAmountSchema,
});

// Auction control actions
export const auctionActionSchema = z.object({
  roomCode: roomCodeSchema,
  hostName: playerNameSchema,
});

// Player nomination
export const nominatePlayerSchema = z.object({
  roomCode: roomCodeSchema,
  hostName: playerNameSchema,
  playerId: z.string().min(1),
});

// Squad buy
export const buyPlayerSchema = z.object({
  roomCode: roomCodeSchema,
  buyerName: playerNameSchema,
  buyerTeam: teamIdSchema,
  playerId: z.string().min(1),
  price: bidAmountSchema,
});

// Types are inferred at call sites via z.infer<typeof ...>
