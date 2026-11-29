import { z } from "zod";

export const PASSWORD_LENGTH = 6;

const MESSAGE = `Password must be exactly ${PASSWORD_LENGTH} digits`;

export const passwordSchema = z
  .string({ error: MESSAGE })
  .regex(new RegExp(`^\\d{${PASSWORD_LENGTH}}$`), MESSAGE);
