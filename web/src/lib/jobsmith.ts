import { isRecord } from "./store";

export const JOBSMITH_ORIGIN = "https://jobs.toolsmith.online";
export const JOBSMITH_BRIDGE_URL = `${JOBSMITH_ORIGIN}/bridge/`;
const TIMEOUT_MS = 10_000;

export interface LinkedJob {
  company: string;
  role: string;
  signature: { name: string; content: string } | null;
}

export function jobIdFromHash(hash: string): string | null {
  return new URLSearchParams(hash.slice(1)).get("job") || null;
}

function readJob(value: unknown): LinkedJob {
  if (
    isRecord(value) &&
    typeof value.company === "string" &&
    typeof value.role === "string"
  ) {
    const { company, role, signature } = value;
    if (signature === null) return { company, role, signature };
    if (
      isRecord(signature) &&
      typeof signature.name === "string" &&
      typeof signature.content === "string"
    ) {
      return {
        company,
        role,
        signature: { name: signature.name, content: signature.content },
      };
    }
  }
  throw new Error("JobSmith sent an answer this page does not understand.");
}

/** Talks to the JobSmith bridge page in `frame`. Call before the frame can load, so its first message is not missed. */
export function connectJobSmith(
  jobId: string,
  frame: Pick<Window, "postMessage">,
  host: Pick<Window, "addEventListener" | "removeEventListener"> = window,
) {
  const waiting = new Map<number, (reply: Record<string, unknown>) => void>();
  let lastId = 0;
  let markReady: () => void;
  const ready = new Promise<void>((resolve) => (markReady = resolve));

  function onMessage({ data, origin, source }: MessageEvent<unknown>) {
    if (origin !== JOBSMITH_ORIGIN || source !== frame || !isRecord(data))
      return;
    if (data.type === "ready") markReady();
    else if (typeof data.id === "number") waiting.get(data.id)?.(data);
  }
  host.addEventListener("message", onMessage);

  async function request(
    message: { type: "load" } | { type: "save"; name: string; content: string },
  ) {
    const id = ++lastId;
    let sent = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const reply = await new Promise<Record<string, unknown>>(
        (resolve, reject) => {
          waiting.set(id, resolve);
          timer = setTimeout(() => {
            const unsure = sent && message.type === "save";
            reject(
              new Error(
                unsure
                  ? "JobSmith did not confirm the save. Check the job in JobSmith before trying again."
                  : "JobSmith did not answer.",
              ),
            );
          }, TIMEOUT_MS);
          void ready.then(() => {
            // A request that already timed out must not be sent late.
            if (!waiting.has(id)) return;
            sent = true;
            frame.postMessage({ ...message, id, jobId }, JOBSMITH_ORIGIN);
          });
        },
      );
      if (reply.ok !== true) {
        throw new Error(
          typeof reply.error === "string"
            ? reply.error
            : "JobSmith could not do this.",
        );
      }
      return reply;
    } finally {
      clearTimeout(timer);
      waiting.delete(id);
    }
  }

  return {
    load: async () => readJob((await request({ type: "load" })).job),
    save: async (name: string, content: string) =>
      void (await request({ type: "save", name, content })),
    close() {
      waiting.clear();
      host.removeEventListener("message", onMessage);
    },
  };
}
