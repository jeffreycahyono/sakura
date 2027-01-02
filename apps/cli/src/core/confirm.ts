import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { evaluateDestructiveGuard } from './safety.js';

export interface ConfirmDestructiveOptions {
  readonly operationLabel: string;
  readonly dbName: string;
  readonly yes: boolean;
  readonly confirmProduction: string | undefined;
  readonly nodeEnv?: string | undefined;
}

export async function confirmDestructiveOperation(
  options: ConfirmDestructiveOptions,
): Promise<{ allowed: true } | { allowed: false; reason: string }> {
  const isInteractive = Boolean(stdin.isTTY && stdout.isTTY);
  const decision = evaluateDestructiveGuard({
    nodeEnv: options.nodeEnv ?? process.env.NODE_ENV,
    dbName: options.dbName,
    yes: options.yes,
    confirmProduction: options.confirmProduction,
    isInteractive,
  });

  if (decision.action === 'allow') {
    return { allowed: true };
  }

  if (decision.action === 'deny') {
    return { allowed: false, reason: decision.reason };
  }

  const rl = createInterface({ input: stdin, output: stdout });
  try {
    if (decision.action === 'prompt-db-name') {
      const answer = (
        await rl.question(
          `\n[WARNING] ${options.operationLabel} (NODE_ENV=production)\nType exact database name "${options.dbName}" to confirm: `,
        )
      ).trim();
      if (answer === options.dbName) {
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: `Confirmation mismatch (expected "${options.dbName}"). Aborted.`,
      };
    }

    const answer = (
      await rl.question(
        `\n${options.operationLabel} on database "${options.dbName}". Continue? [y/N]: `,
      )
    )
      .trim()
      .toLowerCase();
    if (answer === 'y' || answer === 'yes') {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Operation cancelled by user.' };
  } finally {
    rl.close();
  }
}
